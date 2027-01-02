"""Every number behind the "Attention & transformers" track.

    python scripts/attn_cases.py agree heads     # run these parts and store their numbers
    python scripts/attn_cases.py --check order   # run them and compare with what is stored

They write src/data/attnFacts.json, and the small trained networks of the labs go to src/data/attnNets.json. Processor
only, three threads. As in seq_cases.py, many networks train side by side in one stack of matrices.
"""
import sys

import seq_cases as sc
from seq_cases import *
from seq_tasks import pack, rounded, number_data, english, french, EV, FV

sc.OUT, sc.NETS = ROOT / "src" / "data" / "attnFacts.json", ROOT / "src" / "data" / "attnNets.json"


class Att:
    """M small transformers side by side. pos: none, learned, waves, slope (a fixed fall with distance) or turn (rotary).
    ff: size of the second half of a block, 0 to leave it out. norm: pre, post or None"""

    def __init__(s, M, vin, d, vout, seeds, layers=1, heads=1, pos="learned", longest=160, ff=2, skip=True, norm="pre", scale=True, causal=True, size=1.):
        s.M, s.d, s.L, s.H, s.pos, s.ff, s.skip, s.norm, s.scale, s.causal = M, d, layers, heads, pos, ff, skip, norm, scale, causal
        g = [torch.Generator().manual_seed(int(q)) for q in seeds]
        n = lambda a, b, sd: torch.stack([torch.randn(a, b, generator=q) * sd for q in g])
        w = 1 / math.sqrt(d) * size
        s.p = {}
        if vin:
            s.p["E"] = n(vin, d, .5)
        if pos == "learned":
            s.p["P"] = n(longest, d, .1)
        for l in range(layers):
            for k in "QKVO":
                s.p[f"{k}{l}"] = n(d, d, w)
            if ff:
                s.p[f"A{l}"], s.p[f"a{l}"], s.p[f"B{l}"], s.p[f"e{l}"] = n(d, ff * d, w), torch.zeros(M, 1, ff * d), n(ff * d, d, 1 / math.sqrt(ff * d) * size), torch.zeros(M, 1, d)
            if norm:
                for k in ("g", "h"):
                    s.p[f"{k}{l}"] = torch.ones(M, 1, d)
        if norm == "pre":
            s.p["g"] = torch.ones(M, 1, d)
        s.p["out"], s.p["c"] = n(d, vout, w), torch.zeros(M, 1, vout)
        s.p = {a: b.requires_grad_() for a, b in s.p.items()}

    def size(s):
        return sum(q[0].numel() for q in s.p.values())

    def ln(s, x, g):
        g = s.p[g][:, None] if x.dim() == 4 else s.p[g]
        return (x - x.mean(-1, keepdim=True)) / (x.var(-1, unbiased=False, keepdim=True) + 1e-5).sqrt() * g

    def places(s, T, device=None):
        t = torch.arange(T, dtype=torch.float32)[:, None]
        f = torch.exp(-math.log(1000.) * torch.arange(0, s.d, 2) / s.d)
        out = torch.zeros(T, s.d)
        out[:, 0::2], out[:, 1::2] = torch.sin(t * f), torch.cos(t * f)
        return out

    def turn(s, x):
        "x [M, B, H, T, dh]: pairs of numbers are turned by an angle that grows with the place"
        T, dh = x.shape[-2:]
        a = torch.arange(T, dtype=torch.float32)[:, None] * torch.exp(-math.log(1000.) * torch.arange(0, dh, 2) / dh)
        c, q = torch.cos(a), torch.sin(a)
        u, v = x[..., 0::2], x[..., 1::2]
        return torch.stack([u * c - v * q, u * q + v * c], -1).flatten(-2)

    def look(s, l, x, mem=None, keep=None, mask=None):
        "one round of looking back; keep collects the weights"
        M, B, T, d = x.shape
        m = x if mem is None else mem
        cut = lambda y: y.view(M, B, y.shape[2], s.H, d // s.H).transpose(2, 3)
        q, k, v = cut(x @ s.p[f"Q{l}"][:, None]), cut(m @ s.p[f"K{l}"][:, None]), cut(m @ s.p[f"V{l}"][:, None])
        if s.pos == "turn" and mem is None:
            q, k = s.turn(q), s.turn(k)
        z = q @ k.transpose(-1, -2)
        if s.scale:
            z = z / math.sqrt(d // s.H)
        S = m.shape[2]
        if s.pos == "slope" and mem is None:
            far = (torch.arange(T)[:, None] - torch.arange(S)[None]).abs().float()
            z = z - far * torch.tensor([2. ** -(2 + 2 * h) for h in range(s.H)])[:, None, None]
        if mem is None and s.causal:
            z = z.masked_fill(torch.triu(torch.ones(T, S, dtype=torch.bool), 1), -1e9)
        if mask is not None:
            z = z.masked_fill(~mask[None, :, None, None, :], -1e9)
        a = torch.softmax(z, -1)
        if keep is not None:
            keep.append(a.detach())
        return (a @ v).transpose(2, 3).reshape(M, B, T, d) @ s.p[f"O{l}"][:, None]

    def second(s, l, x):
        h = torch.relu(x @ s.p[f"A{l}"][:, None] + s.p[f"a{l}"][:, None])
        return h @ s.p[f"B{l}"][:, None] + s.p[f"e{l}"][:, None]

    def add(s, l, k, x, f):
        if s.norm == "pre":
            y = f(s.ln(x, f"{k}{l}"))
            return x + y if s.skip else y
        y = x + f(x) if s.skip else f(x)
        return s.ln(y, f"{k}{l}") if s.norm == "post" else y

    def body(s, v, keep=None, mask=None, start=0):
        T = v.shape[2]
        if s.pos == "learned":
            v = v + s.p["P"][:, None, start:start + T]
        elif s.pos == "waves":
            v = v + s.places(T) * .5
        for l in range(s.L):
            v = s.add(l, "g", v, lambda x: s.look(l, x, keep=keep, mask=mask))
            if s.ff:
                v = s.add(l, "h", v, lambda x: s.second(l, x))
        return s.ln(v, "g") if s.norm == "pre" else v

    def embed(s, x):
        return s.p["E"][:, x]

    def out(s, h):
        return h @ (s.p["out"][:, None] if h.dim() == 4 else s.p["out"]) + (s.p["c"][:, None] if h.dim() == 4 else s.p["c"])


def grid(lrs, S):
    return [s for _ in lrs for s in range(S)], [l for l in lrs for _ in range(S)]


def sides(acc, lrs, S):
    "acc [M]: the best step size, its mean and its starts"
    a = np.asarray(acc).reshape(len(lrs), S)
    j = int(a.mean(1).argmax())
    return {"lr": lrs[j], "mean": r3(a[j].mean()), "starts": [r3(v) for v in a[j]]}


def verbs(net, k, n=500, seed=900):
    X, v, m = sentences(np.random.default_rng(seed + k), n, [k])
    with torch.no_grad():
        h = net.body(net.embed(X[:, :-1]))
        z = net.out(h[:, torch.arange(n), v - 1])
        p = z[..., 1] > z[..., 0] if z.shape[-1] == 2 else torch.softmax(z, -1)[..., MANY].sum(-1) > torch.softmax(z, -1)[..., ONE].sum(-1)
        return (p == (m == 1)).float().mean(1).numpy()


# ---------------------------------------------------------------- the biggest weight, with and without the root
def part_root():
    g = torch.Generator().manual_seed(0)
    res = {}
    for d in (4, 16, 64, 256, 1024):
        q, k = torch.randn(4000, 1, d, generator=g), torch.randn(4000, 16, d, generator=g)
        z = (q @ k.transpose(1, 2))[:, 0]
        row = [float(z.std())]
        for s in (1., math.sqrt(d)):
            a = torch.softmax(z / s, -1)
            row += [float(a.max(-1).values.mean()), float((a * (1 - a)).mean())]
        res[str(d)] = [r3(row[0]), r3(row[1]), float("%.3g" % row[2]), r3(row[3]), float("%.3g" % row[4])]
        print(d, res[str(d)], flush=True)
    # does it matter for learning? the sentences, one head, with and without
    lrs, S, STEPS = (.001, .003, .01), 5, 800
    seeds, rate = grid(lrs, S)
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(120)]
    for d in (16, 64, 256):
        for scale in (True, False):
            net = Att(len(seeds), len(VOCAB), d, 2, seeds, ff=0, scale=scale, size=math.sqrt(d) / 4)
            opt, rg = Adam(list(net.p.values()), rate, STEPS), np.random.default_rng(1)
            for i in range(STEPS):
                X, v, m = pool[rg.integers(len(pool))]
                h = net.body(net.embed(X[:, :-1]))
                opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
            res[f"{'with' if scale else 'without'} {d}"] = sides(verbs(net, 6), lrs, S)
            print(d, scale, res[f"{'with' if scale else 'without'} {d}"], flush=True)
    facts["root"] = res


# ---------------------------------------------------------------- the sentences of the last track
def part_agree():
    KS, STEPS, lrs, S = [0, 1, 2, 4, 6, 8, 12], 2500, (.002, .005, .01), 5
    seeds, rate = grid(lrs, S)
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]
    res = {"ks": KS, "steps": STEPS}
    for mode in ("verb", "all"):
        t0 = time.time()
        net = Att(len(seeds), len(VOCAB), 32, len(VOCAB), seeds)
        opt, rg, curve = Adam(list(net.p.values()), rate, STEPS), np.random.default_rng(1), []
        for i in range(STEPS):
            X, v, m = pool[rg.integers(len(pool))]
            h = net.body(net.embed(X[:, :-1]))
            r = torch.arange(len(X))
            opt.step((ce(net.out(h[:, r, v - 1]), X[r, v]) if mode == "verb" else ce(net.out(h), X[:, 1:], (X[:, 1:] > 0).float())).sum())
            if (i + 1) % 250 == 0:
                curve.append(verbs(net, 4).reshape(len(lrs), S))
        acc = np.stack([verbs(net, k).reshape(len(lrs), S) for k in KS], -1)
        j = int(np.argmax(acc[..., :6].mean((1, 2))))
        res[mode] = {"lr": lrs[j], "mean": [r3(a) for a in acc[j].mean(0)], "low": [r3(a) for a in acc[j].min(0)], "curve": [r3(c[j].mean()) for c in curve], "size": net.size(), "starts": int((acc[j][:, 3] > .95).sum())}
        print(mode, res[mode], "%.0fs" % (time.time() - t0), flush=True)
    facts["agree"] = res


