"""Training runs for the "Optimisers" track. Run through optim_cases.py. Many runs share one stack of matrices."""
import math
import time

import numpy as np
import torch

torch.set_num_threads(3)
CPU = torch.device("cpu")


def digits():
    from sklearn.datasets import load_digits
    from sklearn.model_selection import train_test_split
    X, y = load_digits(return_X_y=True)
    a, b, c, d = train_test_split(X.astype("f4") / 16, y, test_size=500, random_state=0, stratify=y)
    return [torch.tensor(v) for v in (a, b)] + [torch.tensor(v, dtype=torch.long) for v in (c, d)]


class Stack:
    "R plain networks with the same shape, each with its own start: weights of shape (R, in, out)"

    def __init__(s, sizes, seeds, act="relu", init="he", scale=1.0, layers_same=False):
        s.R, s.act = len(seeds), act
        s.W, s.B = [], []
        for i, (n, m) in enumerate(zip(sizes, sizes[1:])):
            w = torch.stack([torch.randn(n, m, generator=torch.Generator().manual_seed(1000 * sd + i)) for sd in seeds])
            k = {"he": math.sqrt(2 / n), "xavier": math.sqrt(2 / (n + m))}[init] * scale
            s.W.append((w * k).requires_grad_())
            s.B.append(torch.zeros(s.R, 1, m, requires_grad=True))
        s.P = s.W + s.B

    def __call__(s, X):
        h = X.expand(s.R, *X.shape[-2:]) if X.dim() == 2 else X
        f = {"relu": torch.relu, "sigmoid": torch.sigmoid, "tanh": torch.tanh}[s.act]
        for i, (w, b) in enumerate(zip(s.W, s.B)):
            h = torch.baddbmm(b, h, w)
            if i < len(s.W) - 1:
                h = f(h)
        return h


def loss_of(z, y, each=False):
    l = torch.nn.functional.cross_entropy(z.reshape(-1, z.shape[-1]), (y.expand(z.shape[0], -1) if y.dim() == 1 else y).reshape(-1), reduction="none").reshape(z.shape[0], -1)
    return l if each else l.mean(1)


class Many:
    "the same optimiser on every run of a stack, with a step size of its own for each run"

    def __init__(s, P, name, lr, b1=.9, b2=.999, wd=0.0, clip=None):
        s.P, s.name, s.b1, s.b2, s.wd, s.clip, s.t = P, name, b1, b2, wd, clip, 0
        s.lr = torch.as_tensor(lr, dtype=torch.float32).reshape(-1, 1, 1)
        s.m = [torch.zeros_like(p) for p in P]
        s.v = [torch.zeros_like(p) for p in P]

    @torch.no_grad()
    def step(s, k=1.0):
        s.t += 1
        G = [p.grad for p in s.P]
        if s.clip:
            n = torch.sqrt(sum((g ** 2).sum((1, 2), keepdim=True) for g in G))
            G = [g * torch.clamp(s.clip / (n + 1e-12), max=1) for g in G]
        for i, (p, g) in enumerate(zip(s.P, G)):
            m, v, lr = s.m[i], s.v[i], s.lr * k
            if s.wd and s.name != "adamw":
                g = g + s.wd * p
            if s.name == "sgd":
                p -= lr * g
            elif s.name == "momentum":
                m.mul_(s.b1).add_(g); p -= lr * m
            elif s.name == "adagrad":
                v.add_(g * g); p -= lr * g / (v.sqrt() + 1e-8)
            elif s.name == "rmsprop":
                v.mul_(s.b2).add_(g * g, alpha=1 - s.b2); p -= lr * g / (v.sqrt() + 1e-8)
            elif s.name in ("adam", "adamw"):
                m.mul_(s.b1).add_(g, alpha=1 - s.b1); v.mul_(s.b2).add_(g * g, alpha=1 - s.b2)
                if s.name == "adamw" and s.wd:
                    p -= lr * s.wd * p
                p -= lr * (m / (1 - s.b1 ** s.t)) / ((v / (1 - s.b2 ** s.t)).sqrt() + 1e-8)
            elif s.name in ("lars", "lamb"):
                if s.name == "lars":
                    u = g
                else:
                    m.mul_(s.b1).add_(g, alpha=1 - s.b1); v.mul_(s.b2).add_(g * g, alpha=1 - s.b2)
                    u = (m / (1 - s.b1 ** s.t)) / ((v / (1 - s.b2 ** s.t)).sqrt() + 1e-6)
                a, b = torch.sqrt((p ** 2).sum((1, 2), keepdim=True)), torch.sqrt((u ** 2).sum((1, 2), keepdim=True))
                trust = torch.where(a > 0, a / (b + 1e-12), torch.ones_like(a)) if p.shape[1] > 1 else torch.ones_like(a)
                if s.name == "lars":
                    m.mul_(s.b1).add_(trust * u, alpha=lr if lr.numel() == 1 else 1.) if lr.numel() == 1 else m.mul_(s.b1).add_(lr * trust * u)
                    p -= m
                else:
                    p -= lr * trust * u
            elif s.name == "lion":
                u = torch.sign(s.b1 * m + (1 - s.b1) * g); m.mul_(.99).add_(g, alpha=.01); p -= lr * u
            elif s.name == "muon":
                m.mul_(s.b1).add_(g)
                if min(p.shape[1:]) > 1:
                    u = m / (torch.linalg.matrix_norm(m, keepdim=True) + 1e-12)
                    for _ in range(6):
                        u = 1.5 * u - .5 * u @ (u.transpose(1, 2) @ u) if p.shape[1] >= p.shape[2] else 1.5 * u - .5 * (u @ u.transpose(1, 2)) @ u
                    p -= lr * u * math.sqrt(max(p.shape[1:]) / min(p.shape[1:]))
                else:
                    p -= lr * m / (torch.sqrt((m ** 2).sum((1, 2), keepdim=True)) + 1e-12)
            else:
                raise KeyError(s.name)
        for p in s.P:
            p.grad = None


