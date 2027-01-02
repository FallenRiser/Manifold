"""Every number behind the "Deep learning in practice" track.

    python scripts/practice_cases.py loop seeds      # run these parts and store their numbers
    python scripts/practice_cases.py --check loop    # run them and compare with what is stored

They write src/data/practiceFacts.json. Processor only, one thread: all of it is small networks on the 1,797 little digits
that come with scikit-learn. Times depend on the machine, so --check leaves them out.
"""
import json
import math
import os
import sys
import time
from pathlib import Path

os.environ["CUDA_VISIBLE_DEVICES"] = ""                     # this computer's graphics card crashes under load: never use it
import numpy as np
import torch
from sklearn.datasets import load_digits
from torch import nn

torch.set_num_threads(1)
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "practiceFacts.json"
facts = {}
r3 = lambda x: round(float(x), 3)
r4 = lambda x: float("%.4g" % float(x))

D = load_digits()
_p = np.random.default_rng(0).permutation(len(D.target))
X, Y = torch.tensor(D.images[_p] / 16, dtype=torch.float32), torch.tensor(D.target[_p])
TX, TY, VX, VY = X[:1200], Y[:1200], X[1200:], Y[1200:]


def net(seed, hidden=32, drop=0., norm=False, layers=1):
    torch.manual_seed(seed)
    parts, d = [nn.Flatten()], 64
    for _ in range(layers):
        parts += [nn.Linear(d, hidden)] + ([nn.BatchNorm1d(hidden)] if norm else []) + [nn.ReLU()] + ([nn.Dropout(drop)] if drop else [])
        d = hidden
    return nn.Sequential(*parts, nn.Linear(d, 10))


def right(m, x=VX, y=VY, evaluate=True):
    m.train(not evaluate)
    with torch.no_grad():
        a = (m(x).argmax(1) == y).float().mean().item()
    m.train()
    return a


# ---------------------------------------------------------------- the loop, and what each slip costs
def part_loop():
    STEPS, S, ce = 400, 5, nn.CrossEntropyLoss()
    order = torch.argsort(TY, stable=True)
    res = {"steps": STEPS}
    for kind in ("right", "never emptied", "emptied too early", "step before backward", "softmax twice", "not switched to test", "in order", "labels slipped"):
        curves, acc = [], []
        for s in range(S):
            m, g = net(s, 64, drop=.5, norm=True), torch.Generator().manual_seed(s)
            opt, c = torch.optim.Adam(m.parameters(), .003), []
            for i in range(STEPS):
                b = order[(i * 32) % 1184:(i * 32) % 1184 + 32] if kind == "in order" else torch.randint(1200, (32,), generator=g)
                y = TY[(b + 1) % 1200] if kind == "labels slipped" else TY[b]
                if kind not in ("never emptied", "emptied too early"):
                    opt.zero_grad()
                z = m(TX[b])
                loss = ce(torch.softmax(z, 1) if kind == "softmax twice" else z, y)
                if kind == "step before backward":
                    opt.step(); loss.backward()          # the slope is worked out, and emptied before anybody uses it
                elif kind == "emptied too early":
                    loss.backward(); opt.zero_grad(set_to_none=False); opt.step()
                else:
                    loss.backward(); opt.step()
                if i % 10 == 0:
                    c.append(loss.item())
            curves.append(c); acc.append(right(m, evaluate=kind != "not switched to test"))
        res[kind] = {"right": r3(np.mean(acc)), "starts": [r3(a) for a in acc], "curve": [r3(v) for v in np.mean(curves, 0)]}
        print(f"{kind:24}", res[kind]["right"], res[kind]["starts"], "loss at the end", res[kind]["curve"][-1], flush=True)
    facts["loop"] = res