# ---------------------------------------------------------------- order: which way of marking places, and how far does it carry?
def part_order():
    KS, STEPS, lrs, S = [0, 1, 2, 4, 8, 12, 16, 24], 1500, (.002, .005, .01), 5
    seeds, rate = grid(lrs, S)
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]
    res = {"ks": KS, "steps": STEPS}
    for pos in ("none", "learned", "waves", "slope", "turn"):
        for L in (1, 2):
            t0 = time.time()
            net = Att(len(seeds), len(VOCAB), 32, 2, seeds, layers=L, heads=2, pos=pos, causal=pos != "none")
            opt, rg = Adam(list(net.p.values()), rate, STEPS), np.random.default_rng(1)
            for i in range(STEPS):
                X, v, m = pool[rg.integers(len(pool))]
                x = X[:, :-1]
                mask = (torch.arange(x.shape[1])[None] < v[:, None]) if pos == "none" else None
                h = net.body(net.embed(x), mask=mask)
                opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
            acc = []
            for k in KS:
                X, v, m = sentences(np.random.default_rng(900 + k), 500, [k])
                x = X[:, :-1]
                with torch.no_grad():
                    h = net.body(net.embed(x), mask=(torch.arange(x.shape[1])[None] < v[:, None]) if pos == "none" else None)
                    acc.append((net.out(h[:, torch.arange(500), v - 1]).argmax(-1) == m).float().mean(1).numpy().reshape(len(lrs), S))
            acc = np.stack(acc, -1)
            j = int(np.argmax(acc[..., :5].mean((1, 2))))
            res[f"{pos} {L}"] = {"lr": lrs[j], "mean": [r3(a) for a in acc[j].mean(0)], "low": [r3(a) for a in acc[j].min(0)]}
            print(pos, L, res[f"{pos} {L}"], "%.0fs" % (time.time() - t0), flush=True)
    # shuffling the words changes nothing without marks
    net = Att(1, len(VOCAB), 32, 2, [0], pos="none", causal=False)
    X, v, m = sentences(np.random.default_rng(3), 1, [4])
    p = torch.randperm(X.shape[1], generator=torch.Generator().manual_seed(1))
    with torch.no_grad():
        a, b = net.body(net.embed(X)), net.body(net.embed(X[:, p]))
    res["shuffle"] = float("%.1g" % (a[:, :, p] - b).abs().max())
    print("shuffle", res["shuffle"])
    facts["order"] = res


