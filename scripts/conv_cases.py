"""Every number behind the "Convolutional networks" track.

    python scripts/conv_cases.py place shift     # run these parts and store their numbers
    python scripts/conv_cases.py --check place   # run them and compare with what is stored

They write src/data/convFacts.json, and the small trained networks of the labs go to src/data/convNets.json. The digits are
the 1,797 of scikit-learn, 8 by 8 pixels, placed on a canvas of 20 by 20. Processor only, three threads.
"""
import base64
import sys

import seq_cases as sc
from seq_cases import *
from seq_tasks import STR

nn, Fn = torch.nn, torch.nn.functional
sc.OUT, sc.NETS = ROOT / "src" / "data" / "convFacts.json", ROOT / "src" / "data" / "convNets.json"
SIDE = 20


def digits():
    from sklearn.datasets import load_digits
    d = load_digits()
    X, y = (d.images / 16).astype(np.float32), d.target
    p = np.random.default_rng(0).permutation(len(X))
    X, y = torch.tensor(X[p]), torch.tensor(y[p])
    return X[:1200], y[:1200], X[1200:], y[1200:]


def put(X, g, where="any", far=None, side=SIDE):
    "digits on an empty canvas: in the middle, anywhere, or exactly `far` pixels away from the middle"
    n, k = len(X), X.shape[-1]
    mid = (side - k) // 2
    if where == "middle":
        a = b = torch.full((n,), mid)
    elif far is not None:
        s = torch.randint(0, 4, (n,), generator=g)
        a, b = torch.full((n,), mid), torch.full((n,), mid)
        a = a + far * ((s == 0).long() - (s == 1).long())
        b = b + far * ((s == 2).long() - (s == 3).long())
    else:
        a, b = torch.randint(0, side - k + 1, (n,), generator=g), torch.randint(0, side - k + 1, (n,), generator=g)
    out = torch.zeros(n, 1, side, side)
    r, c = torch.arange(k)[None, :, None], torch.arange(k)[None, None]
    out[torch.arange(n)[:, None, None], 0, a[:, None, None] + r, b[:, None, None] + c] = X
    return out


def mlp(w=64, side=SIDE):
    return nn.Sequential(nn.Flatten(), nn.Linear(side * side, w), nn.ReLU(), nn.Linear(w, w), nn.ReLU(), nn.Linear(w, 10))


