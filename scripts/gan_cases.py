"""Every number behind the "GANs" track.

    python scripts/gan_cases.py ring digits      # run these parts; they write into src/data/genFacts.json and genNets.json
    python scripts/gan_cases.py --check ring     # run them and compare with what is stored

Two worlds: a ring of eight clusters in the plane, and the little digits of scikit-learn. Processor only, three threads.
"""
import math
import time

import numpy as np

import gen_cases as gc
from gen_cases import F, TX, TY, VX, VY, X, Y, json, judge, mlp, nets, nn, pack, quality, r3, r4, torch

gc.facts = facts = {}
bce = F.binary_cross_entropy_with_logits


def ring(n, g, k=8, spread=.05):
    a = torch.randint(k, (n,), generator=g) * 2 * math.pi / k
    return 2 * torch.stack([torch.cos(a), torch.sin(a)], 1) + spread * torch.randn(n, 2, generator=g)


def modes(x, k=8):
    "how many clusters got at least a quarter of their fair share of good points, and what share of the points is good"
    c = 2 * torch.stack([torch.cos(torch.arange(k) * 2 * math.pi / k), torch.sin(torch.arange(k) * 2 * math.pi / k)], 1)
    d, i = torch.cdist(x, c).min(1); ok = d < .25
    return int((torch.bincount(i[ok], minlength=k) > len(x) / k / 4).sum()), ok.float().mean().item()


def game(kind, seed, steps=4000, lr=(1e-3, 1e-3), d_steps=1, real=ring, z=2, h=64, snaps=(), dim=2, cond=None):
    "kind: standard (the forger wants to be called real), saturating (the formula as it stands), wasserstein (with a gradient penalty)"
    out = nn.Sigmoid() if dim == 64 else None
    c = 10 if cond is not None else 0
    G, D_ = mlp([z + c, h, h, dim], seed, out), mlp([dim + c, h, h, 1], seed + 500)
    betas = (0., .9) if kind == "wasserstein" else (.5, .999)
    og, od = torch.optim.Adam(G.parameters(), lr[0], betas=betas), torch.optim.Adam(D_.parameters(), lr[1], betas=betas)
    g, seen, trace = torch.Generator().manual_seed(seed), [], []
    fixed = torch.randn(400, z, generator=torch.Generator().manual_seed(5))

    def pair(n):
        if cond is None:
            return real(n, g), None
        i = torch.randint(len(TX), (n,), generator=g); return TX[i], F.one_hot(TY[i], 10).float()
    make = lambda n, y: G(torch.cat([torch.randn(n, z, generator=g)] + ([y] if y is not None else []), 1))
    says = lambda x, y: D_(torch.cat([x] + ([y] if y is not None else []), 1))
    B = 128
    for i in range(steps):
        for _ in range(d_steps):
            x, y = pair(B); f = make(B, y).detach()
            if kind == "wasserstein":
                e = torch.rand(B, 1, generator=g); m = (e * x + (1 - e) * f).requires_grad_()
                s = torch.autograd.grad(says(m, y).sum(), m, create_graph=True)[0]
                l = says(f, y).mean() - says(x, y).mean() + 10 * ((s.norm(dim=1) - 1) ** 2).mean() * (.1 if dim == 2 else 1)
            else:
                l = bce(says(x, y), torch.ones(B, 1)) + bce(says(f, y), torch.zeros(B, 1))
            od.zero_grad(); l.backward(); od.step()
        _, y = pair(B); s = says(make(B, y), y)
        lg = -s.mean() if kind == "wasserstein" else -bce(s, torch.zeros(B, 1)) if kind == "saturating" else bce(s, torch.ones(B, 1))
        og.zero_grad(); lg.backward(); og.step()
        if i + 1 in snaps:
            with torch.no_grad():
                seen.append([[round(v, 2) for v in r] for r in G(fixed).tolist()])
    return G, D_, seen


# ---------------------------------------------------------------- the ring of eight
def part_ring():
    res, S = {"starts": 10}, 10
    snaps = (100, 300, 700, 1500, 2500, 4000)
    show = {}
    for name, kw in (("as strong as each other", {}), ("detective learns 5 times as much", {"d_steps": 5}), ("forger learns 5 times as fast", {"lr": (5e-3, 1e-3)}), ("the formula as it stands", {"kind": "saturating"}), ("moving earth, gentle detective", {"kind": "wasserstein", "d_steps": 5})):
        kind = kw.pop("kind", "standard"); m, good = [], []
        for s in range(S):
            G, _, seen = game(kind, s, snaps=snaps if s < 3 else (), **kw)
            with torch.no_grad():
                a, b = modes(G(torch.randn(2000, 2, generator=torch.Generator().manual_seed(77))))
            m.append(a); good.append(b)
            if s < 3:
                show.setdefault(name, []).append([p[:220] for p in seen])
        res[name] = {"modes": m, "mean": r3(np.mean(m)), "good": r3(np.mean(good))}
        print(name, res[name], flush=True)
    nets["ring"] = {"steps": list(snaps), "runs": show, "real": [[round(v, 2) for v in r] for r in ring(300, torch.Generator().manual_seed(1)).tolist()]}
    facts["ring"] = res