def part_front():
    "the subject no longer stands at a fixed place: up to 12 other words come before the sentence. And what if more do?"
    STEPS, S, lr, FRONT = 1500, 5, .002, [0, 12, 24, 48, 96]
    fill = [i for i, w in enumerate(VOCAB) if w in ("near", "behind", "with", "under")]

    def before(rng, k, n, gaps):
        X, v, m = sentences(rng, n, gaps)
        x = X[:, :-1]
        return torch.cat([torch.tensor(rng.choice(fill, (n, k))), x], 1), v + k, m
    rg = np.random.default_rng(77)
    pool = [before(np.random.default_rng(6000 + i), int(rg.integers(0, 13)), 64, range(5)) for i in range(200)]
    res = {"words before": FRONT, "trained up to": 12}
    for pos in ("learned", "waves", "slope", "turn"):
        t0 = time.time()
        net = Att(S, len(VOCAB), 32, 2, range(S), layers=2, heads=2, pos=pos)
        opt, rg = Adam(list(net.p.values()), [lr] * S, STEPS), np.random.default_rng(1)
        for i in range(STEPS):
            x, v, m = pool[rg.integers(len(pool))]
            h = net.body(net.embed(x))
            opt.step(ce(net.out(h[:, torch.arange(len(x)), v - 1]), m).sum())
        acc = []
        for k in FRONT:
            x, v, m = before(np.random.default_rng(800 + k), k, 500, [2])
            with torch.no_grad():
                acc.append((net.out(net.body(net.embed(x))[:, torch.arange(500), v - 1]).argmax(-1) == m).float().mean(1).numpy())
        acc = np.stack(acc, -1)
        res[pos] = {"mean": [r3(a) for a in acc.mean(0)], "low": [r3(a) for a in acc.min(0)]}
        print(pos, res[pos], "%.0fs" % (time.time() - t0), flush=True)
    facts["front"] = res


# ---------------------------------------------------------------- comparing two looked-up things: heads, and the second half
def compare(n, g, items=6):
    "six names with a number each, then a question about two names: is the first one's number larger?"
    name = torch.stack([torch.randperm(8, generator=g)[:items] for _ in range(n)])
    num = torch.stack([torch.randperm(10, generator=g)[:items] for _ in range(n)])
    ab = torch.stack([torch.randperm(items, generator=g)[:2] for _ in range(n)])
    r = torch.arange(n)
    return name, num, name[r, ab[:, 0]], name[r, ab[:, 1]], (num[r, ab[:, 0]] > num[r, ab[:, 1]]).long(), (num[r, ab[:, 0]] % 2 == num[r, ab[:, 1]] % 2).long()


def part_heads():
    STEPS, lrs, S = 2000, (.002, .005, .01), 5
    seeds, rate = grid(lrs, S)
    res = {"steps": STEPS}
    for task in ("larger", "same kind"):
        for H, ff in ((1, 0), (2, 0), (4, 0), (1, 2), (2, 2), (4, 2), (8, 2)):
            t0 = time.time()
            net = Att(len(seeds), 8 + 10 + 16, 32, 2, seeds, heads=H, pos="none", ff=ff, causal=False)
            opt = Adam(list(net.p.values()), rate, STEPS)
            g = torch.Generator().manual_seed(5)
            def run(n, g):
                name, num, a, b, big, same = compare(n, g)
                E = net.p["E"]
                v = torch.cat([E[:, name] + E[:, 8 + num], (E[:, 18 + a] + E[:, 26 + b])[:, :, None]], 2)
                return net.out(net.body(v)[:, :, -1]), big if task == "larger" else same
            for i in range(STEPS):
                z, y = run(64, g)
                opt.step(ce(z, y).sum())
            with torch.no_grad():
                z, y = run(4000, torch.Generator().manual_seed(77))
                q = sides((z.argmax(-1) == y).float().mean(1).numpy(), lrs, S)
            q["size"] = net.size()
            res[f"{task} {H} {ff}"] = q
            print(task, "heads", H, "ff", ff, q, "%.0fs" % (time.time() - t0), flush=True)
    facts["heads"] = res


