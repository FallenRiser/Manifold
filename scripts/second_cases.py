"""Numbers for the pages that got a subject of their own when repeats were removed (docs/audit-topics.md, part 2).

    python scripts/second_cases.py addup town          # run these parts and store their numbers in src/data/secondFacts.json
    python scripts/second_cases.py --check addup       # run them and compare with what is stored

Processor only, one thread, each part in about a minute or less.
"""
import json
import os
import sys
import time
from pathlib import Path

for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
    os.environ.setdefault(k, "1")
os.environ["CUDA_VISIBLE_DEVICES"] = ""
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "data" / "secondFacts.json"
facts = {}
r2 = lambda v: round(float(v), 2)
r3 = lambda v: round(float(v), 3)
r4 = lambda v: float("%.4g" % float(v))
sig = lambda z: 1 / (1 + np.exp(-z))


# ---------------------------------------------------------------- loans: the applicants of the logistic track, with one curve in them
NAMES = ["age", "income", "util", "late"]


def loans(n, seed):
    "age, income in thousands, share of the credit limit in use, late once before (0 or 1); the young and the old default more"
    g = np.random.default_rng(seed)
    age, income, util = g.normal(42, 13, n).clip(19, 80), g.normal(62, 22, n).clip(15, 200), g.beta(2, 3, n)
    late = (g.random(n) < .3).astype(float)
    z = -2.35 + .0022 * (age - 45) ** 2 - .022 * (income - 62) + 3.2 * (util - .4) + 1.0 * late
    return np.c_[age, income, util, late], (g.random(n) < sig(z)).astype(int), sig(z)


def fit(X, y, curve=True, **kw):
    f = lambda Q: np.c_[Q, (Q[:, 0] - 45) ** 2] if curve else Q
    m = make_pipeline(StandardScaler(), LogisticRegression(**{"C": 1e6, "max_iter": 5000, **kw})).fit(f(X), y)
    return lambda Q: m.predict_proba(f(Q))[:, 1]


def part_addup():
    "four ways of fitting: do the percentages add up, in total and in groups?"
    X, y, _ = loans(4000, 1); N, t, p = loans(40000, 2)
    ways = {"plain": {}, "both classes weighted equally": {"class_weight": "balanced"}, "a very strong penalty": {"C": .002}, "without the curve in age": {"curve": False}}
    groups = {"everybody": np.ones(len(N), bool), "never late before": N[:, 3] == 0, "late once before": N[:, 3] == 1, "under 30": N[:, 0] < 30, "30 to 60": (N[:, 0] >= 30) & (N[:, 0] <= 60), "over 60": N[:, 0] > 60}
    res = {"train": len(X), "new": len(N), "ways": {}, "groups": {k: int(v.sum()) for k, v in groups.items()}, "really": {k: r4(t[v].mean()) for k, v in groups.items()}}
    for name, kw in ways.items():
        f = fit(X, y, **kw); q, own = f(N), f(X)
        b = np.clip((q * 10).astype(int), 0, 9)
        res["ways"][name] = {"says": {k: r4(q[v].mean()) for k, v in groups.items()}, "auc": r3(roc_auc_score(t, q)),
                             "own rows": [r2(own.sum()), int(y.sum())], "own rows, late": [r2(own[X[:, 3] == 1].sum()), int(y[X[:, 3] == 1].sum())],
                             "bins": [[r3(q[b == k].mean()), r3(t[b == k].mean()), int((b == k).sum())] for k in range(10) if (b == k).sum() >= 100]}
        print(name, res["ways"][name]["says"], res["ways"][name]["auc"], res["ways"][name]["own rows"], res["ways"][name]["own rows, late"], flush=True)
    print("really", res["really"])
    facts["addup"] = res