# ---------------------------------------------------------------- how much the forger hears
def part_hears():
    "a detective is trained for longer and longer against a forger that stands still. How large is the forger's gradient, for each of its two losses?"
    res = {"steps": [0, 25, 50, 100, 200, 400, 800, 1600], "says real": [], "the formula as it stands": [], "the usual change": [], "moving earth": []}
    rows = {k: [] for k in list(res)[1:]}
    for s in range(5):
        g = torch.Generator().manual_seed(s); G = mlp([2, 64, 64, 2], s)
        for kind in ("standard", "wasserstein"):
            D_ = mlp([2, 64, 64, 1], s + 500); od = torch.optim.Adam(D_.parameters(), 1e-3, betas=(.5, .999)); a = {k: [] for k in rows}
            for i in range(1601):
                if i in res["steps"]:
                    z = torch.randn(512, 2, generator=torch.Generator().manual_seed(3))
                    size = lambda l: math.sqrt(sum((q ** 2).sum().item() for q in torch.autograd.grad(l, list(G.parameters()))))
                    if kind == "standard":
                        o = D_(G(z)); a["says real"].append(torch.sigmoid(o).mean().item())
                        a["the formula as it stands"].append(size(-bce(D_(G(z)), torch.zeros(512, 1)))); a["the usual change"].append(size(bce(D_(G(z)), torch.ones(512, 1))))
                    else:
                        a["moving earth"].append(size(-D_(G(z)).mean()))
                x, f = ring(128, g), G(torch.randn(128, 2, generator=g)).detach()
                if kind == "standard":
                    l = bce(D_(x), torch.ones(128, 1)) + bce(D_(f), torch.zeros(128, 1))
                else:
                    e = torch.rand(128, 1, generator=g); m = (e * x + (1 - e) * f).requires_grad_()
                    l = D_(f).mean() - D_(x).mean() + ((torch.autograd.grad(D_(m).sum(), m, create_graph=True)[0].norm(dim=1) - 1) ** 2).mean()
                od.zero_grad(); l.backward(); od.step()
            for k in a:
                if a[k]:
                    rows[k].append(a[k])
    for k in rows:
        res[k] = [r4(v) for v in np.mean(rows[k], 0)]; print(k, res[k], flush=True)
    facts["hears"] = res


# ---------------------------------------------------------------- pictures
def part_digits():
    res = {}
    real = lambda n, g: TX[torch.randint(len(TX), (n,), generator=g)]
    for name, kind, kw in (("standard", "standard", {}), ("moving earth", "wasserstein", {"d_steps": 3})):
        rows = []
        for s in range(3):
            G, _, _ = game(kind, s, 8000, (5e-4, 5e-4), real=real, z=16, h=128, dim=64, **kw)
            with torch.no_grad():
                x = G(torch.randn(2000, 16, generator=torch.Generator().manual_seed(1)))
            rows.append(quality(x)); near = torch.cdist(x[:500], TX).min(1).values.mean().item(); nearv = torch.cdist(x[:500], VX).min(1).values.mean().item()
            rows[-1] |= {"nearer to training pictures": r3(nearv / near)}
            if s == 0 and kind == "wasserstein":
                nets["digits"] = pack(G)
            print(name, s, rows[-1], flush=True)
        res[name] = {k: r3(np.mean([r[k] for r in rows])) for k in rows[0]}
    m, V = gc.pca(16); L = (TX - m) @ V.T; g = torch.Generator().manual_seed(1)
    res["bell curve in PCA"] = quality(((torch.randn(2000, 16, generator=g) * L.std(0)) @ V + m).clamp(0, 1))
    enc, dec = gc.vae(8, 0)
    with torch.no_grad():
        res["VAE"] = quality(dec(torch.randn(2000, 8, generator=g)))
    res["real digits"] = quality(VX)
    print(json.dumps(res, indent=0))
    facts["digits"] = res


def part_request():
    "a digit on request: how often does the classifier read what was ordered?"
    rows = []
    for s in range(3):
        G, _, _ = game("wasserstein", s, 8000, (5e-4, 5e-4), 3, z=16, h=128, dim=64, cond=True)
        y = torch.arange(10).repeat_interleave(200); g = torch.Generator().manual_seed(1)
        with torch.no_grad():
            p = judge(G(torch.cat([torch.randn(2000, 16, generator=g), F.one_hot(y, 10).float()], 1))).argmax(1)
        rows.append([(p == y).float().mean().item(), *[(p[y == c] == c).float().mean().item() for c in range(10)]])
        if s == 0:
            nets["request"] = pack(G)
        print(s, r3(rows[-1][0]), flush=True)
    a = np.mean(rows, 0)
    facts["request"] = {"right": r3(a[0]), "by digit": [r3(v) for v in a[1:]]}