# wide enough that the best step size is never the first or the last one
GRID = {"sgd": (.01, .03, .1, .3, 1., 3.), "momentum": (.001, .003, .01, .03, .1, .3), "adagrad": (.003, .01, .03, .1, .3), "rmsprop": (3e-4, .001, .003, .01, .03),
        "adam": (.001, .003, .01, .03, .1), "lion": (1e-4, 3e-4, .001, .003, .01), "muon": (.001, .003, .01, .03, .1)}


def race(sizes, data, steps, batch, names, seeds=5, act="relu", grid=GRID, noise=0.0, **kw):
    "every optimiser with every step size of its grid, on the same starts and the same batches"
    A, B, a, b = data
    if noise:
        g = torch.Generator().manual_seed(9); bad = torch.rand(len(a), generator=g) < noise
        a = torch.where(bad, torch.randint(10, (len(a),), generator=g), a)
    out = {}
    for n in names:
        lrs = grid[n]
        sd = [s for _ in lrs for s in range(seeds)]
        net = Stack(sizes, sd, act=act, **kw)
        opt = Many(net.P, n, [l for l in lrs for _ in range(seeds)])
        g, curve = torch.Generator().manual_seed(0), []
        for i in range(steps):
            q = torch.randint(len(A), (batch,), generator=g)
            loss_of(net(A[q]), a[q]).sum().backward()
            opt.step()
            if (i + 1) % (steps // 20) == 0:
                with torch.no_grad():
                    curve.append(loss_of(net(A), a).reshape(len(lrs), seeds))
        with torch.no_grad():
            tr = loss_of(net(A), a).reshape(len(lrs), seeds)
            ac = (net(B).argmax(-1) == b).float().mean(1).reshape(len(lrs), seeds)
        tr = torch.nan_to_num(tr, nan=99., posinf=99.)
        k = int(tr.mean(1).argmin())
        out[n] = {"lr": lrs[k], "loss": round(float(tr[k].mean()), 4), "acc": round(float(ac[k].mean()), 3), "spread": round(float(ac[k].max() - ac[k].min()), 3),
                  "all": [[l, round(float(tr[i].mean()), 3), round(float(ac[i].mean()), 3)] for i, l in enumerate(lrs)],
                  "curve": [round(float(torch.nan_to_num(c[k], nan=99.).mean()), 4) for c in curve]}
        print(f"  {n:9} best lr {lrs[k]:<7} loss {out[n]['loss']:<8} test {out[n]['acc']} ±{out[n]['spread']}   {[x[1] for x in out[n]['all']]}", flush=True)
    return out


def parts(facts):
    def fair():
        D, t = digits(), time.time()
        f = {}
        print("shallow, 300 steps"); f["shallow"] = race([64, 64, 10], D, 300, 32, ["sgd", "momentum", "adagrad", "rmsprop", "adam", "lion", "muon"])
        print("deep and narrow, 600 steps %.0fs" % (time.time() - t)); f["deep"] = race([64] + [16] * 8 + [10], D, 600, 32, ["sgd", "momentum", "adagrad", "rmsprop", "adam", "muon"])
        print("done %.0fs" % (time.time() - t))
        facts["fair"] = f

    def fade():
        "ten sigmoid layers: is it the gradient or the optimiser?"
        D = digits()
        A, B, a, b = D
        f = {}
        for act, init in (("sigmoid", "xavier"), ("tanh", "xavier"), ("relu", "he")):
            net = Stack([64] + [32] * 9 + [10], range(5), act=act, init=init)
            loss_of(net(A[:256]), a[:256]).sum().backward()
            g = torch.stack([w.grad.pow(2).mean((1, 2)).sqrt() for w in net.W])
            f[act] = [float(f"{x:.2e}") for x in g.median(1).values]
            print(act, f[act])
        f["runs"] = {}
        for name, act, init, n in (("sigmoid, plain descent", "sigmoid", "xavier", "sgd"), ("sigmoid, Adam", "sigmoid", "xavier", "adam"), ("ReLU, plain descent", "relu", "he", "sgd"), ("ReLU, Adam", "relu", "he", "adam")):
            print(name)
            f["runs"][name] = race([64] + [32] * 9 + [10], D, 600, 64, [n], act=act, init=init, grid={"sgd": (.03, .1, .3, 1., 3.), "adam": (3e-4, .001, .003, .01)}, seeds=4)[n]
        facts["fade"] = f

    def blow():
        "weights that start 3 times too large: the first gradients, and what clipping does"
        D = digits(); A, B, a, b = D
        f = {}
        for scale in (1., 2., 3., 4.):
            net = Stack([64] + [32] * 7 + [10], range(5), scale=scale)
            loss_of(net(A[:256]), a[:256]).sum().backward()
            n = torch.sqrt(sum(p.grad.pow(2).sum((1, 2)) for p in net.P))
            f[str(scale)] = float(f"{n.median():.3g}")
        print("length of the first gradient by scale", f)
        f = {"first": f, "runs": {}}
        for name, clip in (("no clipping", None), ("clipped to length 1", 1.)):
            net = Stack([64] + [32] * 7 + [10], list(range(8)) * 3, scale=2.)
            opt = Many(net.P, "sgd", [l for l in (.003, .01, .03) for _ in range(8)], clip=clip)
            g = torch.Generator().manual_seed(0)
            for i in range(400):
                q = torch.randint(len(A), (64,), generator=g)
                loss_of(net(A[q]), a[q]).sum().backward(); opt.step()
            with torch.no_grad():
                ac = (net(B).argmax(-1) == b).float().mean(1).reshape(3, 8)
            alive = (ac > .2).sum(1).tolist()
            f["runs"][name] = [[l, round(float(x.mean()), 3), k] for l, x, k in zip((.003, .01, .03), ac, alive)]
            print(name, f["runs"][name])
        # what the two kinds of clipping do to the direction
        rng = np.random.default_rng(0); c = []
        for _ in range(2000):
            g = rng.normal(size=50) * rng.exponential(size=50) * 5
            v = np.clip(g, -1, 1); c.append(g @ v / np.linalg.norm(g) / np.linalg.norm(v))
        f["by_value_cosine"] = round(float(np.mean(c)), 3)
        print("clipping each number: cosine with the true gradient", f["by_value_cosine"])
        facts["blow"] = f

    def decay():
        "one weight sees noisy gradients, one sees quiet ones; both should be pulled to zero alike"
        rng = np.random.default_rng(0); f = {}
        for how in ("adam with L2", "adamw"):
            w, m, v = np.array([1., 1.]), np.zeros(2), np.zeros(2)
            path = []
            for t in range(1, 2001):
                g = rng.normal(size=2) * np.array([3., .03]) + (0.01 * w if how == "adam with L2" else 0)
                m = .9 * m + .1 * g; v = .999 * v + .001 * g * g
                if how == "adamw":
                    w = w - .001 * 1. * w
                w = w - .001 * (m / (1 - .9 ** t)) / (np.sqrt(v / (1 - .999 ** t)) + 1e-8)
                path.append(w.copy())
            f[how] = np.mean(path[-200:], 0).round(3).tolist()
        print(f)
        facts["decay"] = f

    def forget():
        "slope +110 once in 100 steps, -1 in the other 99. On average it's above 0, so the way down is to the left, to -1"
        f = {"average": round((110 - 99) / 100, 2)}
        for name in ("adam", "amsgrad"):
            x, m, v, top, path = 0., 0., 0., 0., []
            for t in range(1, 6001):
                g = 110. if t % 100 == 1 else -1.
                b1, b2 = 0., .9
                m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g; top = max(top, v)
                x = min(1., max(-1., x - .1 / math.sqrt(t) * m / (math.sqrt(top if name == "amsgrad" else v) + 1e-8)))
                if t % 300 == 0:
                    path.append(round(x, 3))
            f[name] = path
        print(f); facts["forget"] = f

    def rare():
        "case 1: a word that comes up in one text of 2,000. Each word has a true weight; the texts are bags of words"
        f, t0 = {}, time.time()
        V, n = 2000, 6000
        res = {}
        for seed in range(5):
            rng = np.random.default_rng(seed)
            freq = 1 / np.arange(1, V + 1); freq = np.minimum(.5, freq * 1.0)
            X = rng.random((n + 3000, V)) < freq
            w = rng.normal(size=V) * 1.5
            z = X @ w; y = (rng.random(len(z)) < 1 / (1 + np.exp(-(z - np.median(z))))).astype(float)
            Xa, ya, Xb, yb = X[:n].astype("f4"), y[:n], X[n:].astype("f4"), y[n:]
            for name, lrs in (("sgd", (.03, .1, .3, 1., 3., 10.)), ("momentum", (.003, .01, .03, .1, .3, 1.)), ("adam", (.003, .01, .03, .1, .3)), ("adagrad", (.03, .1, .3, 1., 3.)), ("counting", (1., 3., 10., 30., 100.))):
                for lr in lrs:
                    W, b, m, v, c = np.zeros(V), 0., np.zeros(V), np.zeros(V), np.zeros(V)
                    for i in range(0, n, 20):
                        A = Xa[i:i + 20]; e = 1 / (1 + np.exp(-(A @ W + b))) - ya[i:i + 20]; g = A.T @ e / 20; k = i // 20 + 1
                        b -= .1 * e.mean()
                        if name == "sgd": W -= lr * g
                        elif name == "momentum": m = .9 * m + g; W -= lr * m
                        elif name == "adam": m = .9 * m + .1 * g; v = .999 * v + .001 * g * g; W -= lr * (m / (1 - .9 ** k)) / (np.sqrt(v / (1 - .999 ** k)) + 1e-8)
                        elif name == "adagrad": v += g * g; W -= lr * g / (np.sqrt(v) + 1e-8)
                        else: c += A.sum(0); W -= lr * g / np.sqrt(1 + c)          # our own: the step shrinks with how often the word was seen
                    p = 1 / (1 + np.exp(-(Xb @ W + b))); p = np.clip(p, 1e-6, 1 - 1e-6)
                    res.setdefault((name, lr), []).append((-(yb * np.log(p) + (1 - yb) * np.log(1 - p)).mean(), ((p > .5) == yb).mean()))
        for name in ("sgd", "momentum", "adam", "adagrad", "counting"):
            best = min((k for k in res if k[0] == name), key=lambda k: np.mean([x[0] for x in res[k]]))
            f[name] = [best[1], round(float(np.mean([x[0] for x in res[best]])), 4), round(float(np.mean([x[1] for x in res[best]])), 3), [round(float(np.mean([x[0] for x in res[k]])), 3) for k in res if k[0] == name]]
            print(name, f[name])
        print("%.0fs" % (time.time() - t0)); facts["rare"] = f

    def wrong():
        "case 2: a straight line in 20 dimensions, 5% of the answers off by a factor of 50. How far from the truth after 2,000 steps?"
        f = {}
        names = {"sgd": (3e-4, .001, .003, .01, .03), "adam": (.001, .003, .01, .03, .1), "clip the batch": (.003, .01, .03, .1), "sign": (3e-4, .001, .003, .01), "clip each example": (.01, .03, .1, .3)}
        for share in (0., .05):
            out = {}
            for name, lrs in names.items():
                best = None
                for lr in lrs:
                    d = []
                    for seed in range(8):
                        rng = np.random.default_rng(seed); w = rng.normal(size=20); W, m, v = np.zeros(20), np.zeros(20), np.zeros(20)
                        for k in range(1, 2001):
                            X = rng.normal(size=(16, 20)); y = X @ w + rng.normal(size=16) * .5
                            bad = rng.random(16) < share; y[bad] += rng.normal(size=bad.sum()) * 50
                            e = X @ W - y; lrk = lr * min(1, 2 * (1 - k / 2001))
                            if name == "clip each example":
                                G = e[:, None] * X; G *= np.minimum(1, 3 / (np.linalg.norm(G, axis=1, keepdims=True) + 1e-12)); g = G.mean(0)
                            else:
                                g = e @ X / 16
                                if name == "clip the batch": g = g * min(1, 1 / (np.linalg.norm(g) + 1e-12))
                            if name == "adam": m = .9 * m + .1 * g; v = .999 * v + .001 * g * g; W -= lrk * (m / (1 - .9 ** k)) / (np.sqrt(v / (1 - .999 ** k)) + 1e-8)
                            elif name == "sign": W -= lrk * np.sign(g)
                            else: W -= lrk * g
                        d.append(np.linalg.norm(W - w))
                    q = float(np.mean(d))
                    if best is None or q < best[1]: best = [lr, round(q, 3), round(float(np.std(d)), 3)]
                out[name] = best
            f["clean" if share == 0 else "5% wrong"] = out
            print(share, out, flush=True)
        facts["wrong"] = f

    def blend():
        "case 3: mix forecasts with weights that are positive and add up to one. Three are honest, the others lean to one side"
        def onto(w):                                       # nearest point of the simplex
            u = np.sort(w)[::-1]; c = (np.cumsum(u) - 1) / np.arange(1, len(w) + 1); k = np.nonzero(u > c)[0][-1]; return np.maximum(w - c[k], 0)
        f = {}
        for d, T in ((10, 30), (10, 300), (1000, 30), (1000, 300)):
            out = {}
            for name, lrs in (("project back", (3e-4, .001, .003, .01, .03, .1, .3)), ("multiply", (.03, .1, .3, 1., 3., 10.)), ("softmax with Adam", (.03, .1, .3, 1., 3.))):
                best = None
                for lr in lrs:
                    ls = []
                    for seed in range(6):
                        rng = np.random.default_rng(seed); good = rng.choice(d, 3, replace=False); lean = 1 + np.abs(rng.normal(size=d)); lean[good] = 0; sd = np.full(d, 1.); sd[good] = .5; w = np.full(d, 1 / d); z, m, v = np.zeros(d), np.zeros(d), np.zeros(d)
                        for k in range(1, T + 1):
                            y = rng.normal(size=8); P = y[:, None] + lean + rng.normal(size=(8, d)) * sd
                            g = 2 * P.T @ (P @ w - y) / 8
                            if name == "project back": w = onto(w - lr / math.sqrt(k) * g)
                            elif name == "multiply": u = w * np.exp(-lr / math.sqrt(k) * np.clip(g, -50, 50)); w = u / u.sum()
                            else: gz = w * (g - w @ g); m = .9 * m + .1 * gz; v = .999 * v + .001 * gz * gz; z = z - lr * (m / (1 - .9 ** k)) / (np.sqrt(v / (1 - .999 ** k)) + 1e-8); w = np.exp(z - z.max()); w /= w.sum()
                        ls.append((w @ lean) ** 2 + (w * w * sd * sd).sum())          # expected squared error, exactly
                    q = float(np.mean(ls))
                    if best is None or q < best[1]: best = [lr, round(q, 4)]
                out[name] = best
            out["only the three honest ones"] = [None, round(.25 / 3, 4)]
            f[f"{d}, {T} steps"] = out; print(d, T, out, flush=True)
        facts["blend"] = f

    def average():
        "a noisy valley with a constant step: where the last point stands, and where the average of the points stands"
        f = {}
        for lr in (.01, .03):
            last, mean = [], []
            for seed in range(200):
                rng = np.random.default_rng(seed); p, e = np.array([-2.6, 1.]), None; H = np.array([1., 25.])
                for k in range(1, 1501):
                    p = p - lr * (H * p + rng.normal(size=2) * 3)
                    e = p if e is None else .99 * e + .01 * p
                last.append((H * p * p).sum() / 2); mean.append((H * e * e).sum() / 2)
            f[str(lr)] = [round(float(np.mean(last)), 4), round(float(np.mean(mean)), 4)]
        print(f); facts["average"] = f

    def batch():
        "digits: a larger batch with the same step size, and with a step size that grows along"
        D = digits(); A, B, a, b = D
        f = {}
        for bs in (16, 64, 256):
            row = {}
            for name, lr in (("same step", .1), ("step grows along", .1 * bs / 16), ("step grows with the root", .1 * math.sqrt(bs / 16))):
                net = Stack([64, 64, 10], range(6)); opt = Many(net.P, "sgd", lr); g = torch.Generator().manual_seed(0)
                n = 10 * 1280 // bs                                      # ten walks through the data
                for i in range(n):
                    q = torch.randint(len(A), (bs,), generator=g); loss_of(net(A[q]), a[q]).sum().backward(); opt.step()
                with torch.no_grad():
                    l = loss_of(net(A), a).mean(); ac = (net(B).argmax(-1) == b).float().mean()
                row[name] = [round(lr, 2), round(float(torch.nan_to_num(l, nan=99.)), 3), round(float(ac), 3)]
            f[str(bs)] = [n, row]; print(bs, f[str(bs)])
        facts["batch"] = f

    def warm():
        "a deep narrow network with Adam and large steps: with and without a slow start"
        D = digits(); A, B, a, b = D
        f = {}
        for lr in (.003, .01, .02):
            for name in ("constant", "slow start", "slow start, then cooling"):
                net = Stack([64] + [16] * 8 + [10], range(10)); opt = Many(net.P, "adam", lr); g = torch.Generator().manual_seed(0); N = 600
                for i in range(N):
                    k = 1. if name == "constant" else min(1., (i + 1) / 60)
                    if name.endswith("cooling"): k *= .5 * (1 + math.cos(math.pi * i / N))
                    q = torch.randint(len(A), (32,), generator=g); loss_of(net(A[q]), a[q]).sum().backward(); opt.step(k)
                with torch.no_grad():
                    ac = (net(B).argmax(-1) == b).float().mean(1)
                f.setdefault(name, []).append([lr, round(float(ac.mean()), 3), round(float(ac.min()), 3)])
        for k, v in f.items(): print(k, v)
        facts["warm"] = f

    def curve():
        "logistic regression on 569 tumours, 30 features: how many steps until the loss is within 0.000001 of the best"
        from scipy.optimize import minimize
        from sklearn.datasets import load_breast_cancer
        X, y = load_breast_cancer(return_X_y=True); X = (X - X.mean(0)) / X.std(0); X = np.c_[X, np.ones(len(X))]; n = len(X); lam = .01
        L = lambda w: np.mean(np.logaddexp(0, X @ w) - y * (X @ w)) + lam / 2 * w @ w
        G = lambda w: X.T @ (1 / (1 + np.exp(-X @ w)) - y) / n + lam * w
        def H(w): p = 1 / (1 + np.exp(-X @ w)); return (X * (p * (1 - p))[:, None]).T @ X / n + lam * np.eye(X.shape[1])
        w, newton = np.zeros(31), 0
        path = [L(w)]
        for _ in range(20): w = w - np.linalg.solve(H(w), G(w)); path.append(L(w))
        best = L(w); newton = next(i for i, v in enumerate(path) if v - best < 1e-6)
        ev = np.linalg.eigvalsh(H(w)); f = {"newton": newton, "condition": round(float(ev[-1] / ev[0]))}
        big = np.linalg.eigvalsh(X.T @ X / n / 4)[-1] + lam
        for name, lr, mom in (("descent", 1.9 / big, 0), ("momentum", 1.9 / big, .9)):
            w, v, k = np.zeros(31), np.zeros(31), 0
            while L(w) - best > 1e-6 and k < 50000: v = mom * v - lr * G(w); w = w + v; k += 1
            f[name] = k
        steps = []
        minimize(L, np.zeros(31), jac=G, method="L-BFGS-B", callback=lambda w: steps.append(L(w)), options={"maxiter": 500, "ftol": 1e-15, "gtol": 1e-10})
        f["l-bfgs"] = next(i + 1 for i, v in enumerate(steps) if v - best < 1e-6)
        print(f); facts["curve"] = f

    def onebyone():
        "the lasso with 200 features of which 10 matter: one weight at a time against whole steps"
        rng = np.random.default_rng(0); X = rng.normal(size=(300, 200)); X[:, 1:] = .7 * X[:, :-1] + .7 * X[:, 1:]; X /= np.sqrt((X ** 2).mean(0)); w = np.zeros(200); w[rng.choice(200, 10, replace=False)] = rng.normal(size=10) * 3
        y = X @ w + rng.normal(size=300); n, lam = 300, .1
        L = lambda b: ((y - X @ b) ** 2).mean() / 2 + lam * np.abs(b).sum()
        soft = lambda z, t: np.sign(z) * np.maximum(np.abs(z) - t, 0)
        b, r, cd = np.zeros(200), y.copy(), []
        for _ in range(400):
            for j in range(200): old = b[j]; b[j] = soft(old + X[:, j] @ r / n, lam); r += X[:, j] * (old - b[j])
            cd.append(L(b))
        best = cd[-1]; step = 1 / np.linalg.eigvalsh(X.T @ X / n)[-1]; b, k = np.zeros(200), 0
        while L(b) - best > 1e-6 and k < 100000: b = soft(b + step * X.T @ (y - X @ b) / n, step * lam); k += 1
        f = {"sweeps": next(i + 1 for i, v in enumerate(cd) if v - best < 1e-6), "whole steps": k, "nonzero": int((np.abs(b) > 1e-6).sum())}
        print(f); facts["onebyone"] = f

    def large():
        "digits, 30 walks through the data with all 1,280 examples in one batch: 30 steps in all"
        D = digits(); A, B, a, b = D
        f = {}
        for sizes, key in (([64, 64, 10], "shallow"), ([64] + [16] * 8 + [10], "deep")):
            net = Stack(sizes, range(5)); loss_of(net(A), a).sum().backward()
            ratio = [float((w.pow(2).sum((1, 2)).sqrt() / w.grad.pow(2).sum((1, 2)).sqrt()).median()) for w in net.W]
            row = {"ratio": [float(f"{x:.3g}") for x in ratio]}
            for name, lrs in (("momentum", (.03, .1, .3, 1.)), ("adam", (.003, .01, .03, .1)), ("lars", (.003, .01, .03, .1)), ("lamb", (.003, .01, .03, .1, .3))):
                net = Stack(sizes, [s for _ in lrs for s in range(5)]); opt = Many(net.P, name, [l for l in lrs for _ in range(5)])
                for i in range(30):
                    loss_of(net(A), a).sum().backward(); opt.step()
                with torch.no_grad():
                    l = torch.nan_to_num(loss_of(net(A), a), nan=99.).reshape(len(lrs), 5).mean(1); ac = (net(B).argmax(-1) == b).float().mean(1).reshape(len(lrs), 5).mean(1)
                k = int(l.argmin()); row[name] = [lrs[k], round(float(l[k]), 3), round(float(ac[k]), 3)]
            f[key] = row; print(key, row)
        facts["large"] = f

    def spectrum():
        "the gradient of a weight matrix as stretching along directions: how uneven is it, and after dividing each entry (Adam) or the whole matrix (Muon)?"
        D = digits(); A, B, a, b = D
        net = Stack([64, 64, 64, 10], range(5)); loss_of(net(A), a).sum().backward()
        g = net.W[1].grad
        s0 = torch.linalg.svdvals(g); ad = torch.sign(g); s1 = torch.linalg.svdvals(ad)
        share = lambda s: [round(float((s[:, :k] ** 2).sum() / (s ** 2).sum()), 3) for k in (1, 3, 10)]
        f = {"gradient": share(s0), "signs": share(s1), "even": [round(k / 64, 3) for k in (1, 3, 10)]}
        print(f); facts["spectrum"] = f

    return {"large": large, "spectrum": spectrum, "average": average, "batch": batch, "warm": warm, "curve": curve, "onebyone": onebyone, "fair": fair, "fade": fade, "blow": blow, "decay": decay, "forget": forget, "rare": rare, "wrong": wrong, "blend": blend}