def part_shape():
    "answers of shape (n, 1) against targets of shape (n,): the loss compares everybody with everybody"
    rng = np.random.default_rng(0)
    x = rng.uniform(-1, 1, (256, 1)); y = 2 * x[:, 0] + 1 + rng.normal(size=256) * .1
    x, y, out = torch.tensor(x, dtype=torch.float32), torch.tensor(y, dtype=torch.float32), {}
    for name, target in (("fits", y[:, None]), ("does not fit", y)):
        torch.manual_seed(0)
        m = nn.Linear(1, 1); opt = torch.optim.SGD(m.parameters(), .2)
        for _ in range(300):
            opt.zero_grad(); d = m(x) - target; l = (d ** 2).mean(); l.backward(); opt.step()
        out[name] = {"slope": r3(m.weight.item()), "start": r3(m.bias.item()), "loss": r3(l.item()), "numbers": d.numel()}
        print(name, out[name], flush=True)
    facts["shape"] = out


# ---------------------------------------------------------------- one batch by heart
def part_batch():
    STEPS, x, y = 200, TX[:32], TY[:32]
    res = {"steps": STEPS}
    kinds = ("healthy", "steps 100 times too large", "steps 100 times too small", "labels mixed anew each time", "ReLU after the last layer", "all weights start at 0", "gradient cut off")
    for kind in kinds:
        cs = []
        for s in range(5):
            m = net(s, 32, layers=2)
            if kind == "ReLU after the last layer":
                m.append(nn.ReLU())
            if kind == "all weights start at 0":
                for q in m.parameters():
                    nn.init.zeros_(q)
            opt = torch.optim.Adam(m.parameters(), .005 * {"steps 100 times too large": 100, "steps 100 times too small": .01}.get(kind, 1))
            g, c = torch.Generator().manual_seed(s), []
            for i in range(STEPS):
                t = y[torch.randperm(32, generator=g)] if kind == "labels mixed anew each time" else y
                z = m[:-1](x).detach() if kind == "gradient cut off" else None
                loss = nn.functional.cross_entropy(m[-1](z) if z is not None else m(x), t)
                c.append(loss.item()); opt.zero_grad(); loss.backward(); opt.step()
            cs.append(c)
        a = np.array(cs)
        mid = int(np.argsort(a[:, -1])[2])                   # one real run, the one that ends in the middle: a mean would hide the trembling
        res[kind] = {"curve": [r4(v) for v in a[mid, ::2]], "first": r4(a[mid, 0]), "end": r4(np.median(a[:, -1])), "worst": r4(a[:, -1].max())}
        print(f"{kind:30}", res[kind]["end"], res[kind]["worst"], flush=True)
    facts["batch"] = res


# ---------------------------------------------------------------- the same result twice
def train(m, seed, steps=400, lr=.003, wd=0., opt=None):
    g = torch.Generator().manual_seed(1000 + seed)
    opt = opt or torch.optim.AdamW(m.parameters(), lr, weight_decay=wd)
    for i in range(steps):
        b = torch.randint(1200, (32,), generator=g)
        opt.zero_grad(); nn.functional.cross_entropy(m(TX[b]), TY[b]).backward(); opt.step()
    return m


def part_seeds():
    N, res = 40, {}
    for name, h in (("A", 16), ("B", 20)):
        res[name] = [r4(right(train(net(s, h), s))) for s in range(N)]
        print(name, h, "mean", r4(np.mean(res[name])), "sd", r4(np.std(res[name], ddof=1)), min(res[name]), max(res[name]), flush=True)
    a, b = np.array(res["A"]), np.array(res["B"])
    res["one run picks A"] = r3((a[:, None] > b[None]).mean()); res["a tie"] = r3((a[:, None] == b[None]).mean())
    rng = np.random.default_rng(0)
    res["wrong with k runs"] = {str(k): r3(np.mean(rng.choice(a, (20000, k)).mean(1) >= rng.choice(b, (20000, k)).mean(1))) for k in (1, 3, 5, 10, 20)}
    twice = [right(train(net(7, 16), 7)) for _ in range(2)]
    res["twice the same"] = twice[0] == twice[1]
    print({k: v for k, v in res.items() if k not in "AB"})
    facts["seeds"] = res