def part_town():
    "the same people, but defaults are rarer or more common: what happens to the ranking, and to the percentages?"
    X, y, _ = loans(4000, 1); f = fit(X, y); N, t, _ = loans(60000, 3); z = np.log(f(N) / (1 - f(N))); g = np.random.default_rng(0); base = y.mean()
    res = {"home": r4(base), "towns": []}
    for rate in (.02, .05, .1, r4(base), .3, .5):
        n1 = 3000; n0 = int(n1 * (1 - rate) / rate) if rate < .5 else 3000
        pos, neg = np.flatnonzero(t == 1), np.flatnonzero(t == 0); w = np.r_[g.choice(pos, 3000), g.choice(neg, 12000)]; tt = t[w]; ww = np.where(tt == 1, rate / 3000, (1 - rate) / 12000)
        s = np.log(rate / (1 - rate)) - np.log(base / (1 - base)); q, q2 = sig(z[w]), sig(z[w] + s)
        res["towns"].append({"rate": rate, "shift": r3(s), "says": r4((q * ww).sum()), "after": r4((q2 * ww).sum()), "auc": r3(roc_auc_score(tt, q)), "auc after": r3(roc_auc_score(tt, q2))})
        print(res["towns"][-1], flush=True)
    u = (np.arange(400) + .5) / 400; a, b = np.quantile(z[t == 1], u), np.quantile(z[t == 0], u)
    res["late"], res["paid"] = [r2(v) for v in a], [r2(v) for v in b]                       # scores (log odds) for the lab
    # when something else changed: in the other town income no longer protects
    age, income, util, late = N.T; zz = -2.35 + .0022 * (age - 45) ** 2 + 3.2 * (util - .4) + 1.0 * late; tt = (g.random(len(N)) < sig(zz)).astype(int); rate = tt.mean()
    q2 = sig(z + np.log(rate / (1 - rate)) - np.log(base / (1 - base))); hi, lo = income > 85, income < 40
    res["another story"] = {"rate": r4(rate), "after": r4(q2.mean()), "auc": r3(roc_auc_score(tt, q2)), "auc at home": r3(roc_auc_score(t, sig(z))), "high income": [r4(q2[hi].mean()), r4(tt[hi].mean())], "low income": [r4(q2[lo].mean()), r4(tt[lo].mean())]}
    print(res["another story"])
    # how many new cases do you need to learn the new rate?
    res["how many"] = {str(n): [r3(v) for v in np.quantile(g.binomial(n, .05, 20000) / n, [.05, .95])] for n in (50, 200, 1000)}
    print(res["how many"]); facts["town"] = res


def part_budget():
    "a thousand applicants, and time for fifty calls"
    X, y, _ = loans(4000, 1); f = fit(X, y); N, t, _ = loans(1000, 11); q = f(N); o = np.argsort(-q); q, t = q[o], t[o]
    res = {"p": [r3(v) for v in q], "late": t.tolist(), "bad": int(t.sum()), "rows": {}}
    many, mt, _ = loans(200000, 12); mq = f(many); mo = np.argsort(-mq); mq, mt = mq[mo], mt[mo]
    for k in (50, 100, 200, 500):
        m = k * 200; res["rows"][str(k)] = {"caught": int(t[:k].sum()), "promised": r2(q[:k].sum()), "last": r3(q[k - 1]), "share": r3(t[:k].sum() / t.sum()), "on average": {"caught": r2(mt[:m].sum() / 200), "promised": r2(mq[:m].sum() / 200), "share": r3(mt[:m].sum() / mt.sum()), "last": r3(mq[m - 1])}}
        print(k, res["rows"][str(k)], flush=True)
    res["bad on average"] = r2(mt.sum() / 200)
    facts["budget"] = res


def part_guess():
    "delivery times: what each error wants, as one number and as a model"
    from sklearn.ensemble import HistGradientBoostingRegressor as H
    g = np.random.default_rng(4); T = lambda n: g.lognormal(3.2, .55, n)
    x = np.round(np.sort(T(41)), 0); res = {"times": [int(v) for v in x]}
    grid = np.linspace(1, 120, 11901); pin = lambda a, d: np.where(d > 0, a * d, (a - 1) * d)
    loss = {"squared": lambda c: ((x - c) ** 2).mean(), "absolute": lambda c: abs(x - c).mean(), "nine in ten": lambda c: pin(.9, x - c).mean(), "percent": lambda c: (abs(x - c) / x).mean()}
    res["best"] = {k: r2(grid[np.argmin([f(c) for c in grid])]) for k, f in loss.items()}; res["mean"], res["median"] = r2(x.mean()), r2(np.median(x)); print(res["best"], res["mean"], res["median"])

    def rides(n, s):
        g = np.random.default_rng(s); km, rain, hour = g.uniform(1, 12, n), g.random(n) < .25, g.integers(10, 23, n); mid = 9 + 2.6 * km + 6 * rain + 7 * ((hour >= 18) & (hour <= 20))
        return np.c_[km, rain, hour], mid * g.lognormal(0, .38, n)
    X, y = rides(12000, 1); N, t = rides(40000, 2); kw = dict(max_iter=200, learning_rate=.06, max_leaf_nodes=16, min_samples_leaf=60, random_state=0)
    models = {"squared": H(loss="squared_error", **kw).fit(X, y).predict(N), "absolute": H(loss="absolute_error", **kw).fit(X, y).predict(N), "nine in ten": H(loss="quantile", quantile=.9, **kw).fit(X, y).predict(N),
              "percent": H(loss="absolute_error", **kw).fit(X, y, sample_weight=1 / y).predict(N)}
    res["models"] = {k: {"squared": r2(((t - p) ** 2).mean() ** .5), "absolute": r2(abs(t - p).mean()), "nine in ten": r2(pin(.9, t - p).mean()), "percent": r3((abs(t - p) / t).mean()), "says": r2(p.mean()), "late": r3((t > p).mean())} for k, p in models.items()}
    res["really"] = r2(t.mean()); [print(k, v) for k, v in res["models"].items()]; print(res["really"]); facts["guess"] = res


