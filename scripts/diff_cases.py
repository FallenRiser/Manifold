"""Every number behind the "Diffusion & flows" track.

    python scripts/diff_cases.py ring steps      # run these parts; they write into src/data/diffFacts.json and diffNets.json
    python scripts/diff_cases.py --check ring    # run them and compare with what is stored

Points in the plane and the little digits of scikit-learn, 8 by 8. Processor only, three threads.
"""
import math
import time

import numpy as np

import gen_cases as gc
from gan_cases import features, frechet, modes, ring
from gen_cases import F, ROOT, TX, TY, VX, VY, X, Y, json, judge, mlp, nets, nn, pack, quality, r3, r4, torch

gc.facts = facts = {}
gc.OUT, gc.NETS = ROOT / "src" / "data" / "diffFacts.json", ROOT / "src" / "data" / "diffNets.json"
T = 200                                                     # steps of ruin


def schedule(kind="cosine", n=T):
    "how much of the picture is still there after each step: the share of its variance"
    t = torch.arange(1, n + 1) / n
    if kind == "cosine":
        a = torch.cos((t + .008) / 1.008 * math.pi / 2) ** 2 / math.cos(.008 / 1.008 * math.pi / 2) ** 2
        return a.clamp(1e-4, 1)
    beta = torch.linspace(1e-4, .02, n) * 1000 / n if kind == "even" else None
    return torch.cumprod(1 - beta.clamp(max=.999), 0)


def clock(t, n=T, k=8):
    "a time as 2k waves"
    f = torch.exp(torch.linspace(0, math.log(200.), k)); a = (t.float() / n)[:, None] * f
    return torch.cat([torch.sin(a), torch.cos(a)], 1)


class Net(nn.Module):
    "guesses the noise from the ruined thing, the time, and perhaps a label (the last label means: no order)"

    def __init__(s, d, h, seed, labels=0, layers=3):
        super().__init__(); torch.manual_seed(seed)
        s.labels = labels; L, a = [], d + 16 + labels
        for _ in range(layers):
            L += [nn.Linear(a, h), nn.SiLU()]; a = h
        s.f = nn.Sequential(*L, nn.Linear(h, d))

    def forward(s, x, t, y=None):
        z = [x, clock(t)]
        if s.labels:
            z.append(F.one_hot(y, s.labels).float())
        return s.f(torch.cat(z, 1))


def train(net, data, steps, ab, lr=2e-3, batch=128, seed=0, label=None, target="noise", mean=True):
    g = torch.Generator().manual_seed(seed); opt = torch.optim.AdamW(net.parameters(), lr, weight_decay=1e-4)
    slow = {k: v.clone() for k, v in net.state_dict().items()}
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = lr * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / steps))
        y = None
        if callable(data):
            x = data(batch, g); x, y = x if isinstance(x, tuple) else (x, None)
        else:
            k = torch.randint(len(data), (batch,), generator=g); x, y = data[k], (label[k] if label is not None else None)
        if y is not None:                                   # one in ten: without an order
            y = torch.where(torch.rand(len(y), generator=g) < .1, net.labels - 1, y)
        t = torch.randint(T, (batch,), generator=g); e = torch.randn(x.shape, generator=g); a = ab[t][:, None]
        z = a.sqrt() * x + (1 - a).sqrt() * e
        want = {"noise": e, "picture": x, "both": a.sqrt() * e - (1 - a).sqrt() * x}[target]
        l = ((net(z, t + 1, y) - want) ** 2).mean(); opt.zero_grad(); l.backward(); opt.step()
        for k_, v in net.state_dict().items():
            slow[k_].mul_(.995).add_(v, alpha=.005)
    if mean:
        net.load_state_dict(slow)
    return net


