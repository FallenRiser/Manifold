"""Every number behind the "Autoencoders & VAEs" track.

    python scripts/gen_cases.py linear beyond     # run these parts and store their numbers
    python scripts/gen_cases.py --check linear    # run them and compare with what is stored

They write src/data/genFacts.json, and the small networks of the labs go to src/data/genNets.json. The pictures are the 1,797
digits of scikit-learn, 8 by 8. Processor only, three threads.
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
from torch.nn import functional as F

torch.set_num_threads(3)
ROOT = Path(__file__).resolve().parent.parent
OUT, NETS = ROOT / "src" / "data" / "genFacts.json", ROOT / "src" / "data" / "genNets.json"
facts, nets = {}, {}
r3 = lambda x: round(float(x), 3)
r4 = lambda x: float("%.4g" % float(x))

D = load_digits()
_p = np.random.default_rng(0).permutation(1797)
X, Y = torch.tensor(D.images[_p].reshape(-1, 64) / 16, dtype=torch.float32), torch.tensor(D.target[_p])
TX, TY, VX, VY = X[:1200], Y[:1200], X[1200:], Y[1200:]


def mlp(sizes, seed, last=None):
    torch.manual_seed(seed)
    out = []
    for i, (a, b) in enumerate(zip(sizes, sizes[1:])):
        out += [nn.Linear(a, b)] + ([nn.ReLU()] if i < len(sizes) - 2 else [last] if last else [])
    return nn.Sequential(*out)


def fit(params, loss, steps, lr=2e-3, batch=64, seed=0, wd=0., data=TX):
    params, g = list(params), torch.Generator().manual_seed(seed)
    opt = torch.optim.AdamW(params, lr, weight_decay=wd)
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = lr * min(1, (i + 1) / 50) * (.5 + .5 * math.cos(math.pi * i / steps))
        x = data[torch.randint(len(data), (batch,), generator=g)]
        l = loss(x, g); opt.zero_grad(); l.backward(); opt.step()
    return l.item()


def pack(m):
    "plain numbers for the browser: [table, border, bend after it]"
    out, L = [], list(m)
    for i, q in enumerate(L):
        if isinstance(q, nn.Linear):
            out.append([[[round(v, 3) for v in r] for r in q.weight.tolist()], [round(v, 3) for v in q.bias.tolist()], type(L[i + 1]).__name__ if i + 1 < len(L) else ""])
    return out


def pca(k, x=TX):
    m = x.mean(0); U, S, V = torch.linalg.svd(x - m, full_matrices=False)
    return m, V[:k]


mse = lambda a, b: ((a - b) ** 2).mean().item()


# ---------------------------------------------------------------- without a bend
def part_linear():
    "a network without bends against PCA: the same error, and the same plane"
    res = {}
    for k in (2, 4, 8):
        m, V = pca(k); p = mse((VX - m) @ V.T @ V + m, VX); rows = []
        for s in range(3):
            enc, dec = mlp([64, k], s), mlp([k, 64], s + 50)
            fit([*enc.parameters(), *dec.parameters()], lambda x, g: ((dec(enc(x)) - x) ** 2).mean(), 6000, .01, 256, s)
            with torch.no_grad():
                e = mse(dec(enc(VX)), VX); Q, _ = torch.linalg.qr(dec[0].weight)
                angle = torch.arccos(torch.linalg.svdvals(Q.T @ V.T).clamp(-1, 1)).max().item() * 180 / math.pi
            rows.append([e, angle])
        res[str(k)] = {"pca": r4(p), "network": r4(np.mean([a for a, _ in rows])), "largest angle, degrees": r3(max(b for _, b in rows))}
        print(k, res[str(k)], flush=True)
    facts["linear"] = res


def autoencoder(k, s, h=128, steps=5000, wd=1e-3, data=TX):
    enc, dec = mlp([64, h, h, k], s), mlp([k, h, h, 64], s + 50, nn.Sigmoid())
    fit([*enc.parameters(), *dec.parameters()], lambda x, g: ((dec(enc(x)) - x) ** 2).mean(), steps, 3e-3, 64, s, wd, data)
    return enc, dec


def part_beyond():
    res = {"ks": [1, 2, 3, 4, 8, 16, 32]}
    for name in ("pca", "network", "network, on its own training pictures"):
        res[name] = []
    for k in res["ks"]:
        m, V = pca(k); res["pca"].append(r4(mse((VX - m) @ V.T @ V + m, VX)))
        a, b = [], []
        for s in range(3):
            enc, dec = autoencoder(k, s)
            with torch.no_grad():
                a.append(mse(dec(enc(VX)), VX)); b.append(mse(dec(enc(TX)), TX))
        res["network"].append(r4(np.mean(a))); res["network, on its own training pictures"].append(r4(np.mean(b)))
        print(k, res["pca"][-1], res["network"][-1], res["network, on its own training pictures"][-1], flush=True)
    res["mean picture"] = r4(mse(TX.mean(0).expand_as(VX), VX))
    facts["beyond"] = res


# ---------------------------------------------------------------- repairing noise
def part_noise():
    res = {"noise": [.1, .2, .3, .5], "kinds": {}}
    dirt = lambda x, s, g: (x + s * torch.randn(x.shape, generator=g)).clamp(0, 1)
    ways = {}
    g0 = torch.Generator().manual_seed(9)
    dirty = {s: dirt(VX, s, g0) for s in res["noise"]}
    res["kinds"]["left as it is"] = [r4(mse(dirty[s], VX)) for s in res["noise"]]
    m, V = pca(12); res["kinds"]["PCA with 12 numbers"] = [r4(mse(((dirty[s] - m) @ V.T @ V + m).clamp(0, 1), VX)) for s in res["noise"]]
    blur = lambda x: F.conv2d(F.pad(x.view(-1, 1, 8, 8), (1, 1, 1, 1), mode="replicate"), torch.tensor([[1., 2, 1], [2, 4, 2], [1, 2, 1]])[None, None] / 16).reshape(-1, 64)
    res["kinds"]["blurred"] = [r4(mse(blur(dirty[s]), VX)) for s in res["noise"]]
    for name, clean in (("autoencoder that never saw noise", True), ("autoencoder that learned to repair", False)):
        rows = []
        for s0 in range(3):
            enc, dec = mlp([64, 128, 24], s0), mlp([24, 128, 64], s0 + 50, nn.Sigmoid())
            fit([*enc.parameters(), *dec.parameters()], lambda x, g: ((dec(enc(x if clean else dirt(x, float(torch.rand(1, generator=g)) * .6, g))) - x) ** 2).mean(), 6000, 3e-3, 64, s0, 1e-3)
            with torch.no_grad():
                rows.append([mse(dec(enc(dirty[s])), VX) for s in res["noise"]])
            if s0 == 0 and not clean:
                nets["repair"] = {"enc": pack(enc), "dec": pack(dec)}
        res["kinds"][name] = [r4(v) for v in np.mean(rows, 0)]
    print(json.dumps(res, indent=0), flush=True)
    facts["noise"] = res


# ---------------------------------------------------------------- few units at a time
def part_sparse():
    res = {}
    for name, l1 in (("no price", 0.), ("small price", .002), ("medium price", .01), ("high price", .05)):
        rows = []
        for s in range(3):
            enc, dec = mlp([64, 128], s, nn.ReLU()), mlp([128, 64], s + 50)

            def loss(x, g):
                h = enc(x); W = dec[0].weight / dec[0].weight.norm(dim=0, keepdim=True).clamp_min(1e-6)
                return ((h @ W.T + dec[0].bias - x) ** 2).sum(1).mean() + l1 * 10 * h.sum(1).mean()
            fit([*enc.parameters(), *dec.parameters()], loss, 5000, 3e-3, 64, s)
            with torch.no_grad():
                h = enc(VX); W = dec[0].weight / dec[0].weight.norm(dim=0, keepdim=True).clamp_min(1e-6)
                on = h > 1e-3
                # how clearly does a unit stand for one digit? share of its firing that comes from its favourite digit
                best = torch.stack([h[VY == c].mean(0) for c in range(10)]); clear = (best.max(0).values / best.sum(0).clamp_min(1e-9))[on.any(0)].mean()
                rows.append([mse(h @ W.T + dec[0].bias, VX), on.float().sum(1).mean().item(), on.any(0).float().sum().item(), clear.item()])
            if s == 0 and name == "medium price":
                order = on.float().mean(0).argsort(descending=True)[:40]
                nets["sparse"] = {"enc": pack(enc), "W": [[round(v, 3) for v in r] for r in W.tolist()], "b": [round(v, 3) for v in dec[0].bias.tolist()], "order": order.tolist()}
        a = np.mean(rows, 0)
        res[name] = {"error": r4(a[0]), "units on": r3(a[1]), "units ever used": r3(a[2]), "favourite digit": r3(a[3])}
        print(name, res[name], flush=True)
    facts["sparse"] = res


def part_strokes():
    "the same, but a unit may only add ink, never take any away"
    res = {}
    for name, l1 in (("small price", .002), ("medium price", .01), ("high price", .05)):
        rows = []
        for s in range(3):
            enc, dec = mlp([64, 128], s, nn.ReLU()), mlp([128, 64], s + 50); W, b = dec[0].weight, dec[0].bias; opt = torch.optim.Adam([*enc.parameters(), W, b], 3e-3); g = torch.Generator().manual_seed(s)
            with torch.no_grad(): W.abs_()
            for i in range(4000):
                for q in opt.param_groups: q["lr"] = 3e-3 * (.5 + .5 * math.cos(math.pi * i / 4000))
                x = TX[torch.randint(len(TX), (128,), generator=g)]; h = enc(x); l = ((h @ W.T + b - x) ** 2).sum(1).mean() + l1 * 10 * h.sum(1).mean(); opt.zero_grad(), l.backward(), opt.step()
                with torch.no_grad(): W.clamp_(min=0); W.div_(W.norm(dim=0, keepdim=True).clamp_min(1e-6))
            with torch.no_grad():
                h = enc(VX); on = h > 1e-3; best = torch.stack([h[VY == c].mean(0) for c in range(10)]); clear = (best.max(0).values / best.sum(0).clamp_min(1e-9))[on.any(0)].mean()
                rows.append([mse(h @ W.T + b, VX), on.float().sum(1).mean().item(), on.any(0).float().sum().item(), clear.item(), (W > .15).float().sum(0)[on.any(0)].mean().item()])
            if s == 0 and name == "small price":
                nets["strokes"] = {"enc": pack(enc), "W": [[round(v, 3) for v in r] for r in W.tolist()], "b": [round(v, 3) for v in b.tolist()]}
        a = np.mean(rows, 0); res[name] = {"error": r4(a[0]), "units on": r3(a[1]), "units ever used": r3(a[2]), "favourite digit": r3(a[3]), "pixels in a stroke": r3(a[4])}; print(name, res[name], flush=True)
    facts["strokes"] = res


# ---------------------------------------------------------------- the odd one out
def auc(bad, good):
    a = torch.cat([bad, good]); r = a.argsort().argsort().float() + 1
    return ((r[:len(bad)].sum() - len(bad) * (len(bad) + 1) / 2) / (len(bad) * len(good))).item()


def part_odd():
    "nine digits are normal, the tenth never came up in training. Does the rebuilding error give it away?"
    res = {"network": [], "pca": [], "nearest": []}
    for c in range(10):
        tr = TX[TY != c]; good, bad = VX[VY != c], VX[VY == c]
        a = []
        for s in range(2):
            enc, dec = autoencoder(6, s, 64, 3000, 1e-3, tr)
            e = lambda x: ((dec(enc(x)) - x) ** 2).mean(1).detach()
            a.append(auc(e(bad), e(good)))
        m, V = pca(12, tr); f = lambda x: (((x - m) @ V.T @ V + m - x) ** 2).mean(1)
        n = lambda x: torch.cdist(x, tr).min(1).values
        res["network"].append(r3(np.mean(a))); res["pca"].append(r3(auc(f(bad), f(good)))); res["nearest"].append(r3(auc(n(bad), n(good))))
        print(c, res["network"][-1], res["pca"][-1], res["nearest"][-1], flush=True)
    res["means"] = {k: r3(np.mean(res[k])) for k in ("network", "pca", "nearest")}
    print(res["means"])
    facts["odd"] = res


# ---------------------------------------------------------------- the variational one
def vae(k, s, beta=1., steps=6000, h=128, data=TX, sd=.15):
    "the pixels have a bell curve with spread sd around the decoder's picture; beta is the weight of the KL part"
    enc, dec = mlp([64, h, h, 2 * k], s), mlp([k, h, h, 64], s + 50, nn.Sigmoid())

    def loss(x, g):
        m, lv = enc(x).chunk(2, 1); z = m + torch.exp(lv / 2) * torch.randn(m.shape, generator=g)
        return ((dec(z) - x) ** 2).sum(1).mean() / (2 * sd * sd) + beta * .5 * (m ** 2 + lv.exp() - 1 - lv).sum(1).mean()
    fit([*enc.parameters(), *dec.parameters()], loss, steps, 2e-3, 64, s, 0., data)
    return enc, dec


_judge = None


def judge(x):
    "a classifier for real digits: how sure is it, and of what?"
    global _judge
    if _judge is None:
        _judge = [mlp([64, 128, 10], 900 + s) for s in range(3)]
        with torch.enable_grad():                              # the first call may come from inside no_grad
            for s, m in enumerate(_judge):
                g = torch.Generator().manual_seed(s); opt = torch.optim.AdamW(m.parameters(), 2e-3, weight_decay=.01)
                for i in range(1500):
                    b = torch.randint(1797, (64,), generator=g); l = F.cross_entropy(m(X[b] + .1 * torch.randn(64, 64, generator=g)), Y[b]); opt.zero_grad(); l.backward(); opt.step()
    with torch.no_grad():
        return sum(torch.softmax(m(x), 1) for m in _judge) / 3


def quality(x):
    "share that a classifier recognises clearly, distance to the nearest real digit against the distance real digits have, digits that turn up"
    p = judge(x); d = torch.cdist(x, TX).min(1).values.mean().item()
    real = torch.cdist(VX, TX).min(1).values.mean().item()
    n = torch.bincount(p.argmax(1), minlength=10).float(); q = n / n.sum()
    return {"clear": r3((p.max(1).values > .9).float().mean()), "distance": r3(d / real), "kinds": r3(2 ** -(q[q > 0] * q[q > 0].log2()).sum().item())}


def part_map():
    "two numbers for each digit: once squeezed only, once with the bell curve. What lies between the digits?"
    res = {}
    for name, make in (("squeezed only", lambda s: autoencoder(2, s)), ("with a bell curve", lambda s: vae(2, s))):
        rows = []
        for s in range(3):
            enc, dec = make(s)
            with torch.no_grad():
                z = enc(VX)[:, :2]; zt = enc(TX)[:, :2]; g = torch.Generator().manual_seed(1)
                if name == "squeezed only":                    # points drawn evenly from the box that the codes fill
                    lo, hi = zt.quantile(.02, 0), zt.quantile(.98, 0); w = lo + (hi - lo) * torch.rand(1000, 2, generator=g)
                else:
                    w = torch.randn(1000, 2, generator=g)
                rows.append({"error": mse(dec(z), VX), **quality(dec(w)), "spread": [r3(v) for v in zt.std(0)]})
            if s == 0:
                nets["map " + name] = {"enc": pack(enc), "dec": pack(dec), "z": [[round(v, 2) for v in r] for r in z[:400].tolist()], "y": VY[:400].tolist()}
        res[name] = {k: r4(np.mean([r[k] for r in rows])) for k in ("error", "clear", "distance", "kinds")} | {"spread": rows[0]["spread"]}
        print(name, res[name], flush=True)
    res["real digits"] = quality(VX)
    print(res["real digits"])
    facts["map"] = res


def part_box():
    "points drawn from the box that the codes fill, with 2, 4, 8 and 16 numbers for each digit: how many become a clear digit?"
    res = {}
    for k in (2, 4, 8, 16):
        for name, make in (("squeezed only", autoencoder), ("with a bell curve", vae)):
            rows = []
            for s in range(2):
                enc, dec = make(k, s)
                with torch.no_grad():
                    zt = enc(TX)[:, :k]; g = torch.Generator().manual_seed(1); lo, hi = zt.quantile(.02, 0), zt.quantile(.98, 0)
                    w = lo + (hi - lo) * torch.rand(1000, k, generator=g) if name == "squeezed only" else torch.randn(1000, k, generator=g); rows.append(quality(dec(w)))
            res.setdefault(name, {})[str(k)] = {q: r4(np.mean([r[q] for r in rows])) for q in ("clear", "distance", "kinds")}; print(k, name, res[name][str(k)], flush=True)
    facts["box"] = res


def part_dial():
    "beta from 0 to 30, eight hidden numbers: what does it cost, and how many of them are used?"
    res = {"beta": [.0, .03, .1, .3, 1., 3., 10., 30.], "rows": []}
    for b in res["beta"]:
        rows = []
        for s in range(3):
            enc, dec = vae(8, s, b, 4000)
            with torch.no_grad():
                m, lv = enc(VX).chunk(2, 1); kl = .5 * (m ** 2 + lv.exp() - 1 - lv)
                g = torch.Generator().manual_seed(1)
                rows.append([mse(dec(m), VX), kl.sum(1).mean().item() / math.log(2), (kl.mean(0) > .05).sum().item(), quality(dec(torch.randn(1000, 8, generator=g)))["clear"]])
        a = np.mean(rows, 0)
        res["rows"].append({"error": r4(a[0]), "bits": r3(min(a[1], 9999)), "used": r3(a[2]), "clear": r3(a[3])})
        print(b, res["rows"][-1], flush=True)
    facts["dial"] = res


def part_bound():
    "a world with one hidden number, where the true log-likelihood can be worked out: the bound stays below it, and by exactly the KL"
    f = lambda z: 1.6 * np.tanh(1.2 * z); s = .4
    Z = np.linspace(-8, 8, 40001); dz = Z[1] - Z[0]; pz = np.exp(-Z ** 2 / 2) / math.sqrt(2 * math.pi)
    norm = lambda x, m, sd: np.exp(-(x - m) ** 2 / 2 / sd ** 2) / sd / math.sqrt(2 * math.pi)
    res = {"x": 1.2, "rows": []}; x = res["x"]
    lik = norm(x, f(Z), s); px = (pz * lik).sum() * dz; post = pz * lik / px
    for m, sd in ((0., 1.), (.5, .6), (.9, .4), (1.05, .33)):
        q = norm(Z, m, sd)
        elbo = (q * (np.log(np.maximum(pz * lik, 1e-300)) - np.log(np.maximum(q, 1e-300)))).sum() * dz
        kl = (q * (np.log(np.maximum(q, 1e-300)) - np.log(np.maximum(post, 1e-300)))).sum() * dz
        res["rows"].append({"m": m, "s": sd, "bound": r3(elbo), "gap": r3(kl), "together": r3(elbo + kl)})
    res["true"] = r3(math.log(px)); mean = (post * Z).sum() * dz; res["posterior"] = [r3(mean), r3(math.sqrt((post * (Z - mean) ** 2).sum() * dz))]
    print(res)
    facts["bound"] = res


def part_blur():
    "one picture with two equally good endings: what does the squared error make of it? And how sharp are the pictures?"
    sharp = lambda x: ((x.view(-1, 8, 8)[:, :, 1:] - x.view(-1, 8, 8)[:, :, :-1]) ** 2).mean().item() + ((x.view(-1, 8, 8)[:, 1:] - x.view(-1, 8, 8)[:, :-1]) ** 2).mean().item()
    enc, dec = vae(2, 0); enc8, dec8 = vae(8, 0)
    g = torch.Generator().manual_seed(0)
    with torch.no_grad():
        res = {"real": r4(sharp(VX)), "rebuilt, 2 numbers": r4(sharp(dec(enc(VX)[:, :2]))), "rebuilt, 8 numbers": r4(sharp(dec8(enc8(VX)[:, :8]))), "new ones, 8 numbers": r4(sharp(dec8(torch.randn(1000, 8, generator=g))))}
    print(res)
    facts["blur"] = res


def part_list():
    "codes from a fixed list: four places, each with one of K entries"
    res = {}
    for K in (4, 16, 64):
        rows = []
        for s in range(3):
            P, d = 4, 8
            enc, dec = mlp([64, 128, P * d], s), mlp([P * d, 128, 64], s + 50, nn.Sigmoid())
            torch.manual_seed(s); book = nn.Parameter(torch.randn(K, d) * .5)
            seen = torch.zeros(K)

            def look(h):
                e = h.view(-1, d); i = torch.cdist(e, book).argmin(1); return e, book[i], i

            def loss(x, g):
                e, q, i = look(enc(x)); seen.index_add_(0, i, torch.ones(len(i)))
                z = e + (q - e).detach()                         # forwards the entry, backwards as if nothing had happened
                return ((dec(z.view(-1, P * d)) - x) ** 2).sum(1).mean() + ((e.detach() - q) ** 2).sum(1).mean() + .25 * ((e - q.detach()) ** 2).sum(1).mean()
            opt = torch.optim.AdamW([*enc.parameters(), *dec.parameters(), book], 3e-3); g = torch.Generator().manual_seed(s)
            for i in range(5000):
                if i % 250 == 249 and i < 4000:                  # entries that nobody uses get the place of a real code
                    with torch.no_grad():
                        dead = torch.where(seen < 5)[0]; e = enc(TX).view(-1, d); book[dead] = e[torch.randint(len(e), (len(dead),), generator=g)]
                    seen.zero_()
                for q in opt.param_groups:
                    q["lr"] = 3e-3 * (.5 + .5 * math.cos(math.pi * i / 5000))
                l = loss(TX[torch.randint(1200, (64,), generator=g)], g); opt.zero_grad(); l.backward(); opt.step()
            with torch.no_grad():
                e, q, i = look(enc(VX)); rows.append([mse(dec(q.view(-1, P * d)), VX), len(i.unique())])
            if s == 0 and K == 16:
                codes = i.view(-1, P)
                nets["list"] = {"dec": pack(dec), "book": [[round(v, 3) for v in r] for r in book.tolist()], "codes": codes[:60].tolist(), "y": VY[:60].tolist()}
        a = np.mean(rows, 0)
        res[str(K)] = {"error": r4(a[0]), "used": r3(a[1]), "bits": r3(4 * math.log2(K))}
        print(K, res[str(K)], flush=True)
    m, V = pca(1); res["pca with one number"] = r4(mse((VX - m) @ V.T @ V + m, VX))
    facts["list"] = res


def main(parts):
    check, names, bad = "--check" in sys.argv, [a for a in sys.argv[1:] if not a.startswith("-")], 0
    for n in names:
        t = time.time(); parts[n](); print(f"{n}: {time.time() - t:.0f} s", flush=True)
        old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
        if check:
            if json.loads(json.dumps(facts[n])) != old.get(n):
                bad += 1; print("DIFFERENT from the file:", n)
            continue
        old[n] = facts[n]
        for path, have in ((OUT, old), (NETS, (json.loads(NETS.read_text(encoding="utf-8")) if NETS.exists() else {}) | nets)):
            if have:
                tmp = path.with_suffix(".tmp"); tmp.write_text(json.dumps(have, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n"); os.replace(tmp, path)
    return bad


if __name__ == "__main__":
    raise SystemExit(main({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_")}))