def part_spread():
    "one line, one kind of mistake: R squared depends on which houses you look at"
    g = np.random.default_rng(5); size = g.uniform(40, 200, 90); price = 60 + 2.2 * size + g.normal(0, 38, 90); res = {"size": [r2(v) for v in size], "price": [r2(v) for v in price], "line": [60, 2.2]}
    m = np.random.default_rng(6); S = m.uniform(40, 200, 200000); P = 60 + 2.2 * S + m.normal(0, 38, 200000)
    for name, lo, hi in (("all sizes", 40, 200), ("80 to 160", 80, 160), ("100 to 140", 100, 140), ("115 to 125", 115, 125)):
        k = (S >= lo) & (S <= hi); e = P[k] - (60 + 2.2 * S[k]); res[name] = [r2((e ** 2).mean() ** .5), r3(1 - (e ** 2).sum() / ((P[k] - P[k].mean()) ** 2).sum())]; print(name, res[name])
    # a model that is off by a constant: better than the mean at home, worse elsewhere
    k = (S >= 100) & (S <= 140); e = P[k] - (60 + 2.2 * S[k] + 30); res["off by 30"] = r3(1 - (e ** 2).sum() / ((P[k] - P[k].mean()) ** 2).sum()); print(res["off by 30"]); facts["spread"] = res


def part_luck():
    "one table of 400 rows: what do 200 different splits say, and what is true?"
    from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
    X, y, _ = loans(400, 21); N, t, _ = loans(100000, 22); make = lambda: make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
    one, five, ten = [], [], []
    for s in range(200):
        a, b, c, d = train_test_split(X, y, test_size=.2, random_state=s, stratify=y); one.append(make().fit(a, c).score(b, d))
        five.append(cross_val_score(make(), X, y, cv=StratifiedKFold(5, shuffle=True, random_state=s)).mean())
    res = {"rows": 400, "one": [r4(v) for v in one], "five": [r4(v) for v in five], "true": r4(make().fit(X, y).score(N, t)), "always no": r4(1 - t.mean())}
    print("one split", np.quantile(one, [0, .05, .5, .95, 1]).round(3), "five folds", np.quantile(five, [0, .05, .5, .95, 1]).round(3), "true", res["true"], res["always no"])
    # and other tables of 400 rows: how far off is each way?
    e1, e5, e55 = [], [], []
    for k in range(60):
        X, y, _ = loans(400, 100 + k); tr = make().fit(X, y).score(N[:40000], t[:40000]); a, b, c, d = train_test_split(X, y, test_size=.2, random_state=0, stratify=y)
        f5 = [cross_val_score(make(), X, y, cv=StratifiedKFold(5, shuffle=True, random_state=s)).mean() for s in range(5)]; e1.append(make().fit(a, c).score(b, d) - tr); e5.append(f5[0] - tr); e55.append(np.mean(f5) - tr)
    res["off by"] = {"one split": r4(np.sqrt(np.mean(np.square(e1)))), "five folds": r4(np.sqrt(np.mean(np.square(e5)))), "five folds, five times": r4(np.sqrt(np.mean(np.square(e55))))}; res["tables"] = 60
    print(res["off by"]); facts["luck"] = res