# ---------------------------------------------------------------- stop and carry on
def part_resume():
    STEPS, CUT, S, res = 600, 300, 10, {}
    for family in ("SGD", "Adam"):
        res[family] = {}
        for kind in ("no stop", "everything saved", "optimiser forgotten", "schedule forgotten", "only the weights"):
            cs, ac = [], []
            for s in range(S):
                def fresh():
                    m = net(s, 32, layers=2)
                    o = torch.optim.SGD(m.parameters(), .1, momentum=.95) if family == "SGD" else torch.optim.AdamW(m.parameters(), .02)
                    return m, o, torch.optim.lr_scheduler.CosineAnnealingLR(o, STEPS)
                m, o, p = fresh()
                g, c = torch.Generator().manual_seed(s), []
                for i in range(STEPS):
                    if i == CUT and kind != "no stop":
                        w, so, sp = {k: v.clone() for k, v in m.state_dict().items()}, o.state_dict(), p.state_dict()
                        m2, o2, p2 = fresh(); m2.load_state_dict(w)
                        if kind in ("everything saved", "schedule forgotten"):
                            o2.load_state_dict(so)
                        if kind in ("everything saved", "optimiser forgotten"):
                            p2.load_state_dict(sp)
                        for q in o2.param_groups:            # what the schedule says is what counts
                            q["lr"] = p2.get_last_lr()[0]
                        m, o, p = m2, o2, p2
                    b = torch.randint(1200, (32,), generator=g)
                    o.zero_grad(); l = nn.functional.cross_entropy(m(TX[b]), TY[b]); l.backward(); o.step(); p.step()
                    if i % 10 == 9:
                        with torch.no_grad():
                            c.append(nn.functional.cross_entropy(m(VX), VY).item())
                cs.append(c); ac.append(right(m))
            res[family][kind] = {"curve": [r4(v) for v in np.median(cs, 0)], "right": r3(np.mean(ac)), "starts": [r3(a) for a in ac]}
            print(f"{family:5}{kind:22}", res[family][kind]["right"], "loss right after the cut", res[family][kind]["curve"][28:36], "at the end", res[family][kind]["curve"][-1], flush=True)
    facts["resume"] = res


# ---------------------------------------------------------------- fewer digits
def part_bits():
    "how many gradients vanish in 16-bit numbers, layer by layer, with and without a factor before the backward pass"
    res = {}
    torch.manual_seed(0)
    parts, d = [nn.Flatten()], 64
    for _ in range(12):
        parts += [nn.Linear(d, 64), nn.Sigmoid()]; d = 64
    m = nn.Sequential(*parts, nn.Linear(d, 10))
    nn.functional.cross_entropy(m(TX[:64]), TY[:64]).backward()
    G = [q.grad.detach().numpy() for n, q in m.named_parameters() if n.endswith("weight")]
    for scale in (1, 1024, 65536):
        res[f"times {scale}"] = [r3(np.mean((g * scale).astype("float16") == 0)) for g in G]
    res["in 32 bits"] = [r3(np.mean(g == 0)) for g in G]
    res["size"] = [r4(np.abs(g).mean()) for g in G]
    print(json.dumps(res))
    a = np.float16(1.0); k = 0
    while a + np.float16(0.0004) != a and k < 10:
        k += 1; a = a + np.float16(0.0004)
    res["added 1000 times 0.0004 to 1"] = {"16 bits": float(sum_up(np.float16)), "32 bits": r4(sum_up(np.float32)), "true": 1.4}
    print(res["added 1000 times 0.0004 to 1"])
    facts["bits"] = res


def sum_up(kind):
    v = kind(1.0)
    for _ in range(1000):
        v = kind(v + kind(0.0004))
    return v


def part_pile():
    "one batch of 64, or four piles of 16"
    res, x, y = {}, TX[:64], TY[:64]
    grad = lambda m: torch.cat([q.grad.flatten() for q in m.parameters()])
    for name, norm in (("plain", False), ("with batch norm", True)):
        a, b, c = net(0, 32, norm=norm), net(0, 32, norm=norm), net(0, 32, norm=norm)
        nn.functional.cross_entropy(a(x), y).backward()
        for i in range(4):
            (nn.functional.cross_entropy(b(x[i * 16:i * 16 + 16]), y[i * 16:i * 16 + 16]) / 4).backward()
            nn.functional.cross_entropy(c(x[i * 16:i * 16 + 16]), y[i * 16:i * 16 + 16]).backward()
        g = grad(a)
        res[name] = {"apart": r4((grad(b) - g).norm() / g.norm()), "without dividing": r4(grad(c).norm() / g.norm())}
        print(name, res[name], flush=True)
    facts["pile"] = res


