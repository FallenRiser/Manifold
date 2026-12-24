"""Answers for model-selection/by-hand. Schemes are run and their fits counted. Left-out errors come from real fits without the row, never
from the shortcut. Bias and variance are taken apart over lists of predictions."""
import random
import re
from fractions import Fraction as F
from itertools import product
from math import comb

import numpy as np

import math_cases as mc

MOD, PAGE = "src/content/learning/folds.tsx", "src/app/learn/model-selection/by-hand/page.tsx"
q = mc.q
rnd = random.Random(6)
mean = lambda v: F(sum(v), 1) / len(v)


def parts(pred, truth, noise=0):
    m = mean(pred)
    return (m - truth) ** 2, mean([(p - m) ** 2 for p in pred]), mean([(p - truth) ** 2 for p in pred]) + noise


def fit(xs, ys, kind="line"):
    "exact least squares, returns a predictor"
    if kind == "mean":
        return lambda x, m=mean(ys): m
    if kind == "origin":
        return lambda x, w=F(sum(a * b for a, b in zip(xs, ys))) / sum(a * a for a in xs): w * x
    mx, my = mean(xs), mean(ys)
    w = sum((a - mx) * (b - my) for a, b in zip(xs, ys)) / sum((a - mx) ** 2 for a in xs)
    return lambda x: my + w * (x - mx)


def loo(xs, ys, kind="line"):
    return [ys[i] - fit(xs[:i] + xs[i + 1:], ys[:i] + ys[i + 1:], kind)(xs[i]) for i in range(len(xs))]


class Count:
    "counts the models a scheme trains, and the rows each of them sees"
    def __init__(self):
        self.seen = []

    def train(self, rows):
        self.seen.append(len(rows))

    def folds(self, rows, k):
        cut = [rows[i::k] for i in range(k)]
        return [([r for f in cut if f is not t for r in f], t) for t in cut]

    def search(self, rows, settings, k, refit=True):
        for _ in range(settings):
            for tr, _t in self.folds(rows, k):
                self.train(tr)
        if refit:
            self.train(rows)

    def nested(self, rows, K, settings, k, refit=True):
        for tr, _t in self.folds(rows, K):
            self.search(tr, settings, k, refit)