# ---------------------------------------------------------------- k-means: useless columns
def part_drown():
    "three groups in two columns, and more and more columns that mean nothing"
    from sklearn.cluster import KMeans
    from sklearn.decomposition import PCA
    from itertools import permutations
    right = lambda y, g: max(np.mean(np.array(t)[g] == y) for t in permutations(range(3)))      # names are arbitrary: the best naming counts
    C = np.array([[-2.1, -1.2], [2.1, -1.2], [0, 2.4]]); res = {"rows": 300, "useless": [0, 2, 5, 10, 20, 50, 100, 200], "found": {}, "contrast": []}
    def table(d, s):
        g = np.random.default_rng(s); y = np.repeat(np.arange(3), 100); return np.c_[C[y] + g.normal(size=(300, 2)), g.normal(0, 1, (300, d))], y
    km = lambda Q, s: KMeans(3, n_init=10, random_state=s).fit_predict(Q)
    ways = {"as it is": lambda X: X, "every column scaled to the same spread": lambda X: (X - X.mean(0)) / X.std(0), "two PCA columns first": lambda X: PCA(2, svd_solver="full").fit_transform(X), "scaled, then two PCA columns": lambda X: PCA(2, svd_solver="full").fit_transform((X - X.mean(0)) / X.std(0)), "only the two useful columns": lambda X: X[:, :2]}
    for name, f in ways.items():
        res["found"][name] = []
        for d in res["useless"]:
            v = []
            for s in range(12):
                X, y = table(d, s); v.append(right(y, km(f(X), s)))
            res["found"][name].append([r3(np.mean(v)), r3(np.min(v)), r3(np.max(v))])
        print(name, [q[0] for q in res["found"][name]], flush=True)
    for d in res["useless"]:                                  # how much further away is another group than your own?
        X, y = table(d, 0); same = y[:, None] == y[None]; off = ~np.eye(300, dtype=bool); row = []
        for Q in (X, (X - X.mean(0)) / X.std(0)): D = np.sqrt(((Q[:, None] - Q[None]) ** 2).sum(-1)); row += [r2(D[same & off].mean()), r2(D[~same].mean())]
        res["contrast"].append(row)
    print(res["contrast"])
    res["points"] = {}                                        # one table for the picture
    for d in res["useless"]:
        X, y = table(d, 0); res["points"][str(d)] = {k: "".join(map(str, km(ways[k](X), 0))) for k in ("as it is", "every column scaled to the same spread", "two PCA columns first")}
    X, y = table(0, 0); res["xy"], res["y"] = [[r2(a), r2(b)] for a, b in X[:, :2]], y.tolist()
    res["loud"] = {}                                          # the other way round: useless columns in larger units (spread 5)
    for d in (1, 2, 5):
        a, b = [], []
        for s in range(12):
            g = np.random.default_rng(500 + s); y = np.repeat(np.arange(3), 100); X = np.c_[C[y] + g.normal(size=(300, 2)), g.normal(0, 5, (300, d))]; a.append(right(y, km(X, s))); b.append(right(y, km(ways["every column scaled to the same spread"](X), s)))
        res["loud"][str(d)] = [r3(np.mean(a)), r3(np.mean(b))]
    print(res["loud"]); facts["drown"] = res


def part_centre():
    "city-block distances with the average as the centre: does the total still go down in every round?"
    out = {}
    for name, mid in (("average", lambda P: P.mean(0)), ("median", lambda P: np.median(P, 0))):
        up = endless = 0
        for s in range(400):
            g = np.random.default_rng(s); X = np.round(g.exponential(2, (30, 2)), 1); c = X[g.choice(30, 3, replace=False)].astype(float); seen, before, rose = set(), np.inf, False
            for k in range(200):
                D = abs(X[:, None] - c[None]).sum(-1); a = D.argmin(1); now = D.min(1).sum(); rose |= now > before + 1e-9; before = now; key = tuple(a)
                if key in seen: break
                seen.add(key); c = np.array([mid(X[a == j]) if (a == j).any() else c[j] for j in range(3)])
            up += rose
        out[name] = r3(up / 400); print(name, "went up at least once in", out[name])
    facts["centre"] = out


# ---------------------------------------------------------------- networks: how much bend, how many pieces, outputs with a promise
def moons(n, s, noise=.2):
    from sklearn.datasets import make_moons
    X, y = make_moons(n, noise=noise, random_state=s); return X.astype(np.float32), y.astype(np.float32)