@torch.no_grad()
def draw(net, n, d, ab, steps=T, dice=1., seed=1, y=None, push=0., target="noise", clip=None, keep=None):
    "from pure noise back, in `steps` steps. dice 1: the original way, dice 0: the same path every time"
    g = torch.Generator().manual_seed(seed); x = torch.randn(n, d, generator=g)
    ts = torch.linspace(T, 0, steps + 1).round().long()
    if keep is not None:
        keep.append(x.clone())
    for a_, b_ in zip(ts, ts[1:]):
        A = ab[a_ - 1]; B = ab[b_ - 1] if b_ > 0 else torch.tensor(1.)
        t = torch.full((n,), int(a_)); o = net(x, t, y)
        if y is not None and push != 0.:
            o = o + push * (o - net(x, t, torch.full_like(y, net.labels - 1)))
        if target == "noise":
            e = o; x0 = (x - (1 - A).sqrt() * e) / A.sqrt()
        elif target == "picture":
            x0 = o; e = (x - A.sqrt() * x0) / (1 - A).sqrt()
        else:
            x0 = A.sqrt() * x - (1 - A).sqrt() * o; e = (1 - A).sqrt() * x + A.sqrt() * o
        if clip:
            x0 = x0.clamp(*clip); e = (x - A.sqrt() * x0) / (1 - A).sqrt()
        s = dice * ((1 - B) / (1 - A) * (1 - A / B)).clamp_min(0).sqrt()
        x = B.sqrt() * x0 + (1 - B - s * s).clamp_min(0).sqrt() * e + s * torch.randn(x.shape, generator=g)
        if keep is not None:
            keep.append(x.clone())
    return x


pic = lambda x: ((x + 1) / 2).clamp(0, 1)                   # the digits run from -1 to 1 in here
DX = TX * 2 - 1


# ---------------------------------------------------------------- the ring of eight again
def part_ring():
    "the same ring as in the GAN track: how many clusters does a small diffusion model reach?"
    ab, rows, good = schedule(), [], []
    for s in range(10):
        net = train(Net(2, 64, s), lambda n, g: ring(n, g) / 1.5, 4000, ab, seed=s)
        a, b = modes(draw(net, 2000, 2, ab, 50, 1.) * 1.5); rows.append(a); good.append(b); print(s, a, r3(b), flush=True)
    facts["ring"] = {"modes": rows, "mean": r3(np.mean(rows)), "good": r3(np.mean(good))}
    print(facts["ring"])


def part_ringlong():
    "the same with twice as much training: do more points land in a cluster?"
    ab, rows, good = schedule(), [], []
    for s in range(3):
        net = train(Net(2, 64, s), lambda n, g: ring(n, g) / 1.5, 8000, ab, seed=s); a, b = modes(draw(net, 2000, 2, ab, 50, 1.) * 1.5); rows.append(a); good.append(b); print(s, a, r3(b), flush=True)
    facts["ringlong"] = {"modes": rows, "good": r3(np.mean(good))}


def part_live():
    "small networks for the labs: the ring, three overlapping clouds with labels, and digits on request"
    ab = schedule(); nets["left"] = [r4(v) for v in ab.tolist()]
    net = train(Net(2, 64, 0), lambda n, g: ring(n, g) / 1.5, 8000, ab); nets["ring"] = pack_net(net)

    def clouds(n, g):
        y = torch.randint(3, (n,), generator=g); a = y * 2 * math.pi / 3 + math.pi / 2
        return .75 * torch.stack([torch.cos(a), torch.sin(a)], 1) + .5 * torch.randn(n, 2, generator=g), y
    net = train(Net(2, 64, 1, 4), clouds, 8000, ab); nets["clouds"] = pack_net(net)
    res = {}
    for w in (0., 1., 2., 4., 8.):
        x = torch.cat([draw(net, 1000, 2, ab, 50, 1., 1 + k, torch.full((1000,), k), w) for k in range(3)]); y = torch.arange(3).repeat_interleave(1000)
        c = .75 * torch.stack([torch.cos(torch.arange(3) * 2 * math.pi / 3 + math.pi / 2), torch.sin(torch.arange(3) * 2 * math.pi / 3 + math.pi / 2)], 1)
        res[str(w)] = {"own cloud": r3((torch.cdist(x, c).argmin(1) == y).float().mean()), "spread": r3(np.mean([x[y == k].std(0).mean().item() for k in range(3)]))}
        print(w, res[str(w)], flush=True)
    facts["clouds"] = res
    net = train(Net(64, 160, 2, 11), DX, 12000, ab, label=TY); nets["digits"] = pack_net(net)