# ---------------------------------------------------------------- two worlds without pairs
def part_pairs():
    "four clusters here, the same four turned by 45 degrees there. With and without the way back: does the translation keep points apart?"
    def world(n, g, turn):
        a = torch.randint(4, (n,), generator=g) * math.pi / 2 + turn
        return 2 * torch.stack([torch.cos(a), torch.sin(a)], 1) + .15 * torch.randn(n, 2, generator=g)
    res = {}
    for name, w in (("without the way back", 0.), ("with the way back", 10.)):
        fit, back, kinds = [], [], []
        for s in range(8):
            g = torch.Generator().manual_seed(s)
            AB, BA, DA, DB = mlp([2, 48, 48, 2], s), mlp([2, 48, 48, 2], s + 1), mlp([2, 48, 48, 1], s + 2), mlp([2, 48, 48, 1], s + 3)
            og, od = torch.optim.Adam([*AB.parameters(), *BA.parameters()], 5e-4, betas=(.5, .999)), torch.optim.Adam([*DA.parameters(), *DB.parameters()], 5e-4, betas=(.5, .999))
            for i in range(3000):
                a, b = world(128, g, 0.), world(128, g, math.pi / 4)
                ld = sum(((D(r) - 1) ** 2).mean() + (D(f.detach()) ** 2).mean() for D, r, f in ((DB, b, AB(a)), (DA, a, BA(b))))
                od.zero_grad(); ld.backward(); od.step()
                fb, fa = AB(a), BA(b)
                lg = ((DB(fb) - 1) ** 2).mean() + ((DA(fa) - 1) ** 2).mean() + w * ((BA(fb) - a).abs().mean() + (AB(fa) - b).abs().mean())
                og.zero_grad(); lg.backward(); og.step()
            with torch.no_grad():
                gg = torch.Generator().manual_seed(99); k = torch.arange(4).repeat_interleave(100); ang = k * math.pi / 2
                a = 2 * torch.stack([torch.cos(ang), torch.sin(ang)], 1) + .15 * torch.randn(400, 2, generator=gg)
                fb = AB(a); c = 2 * torch.stack([torch.cos(torch.arange(4) * math.pi / 2 + math.pi / 4), torch.sin(torch.arange(4) * math.pi / 2 + math.pi / 4)], 1)
                d, j = torch.cdist(fb, c).min(1)
                fit.append((d < .6).float().mean().item()); back.append((BA(fb) - a).norm(dim=1).mean().item()); kinds.append(len({int(j[k == q].mode().values) for q in range(4)}))
                if s < 3:
                    nets.setdefault("pairs", {}).setdefault(name, []).append([[round(v, 2) for v in r] for r in fb[::4].tolist()]); nets["pairs"]["from"] = [[round(v, 2) for v in r] for r in a[::4].tolist()]
        res[name] = {"looks right": r3(np.mean(fit)), "comes back to within": r3(np.mean(back)), "clusters kept apart": kinds}
        print(name, res[name], flush=True)
    facts["pairs"] = res


# ---------------------------------------------------------------- scoring
def features(x):
    if not hasattr(features, "net"):
        judge(X[:2]); features.net = gc._judge[0]
    with torch.no_grad():
        return features.net[:2](x).numpy()


def frechet(a, b):
    ma, mb, Ca, Cb = a.mean(0), b.mean(0), np.cov(a.T), np.cov(b.T)
    e, U = np.linalg.eigh(Ca); R = (U * np.sqrt(np.maximum(e, 0))) @ U.T
    return float(((ma - mb) ** 2).sum() + np.trace(Ca) + np.trace(Cb) - 2 * np.sqrt(np.maximum(np.linalg.eigvalsh(R @ Cb @ R), 0)).sum())


def part_score():
    "the Frechet distance between features of real and made pictures: what moves it, and how much does the number of pictures matter?"
    fr = features(TX); res = {}
    g = torch.Generator().manual_seed(0); V_ = features(VX)
    res["real against real"] = r3(frechet(fr, V_))
    res["a bit of noise"] = r3(frechet(fr, features((VX + .1 * torch.randn(VX.shape, generator=g)).clamp(0, 1))))
    res["blurred"] = r3(frechet(fr, features(F.avg_pool2d(F.pad(VX.view(-1, 1, 8, 8), (1, 1, 1, 1), mode="replicate"), 3, 1).reshape(-1, 64))))
    res["one digit missing"] = r3(frechet(fr, features(VX[VY != 7])))
    res["only one kind of digit"] = r3(frechet(fr, features(VX[VY == 3])))
    res["the training pictures themselves"] = 0.0
    rng = np.random.default_rng(0)
    res["by number"] = {str(n): r3(np.mean([frechet(fr, features(X[torch.tensor(rng.choice(1797, n, replace=False))])) for _ in range(10)])) for n in (50, 100, 200, 400, 1000)}
    print(json.dumps(res, indent=0))
    facts["score"] = res


if __name__ == "__main__":
    raise SystemExit(gc.main({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_")}))