def part_bend():
    "one network, and the slope of its left half from 1 (no bend at all) to -1 (a full V)"
    import torch
    from torch import nn
    torch.set_num_threads(1); Xt, yt = map(torch.tensor, moons(400, 0)); Xv, yv = map(torch.tensor, moons(4000, 1))
    class Bend(nn.Module):
        def __init__(s, a): super().__init__(); s.a = a
        def forward(s, z): return torch.where(z > 0, z, s.a * z)
    res = {"slopes": [1, .99, .95, .9, .8, .5, .2, 0, -.5, -1], "score": [], "nets": {}}
    for a in res["slopes"]:
        v = []
        for s in range(5):
            torch.manual_seed(s); m = nn.Sequential(nn.Linear(2, 12), Bend(a), nn.Linear(12, 12), Bend(a), nn.Linear(12, 1)); o = torch.optim.Adam(m.parameters(), .01)
            for i in range(1500):
                l = nn.functional.binary_cross_entropy_with_logits(m(Xt)[:, 0], yt); o.zero_grad(); l.backward(); o.step()
            with torch.no_grad(): v.append(((m(Xv)[:, 0] > 0) == (yv > .5)).float().mean().item())
            if s == 0: res["nets"][str(a)] = [[[[r3(x) for x in r] for r in L.weight.tolist()], [r3(x) for x in L.bias.tolist()]] for L in (m[0], m[2], m[4])]
        res["score"].append([r3(np.mean(v)), r3(min(v)), r3(max(v))]); print(a, res["score"][-1], flush=True)
    k = np.random.default_rng(0).permutation(400)[:140]; res["dots"] = [[r2(x), r2(y), int(c)] for (x, y), c in zip(Xt[k].tolist(), yt[k].tolist())]
    # a square as the bend: fine where the data is, wild outside
    for name, f in (("ReLU", torch.relu), ("the square", lambda z: z ** 2)):
        v, far = [], []
        for s in range(5):
            torch.manual_seed(s); L = [nn.Linear(2, 12), nn.Linear(12, 12), nn.Linear(12, 1)]; P = [p for q in L for p in q.parameters()]; o = torch.optim.Adam(P, .01); net = lambda X: L[2](f(L[1](f(L[0](X)))))[:, 0]
            for i in range(1500):
                l = nn.functional.binary_cross_entropy_with_logits(net(Xt), yt); o.zero_grad(); l.backward(); o.step()
            with torch.no_grad(): v.append(((net(Xv) > 0) == (yv > .5)).float().mean().item()); far.append([net(Xv * q).abs().median().item() for q in (1, 3, 10)])
        res[name] = {"score": r3(np.mean(v)), "how large the output gets at 1, 3 and 10 times the distance": [r4(q) for q in np.median(far, 0)]}; print(name, res[name], flush=True)
    facts["bend"] = res


def part_pieces():
    "how many straight pieces does a ReLU network draw along a line, at the start and after training on a zigzag?"
    import torch
    from torch import nn
    torch.set_num_threads(1); t = torch.linspace(0, 1, 20001, dtype=torch.float64)[:, None]; shapes = [[64], [32, 32], [16] * 4, [8] * 8]
    def make(w, s):
        torch.manual_seed(s); L = []
        for a, b in zip([1] + w, w): L += [nn.Linear(a, b), nn.ReLU()]
        return nn.Sequential(*L, nn.Linear(w[-1], 1)).double()
    def count(m):                                             # the on-off pattern of all units changes exactly where a piece ends
        with torch.no_grad():
            x, S = t, []
            for q in m:
                x = q(x)
                if isinstance(q, nn.Linear) and x.shape[1] > 1: S.append(x > 0)
            P = torch.cat(S, 1); return int((P[1:] != P[:-1]).any(1).sum()) + 1
    def fold(x, k):
        for _ in range(k): x = 1 - (2 * x - 1).abs()
        return x
    res = {"start": {}, "trained": {}}
    for w in shapes:
        c = []
        for s in range(40):
            m = make(w, s)
            with torch.no_grad(): m[0].bias.copy_(-m[0].weight[:, 0] * torch.rand(w[0], dtype=torch.float64))     # kinks inside the picture
            c.append(count(m))
        res["start"][" x ".join(map(str, w))] = [r2(np.mean(c)), min(c), max(c), sum(p.numel() for p in m.parameters())]; print(w, res["start"][" x ".join(map(str, w))], flush=True)
    x = torch.linspace(0, 1, 513, dtype=torch.float64)[:, None]; y = fold(x, 4)
    for w in ([64], [16, 16], [10, 10, 10]):
        best = []
        for s in range(5):
            m = make(w, s)
            with torch.no_grad(): m[0].bias.copy_(-m[0].weight[:, 0] * torch.rand(w[0], dtype=torch.float64))
            o = torch.optim.Adam(m.parameters(), 5e-3)
            for i in range(3000):
                for q in o.param_groups: q["lr"] = 5e-3 * .5 * (1 + np.cos(np.pi * i / 3000))
                l = ((m(x) - y) ** 2).mean(); o.zero_grad(); l.backward(); o.step()
            best.append((l.item() ** .5, count(m)))
        best.sort(); res["trained"][" x ".join(map(str, w))] = {"best": [r3(best[0][0]), best[0][1]], "middle": [r3(best[2][0]), best[2][1]], "weights": sum(p.numel() for p in m.parameters())}; print(w, res["trained"][" x ".join(map(str, w))], flush=True)
    res["flat line"] = r3(y.std()); print(res["flat line"]); facts["pieces"] = res