def pack_net(m):
    return [[[[round(v, 3) for v in r] for r in q.weight.tolist()], [round(v, 3) for v in q.bias.tolist()]] for q in m.f if isinstance(q, nn.Linear)]


def all_of(x):
    return {**quality(x), "far": r3(frechet(features(TX), features(x)))}


def digit_net(seed, target="noise", ab=None, h=256, steps=10000, data=None, label=None):
    return train(Net(64, h, seed, 11), DX if data is None else data, steps, ab if ab is not None else schedule(), label=TY if label is None else label, seed=seed, target=target)


def part_steps():
    "digits: how good are they after how many steps, with and without fresh dice on the way?"
    ab, res = schedule(), {"steps": [1, 2, 4, 8, 16, 50, 200], "with fresh dice": [], "always the same path": []}
    M = [digit_net(s) for s in range(3)]; y = torch.arange(10).repeat_interleave(100)
    for name, dice in (("with fresh dice", 1.), ("always the same path", 0.)):
        for n in res["steps"]:
            q = [all_of(pic(draw(m, 1000, 64, ab, n, dice, 1, y, clip=(-1, 1)))) for m in M]
            res[name].append({k: r3(np.mean([v[k] for v in q])) for k in q[0]}); print(name, n, res[name][-1], flush=True)
    facts["steps"] = res
    res = {"push": [0., .5, 1., 2., 4., 8.], "rows": []}
    for w in res["push"]:
        q = []
        for m in M:
            x = pic(draw(m, 1000, 64, ab, 50, 1., 1, y, w, clip=(-1, 1))); p = judge(x).argmax(1)
            q.append({**all_of(x), "as ordered": (p == y).float().mean().item(), "variety": np.mean([x[y == c].std(0).mean().item() for c in range(10)]) / np.mean([VX[VY == c].std(0).mean().item() for c in range(10)])})
        res["rows"].append({k: r3(np.mean([v[k] for v in q])) for k in q[0]}); print("push", w, res["rows"][-1], flush=True)
    facts["push"] = res


def part_targets():
    "what should the network guess: the noise, the picture, or a mixture? And how fast should the picture be ruined?"
    y = torch.arange(10).repeat_interleave(100); res = {}
    for name, kind, target in (("noise, cosine", "cosine", "noise"), ("picture, cosine", "cosine", "picture"), ("mixture, cosine", "cosine", "both"), ("noise, even", "even", "noise")):
        ab = schedule(kind); q = []
        for s in range(3):
            m = digit_net(s, target, ab); q.append(all_of(pic(draw(m, 1000, 64, ab, 50, 1., 1, y, target=target, clip=(-1, 1)))))
        res[name] = {k: r3(np.mean([v[k] for v in q])) for k in q[0]}; print(name, res[name], flush=True)
    res["left at the end"] = {k: float("%.2g" % schedule(k)[-1]) for k in ("cosine", "even")}
    res["half gone after"] = {k: int((schedule(k) < .5).nonzero()[0]) + 1 for k in ("cosine", "even")}
    print(res["left at the end"], res["half gone after"])
    facts["targets"] = res


# ---------------------------------------------------------------- straight paths
def flow_train(net, data, steps, lr=2e-3, batch=128, seed=0, label=None):
    g = torch.Generator().manual_seed(seed); opt = torch.optim.AdamW(net.parameters(), lr, weight_decay=1e-4); slow = {k: v.clone() for k, v in net.state_dict().items()}
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = lr * min(1, (i + 1) / 100) * (.5 + .5 * math.cos(math.pi * i / steps))
        if callable(data):
            x, y = data(batch, g), None
        else:
            k = torch.randint(len(data), (batch,), generator=g); x, y = data[k], label[k]
            y = torch.where(torch.rand(batch, generator=g) < .1, net.labels - 1, y)
        e, t = torch.randn(x.shape, generator=g), torch.rand(batch, generator=g)
        z = t[:, None] * x + (1 - t[:, None]) * e           # t = 0: noise, t = 1: data
        l = ((net(z, t * T, y) - (x - e)) ** 2).mean(); opt.zero_grad(); l.backward(); opt.step()
        for k_, v in net.state_dict().items():
            slow[k_].mul_(.995).add_(v, alpha=.005)
    net.load_state_dict(slow); return net