# ---------------------------------------------------------------- somebody else's model
def part_prepare():
    res, S = {}, 5
    mean, sd = TX.mean(), TX.std()
    ways = {"as in training": lambda x: (x - mean) / sd, "not shifted and scaled": lambda x: x, "0 to 16 instead of 0 to 1": lambda x: (x * 16 - mean) / sd,
            "rows and columns swapped": lambda x: (x.transpose(1, 2) - mean) / sd, "dark and light swapped": lambda x: ((1 - x) - mean) / sd, "upside down": lambda x: (x.flip(1) - mean) / sd}
    acc = {k: [] for k in ways}
    for s in range(S):
        m, g = net(s, 64), torch.Generator().manual_seed(s)
        o = torch.optim.AdamW(m.parameters(), .003)
        for i in range(500):
            b = torch.randint(1200, (32,), generator=g)
            o.zero_grad(); nn.functional.cross_entropy(m(ways["as in training"](TX[b])), TY[b]).backward(); o.step()
        for k, f in ways.items():
            acc[k].append(right(m, f(VX)))
    for k in ways:
        res[k] = {"mean": r3(np.mean(acc[k])), "starts": [r3(a) for a in acc[k]]}
        print(f"{k:28}", res[k], flush=True)
    facts["prepare"] = res


# ---------------------------------------------------------------- fewer weights, fewer bits
def part_trim():
    S, SHARES, res = 5, [0, .2, .4, .5, .6, .7, .8, .9, .95, .98], {}
    base = [train(net(s, 64, layers=2), s, 800) for s in range(S)]
    keepw = [{k: v.clone() for k, v in m.state_dict().items()} for m in base]
    weights = lambda m: [q for q in m.parameters() if q.dim() == 2]

    def cut(m, share, how, g):
        w = weights(m)
        score = torch.cat([(q.detach().abs() if how == "smallest" else torch.rand(q.shape, generator=g)).flatten() for q in w])
        k = int(share * len(score)); t = score.sort().values[k - 1] if k else -1.
        out, i = [], 0
        for q in w:
            mask = (score[i:i + q.numel()] > t).view_as(q); i += q.numel()
            with torch.no_grad():
                q.mul_(mask)
            out.append(mask)
        return out
    rows = {k: [] for k in ("smallest", "at random", "smallest, trained on")}
    for share in SHARES:
        acc = {k: [] for k in rows}
        for s, m in enumerate(base):
            for how in rows:
                m.load_state_dict(keepw[s]); g = torch.Generator().manual_seed(s)
                mask = cut(m, share, "at random" if how == "at random" else "smallest", g)
                if how.endswith("trained on"):
                    o = torch.optim.AdamW(m.parameters(), .001)
                    for i in range(200):
                        b = torch.randint(1200, (32,), generator=g)
                        o.zero_grad(); nn.functional.cross_entropy(m(TX[b]), TY[b]).backward(); o.step()
                        with torch.no_grad():
                            [q.mul_(k) for q, k in zip(weights(m), mask)]
                acc[how].append(right(m))
        for how in rows:
            rows[how].append(r3(np.mean(acc[how])))
        print(share, {k: v[-1] for k, v in rows.items()}, flush=True)
    res["shares"], res["cut"] = SHARES, rows
    res["bits"] = {}
    for bits in (8, 6, 4, 3, 2):
        acc = []
        for s, m in enumerate(base):
            m.load_state_dict(keepw[s])
            for q in weights(m):
                top = 2 ** (bits - 1) - 1; step = q.detach().abs().max() / top
                with torch.no_grad():
                    q.copy_(torch.round(q / step).clamp(-top, top) * step)
            acc.append(right(m))
        res["bits"][str(bits)] = r3(np.mean(acc))
    res["weights"] = sum(q.numel() for q in weights(base[0]))
    print(res["bits"], res["weights"])
    facts["trim"] = res