def part_promise():
    "outputs with a promise: never below zero, and a number that says how unsure it is"
    import torch
    from torch import nn
    torch.set_num_threads(1); F = nn.functional
    def trips(n, s):
        g = np.random.default_rng(s); km = g.uniform(0, 12, n); return km[:, None].astype(np.float32), (2.2 * km * g.lognormal(0, .05 + .035 * km, n) + g.exponential(.6, n)).astype(np.float32)
    X, y = trips(3000, 0); N, t = trips(20000, 1); X, y, N, t = map(torch.tensor, (X, y, N, t)); grid = torch.linspace(0, 12, 61)[:, None]
    heads = {"nothing": (1, lambda o: o[:, 0], None), "softplus": (1, lambda o: F.softplus(o[:, 0]), None), "exp": (1, lambda o: o[:, 0].exp(), None), "a number and a spread": (2, lambda o: o[:, 0], lambda o: F.softplus(o[:, 1]) + 1e-3)}
    res = {"grid": [r2(v) for v in grid[:, 0]], "heads": {}}; k = np.random.default_rng(1).permutation(3000)[:220]; res["dots"] = [[r2(X[i, 0]), r2(y[i])] for i in k]
    for name, (n, mid, sd) in heads.items():
        S = []
        for s in range(5):
            torch.manual_seed(s); m = nn.Sequential(nn.Linear(1, 32), nn.Tanh(), nn.Linear(32, 32), nn.Tanh(), nn.Linear(32, n)); o = torch.optim.Adam(m.parameters(), 5e-3); g = torch.Generator().manual_seed(s)
            f = lambda X: m((X - 6) / 3.5)
            for i in range(2500):
                for q in o.param_groups: q["lr"] = 5e-3 * .5 * (1 + np.cos(np.pi * i / 2500))
                b = torch.randint(len(X), (128,), generator=g); u = f(X[b]); l = ((mid(u) - y[b]) ** 2).mean() if sd is None else (.5 * ((mid(u) - y[b]) / sd(u)) ** 2 + sd(u).log()).mean(); o.zero_grad(); l.backward(); o.step()
            with torch.no_grad():
                u = f(N); p = mid(u); e = (p - t).abs(); one = ((mid(f(X)) - y) ** 2).mean().sqrt(); w = sd(u) if sd else one.expand(len(N)); near, far = N[:, 0] < 3, N[:, 0] > 9
                S.append([((p - t) ** 2).mean().sqrt().item(), (p < 0).float().mean().item(), *[(e[q] < 1.96 * w[q]).float().mean().item() for q in (near, far, near | True)]])
                if s == 0: v = f(grid); res["heads"][name] = {"curve": [r2(a) for a in mid(v)], "band": [r2(a) for a in (sd(v) if sd else one.expand(61))]}
        a = np.mean(S, 0); res["heads"][name].update({"rmse": r3(a[0]), "below zero": r4(a[1]), "inside, short": r3(a[2]), "inside, long": r3(a[3]), "inside": r3(a[4])}); print(name, {k: v for k, v in res["heads"][name].items() if k not in ("curve", "band")}, res["heads"][name]["curve"][:3], flush=True)
    facts["promise"] = res