@torch.no_grad()
def flow_draw(net, n, d, steps, seed=1, y=None, keep=None):
    x = torch.randn(n, d, generator=torch.Generator().manual_seed(seed))
    if keep is not None:
        keep.append(x.clone())
    for i in range(steps):
        x = x + net(x, torch.full((n,), i / steps * T), y) / steps
        if keep is not None:
            keep.append(x.clone())
    return x


def part_flow():
    y, ab = torch.arange(10).repeat_interleave(100), schedule()
    res = {"steps": [1, 2, 4, 8, 16, 50], "straight": [], "diffusion": []}
    M = [flow_train(Net(64, 256, s, 11), DX, 10000, label=TY, seed=s) for s in range(3)]
    N = [digit_net(s) for s in range(3)]
    for n in res["steps"]:
        for name, q in (("straight", [all_of(pic(flow_draw(m, 1000, 64, n, 1, y))) for m in M]), ("diffusion", [all_of(pic(draw(m, 1000, 64, ab, n, 0., 1, y, clip=(-1, 1)))) for m in N])):
            res[name].append({k: r3(np.mean([v[k] for v in q])) for k in q[0]}); print(n, name, res[name][-1], flush=True)
    # how bent are the paths? length of the way against the straight distance
    f = flow_train(Net(2, 64, 0), lambda n, g: ring(n, g) / 1.5, 8000); r = train(Net(2, 64, 0), lambda n, g: ring(n, g) / 1.5, 8000, ab)
    for name, k in (("straight", []), ("diffusion", [])):
        flow_draw(f, 500, 2, 100, keep=k) if name == "straight" else draw(r, 500, 2, ab, 100, 0., keep=k)
        P = torch.stack(k); res["detour " + name] = r3(((P[1:] - P[:-1]).norm(dim=2).sum(0) / (P[-1] - P[0]).norm(dim=1).clamp_min(.05)).median())
        nets["paths " + name] = [[[round(v, 2) for v in q] for q in P[::5, i].tolist()] for i in range(60)]
    print({k: v for k, v in res.items() if "detour" in k})
    nets["flow"] = pack_net(f)
    facts["flow"] = res