def part_kind():
    "only two numbers and a question mark: nothing to search for, only to combine. With and without the second half of the block"
    STEPS, lrs, S = 3000, (.002, .005, .01), 5
    seeds, rate = grid(lrs, S)
    res = {"steps": STEPS}
    for task in ("larger", "same kind"):
        for norm in ("pre", None):
            for ff in (0, 2):
                t0 = time.time()
                net = Att(len(seeds), 11, 32, 2, seeds, heads=2, pos="learned", longest=3, ff=ff, causal=False, norm=norm)
                opt, g = Adam(list(net.p.values()), rate, STEPS), torch.Generator().manual_seed(5)
                ab = torch.cartesian_prod(torch.arange(10), torch.arange(10))
                ab = ab[ab[:, 0] != ab[:, 1]]

                def run(q):
                    y = (q[:, 0] > q[:, 1]).long() if task == "larger" else (q[:, 0] % 2 == q[:, 1] % 2).long()
                    return net.out(net.body(net.embed(torch.cat([q, torch.full((len(q), 1), 10)], 1)))[:, :, -1]), y
                for i in range(STEPS):
                    z, y = run(ab[torch.randint(len(ab), (64,), generator=g)])
                    opt.step(ce(z, y).sum())
                with torch.no_grad():
                    z, y = run(ab)
                    q = sides((z.argmax(-1) == y).float().mean(1).numpy(), lrs, S)
                q["size"] = net.size()
                res[f"{task} {ff}" + ("" if norm else " no norm")] = q
                print(task, "ff", ff, "norm", norm, q, "%.0fs" % (time.time() - t0), flush=True)
    facts["kind"] = res


# ---------------------------------------------------------------- depth: skips, norms, and where the norm stands
def part_depth():
    STEPS, lrs, S = 800, (.0005, .002, .005), 3
    seeds, rate = grid(lrs, S)
    pool = [sentences(np.random.default_rng(5000 + i), 48, range(5)) for i in range(120)]
    res = {"steps": STEPS}
    for L in (1, 2, 4, 8):
        for name, skip, norm in (("both, before", True, "pre"), ("both, after", True, "post"), ("only skips", True, None), ("only norms", False, "pre"), ("neither", False, None)):
            t0 = time.time()
            net = Att(len(seeds), len(VOCAB), 32, 2, seeds, layers=L, heads=2, skip=skip, norm=norm)
            opt, rg = Adam(list(net.p.values()), rate, STEPS), np.random.default_rng(1)
            for i in range(STEPS):
                X, v, m = pool[rg.integers(len(pool))]
                h = net.body(net.embed(X[:, :-1]))
                opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
            res[f"{L} {name}"] = sides(np.nan_to_num(verbs(net, 4)), lrs, S)
            print(L, name, res[f"{L} {name}"], "%.0fs" % (time.time() - t0), flush=True)
    facts["depth"] = res


def part_deep():
    "the same again at 8 and 16 blocks, but every step size is kept: not only the best one counts, but how many work"
    STEPS, lrs, S = 800, (.0002, .0007, .0025, .008), 3
    seeds, rate = grid(lrs, S)
    pool = [sentences(np.random.default_rng(5000 + i), 48, range(5)) for i in range(120)]
    res = {"steps": STEPS, "step sizes": list(lrs)}
    for L in (8, 16):
        for name, skip, norm in (("both, before", True, "pre"), ("both, after", True, "post"), ("only skips", True, None), ("only norms", False, "pre"), ("neither", False, None)):
            t0 = time.time()
            net = Att(len(seeds), len(VOCAB), 32, 2, seeds, layers=L, heads=2, skip=skip, norm=norm)
            opt, rg = Adam(list(net.p.values()), rate, STEPS), np.random.default_rng(1)
            for i in range(STEPS):
                X, v, m = pool[rg.integers(len(pool))]
                h = net.body(net.embed(X[:, :-1]))
                opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
            a = np.nan_to_num(verbs(net, 4)).reshape(len(lrs), S)
            res[f"{L} {name}"] = [[r3(q) for q in r] for r in a]
            print(L, name, res[f"{L} {name}"], "%.0fs" % (time.time() - t0), flush=True)
    facts["deep"] = res


# ---------------------------------------------------------------- copying a list with nothing in between
def part_copy():
    "the squeeze of the last track, with a writer that may look back at all states of the reader"
    from seq_tasks import Pair
    LS, STEPS, M = [2, 4, 8, 12, 16, 20], 1500, 3
    res = {"lengths": LS, "steps": STEPS}
    for d in (32, 64):
        t0 = time.time()
        net = Pair(M, d, range(M), 12, 12, emb=16)
        g0 = [torch.Generator().manual_seed(90 + m) for m in range(M)]
        n = lambda a, b: (torch.stack([torch.randn(a, b, generator=q) for q in g0]) / math.sqrt(a)).requires_grad_()
        Q, K, O, c = n(d, d), n(d, d), n(2 * d, 12), torch.zeros(M, 1, 12, requires_grad=True)
        opt = Adam(net.params() + [Q, K, O, c], [.006] * M, STEPS)
        g = torch.Generator().manual_seed(5)
        def lists(B, L):
            q = torch.randint(2, 12, (B, L), generator=g)
            return q, torch.cat([torch.ones(B, 1, dtype=torch.long), q], 1)
        def write(x, y=None, L=None, keep=None):
            H = net.a.states(net.a.embed(x))
            keys, h, w, out = H @ K[:, None], (H[:, :, -1],), torch.ones(M, len(x), dtype=torch.long), []
            for t in range(L or y.shape[1] - 1):
                h = net.b.cell(0, net.b.embed(w[..., None])[:, :, 0], h)
                a = torch.softmax((keys @ (h[0] @ Q)[..., None])[..., 0] / math.sqrt(d), -1)
                if keep is not None:
                    keep.append(a.detach())
                z = torch.cat([h[0], (a[..., None] * H).sum(2)], -1) @ O + c
                out.append(z)
                w = y[:, t + 1].expand(M, -1) if y is not None else z.argmax(-1)
            return torch.stack(out, 2)
        for i in range(STEPS):
            L = int(torch.randint(1, 17, (1,), generator=g))
            x, y = lists(48, L)
            opt.step(ce(write(x, y), x).sum())
        row = []
        with torch.no_grad():
            for L in LS:
                x, y = lists(400, L)
                row.append(r3((write(x, L=L).argmax(-1) == x).float().mean()))
            keep = []
            x, y = lists(1, 8)
            write(x, L=8, keep=keep)
            res[f"map {d}"] = [[r3(v) for v in a[0, 0]] for a in keep]
            res[f"list {d}"] = [int(v) - 2 for v in x[0]]
        res[str(d)] = row
        print(d, row, "%.0fs" % (time.time() - t0), flush=True)
    facts["copy"] = res