def part_night():
    "sales of a shop per hour: nearly none at night. Does an output without a promise go below zero, and does the promise cost anything?"
    import torch
    from torch import nn
    torch.set_num_threads(1); F = nn.functional; lam = lambda h: 24 * np.exp(-((h - 12.5) / 3.4) ** 2)
    def shop(n, s): g = np.random.default_rng(s); h = g.uniform(0, 24, n); return torch.tensor(h[:, None], dtype=torch.float32), torch.tensor(g.poisson(lam(h)), dtype=torch.float32)
    N, _ = shop(20000, 1); true = torch.tensor(lam(N[:, 0].numpy())); night = (N[:, 0] < 5) | (N[:, 0] > 21); grid = torch.linspace(0, 24, 97)[:, None]
    res = {"grid": [r2(v) for v in grid[:, 0]], "true": [r2(lam(float(v))) for v in grid[:, 0]], "rows": 0}
    ways = {"nothing": (lambda o: o, lambda p, y: ((p - y) ** 2).mean()), "softplus": (F.softplus, lambda p, y: ((p - y) ** 2).mean()), "exp, trained on counts": (torch.exp, lambda p, y: (p - y * (p + 1e-9).log()).mean())}
    rows, X, y = 400, *shop(400, 0); res.update({"rows": 400, "dots": [[r2(X[i, 0]), int(y[i])] for i in range(200)], "heads": {}}); here = res["heads"]
    ways["nothing, with tanh inside"] = ways["nothing"]
    for name, (f, loss) in ways.items():
        S, bend = [], nn.Tanh if "tanh" in name else nn.ReLU
        for s in range(5):
            X, y = shop(rows, s); torch.manual_seed(s); m = nn.Sequential(nn.Linear(1, 24), bend(), nn.Linear(24, 24), bend(), nn.Linear(24, 1)); o = torch.optim.Adam(m.parameters(), 5e-3); g = torch.Generator().manual_seed(s)
            for i in range(1000):
                for q in o.param_groups: q["lr"] = .01 * .5 * (1 + np.cos(np.pi * i / 1000))
                b = torch.randint(len(X), (64,), generator=g); l = loss(f(m((X[b] - 12) / 7)[:, 0]), y[b]); o.zero_grad(); l.backward(); o.step()
            with torch.no_grad():
                p = f(m((N - 12) / 7)[:, 0]); e = (p - true) ** 2; S.append([(p[night] < 0).float().mean().item(), p.min().item(), e.mean().sqrt().item(), e[night].mean().sqrt().item()])
                if s == 0: here[name] = {"curve": [r3(v) for v in f(m((grid - 12) / 7)[:, 0])]}
        a = np.array(S); here[name].update({"nights below zero": r3(a[:, 0].mean()), "lowest": r2(a[:, 1].min()), "off by": r3(a[:, 2].mean()), "off by, at night": r3(a[:, 3].mean())}); print(name, {k: v for k, v in here[name].items() if k != "curve"}, flush=True)
    facts["night"] = res


# ---------------------------------------------------------------- support vector regression
def part_edge():
    "braking distances learned from 20 to 100 km/h, and asked for up to 160: what does each kernel do where it has seen nothing?"
    from sklearn.svm import SVR
    brake = lambda v: v / 3.6 + (v / 3.6) ** 2 / 14                      # one second to react, then 7 metres per second squared
    g = np.random.default_rng(3); v = np.sort(g.uniform(20, 100, 60)); d = brake(v) + g.normal(0, 2.0, 60); s = lambda q: ((q - 60) / 25)[:, None]; grid = np.arange(0, 161, 2.)
    res = {"dots": [[r2(a), r2(b)] for a, b in zip(v, d)], "grid": grid.tolist(), "true": [r2(q) for q in brake(grid)], "kernels": {}}
    for name, kw in {"straight line": dict(kernel="linear"), "polynomial, degree 2": dict(kernel="poly", degree=2, gamma=1, coef0=1), "polynomial, degree 6": dict(kernel="poly", degree=6, gamma=1, coef0=1), "rbf, wide": dict(kernel="rbf", gamma=.3), "rbf, narrow": dict(kernel="rbf", gamma=3)}.items():
        m = SVR(C=100, epsilon=1.5, **kw).fit(s(v), d); c = m.predict(s(grid)); inside = (grid >= 20) & (grid <= 100)
        res["kernels"][name] = {"curve": [r2(q) for q in c], "inside": r2(np.sqrt(((c - brake(grid))[inside] ** 2).mean())), "at 130": r2(m.predict(s(np.array([130.])))[0]), "at 160": r2(m.predict(s(np.array([160.])))[0]), "b": r2(m.intercept_[0])}
        print(name, {k: q for k, q in res["kernels"][name].items() if k != "curve"})
    res["true at"] = [r2(brake(100)), r2(brake(130)), r2(brake(160))]; print(res["true at"]); facts["edge"] = res