def cnn(a=12, b=24, top="max"):
    "two rounds of small windows, then one number for each filter, then ten scores"
    end = [nn.AdaptiveMaxPool2d(1)] if top == "max" else [nn.AdaptiveAvgPool2d(1)] if top == "mean" else []
    return nn.Sequential(nn.Conv2d(1, a, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(a, b, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), *end, nn.Flatten(), nn.Linear(b if end else b * 25, 10))


size = lambda m: sum(p.numel() for p in m.parameters())


def fit(make, batch, steps=600, lr=3e-3, seed=0, extra=None):
    torch.manual_seed(seed)
    m = make()
    opt = torch.optim.Adam(m.parameters(), lr)
    g = torch.Generator().manual_seed(seed + 1)
    for i in range(steps):
        for q in opt.param_groups:
            q["lr"] = lr * min(1, (i + 1) / 30) * (.5 + .5 * math.cos(math.pi * i / steps))
        x, y = batch(g)
        l = Fn.cross_entropy(m(x), y)
        opt.zero_grad(), l.backward()
        nn.utils.clip_grad_norm_(m.parameters(), 1.)
        opt.step()
        if extra:
            extra(i, m, l)
    return m.eval()


def acc(m, x, y):
    with torch.no_grad():
        return float((m(x).argmax(1) == y).float().mean())


def pick(X, y, g, n=64):
    j = torch.randint(0, len(X), (n,), generator=g)
    return X[j], y[j]


many = lambda a: {"mean": r3(np.mean(a)), "starts": [r3(v) for v in a]}


def part_place():
    "a digit anywhere on a larger canvas: plain against convolutional, trained in the middle or anywhere"
    X, y, Xt, yt = digits()
    g = torch.Generator().manual_seed(5)
    tests = {"middle": put(Xt, g, "middle"), "any": put(Xt, g)}
    res = {"train": len(X), "test": len(Xt)}
    for name, make in (("plain", mlp), ("convolutional", cnn)):
        res[f"{name} size"] = size(make())
        for where in ("middle", "any"):
            r = {k: [] for k in tests}
            for s in range(5):
                m = fit(make, lambda g: (lambda q: (put(q[0], g, where), q[1]))(pick(X, y, g)), seed=s)
                for k, x in tests.items():
                    r[k].append(acc(m, x, yt))
            res[f"{name} {where}"] = {k: many(v) for k, v in r.items()}
            print(name, where, res[f"{name} {where}"], flush=True)
    facts["place"] = res


def part_shift():
    "trained in the middle only, tested 0 to 6 pixels away: with the largest value or the full map at the end"
    X, y, Xt, yt = digits()
    res = {"far": list(range(7))}
    for name, make in (("plain", mlp), ("keeps places", lambda: cnn(top="none")), ("largest value", cnn), ("mean value", lambda: cnn(top="mean"))):
        rows = []
        for s in range(5):
            m = fit(make, lambda g: (lambda q: (put(q[0], g, "middle"), q[1]))(pick(X, y, g)), seed=s)
            rows.append([acc(m, put(Xt, torch.Generator().manual_seed(6), far=f), yt) for f in range(7)])
        res[name] = [r3(v) for v in np.mean(rows, 0)]
        res[f"{name} size"] = size(make())
        print(name, res[name], res[f"{name} size"], flush=True)
    facts["shift"] = res


def bend(x, g, how):
    "change the training pictures a little: move, turn, mirror, or rub out a square"
    n = len(x)
    if "turn" in how or "move" in how:
        a = (torch.rand(n, generator=g) * 2 - 1) * (.35 if "turn" in how else 0)
        t = (torch.rand(n, 2, generator=g) * 2 - 1) * (.25 if "move" in how else 0)
        M = torch.stack([torch.stack([a.cos(), -a.sin(), t[:, 0]], 1), torch.stack([a.sin(), a.cos(), t[:, 1]], 1)], 1)
        x = Fn.grid_sample(x, Fn.affine_grid(M, x.shape, align_corners=False), align_corners=False)
    if "mirror" in how:
        f = torch.rand(n, generator=g) < .5
        x = torch.where(f[:, None, None, None], x.flip(3), x)
    if "rub" in how:
        s = x.shape[-1] // 3
        a, b = torch.randint(0, x.shape[-1] - s, (n,), generator=g), torch.randint(0, x.shape[-1] - s, (n,), generator=g)
        r = torch.arange(x.shape[-1])
        hole = ((r[None] >= a[:, None]) & (r[None] < a[:, None] + s))[:, :, None] & ((r[None] >= b[:, None]) & (r[None] < b[:, None] + s))[:, None]
        x = x * ~hole[:, None]
    return x


small = lambda: nn.Sequential(nn.Conv2d(1, 16, 3, padding=1), nn.ReLU(), nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(32, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), nn.Flatten(), nn.Linear(128, 10))


def part_bend():
    "few training pictures, and what bending them brings. The digits alone, 8 by 8"
    X, y, Xt, yt = digits()
    res = {}
    for n in (5, 20, 100):
        for how in ("", "move", "turn", "move turn", "mirror", "rub", "move turn rub"):
            a = []
            for s in range(5):
                rg = np.random.default_rng(s)
                j = np.concatenate([rg.permutation(np.where(y.numpy() == c)[0])[:n] for c in range(10)])
                A, b = X[j][:, None], y[j]
                m = fit(small, lambda g: (lambda q: (bend(q[0], g, how), q[1]))(pick(A, b, g)), steps=500, seed=s)
                a.append(acc(m, Xt[:, None], yt))
            res[f"{n} {how or 'nothing'}"] = many(a)
            print(n, how or "nothing", res[f"{n} {how or 'nothing'}"], flush=True)
        from sklearn.neighbors import KNeighborsClassifier
        a = []
        for s in range(5):
            rg = np.random.default_rng(s)
            j = np.concatenate([rg.permutation(np.where(y.numpy() == c)[0])[:n] for c in range(10)])
            a.append(KNeighborsClassifier(1).fit(X[j].flatten(1).numpy(), y[j]).score(Xt.flatten(1).numpy(), yt))
        res[f"{n} nearest"] = many(a)
        print(n, "nearest", res[f"{n} nearest"], flush=True)
    facts["bend"] = res


def part_windows():
    "one large window, or several small ones on top of each other, with about the same view"
    X, y, Xt, yt = digits()
    g = torch.Generator().manual_seed(5)
    T = put(Xt, g)
    def net(ks, w, bend_=True):
        layers, c = [], 1
        for k in ks:
            layers += [nn.Conv2d(c, w, k, padding=k // 2)] + ([nn.ReLU()] if bend_ else [])
            c = w
        return nn.Sequential(*layers, nn.ReLU(), nn.MaxPool2d(2), nn.Conv2d(w, 24, 3, padding=1), nn.ReLU(), nn.AdaptiveMaxPool2d(1), nn.Flatten(), nn.Linear(24, 10))
    res = {}
    for name, ks, w in (("one of 7", [7], 12), ("three of 3", [3, 3, 3], 12), ("one of 5", [5], 12), ("two of 3", [3, 3], 12), ("one of 3", [3], 12)):
        a = [acc(fit(lambda: net(ks, w), lambda g: (lambda q: (put(q[0], g), q[1]))(pick(X, y, g)), seed=s), T, yt) for s in range(5)]
        first = sum(k * k * (1 if i == 0 else w) * w + w for i, k in enumerate(ks))
        res[name] = many(a) | {"weights": first, "size": size(net(ks, w))}
        print(name, res[name], flush=True)
    facts["windows"] = res


def part_depth():
    "deeper and deeper, with and without a skip around every two layers"
    X, y, Xt, yt = digits()
    g = torch.Generator().manual_seed(5)
    T = put(Xt, g)
    class Net(nn.Module):
        def __init__(s, L, skip, w=16):
            super().__init__()
            s.a, s.skip = nn.Conv2d(1, w, 3, padding=1), skip
            s.b = nn.ModuleList([nn.Sequential(nn.Conv2d(w, w, 3, padding=1), nn.BatchNorm2d(w), nn.ReLU(), nn.Conv2d(w, w, 3, padding=1), nn.BatchNorm2d(w)) for _ in range(L)])
            s.o = nn.Linear(w, 10)
        def forward(s, x):
            x = Fn.relu(s.a(x))
            for i, f in enumerate(s.b):
                x = Fn.relu(x + f(x)) if s.skip else Fn.relu(f(x))
                if i == len(s.b) // 2:
                    x = Fn.max_pool2d(x, 2)
            return s.o(x.amax((2, 3)))
    res = {}
    for L in (2, 6, 14):
        for skip in (False, True):
            tr, a = [], []
            for s in range(3):
                keep = []
                m = fit(lambda: Net(L, skip), lambda g: (lambda q: (put(q[0], g), q[1]))(pick(X, y, g, 48)), steps=500, seed=s, extra=lambda i, m, l: keep.append(float(l)))
                tr.append(np.mean(keep[-50:]))
                a.append(acc(m, T, yt))
            res[f"{2 * L + 1} {'skip' if skip else 'plain'}"] = many(a) | {"loss": r3(np.mean(tr))}
            print(2 * L + 1, skip, res[f"{2 * L + 1} {'skip' if skip else 'plain'}"], flush=True)
    facts["depth"] = res


def part_light():
    "a full window against one window for each channel plus a mix of one pixel"
    X, y, Xt, yt = digits()
    T = put(Xt, torch.Generator().manual_seed(5))
    full = lambda a, b: nn.Conv2d(a, b, 3, padding=1)
    light = lambda a, b: nn.Sequential(nn.Conv2d(a, a, 3, padding=1, groups=a), nn.Conv2d(a, b, 1))
    def net(c, w):
        return nn.Sequential(nn.Conv2d(1, w, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2), c(w, 2 * w), nn.ReLU(), c(2 * w, 2 * w), nn.ReLU(), nn.AdaptiveMaxPool2d(1), nn.Flatten(), nn.Linear(2 * w, 10))
    res = {}
    for name, c, w in (("full", full, 16), ("light", light, 16), ("light, wider", light, 40)):
        a = [acc(fit(lambda: net(c, w), lambda g: (lambda q: (put(q[0], g), q[1]))(pick(X, y, g)), seed=s), T, yt) for s in range(5)]
        res[name] = many(a) | {"size": size(net(c, w))}
        print(name, res[name], flush=True)
    facts["light"] = res


def part_borrow():
    "learn on the digits 0 to 4 with all pictures, then learn 5 to 9 from a few: with borrowed filters or from nothing"
    X, y, Xt, yt = digits()
    lo, hi, ht = y < 5, y >= 5, yt >= 5
    res = {}
    base = [fit(small, lambda g: pick(X[lo][:, None], y[lo], g), seed=s) for s in range(5)]
    for n in (1, 3, 10, 50):
        r = {k: [] for k in ("from nothing", "borrowed, frozen", "borrowed, trained on", "nearest")}
        for s in range(5):
            rg = np.random.default_rng(s)
            j = np.concatenate([rg.permutation(np.where(y.numpy() == c)[0])[:n] for c in range(5, 10)])
            A, b = X[j][:, None], y[j] - 5
            B = lambda g: pick(A, b, g, 32)
            r["from nothing"].append(acc(fit(small, B, steps=300, seed=s), Xt[ht][:, None], yt[ht] - 5))
            import copy
            def lend(free):
                m = copy.deepcopy(base[s])
                for p in m.parameters():
                    p.requires_grad_(free)
                m[-1] = nn.Linear(128, 10)
                return m
            r["borrowed, frozen"].append(acc(fit(lambda: lend(False), B, steps=300, seed=s), Xt[ht][:, None], yt[ht] - 5))
            r["borrowed, trained on"].append(acc(fit(lambda: lend(True), B, steps=300, lr=1e-3, seed=s), Xt[ht][:, None], yt[ht] - 5))
            D = ((Xt[ht].flatten(1)[:, None] - A.flatten(1)[None]) ** 2).sum(-1)
            r["nearest"].append(float((b[D.argmin(1)] == yt[ht] - 5).float().mean()))
        res[STR(n)] = {k: many(v) for k, v in r.items()}
        print(n, {k: v["mean"] for k, v in res[STR(n)].items()}, flush=True)
    facts["borrow"] = res


def part_fool():
    "tiny changes, chosen against the network. And a network that was trained on them"
    X, y, Xt, yt = digits()
    eps = [0, .05, .1, .2, .3]
    def push(m, x, y, e, steps=1):
        x0 = x.clone()
        for _ in range(steps):
            x = x.detach().requires_grad_()
            Fn.cross_entropy(m(x), y).backward()
            x = (x0 + (x + (e if steps == 1 else e / 3) * x.grad.sign() - x0).clamp(-e, e)).clamp(0, 1)
        return x.detach()
    res = {"eps": eps}
    for name in ("ordinary", "trained on them"):
        rows, noise = [], []
        for s in range(5):
            torch.manual_seed(s)
            m = small()
            opt = torch.optim.Adam(m.parameters(), 3e-3)
            g = torch.Generator().manual_seed(s)
            for i in range(600):
                x, t = pick(X, y, g)
                x = x[:, None]
                if name != "ordinary":
                    x = push(m, x, t, .2)
                l = Fn.cross_entropy(m(x), t)
                opt.zero_grad(), l.backward(), opt.step()
            m.eval()
            rows.append([acc(m, push(m, Xt[:, None], yt, e, 5) if e else Xt[:, None], yt) for e in eps])
            noise.append([acc(m, (Xt[:, None] + e * torch.sign(torch.randn(len(Xt), 1, 8, 8, generator=g))).clamp(0, 1), yt) for e in eps])
        res[name] = [r3(v) for v in np.mean(rows, 0)]
        res[f"{name}, by chance"] = [r3(v) for v in np.mean(noise, 0)]
        print(name, res[name], res[f"{name}, by chance"], flush=True)
        # six test digits for the lab: how each looks and what the last network says, pushed or changed by chance
        show = []
        for c in (1, 3, 4, 7, 8, 9):
            j = int(torch.where(yt == c)[0][1])
            x, t = Xt[j:j + 1][:, None], yt[j:j + 1]
            rnd = torch.sign(torch.randn(1, 1, 8, 8, generator=torch.Generator().manual_seed(j)))
            one = {"y": c, "pushed": [], "chance": []}
            for e in eps:
                for kind, z in (("pushed", push(m, x, t, e, 5) if e else x), ("chance", (x + e * rnd).clamp(0, 1))):
                    with torch.no_grad():
                        one[kind].append([[int(round(float(v) * 99)) for v in z.flatten()], [r3(v) for v in m(z).softmax(1)[0]]])
            show.append(one)
        res[f"{name}, show"] = show
    facts["fool"] = res


def part_cheat():
    "every 7 in the training pictures carries a small mark in the corner. What does the network learn?"
    X, y, Xt, yt = digits()
    def mark(x, on):
        x = x.clone()
        x[on, 0, 1:3, 1:3] = 1.
        return x
    res = {}
    r = {k: [] for k in ("as in training", "no marks", "marks on the others")}
    for s in range(5):
        m = fit(lambda: cnn(top="none"), lambda g: (lambda q: (mark(put(q[0], g, "middle"), q[1] == 7), q[1]))(pick(X, y, g)), seed=s)
        T = put(Xt, None, "middle")
        seven = yt == 7
        r["as in training"].append(acc(m, mark(T, seven), yt))
        with torch.no_grad():
            r["no marks"].append(float((m(T[seven]).argmax(1) == 7).float().mean()))
            r["marks on the others"].append(float((m(mark(T, ~seven)[~seven]).argmax(1) == 7).float().mean()))
        if s == 0:
            # cover one square after the other and see how much the score for 7 falls
            j = int(torch.where(seven)[0][0])
            x = mark(T[j:j + 1], torch.tensor([True]))
            with torch.no_grad():
                full = float(m(x).softmax(1)[0, 7])
                M = np.zeros((SIDE - 2, SIDE - 2))
                for a in range(SIDE - 2):
                    for b in range(SIDE - 2):
                        q = x.clone()
                        q[0, 0, a:a + 3, b:b + 3] = 0
                        M[a, b] = full - float(m(q).softmax(1)[0, 7])
            res["map"], res["picture"] = [[r3(v) for v in row] for row in M], [[r3(v) for v in row] for row in x[0, 0]]
    res |= {k: many(v) for k, v in r.items()}
    print({k: v for k, v in res.items() if k not in ("map", "picture")}, flush=True)
    facts["cheat"] = res


def part_letters():
    "windows over text: where do the spaces go? The job of the recurrent track, with the same text and test"
    from seq_tasks import spaces_data, glue, f1
    tr, te = spaces_data()
    Xt, Yt = glue(te, np.random.default_rng(5), 600, 80)
    X, Y = glue(tr, np.random.default_rng(1), 24000, 48)
    X, Y, T = torch.tensor(X), torch.tensor(Y, dtype=torch.float32), torch.tensor(Xt)
    res = {}
    class Net(nn.Module):
        def __init__(s, ks, w, gaps=None):
            super().__init__()
            s.e = nn.Embedding(26, 24)
            gaps = gaps or [1] * len(ks)
            c, l = 24, []
            for k, g in zip(ks, gaps):
                l += [nn.Conv1d(c, w, k, padding=(k - 1) // 2 * g, dilation=g), nn.ReLU()]
                c = w
            s.c, s.o = nn.Sequential(*l), nn.Conv1d(c, 1, 1)
        def forward(s, x):
            return s.o(s.c(s.e(x).transpose(1, 2)))[:, 0]
    for name, ks, w, gaps in (("view 5", [5], 180, None), ("view 9", [5, 5], 72, None), ("view 13", [5, 5, 5], 52, None), ("view 29, with gaps", [5, 5, 5], 52, [1, 2, 4])):
        a, t0 = [], time.time()
        for seed in range(3):
            torch.manual_seed(seed)
            m = Net(ks, w, gaps)
            opt, g = torch.optim.Adam(m.parameters(), 4e-3), torch.Generator().manual_seed(seed)
            for i in range(2000):
                for q in opt.param_groups:
                    q["lr"] = 4e-3 * min(1, (i + 1) / 50) * (.5 + .5 * math.cos(math.pi * i / 2000))
                j = torch.randint(0, len(X), (48,), generator=g)
                l = Fn.binary_cross_entropy_with_logits(m(X[j]), Y[j])
                opt.zero_grad(), l.backward(), opt.step()
            with torch.no_grad():
                a.append(f1((m(T).numpy() > 0)[:, 10:70], Yt[:, 10:70]))
        res[name] = many(a) | {"size": size(m), "seconds": round((time.time() - t0) / 3, 1)}
        print(name, res[name], flush=True)
    facts["letters"] = res


def pack4(m):
    "the weights of a network, layer by layer, rounded to 8 bits"
    out = []
    for w in m.parameters():
        v = w.detach().numpy()
        top = float(np.abs(v).max()) or 1.
        out.append([list(v.shape), float("%.5g" % (top / 127)), base64.b64encode(np.round(v / top * 127).astype(np.int8).tobytes()).decode()])
        with torch.no_grad():
            w.copy_(torch.tensor(np.round(v / top * 127) * top / 127, dtype=torch.float32))
    return out


def part_live():
    "the networks that the labs run: a plain one and a convolutional one, each trained in the middle and anywhere"
    X, y, Xt, yt = digits()
    g = torch.Generator().manual_seed(5)
    res = {}
    for name, make in (("plain", lambda: mlp(32)), ("conv", lambda: cnn(8, 16))):
        for where in ("middle", "any"):
            ms = [fit(make, lambda g: (lambda q: (put(q[0], g, where), q[1]))(pick(X, y, g)), steps=900, seed=s) for s in range(3)]
            T = put(Xt, torch.Generator().manual_seed(5), where)
            m = ms[int(np.argsort([acc(m, T, yt) for m in ms])[1])]
            nets[f"{name} {where}"] = pack4(m)
            res[f"{name} {where}"] = {"middle": r3(acc(m, put(Xt, None, "middle"), yt)), "any": r3(acc(m, put(Xt, torch.Generator().manual_seed(5)), yt)), "size": size(m)}
            print(name, where, res[f"{name} {where}"], flush=True)
    # twenty digits for the labs, two of each kind, from the test pictures
    j = [int(torch.where(yt == c)[0][k]) for c in range(10) for k in range(2)]
    nets["digits"] = [["".join("0123456789abcdefg"[int(round(float(v) * 16))] for v in Xt[i].flatten()), int(yt[i])] for i in j]
    # the windows of the first layer, before and after training
    torch.manual_seed(0)
    a = cnn(8, 16)[0].weight.detach().numpy()[:, 0]
    res["before"] = [[[r3(v) for v in row] for row in w] for w in a]
    facts["live"] = res


if __name__ == "__main__":
    run({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_") and f.__module__ == "__main__"})