# ---------------------------------------------------------------- what a map of weights can't tell
def part_maps():
    "ten networks that are all right: do they look at the same words? And what if the weights are shuffled?"
    STEPS, M, k = 1500, 10, 3
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]
    res = {}
    for name, heads, layers in (("1 layer", 1, 1), ("2 layers", 1, 2)):
        net = Att(M, len(VOCAB), 32, 2, range(M), heads=heads, layers=layers)
        opt, rg = Adam(list(net.p.values()), [.005] * M, STEPS), np.random.default_rng(1)
        for i in range(STEPS):
            X, v, m = pool[rg.integers(len(pool))]
            h = net.body(net.embed(X[:, :-1]))
            opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
        X, v, m = sentences(np.random.default_rng(5), 400, [k])
        q = X[:, 0] == 1                                    # those that begin with "the": the subject is word 1
        X, v, m = X[q], v[q], m[q]
        keep = []
        with torch.no_grad():
            h = net.body(net.embed(X[:, :-1]), keep=keep)
            ok = (net.out(h[:, torch.arange(len(X)), v - 1]).argmax(-1) == m).float().mean(1)
        a = torch.stack([w[:, :, 0, int(v[0]) - 1, :int(v[0])].mean(1) for w in keep], 1)          # [M, layer, words]
        res[name] = {"right": [r3(o) for o in ok], "maps": [[[r3(w) for w in l] for l in net_] for net_ in a], "words": [VOCAB[i] for i in X[0, :int(v[0])].tolist()]}
        print(name, res[name]["right"], [[int(np.argmax(l)) for l in net_] for net_ in a], [[r3(max(l)) for l in net_] for net_ in a], flush=True)
    facts["maps"] = res


def part_via():
    "the ten networks with two layers again: what did the words that layer 2 looks at pick up in layer 1, and what if one word is closed to the last look?"
    STEPS, M, k = 1500, 10, 3
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]

    class Closed(Att):
        shut = None                                         # (layer, word that the last word may not look at)

        def look(s, l, x, mem=None, keep=None, mask=None):
            if s.shut and l == s.shut[0]:
                full, last = super().look(l, x, keep=keep), s.shut[2]
                keepers = torch.ones(x.shape[1], x.shape[2], dtype=torch.bool)
                keepers[:, s.shut[1]] = False
                full = full.clone()
                full[:, :, last] = super().look(l, x, mask=keepers)[:, :, last]
                return full
            return super().look(l, x, mem, keep, mask)
    net = Closed(M, len(VOCAB), 32, 2, range(M), heads=1, layers=2)
    opt, rg = Adam(list(net.p.values()), [.005] * M, STEPS), np.random.default_rng(1)
    for i in range(STEPS):
        X, v, m = pool[rg.integers(len(pool))]
        h = net.body(net.embed(X[:, :-1]))
        opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
    X, v, m = sentences(np.random.default_rng(5), 400, [k])
    q = X[:, 0] == 1
    X, v, m = X[q], v[q], m[q]
    n = int(v[0])

    def right(shut=None):
        net.shut = shut
        with torch.no_grad():
            h = net.body(net.embed(X[:, :-1]))
            return [r3(o) for o in (net.out(h[:, torch.arange(len(X)), v - 1]).argmax(-1) == m).float().mean(1)]
    keep = []
    with torch.no_grad():
        net.body(net.embed(X[:, :-1]), keep=keep)
    rows = keep[0][:, :, 0, :n, :n].mean(1)                 # layer 1: every word's look [M, asker, asked]
    facts["via"] = {"right": right(), "subject from": [[r3(w) for w in r[:, 1]] for r in rows],
                    "shut 1": [right((0, i, n - 1)) for i in range(n - 1)], "shut 2": [right((1, i, n - 1)) for i in range(n - 1)]}
    print("open", facts["via"]["right"])
    for j in range(M):
        print(j, "subject's share in layer 1, by asking word", facts["via"]["subject from"][j], "| closed in layer 1:", [r[j] for r in facts["via"]["shut 1"]], "| closed in layer 2:", [r[j] for r in facts["via"]["shut 2"]], flush=True)