def compute():
    out = {}
    # --- the text ---
    for _ in range(100):
        pred, truth, noise = [F(rnd.randint(-9, 9)) for _ in range(5)], F(rnd.randint(-9, 9)), [F(rnd.randint(-4, 4)) for _ in range(4)]
        noise = [v - mean(noise) for v in noise]
        b2, var, _ = parts(pred, truth)
        assert mean([(truth + e - p) ** 2 for e, p in product(noise, pred)]) == b2 + var + mean([e * e for e in noise])
        xs, ys = rnd.sample(range(-9, 10), 6), [F(rnd.randint(-9, 9)) for _ in range(6)]
        for kind in ("line", "mean", "origin"):
            f, L = fit(xs, ys, kind), loo(xs, ys, kind)
            h = {"line": lambda x: F(1, 6) + (x - mean(xs)) ** 2 / sum((a - mean(xs)) ** 2 for a in xs), "mean": lambda x: F(1, 6), "origin": lambda x: F(x * x, sum(a * a for a in xs))}[kind]
            assert all(L[i] == (ys[i] - f(xs[i])) / (1 - h(xs[i])) and abs(L[i]) >= abs(ys[i] - f(xs[i])) for i in range(6))
    X, y = np.random.default_rng(2).normal(size=(7, 3)), np.random.default_rng(3).normal(size=7)                       # ridge: the same shortcut
    R = lambda X: X @ np.linalg.inv(X.T @ X + .7 * np.eye(3)) @ X.T
    for i in range(7):
        k = np.arange(7) != i
        real = y[i] - X[i] @ np.linalg.solve(X[k].T @ X[k] + .7 * np.eye(3), X[k].T @ y[k])
        assert abs(real - (y - R(X) @ y)[i] / (1 - R(X)[i, i])) < 1e-9
    assert round(comb(90, 20) / comb(100, 20), 2) == .1
    src = (mc.ROOT / "src/components/labs/LeaveOutLab.tsx").read_text(encoding="utf-8")
    xs, ys = ([F(v) for v in re.search(name + r" = \[([^\]]+)\]", src)[1].split(",")] for name in ("XS", "YS"))
    f, L = fit(xs, ys), loo(xs, ys)
    lev = F(1, 5) + (xs[4] - mean(xs)) ** 2 / sum((a - mean(xs)) ** 2 for a in xs)
    assert round(float(lev), 2) == .86 and 7 < L[4] / (ys[4] - f(xs[4])) < 7.6
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    assert "x, y = np.array([1, 2, 3, 4, 8.]), np.array([2, 4, 3, 5, 4.])" in page and xs == [1, 2, 3, 4, 8] and ys == [2, 4, 3, 5, 4]

    # --- worked examples ---
    b2, var, mse = parts([6, 9, 8, 9], 10, 1)
    assert b2 + var + 1 == mse
    out["f-w1"] = [q(b2), q(var), q(mse)]
    a, b = Count(), Count()
    a.search(list(range(500)), 12, 5)
    b.nested(list(range(600)), 4, 12, 5)
    out["f-w2"] = [q(a.seen[0]), q(len(a.seen)), q(len(b.seen))]
    xs, res = [1, 2, 3, 4, 5], [F(2), F(-7, 5), F(-6, 5), F(-7, 5), F(2)]
    ys = [1 + x + e for x, e in zip(xs, res)]                                                                        # any line will do
    f = fit(xs, ys)
    assert [y - f(x) for x, y in zip(xs, ys)] == res
    L = loo(xs, ys)
    moved = fit(xs, [ys[0] + 1] + ys[1:])(1) - f(1)                                                                  # leverage: how much its own y moves its prediction
    out["f-w3"] = [q(moved), q(L[0]), q(mean([v * v for v in L]))]
    assert L == [5, -2, F(-3, 2), -2, 5] and mean([v * v for v in res]) == F(2672, 1000)
    err = lambda m: 1 + F(6, m) + 2
    out["f-w4"] = [q(err(1)), q(err(3)), q(next(m for m in range(1, 99) if err(m) <= F(7, 2)))]
    assert err(1) - err(3) == 4 and err(3) - err(12) == F(3, 2)

    # --- band 1 ---
    out["fo-a1"] = [q(v) for v in parts([3, 5, 4], 6)]
    a, b = Count(), Count()
    a.search(list(range(240)), 1, 10, False)
    b.search(list(range(240)), 1, 240, False)
    out["fo-a2"] = [q(a.seen[0]), q(len(b.seen))]
    # a line through points of a parabola: the bias stays, however many points
    far = [abs(np.polyval(np.polyfit(np.linspace(0, 1, n), np.linspace(0, 1, n) ** 2, 1), .5) - .25) for n in (5, 50, 5000)]
    spread = [np.var([np.polyval(np.polyfit(np.linspace(0, 1, n), np.random.default_rng(s).normal(size=n), 1), .5) for s in range(200)]) for n in (5, 50)]
    out["fo-a3"] = mc.letters(spread[0] > 5 * spread[1], far[2] < .01, True, parts([7, 7, 7], 3)[1] == 0)
    ys = [F(2), F(4), F(9)]
    L = loo([0, 0, 0], ys, "mean")
    out["fo-a4"] = [q(parts(ys, mean(ys))[1]), q(mean([v * v for v in L]))]
    assert L == [F(-9, 2), F(-3, 2), 6]
    # does the result of the step change if a row is taken away?
    col, lab = [3., 5., 9., 40.], [0, 1, 0, 1]
    learned = [np.mean(col) != np.mean(col[:3]), True, 0.4536 != 0.4536, np.median(col) != np.median(col[:3])]
    out["fo-a5"] = mc.letters(*learned)

    # --- band 2 ---
    a, b = Count(), Count()
    a.nested(list(range(400)), 10, 12, 5)
    b.search(list(range(400)), 12, 10)
    out["fo-b1"] = [q(len(a.seen)), q(len(b.seen))]
    out["fo-b2"] = mc.letters(True, True, .03 > .1, False)                                                           # judged from the gap, see the page
    xs, ys = [1, 2, 3], [F(3), F(4), F(1)]
    out["fo-b3"] = [q(fit(xs, ys, "origin")(1)), q(loo(xs, ys, "origin")[2])]
    deal = lambda k: [[len(range(i, n, k)) for i in range(k)] for n in (60, 20, 10)]
    assert all(len(set(c)) == 1 for c in deal(5))
    out["fo-b4"] = [q(c[0]) for c in deal(5)] + [q(max(k for k in range(2, 91) if all(min(c) >= 1 for c in deal(k))))]
    out["fo-b5"] = [q(4 + F(9, 2) + 3), q(6 + 4 + 3), q(4 + F(9, 9) + 3)]
    c = Count()
    tested = [t for _, ts in c.folds(list(range(23)), 5) for t in ts]
    grow = [len(c.folds(list(range(120)), k)[0][0]) for k in (2, 3, 5, 10, 120)]
    rng = np.random.default_rng(0)                                                                                   # the best of 50 fair coins, ten throws each
    lucky = np.mean([rng.binomial(10, .5, 50).max() for _ in range(2000)])
    assert 8 < lucky < 9.2
    out["fo-b6"] = mc.letters(sorted(tested) == list(range(23)), len({tuple(t for _, t in map(lambda x: (0, tuple(x[1])), c.folds(list(range(9)), 9)))}) == 1, grow == sorted(grow), lucky < 5.5)
    folds, wrong = [3, 3, 2, 2], [1, 0, 1, 0]
    out["fo-b7"] = [q(F(sum(wrong), sum(folds))), q(mean([F(w, n) for w, n in zip(wrong, folds)]))]
    seen = [m - 1 for m in range(5, 13)]
    out["fo-b8"] = [q(len(seen)), q(seen[-1]), q(sum(seen))]

    # --- band 3 ---
    got = set()
    for _ in range(20):
        ys = [F(rnd.randint(-9, 9)) for _ in range(5)]
        v = parts(ys, mean(ys))[1]
        if v:
            got.add(8 * mean([e * e for e in loo([0] * 5, ys, "mean")]) / v)
    assert len(got) == 1
    out["fo-c1"] = [q(got.pop())]
    pairs = [(i, rnd.randint(0, 1)) for i in range(50)] * 2

    def near(row, train):
        return min(train, key=lambda t: abs(t[0] - row[0]))[1]
    twins = sum(near(pairs[i], pairs[:i] + pairs[i + 1:]) != pairs[i][1] for i in range(100))
    out["fo-c2"] = [q(F(twins, 100)), q(F(1, 2))]

    def trial(seed, how):
        g = np.random.default_rng(seed)
        X, y = g.normal(size=(40, 5000)), g.permutation(np.tile([0, 1], 20))
        best = lambda X, y: np.argsort(-abs(X[y == 0].mean(0) - X[y == 1].mean(0)))[:20]
        if how == "scaled":
            X = (X - X.mean(0)) / X.std(0)
        cols, wrong = best(X, y), 0
        for f in range(10):
            t = np.arange(40) // 4 == f
            c = cols if how == "outside" else best(X[~t], y[~t]) if how == "inside" else np.arange(50)
            a, b = X[~t][y[~t] == 0][:, c].mean(0), X[~t][y[~t] == 1][:, c].mean(0)
            T = X[t][:, c]
            wrong += ((((T - b) ** 2).sum(1) < ((T - a) ** 2).sum(1)) != y[t]).sum()
        return wrong / 40
    est = {h: np.mean([trial(s, h) for s in range(25)]) for h in ("inside", "outside", "scaled")}
    assert est["outside"] < .05
    out["fo-c3"] = mc.letters(abs(est["inside"] - .5) < .1, abs(est["outside"] - .5) < .1, False, abs(est["scaled"] - .5) < .1)
    v = 2 * (14 - 9)
    err = lambda n: (14 - v) + F(v * 100, n)
    assert err(100) == 14 and err(200) == 9
    out["fo-c4"] = [q(err(500)), q(14 - v)]
    return out