# ---------------------------------------------------------------- a clock on it
def part_serve():
    m, res = net(0, 512, layers=3).eval(), {"sizes": [1, 2, 4, 8, 16, 32, 64, 128, 256, 512], "ms": []}
    with torch.no_grad():
        for n in res["sizes"]:
            x, t = torch.rand(n, 8, 8), []
            for _ in range(200):
                a = time.perf_counter(); m(x); t.append(time.perf_counter() - a)
            res["ms"].append(r4(np.median(t[50:]) * 1000))
    a = torch.rand(400, 400)
    t = time.perf_counter(); [a @ a for _ in range(20)]; res["matrix, ms"] = r4((time.perf_counter() - t) / 20 * 1000)
    b = a.numpy().tolist(); n = 60
    t = time.perf_counter(); [[sum(b[i][k] * b[k][j] for k in range(n)) for j in range(n)] for i in range(n)]
    res["the same with loops, ms"] = r4((time.perf_counter() - t) * (400 / n) ** 3 * 1000)
    print(res)
    facts["serve"] = res


# ---------------------------------------------------------------- what a module knows about
def part_known():
    class Net(nn.Module):
        def __init__(s):
            super().__init__()
            s.layer = nn.Linear(4, 3)                       # 15 weights
            s.in_a_list = [nn.Linear(4, 3)]
            s.in_a_module_list = nn.ModuleList([nn.Linear(4, 3)])
            s.plain_tensor = torch.zeros(15)
            s.parameter = nn.Parameter(torch.zeros(15))
            s.register_buffer("buffer", torch.zeros(15))
    m = Net()
    p, st = [n for n, _ in m.named_parameters()], list(m.state_dict())
    res = {k: {"learns": any(n.startswith(k) for n in p), "saved": any(n.startswith(k) for n in st)} for k in ("layer", "in_a_list", "in_a_module_list", "plain_tensor", "parameter", "buffer")}
    print(res)
    facts["known"] = res


# ---------------------------------------------------------------- what is kept for the way back
class Block(nn.Module):
    def __init__(s, d, h):
        super().__init__()
        s.n1, s.n2, s.qkv, s.out, s.up, s.down, s.h = nn.LayerNorm(d), nn.LayerNorm(d), nn.Linear(d, 3 * d), nn.Linear(d, d), nn.Linear(d, 4 * d), nn.Linear(4 * d, d), h

    def forward(s, x):
        B, T, d = x.shape
        q, k, v = [y.view(B, T, s.h, d // s.h).transpose(1, 2) for y in s.qkv(s.n1(x)).chunk(3, -1)]
        x = x + s.out(nn.functional.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).reshape(B, T, d))
        return x + s.down(nn.functional.gelu(s.up(s.n2(x))))


def part_kept():
    "bytes that autograd holds on to, without the weights, as a number of vectors for each word and layer"
    from torch.utils.checkpoint import checkpoint
    res, d, T, B = {}, 128, 64, 4
    for L in (2, 4, 8):
        m = nn.Sequential(*[Block(d, 4) for _ in range(L)])
        own, seen = {q.untyped_storage().data_ptr() for q in m.parameters()}, {}

        def pack(t):
            if t.untyped_storage().data_ptr() not in own:
                seen[t.untyped_storage().data_ptr()] = t.untyped_storage().nbytes()
            return t
        with torch.autograd.graph.saved_tensors_hooks(pack, lambda t: t):
            y = m(torch.rand(B, T, d, requires_grad=True))
        res[str(L)] = r3(sum(seen.values()) / (B * T * d * 4 * L))
    print("vectors for each word and layer", res)
    facts["kept"] = {"vectors": res}


TIMED = {"serve"}


def main():
    parts = {k[5:]: f for k, f in globals().items() if k.startswith("part_")}
    check, names = "--check" in sys.argv, [a for a in sys.argv[1:] if not a.startswith("-")] or list(parts)
    old, bad = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}, 0
    for n in names:
        t = time.time(); parts[n](); print(f"{n}: {time.time() - t:.0f} s", flush=True)
        if check:
            if n not in TIMED and json.loads(json.dumps(facts[n])) != old.get(n):
                bad += 1; print("DIFFERENT from the file:", n)
        else:
            old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
            old[n] = facts[n]
            tmp = OUT.with_suffix(".tmp"); tmp.write_text(json.dumps(old, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n"); os.replace(tmp, OUT)
    return bad


if __name__ == "__main__":
    raise SystemExit(main())