# ---------------------------------------------------------------- stretching a bell curve
class Couple(nn.Module):
    "half of the numbers pass through unchanged and decide how the other half is stretched and shifted"

    def __init__(s, d, h, seed, layers=6):
        super().__init__(); s.d = d
        s.n = nn.ModuleList([mlp([d // 2, h, h, d], seed * 100 + i) for i in range(layers)])
        with torch.no_grad():
            for q in s.n:
                q[-1].weight.mul_(.01); q[-1].bias.zero_()

    def forward(s, x):
        "from the data to the bell curve, and the logarithm of the stretching"
        lj = 0.
        for i, q in enumerate(s.n):
            a, b = x.chunk(2, 1); a, b = (a, b) if i % 2 == 0 else (b, a)
            k, m = q(a).chunk(2, 1); k = 2 * torch.tanh(k); b = b * torch.exp(k) + m; lj = lj + k.sum(1)
            x = torch.cat([a, b], 1) if i % 2 == 0 else torch.cat([b, a], 1)
        return x, lj

    @torch.no_grad()
    def back(s, z, keep=None):
        for i in reversed(range(len(s.n))):
            a, b = z.chunk(2, 1); a, b = (a, b) if i % 2 == 0 else (b, a)
            k, m = s.n[i](a).chunk(2, 1); k = 2 * torch.tanh(k); b = (b - m) * torch.exp(-k)
            z = torch.cat([a, b], 1) if i % 2 == 0 else torch.cat([b, a], 1)
            if keep is not None:
                keep.append(z.clone())
        return z


def moons(n, g):
    a = torch.rand(n, generator=g) * math.pi; k = torch.randint(2, (n,), generator=g).float()
    x = torch.stack([torch.cos(a) * (1 - 2 * k) + k - .5, torch.sin(a) * (1 - 2 * k) + .5 * k - .25], 1)
    return x * 1.2 + .06 * torch.randn(n, 2, generator=g)


def fit_couple(m, data, steps, lr=1e-3, seed=0, dirt=0.):
    g = torch.Generator().manual_seed(seed); opt = torch.optim.AdamW(m.parameters(), lr, weight_decay=1e-4)
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = lr * (.5 + .5 * math.cos(math.pi * i / steps))
        x = data(256, g) if callable(data) else data[torch.randint(len(data), (256,), generator=g)]
        x = x + dirt * torch.randn(x.shape, generator=g)
        z, lj = m(x); l = (.5 * (z ** 2).sum(1) - lj).mean(); opt.zero_grad(); l.backward(); nn.utils.clip_grad_norm_(m.parameters(), 1.); opt.step()
    return m


def part_stretch():
    m = fit_couple(Couple(2, 48, 0), moons, 6000); g = torch.Generator().manual_seed(9); x = moons(4000, g)
    with torch.no_grad():
        z, lj = m(x); ll = (-.5 * (z ** 2).sum(1) - math.log(2 * math.pi) + lj).mean().item(); err = (m.back(z) - x).abs().max().item()
        C = torch.cov(x.T); q = x - x.mean(0); plain = (-.5 * ((q @ torch.linalg.inv(C)) * q).sum(1) - .5 * torch.logdet(2 * math.pi * C)).mean().item()
    k = [torch.randn(260, 2, generator=torch.Generator().manual_seed(4))]; m.back(k[0], k)
    nets["stretch"] = [[[round(v, 2) for v in p] for p in s.tolist()] for s in k]
    facts["stretch"] = {"log-likelihood": r3(ll), "of a single bell curve": r3(plain), "there and back, largest error": float("%.1g" % err), "layers": 6}
    print(facts["stretch"])


# ---------------------------------------------------------------- four generators, one test
def part_four():
    from gan_cases import game
    res, y, ab = {}, torch.arange(10).repeat_interleave(100), schedule()
    real = lambda n, g: TX[torch.randint(len(TX), (n,), generator=g)]
    def note(name, make, draws):
        q, t1, t2 = [], [], []
        for s in range(3):
            t = time.time(); m = make(s); t1.append(time.time() - t); t = time.time()
            with torch.no_grad():
                x = draws(m)
            t2.append(time.time() - t); q.append(all_of(x))
        res[name] = {**{k: r3(np.mean([v[k] for v in q])) for k in q[0]}, "training, s": r3(np.mean(t1)), "1,000 pictures, ms": r3(1000 * np.mean(t2))}; print(name, res[name], flush=True)
    G = lambda s, d: torch.randn(1000, d, generator=torch.Generator().manual_seed(s))
    m, V = gc.pca(16); L = (TX - m) @ V.T
    note("a bell curve in PCA space", lambda s: None, lambda _: ((G(1, 16) * L.std(0)) @ V + m).clamp(0, 1))
    note("VAE", lambda s: gc.vae(8, s, 1., 8000, 160), lambda q: q[1](G(1, 8)))
    note("GAN", lambda s: game("wasserstein", s, 8000, (5e-4, 5e-4), 3, real=real, z=16, h=160, dim=64)[0], lambda q: q(G(1, 16)))
    note("stretched bell curve", lambda s: fit_couple(Couple(64, 96, s, 6), TX, 6000, dirt=.06), lambda q: q.back(G(1, 64) * .8).clamp(0, 1))
    note("diffusion, 50 steps", lambda s: digit_net(s), lambda q: pic(draw(q, 1000, 64, ab, 50, 1., 1, y, clip=(-1, 1))))
    res["real digits"] = all_of(VX)
    print(res["real digits"])
    facts["four"] = res


# ---------------------------------------------------------------- a small space
def part_small():
    "squeeze first, then diffuse in the small space"
    y, ab, res = torch.arange(10).repeat_interleave(100), schedule(), {}
    for k in (4, 8, 16):
        q, e = [], []
        for s in range(3):
            enc, dec = gc.vae(k, s, .1, 6000)
            with torch.no_grad():
                Z = enc(TX)[:, :k]; mu, sd = Z.mean(0), Z.std(0); e.append(((dec(enc(VX)[:, :k]) - VX) ** 2).mean().item())
            net = train(Net(k, 128, s, 11), (Z - mu) / sd, 8000, ab, label=TY, seed=s)
            with torch.no_grad():
                q.append(all_of(dec(draw(net, 1000, k, ab, 50, 1., 1, y) * sd + mu)))
        res[str(k)] = {**{a: r3(np.mean([v[a] for v in q])) for a in q[0]}, "rebuilding error": r4(np.mean(e))}; print(k, res[str(k)], flush=True)
    facts["small"] = res


# ---------------------------------------------------------------- copies and marks
def part_copies():
    "does it make something new, or the pictures it has seen? 1,200, 200 or 40 training digits, the same number of steps"
    y, ab, res = torch.arange(10).repeat_interleave(100), schedule(), {}
    for n in (40, 200, 1200):
        a = []
        for s in range(3):
            net = digit_net(s, data=DX[:n], label=TY[:n], steps=10000); x = pic(draw(net, 1000, 64, ab, 50, 1., 1, y, clip=(-1, 1)))
            d = torch.cdist(x, TX[:n]).topk(2, largest=False).values          # a copy: much nearer to one picture than to the next
            a.append((d[:, 0] < d[:, 1] / 3).float().mean().item())
        res[str(n)] = {"copies": r3(np.mean(a))}; print(n, res[str(n)], flush=True)
    with torch.no_grad():
        d = torch.cdist(VX, TX).topk(2, largest=False).values; res["real new digits"] = {"copies": r3((d[:, 0] < d[:, 1] / 3).float().mean())}
    print(res)
    # an invisible mark: a secret pattern of plus and minus on 64 pixels, found again by comparing
    g = torch.Generator().manual_seed(3); m = torch.sign(torch.randn(64, generator=g)); mark = {"strength": [0., .02, .05, .1, .2], "found": {}}
    def rate(f):
        out = []
        free = ((f(VX) - .5) @ m); limit = free.quantile(.99)
        for s in mark["strength"]:
            out.append(r3(((f((VX + s * m).clamp(0, 1)) - .5) @ m > limit).float().mean()))
        return out
    box = lambda x: F.avg_pool2d(F.pad(x.view(-1, 1, 8, 8), (1, 1, 1, 1), mode="replicate"), 3, 1).reshape(-1, 64)
    for name, f in (("untouched", lambda x: x), ("saved with 8 shades of grey", lambda x: (x * 7).round() / 7), ("with some noise", lambda x: x + .1 * torch.randn(x.shape, generator=torch.Generator().manual_seed(5))), ("blurred", box), ("moved by one pixel", lambda x: torch.roll(x.view(-1, 8, 8), 1, 2).reshape(-1, 64))):
        mark["found"][name] = rate(f); print(name, mark["found"][name])
    facts["copies"], facts["mark"] = res, mark


def main(parts):
    # parts that store more than one entry: hand everything over
    import sys
    names, check, bad = [a for a in sys.argv[1:] if not a.startswith("-")], "--check" in sys.argv, 0
    for n in names:
        t = time.time(); facts.clear(); parts[n](); print(f"{n}: {time.time() - t:.0f} s", flush=True)
        old = json.loads(gc.OUT.read_text(encoding="utf-8")) if gc.OUT.exists() else {}
        if check:
            for k, v in facts.items():
                if json.loads(json.dumps(v)) != old.get(k):
                    bad += 1; print("DIFFERENT from the file:", k)
            continue
        old |= facts
        for path, have in ((gc.OUT, old), (gc.NETS, (json.loads(gc.NETS.read_text(encoding="utf-8")) if gc.NETS.exists() else {}) | nets)):
            if have:
                tmp = path.with_suffix(".tmp"); tmp.write_text(json.dumps(have, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n"); gc.os.replace(tmp, path)
    return bad


if __name__ == "__main__":
    raise SystemExit(main({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_")}))