# ---------------------------------------------------------------- small networks for the labs
def part_live():
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]
    res = {}
    for name, heads, layers, d, M in (("one", 1, 1, 16, 5), ("two", 2, 2, 24, 5)):
        net = Att(M, len(VOCAB), d, len(VOCAB), range(M), heads=heads, layers=layers, longest=64)
        STEPS = 2500
        opt, rg = Adam(list(net.p.values()), [.006] * M, STEPS), np.random.default_rng(1)
        for i in range(STEPS):
            X, v, m = pool[rg.integers(len(pool))]
            h = net.body(net.embed(X[:, :-1]))
            opt.step(ce(net.out(h), X[:, 1:], (X[:, 1:] > 0).float()).sum())
        rounded(net)
        acc = np.stack([verbs(net, k) for k in range(9)], 1)
        j = int(np.argsort(acc.mean(1))[M // 2])
        nets[name] = pack(net, j) | {"heads": heads, "layers": layers}
        res[name] = {"acc": [r3(a) for a in acc[j]], "size": net.size()}
        print(name, res[name], [r3(a) for a in acc.mean(1)], flush=True)
    nets["vocab"] = VOCAB
    facts["live"] = res


# ---------------------------------------------------------------- numbers from English to French, with a small transformer
class Former:
    "a reader that sees everything and a writer that sees what it has written and looks across at the reader"

    def __init__(s, M, d, seeds, heads=2, layers=1):
        s.M = M
        s.a = Att(M, len(EV), d, 1, seeds, layers=layers, heads=heads, causal=False, longest=16)
        s.b = Att(M, len(FV), d, len(FV), [q + 50 for q in seeds], layers=layers, heads=heads, longest=20)
        g = [torch.Generator().manual_seed(int(q) + 90) for q in seeds]
        n = lambda: torch.stack([torch.randn(d, d, generator=q) / math.sqrt(d) for q in g]).requires_grad_()
        s.x = {f"{k}{l}": n() for l in range(layers) for k in "QKVO"} | {f"x{l}": torch.ones(M, 1, d, requires_grad=True) for l in range(layers)}

    def params(s):
        return [q for k, q in s.a.p.items() if k not in ("out", "c")] + list(s.b.p.values()) + list(s.x.values())

    def size(s):
        return sum(q[0].numel() for q in s.params())

    def read(s, x):
        return s.a.body(s.a.embed(x), mask=x > 0)

    def write(s, y, H, mask, keep=None):
        "y [M, batch, time] or [batch, time]; the scores for the next word at every place"
        b = s.b
        v = b.embed(y) if y.dim() == 2 else torch.stack([b.p["E"][m][y[m]] for m in range(s.M)])
        v = v + b.p["P"][:, None, :v.shape[2]]
        for l in range(b.L):
            v = b.add(l, "g", v, lambda q: b.look(l, q))
            v = v + s.across(l, b.ln(v, f"g{l}"), H, mask, keep)
            v = b.add(l, "h", v, lambda q: b.second(l, q))
        return b.out(b.ln(v, "g"))

    def across(s, l, x, H, mask, keep):
        M, B, T, d = x.shape
        h, dh = s.b.H, d // s.b.H
        cut = lambda y: y.view(M, B, y.shape[2], h, dh).transpose(2, 3)
        q, k, v = cut(x @ s.x[f"Q{l}"][:, None]), cut(H @ s.x[f"K{l}"][:, None]), cut(H @ s.x[f"V{l}"][:, None])
        a = torch.softmax((q @ k.transpose(-1, -2) / math.sqrt(dh)).masked_fill(~mask[None, :, None, None, :], -1e9), -1)
        if keep is not None:
            keep.append(a.detach())
        return (a @ v).transpose(2, 3).reshape(M, B, T, d) @ s.x[f"O{l}"][:, None]


def part_across():
    tr, te, (X, n, Y), (Xt, nt, Yt) = number_data()
    M, STEPS = 5, 2400
    res = {}
    for name, d, layers in (("one block", 48, 1), ("two blocks", 40, 2)):
        t0 = time.time()
        net = Former(M, d, range(M), layers=layers)
        opt, rg, curve = Adam(net.params(), [.004] * M, STEPS), np.random.default_rng(1), []
        def right():
            H, mask = net.read(Xt), Xt > 0
            y = torch.ones(M, len(Xt), 1, dtype=torch.long)
            for _ in range(16):
                y = torch.cat([y, net.write(y, H, mask)[:, :, -1:].argmax(-1)], 2)
            out = []
            for m in range(M):
                ok = 0
                for i, q in enumerate(te):
                    w = []
                    for t in y[m, i, 1:].tolist():
                        if t == 2:
                            break
                        w.append(FV[t])
                    ok += w == french(q)
                out.append(ok / len(te))
            return np.array(out)
        for i in range(STEPS):
            j = torch.tensor(rg.integers(0, len(X), 64))
            x, y = X[j][:, :int(n[j].max())], Y[j][:, :int((Y[j] > 0).sum(1).max())]
            z = net.write(y[:, :-1], net.read(x), x > 0)
            opt.step(ce(z, y[:, 1:], (y[:, 1:] > 0).float()).sum())
            if (i + 1) in (300, 600, 1200, 2400):
                with torch.no_grad():
                    curve.append(right())
        res[name] = {"curve": [r3(c.mean()) for c in curve], "starts": [r3(c) for c in curve[-1]], "size": net.size()}
        print(name, res[name], "%.0fs" % (time.time() - t0), flush=True)
        if layers == 1:
            m = int(np.argsort(curve[-1])[M // 2])
            show = []
            for q in (41, 97, 342, 5397, 71571, 280000):
                en, fr = english(q), french(q)
                x = torch.tensor([[EV.index(w) for w in en]])
                y = torch.tensor([[1] + [FV.index(w) for w in fr]])
                keep = []
                with torch.no_grad():
                    z = net.write(y, net.read(x), x > 0, keep)
                w = [FV[int(v)] for v in z[m, 0].argmax(-1)]
                a = keep[0][m, 0]                                      # [heads, writer, reader]
                show.append({"n": q, "en": en, "fr": fr + ["."], "wrote": w, "map": [[[r3(v) for v in r] for r in h] for h in a]})
            res["show"] = show
    facts["across"] = res


# ---------------------------------------------------------------- what it costs, on this processor
def part_cost():
    res = {}
    d, H = 64, 4
    torch.manual_seed(0)
    W = [torch.randn(d, d) / 8 for _ in range(4)]
    def full(x):
        n = x.shape[0]
        q, k, v = [(x @ w).view(n, H, -1).transpose(0, 1) for w in W[:3]]
        a = torch.softmax((q @ k.transpose(-1, -2) / 4).masked_fill(torch.triu(torch.ones(n, n, dtype=torch.bool), 1), -1e9), -1)
        return (a @ v).transpose(0, 1).reshape(n, d) @ W[3]
    gru = torch.nn.GRU(d, d, batch_first=True)
    def timed(f, k=5):
        t = []
        for _ in range(k):
            t0 = time.perf_counter()
            f()
            t.append(time.perf_counter() - t0)
        return sorted(t)[k // 2] * 1000
    rows = []
    with torch.no_grad():
        for n in (128, 256, 512, 1024, 2048, 4096, 8192):
            x = torch.randn(n, d)
            rows.append([n, round(timed(lambda: full(x)), 2), round(timed(lambda: gru(x[None])), 2)])
            print(rows[-1], flush=True)
        res["read"] = rows
        # writing n words one after the other, with everything worked out again or with keys and values kept
        w = []
        for n in (64, 128, 256, 512, 1024):
            x = torch.randn(n, d)
            def again():
                for t in range(1, n + 1):
                    full(x[:t])
            def kept():
                K, V = torch.empty(H, n, d // H), torch.empty(H, n, d // H)
                for t in range(n):
                    q, k, v = [(x[t:t + 1] @ m).view(1, H, -1).transpose(0, 1) for m in W[:3]]
                    K[:, t:t + 1], V[:, t:t + 1] = k, v
                    a = torch.softmax(q @ K[:, :t + 1].transpose(-1, -2) / 4, -1)
                    (a @ V[:, :t + 1]).transpose(0, 1).reshape(1, d) @ W[3]
            w.append([n, round(timed(again, 3), 1), round(timed(kept, 3), 1)])
            print("write", w[-1], flush=True)
        res["write"] = w
    facts["cost"] = res


# ---------------------------------------------------------------- looking at less
def part_cheap():
    "the sentences, with a view that ends after w words: one, two and three layers"
    KS, STEPS, lrs, S = [1, 2, 4, 6, 8], 1500, (.002, .005), 5
    seeds, rate = grid(lrs, S)
    pool = [sentences(np.random.default_rng(5000 + i), 64, range(9)) for i in range(150)]
    res = {"ks": KS}
    real = Att.look
    for w in (6, 12, 200):
        for L in (1, 2, 3):
            t0 = time.time()
            net = Att(len(seeds), len(VOCAB), 32, 2, seeds, layers=L, heads=2)
            def look(l, x, mem=None, keep=None, mask=None, net=net, w=w):
                M, B, T, d = x.shape
                cut = lambda y: y.view(M, B, T, net.H, d // net.H).transpose(2, 3)
                q, k, v = [cut(x @ net.p[f"{c}{l}"][:, None]) for c in "QKV"]
                far = torch.arange(T)[:, None] - torch.arange(T)[None]
                z = (q @ k.transpose(-1, -2) / math.sqrt(d // net.H)).masked_fill((far < 0) | (far >= w), -1e9)
                return (torch.softmax(z, -1) @ v).transpose(2, 3).reshape(M, B, T, d) @ net.p[f"O{l}"][:, None]
            net.look = look
            opt, rg = Adam(list(net.p.values()), rate, STEPS), np.random.default_rng(1)
            for i in range(STEPS):
                X, v, m = pool[rg.integers(len(pool))]
                h = net.body(net.embed(X[:, :-1]))
                opt.step(ce(net.out(h[:, torch.arange(len(X)), v - 1]), m).sum())
            acc = np.stack([verbs(net, k).reshape(len(lrs), S) for k in KS], -1)
            j = int(np.argmax(acc.mean((1, 2))))
            res[f"{w} {L}"] = [r3(a) for a in acc[j].mean(0)]
            print("view", w, "layers", L, res[f"{w} {L}"], "%.0fs" % (time.time() - t0), flush=True)
    facts["cheap"] = res


# ---------------------------------------------------------------- recurrence without squashing: a memory that fades slowly on purpose
def part_slow():
    "remember one of 8 symbols through noise. A straight recurrence with chosen fading, against the gated networks"
    STEPS, lrs, S = 1200, (.002, .005, .015), 5
    seeds, rate = grid(lrs, S)
    M, d = len(seeds), 32
    res = {"steps": STEPS}
    for T in (20, 40, 100, 200):
        for name in ("slow", "random"):
            t0 = time.time()
            g = [torch.Generator().manual_seed(int(q)) for q in seeds]
            n = lambda a, b, sd: (torch.stack([torch.randn(a, b, generator=q) for q in g]) * sd).requires_grad_()
            # each of the d memories keeps a share between lo and hi of itself at every step; the share is learned as a logit
            lo, hi = (.9, .9995) if name == "slow" else (0.02, .98)
            u = torch.stack([torch.rand(1, d, generator=q) for q in g])
            keep0 = 1 - torch.exp(torch.log(torch.tensor(1 - lo)) + u * (math.log(1 - hi) - math.log(1 - lo))) if name == "slow" else lo + u * (hi - lo)
            logit = torch.log(keep0 / (1 - keep0)).requires_grad_()
            E, B, G, A, a, O, c = n(17, 16, 1.), n(16, d, .3), n(16, d, .3), n(d, 64, .18), torch.zeros(M, 1, 64, requires_grad=True), n(64, 8, .12), torch.zeros(M, 1, 8, requires_grad=True)
            opt = Adam([logit, E, B, G, A, a, O, c], rate, STEPS)
            gen = torch.Generator().manual_seed(7)
            def run_(n_):
                x = torch.randint(8, 16, (n_, T + 2), generator=gen)
                y = torch.randint(0, 8, (n_,), generator=gen)
                x[:, 0], x[:, -1] = y, 16
                e = E[:, x]
                inn = (e @ B[:, None]) * torch.sigmoid(e @ G[:, None])       # what is written, and how much of it
                k = torch.sigmoid(logit)
                p = torch.arange(T + 1, -1, -1.)[None, :, None]              # how many steps ago
                h = (inn * (k ** p)[:, None]).sum(2)                         # the whole recurrence in one line
                h = h / (h.pow(2).mean(-1, keepdim=True) + 1e-6).sqrt()
                return torch.relu(h @ A + a) @ O + c, y
            for i in range(STEPS):
                z, y = run_(48)
                opt.step(ce(z, y).sum())
            with torch.no_grad():
                z, y = run_(1000)
            res[f"{name} {T}"] = sides((z.argmax(-1) == y).float().mean(1).numpy(), lrs, S)
            print(name, T, res[f"{name} {T}"], "%.0fs" % (time.time() - t0), flush=True)
    facts["slow"] = res


# ---------------------------------------------------------------- real text: which kind of model, with how much of it?
def part_text():
    "bits for each letter on new posts. The same number of weights, the same time, three sizes of training text"
    al = LETTERS
    tr, te = letters()
    V, ix = len(al), {c: i for i, c in enumerate(al)}
    a, v = torch.tensor([ix[c] for c in tr]), torch.tensor([ix[c] for c in te])
    k = (len(v) - 1) // 128
    W, Y = v[:k * 128].reshape(k, 128), v[1:k * 128 + 1].reshape(k, 128)
    nn = torch.nn
    class Lstm(nn.Module):
        def __init__(s):
            super().__init__()
            s.e, s.r, s.o = nn.Embedding(V, 48), nn.LSTM(48, 208, batch_first=True), nn.Linear(208, V)
            with torch.no_grad():
                s.r.bias_hh_l0[208:416] = 1.
        def forward(s, x):
            return s.o(s.r(s.e(x))[0])
    class Tf(nn.Module):
        def __init__(s, d=96, L=2):
            super().__init__()
            s.e, s.p = nn.Embedding(V, d), nn.Embedding(128, d)
            s.b = nn.TransformerEncoder(nn.TransformerEncoderLayer(d, 4, 4 * d, .0, "gelu", batch_first=True, norm_first=True), L, enable_nested_tensor=False)
            s.n, s.o = nn.LayerNorm(d), nn.Linear(d, V)
        def forward(s, x):
            T = x.shape[1]
            return s.o(s.n(s.b(s.e(x) + s.p(torch.arange(T)), mask=torch.triu(torch.ones(T, T, dtype=torch.bool), 1))))
    res = {"letters": len(tr), "minutes": 3}
    for size in (100_000, 1_000_000, len(tr)):
        part = tr[:size]
        tabs = [defaultdict(Counter) for _ in range(7)]
        some = part[:4_000_000]
        for n in range(7):
            for i in range(n, len(some)):
                tabs[n][some[i - n:i]][some[i]] += 1
        best_ = 9.
        for n in (3, 4, 5, 6):
            b = 0.
            for i in range(6, len(te)):
                p = 1 / V
                for q_ in range(n + 1):
                    q = tabs[q_].get(te[i - q_:i])
                    if q:
                        N, u = sum(q.values()), len(q)
                        p = (q[te[i]] + u * p) / (N + u)
                b -= math.log2(p)
            best_ = min(best_, b / (len(te) - 6))
        res[f"counting {size}"] = r3(best_)
        print("counting", size, r3(best_), flush=True)
        for name, make in (("LSTM", Lstm), ("transformer", Tf)):
            torch.manual_seed(0)
            net = make()
            opt = torch.optim.AdamW(net.parameters(), 3e-3 if name == "LSTM" else 2e-3)
            t0, i, low, seen = time.time(), 0, 9., []
            while time.time() - t0 < 180:
                lr = (3e-3 if name == "LSTM" else 2e-3) * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * min(1, (time.time() - t0) / 180)))
                for q in opt.param_groups:
                    q["lr"] = lr
                j = torch.randint(size - 129, (32,))
                X = torch.stack([a[s:s + 129] for s in j])
                l = nn.functional.cross_entropy(net(X[:, :-1]).reshape(-1, V), X[:, 1:].reshape(-1))
                opt.zero_grad(), l.backward(), nn.utils.clip_grad_norm_(net.parameters(), 1.), opt.step()
                i += 1
                if i % 200 == 0:
                    with torch.no_grad():
                        b = nn.functional.cross_entropy(net(W).reshape(-1, V), Y.reshape(-1)).item() / math.log(2)
                    seen.append(r3(b))
                    low = min(low, b)
            res[f"{name} {size}"] = {"bits": r3(low), "last": seen[-1], "steps": i}
            res[f"{name} size"] = sum(p.numel() for p in net.parameters())
            print(name, size, res[f"{name} {size}"], res[f"{name} size"], flush=True)
    facts["text"] = res


def part_half():
    "real text, letter by letter: blocks as usual, blocks without their second half, and the same number of weights spent on more attention"
    STEPS, S, al = 1200, 3, LETTERS
    tr, te = letters()
    V, ix = len(al), {c: i for i, c in enumerate(al)}
    a, v = torch.tensor([ix[c] for c in tr]), torch.tensor([ix[c] for c in te])
    k = (len(v) - 1) // 128
    W, Y = v[:k * 128].reshape(k, 128), v[1:k * 128 + 1].reshape(k, 128)
    res = {"steps": STEPS}
    for name, L, ff in (("two blocks", 2, 4), ("two rounds of attention", 2, 0), ("six rounds of attention", 6, 0)):
        t0 = time.time()
        net = Att(S, V, 96, V, range(S), layers=L, heads=4, pos="learned", longest=128, ff=ff)
        opt, g = Adam(list(net.p.values()), [.003] * S, STEPS), torch.Generator().manual_seed(3)
        for i in range(STEPS):
            X = torch.stack([a[j:j + 129] for j in torch.randint(len(a) - 129, (24,), generator=g)])
            opt.step(ce(net.out(net.body(net.embed(X[:, :-1]))), X[:, 1:]).sum())
        with torch.no_grad():
            b = torch.stack([ce(net.out(net.body(net.embed(W[i:i + 32]))), Y[i:i + 32]) for i in range(0, len(W) - 31, 32)]).mean(0) / math.log(2)
        res[name] = {"bits": r3(b.mean()), "starts": [r3(q) for q in b], "size": net.size()}
        print(name, res[name], "%.0fs" % (time.time() - t0), flush=True)
    facts["half"] = res


if __name__ == "__main__":
    run({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_") and f.__module__ == "__main__"})