def part_clock():
    "seconds to train and to answer, for tables of 500 to 8,000 rows"
    from sklearn.kernel_approximation import Nystroem
    from sklearn.linear_model import Ridge
    from sklearn.svm import SVR
    def table(n, s): g = np.random.default_rng(s); X = g.uniform(-1, 1, (n, 6)); return X, 3 * np.sin(2.5 * X[:, 0] * X[:, 1]) + 2 * X[:, 2] ** 2 + X[:, 3] + g.normal(0, .3, n)
    N, t = table(4000, 9); res = {"rows": [500, 1000, 2000, 4000, 8000], "ways": {}, "luck": .3}
    ways = {"SVR with every row": lambda: SVR(C=10, epsilon=.2, gamma=.6), "300 landmarks, then a straight line": lambda: make_pipeline(Nystroem(gamma=.6, n_components=300, random_state=0), Ridge(alpha=.01))}
    for name, make in ways.items():
        rows = []
        for n in res["rows"]:
            X, y = table(n, 1); f, p = [], []
            for k in range(3 if n < 4000 else 2):
                a = time.perf_counter(); m = make().fit(X, y); f.append(time.perf_counter() - a); a = time.perf_counter(); q = m.predict(N); p.append(time.perf_counter() - a)
            rows.append({"train": r3(min(f)), "answer 1000": r4(min(p) / 4 * 1000), "off": r3(np.sqrt(((q - t) ** 2).mean())), "kept": int(m.support_.size) if hasattr(m, "support_") else 300}); print(name, n, rows[-1], flush=True)
        res["ways"][name] = rows
    facts["clock"] = res


def part_free():
    "house prices in California: how large a miss should be free?"
    from sklearn.datasets import fetch_california_housing
    from sklearn.svm import SVR
    D = fetch_california_housing(download_if_missing=False); X, y = D.data.copy(), D.target * 100; X[:, [2, 3, 4, 5]] = np.log1p(X[:, [2, 3, 4, 5]]); ok = y < 500; X, y = X[ok], y[ok]
    p = np.random.default_rng(0).permutation(len(y)); a, b = p[:2500], p[2500:8500]; sc = StandardScaler().fit(X[a]); A, B = sc.transform(X[a]), sc.transform(X[b])
    res = {"rows": len(a), "new": len(b), "free": [0, 5, 10, 20, 30, 40, 60, 80, 120, 160], "table": []}
    for e in res["free"]:
        m = SVR(C=100, gamma=.15, epsilon=e).fit(A, y[a]); q = m.predict(B); miss = abs(q - y[b]); res["table"].append({"mae": r2(miss.mean()), "rmse": r2(np.sqrt((miss ** 2).mean())), "within 30": r3((miss <= 30).mean()), "kept": int(m.support_.size)}); print(e, res["table"][-1], flush=True)
    res["always the median"] = r2(abs(np.median(y[a]) - y[b]).mean()); print(res["always the median"]); facts["free"] = res


def main(parts):
    args = [a for a in sys.argv[1:] if a != "--check"]; check = "--check" in sys.argv; names = args or list(parts)
    for n in names:
        t = time.time(); parts[n](); print(f"{n}: {time.time() - t:.0f} s", flush=True)
    old = json.loads(OUT.read_text(encoding="utf8")) if OUT.exists() else {}
    if check:
        bad = [k for k in facts if json.loads(json.dumps(facts[k])) != old.get(k)]; print("different: " + ", ".join(bad) if bad else "same as stored"); return bool(bad)
    old.update(facts); tmp = OUT.with_suffix(".tmp"); tmp.write_text(json.dumps(old, ensure_ascii=False, separators=(",", ":")), encoding="utf8"); os.replace(tmp, OUT)


if __name__ == "__main__":
    raise SystemExit(main({k[5:]: f for k, f in list(globals().items()) if k.startswith("part_")}))
