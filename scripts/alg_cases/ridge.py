"""Answers for regularized-regression/ridge-by-hand. Weights are found by setting the derivatives of the written-out loss to 0 (sympy), or
by a search. Bias and variance come from a small set of noises with exactly the stated mean and variance."""
import math
import random
import re

import numpy as np
import sympy as sp

import math_cases as mc

M, R, N, I = sp.Matrix, sp.Rational, sp.Integer, sp.eye
MOD, PAGE = "src/content/learning/ridge.tsx", "src/app/learn/regularized-regression/ridge-by-hand/page.tsx"
rnd = random.Random(2)
rng = np.random.default_rng(2)


def fit(X, y, lam=0):
    "the weights where every derivative of |y - Xw|^2 + lam |w|^2 is 0"
    X, y = M(X), M(y)
    w = sp.symbols(f"w0:{X.cols}")
    e = y - X * M(w)
    L = sum(v * v for v in e) + lam * sum(v * v for v in w)
    s = sp.solve([sp.diff(L, v) for v in w], w, dict=True)[0]
    return [sp.nsimplify(s.get(v, v)) for v in w]


loss = lambda X, y, w: sum(v * v for v in M(y) - M(X) * M(w))
nfit = lambda X, y, lam=0.0: np.linalg.solve(X.T @ X + lam * np.eye(X.shape[1]), X.T @ y)


def compute():
    out = {}
    mats = lambda pid: mc.mats(MOD, f'id: "{pid}"')

    # --- the text ---
    for _ in range(80):
        n, p = 7, 3
        X, y = rng.normal(size=(n, p)), rng.normal(size=n)
        w = nfit(X, y)
        H = X @ np.linalg.inv(X.T @ X) @ X.T
        assert np.allclose(X.T @ (y - X @ w), 0) and np.allclose(H @ y, X @ w) and np.allclose(H, H.T) and np.allclose(H @ H, H) and np.isclose(np.trace(H), p)
        assert (H.diagonal() >= -1e-12).all() and (H.diagonal() <= 1 + 1e-12).all() and np.allclose((H ** 2).sum(1), H.diagonal())
        U, s, Vt = np.linalg.svd(X, full_matrices=False)
        lam = float(rng.uniform(0, 5))
        assert np.allclose(nfit(X, y, lam), Vt.T @ (s ** 2 / (s ** 2 + lam) * (Vt @ w)))
        K = X @ np.linalg.inv(X.T @ X + lam * np.eye(p)) @ X.T
        assert np.isclose(np.trace(K), (s ** 2 / (s ** 2 + lam)).sum())
        A = np.column_stack([np.ones(n), X[:, 0]])
        x = X[:, 0]
        assert np.allclose((A @ np.linalg.inv(A.T @ A) @ A.T).diagonal(), 1 / n + (x - x.mean()) ** 2 / ((x - x.mean()) ** 2).sum())
    lam, t, s2, v = sp.symbols("lambda theta s2 v", positive=True)
    f = (lam ** 2 * t ** 2 + v * s2) / (s2 + lam) ** 2
    assert sp.simplify(sp.diff(f, lam) - 2 * s2 * (lam * t ** 2 - v) / (s2 + lam) ** 3) == 0
    assert sp.simplify((s2 / (s2 + lam) * t - t) ** 2 + (s2 / (s2 + lam)) ** 2 * v / s2 - f) == 0

    # --- the lab: eight data sets, redone from its constants ---
    src = (mc.ROOT / "src/components/labs/RidgeCloudLab.tsx").read_text(encoding="utf-8")
    truth = np.array([float(x) for x in re.search(r"TRUTH: V = \[([^\]]+)\]", src)[1].split(",")])
    c, noise = (float(re.search(rf"{k} = ([\d.]+)", src)[1]) for k in ("ALIKE", "NOISE"))
    G = np.array([[1, c], [c, 1]])
    vals, vecs = np.linalg.eigh(G)
    root = vecs @ np.diag(np.sqrt(vals)) @ vecs.T                # X with X^T X = G
    zs = [math.sqrt(2) * np.array([math.cos((k + .5) * math.pi / 4), math.sin((k + .5) * math.pi / 4)]) for k in range(8)]

    def tally(l):
        ws = np.array([nfit(root, root @ truth + noise * z, l) for z in zs])
        m = ws.mean(0)
        return ((m - truth) ** 2).sum(), ((ws - m) ** 2).sum(1).mean()
    tot = {round(l * .05, 2): sum(tally(l * .05)) for l in range(41)}
    assert abs(tot[0] - 2.63) < .005 and min(tot, key=tot.get) == .3 and abs(tot[.3] - .62) < .005 and tally(0)[0] < 1e-20

    # --- worked examples ---
    X, y = [[1, 0], [0, 1], [1, 1]], [1, 2, 4]
    w = fit(X, y)
    out["r-w1"] = [*w, loss(X, y, w)]
    x, y = [-2, -1, 0, 1, 2], [-5, -1, 1, 0, 5]
    assert sum(x) == sum(y) == 0
    X = [[v] for v in x]
    plain = fit(X, y)[0]
    out["r-w2"] = [plain, fit(X, y, 4)[0], next(N(l) for l in range(1, 100) if fit(X, y, l)[0] == plain / 2)]
    X, y = [[1, 2], [2, 4]], [3, 11]
    w1, w2, l = sp.symbols("w0 w1 lam", positive=True)
    s = sp.solve([2 * (w1 + 2 * w2) + 4 * (2 * w1 + 4 * w2) - 2 * 3 - 4 * 11], [w1], dict=True)[0]
    cc = sp.simplify(s[w1] + 2 * w2)
    r0 = [sp.limit(v, l, 0) for v in ((M(X).T * M(X) + l * I(2)).inv() * M(X).T * M(y))]
    out["r-w3"] = [cc, *r0, *fit(X, y, 25)]
    assert loss(X, y, [5, 0]) == loss(X, y, [3, 1]) == loss(X, y, [1, 2]) == min(loss(X, y, [R(a, 2), R(b, 2)]) for a in range(-10, 14) for b in range(-10, 14))
    A = M([[1, -1], [1, 0], [1, 1]])
    H = A * (A.T * A).inv() * A.T
    out["r-w4"] = [H[0, 0], H[1, 1], H.trace(), (H * M([1, 4, 7]))[1]]
    assert (H * M([12, 0, 0]))[0] == 10 and (H * M([12, 0, 0]))[1] == 4
    assert [H[i, i] for i in range(3)] == [sp.Rational(1, 3) + sp.Rational(v * v, 2) for v in (-1, 0, 1)]          # the formula in the fourth example

    # --- band 1 ---
    solve = lambda G, b, l=0: list((G + l * I(2)).LUsolve(M(b)))
    out["rg-a1"] = solve(mats("rg-a1")[0], [10, 9])
    out["rg-a2"] = [R(30, 10), R(30, 15)]
    x, y = [-2, -1, 0, 1, 2], [-6, -3, 0, 3, 6]                  # S_xx = 10, S_xy = 30
    assert fit([[v] for v in x], y)[0] == 3 and fit([[v] for v in x], y, 5)[0] == 2
    several = lambda X: np.linalg.matrix_rank(np.array(X, float)) < len(X[0])
    colour = [[1, *(int(i == k) for i in range(3))] for k in (0, 1, 2, 0, 1, 2, 1)]
    a = rng.normal(size=30)
    b = .9 * a + math.sqrt(.19) * rng.normal(size=30)
    out["rg-a3"] = mc.letters(several([[v, v, 1] for v in (1, 4, 2, 7)]), several(rng.normal(size=(8, 10)).tolist()), several(colour), several(np.column_stack([a, b]).tolist()))
    X = np.column_stack([np.ones(100), rng.normal(size=(100, 4))])
    H = X @ np.linalg.inv(X.T @ X) @ X.T
    out["rg-a4"] = [N((X.T @ X).shape[0]), N(round(np.trace(H))), N(round(np.trace(np.eye(100) - H)))]
    ok = [True] * 4
    for _ in range(60):
        X, y = rng.normal(size=(6, 2)), rng.normal(size=6)
        X[:, 1] = X[:, 0] + .4 * X[:, 1]
        ws = [nfit(X, y, l) for l in (0, .05, .2, 1, 5, 50, 1e4)]
        es = [((y - X @ w) ** 2).sum() for w in ws]
        ok[0] &= all(p <= q + 1e-12 for p, q in zip(es, es[1:]))
        ok[1] &= all(np.linalg.norm(p) >= np.linalg.norm(q) - 1e-12 for p, q in zip(ws, ws[1:]))
        ok[2] &= all((np.abs(p) >= np.abs(q) - 1e-12).all() for p, q in zip(ws, ws[1:]))
        ok[3] &= bool((ws[-1] == 0).all())
    out["rg-a5"] = mc.letters(*ok)
    G = mats("rg-a5")[0]
    path = [solve(G, G * M([2, R(-1, 2)]), l)[1] for l in (0, R(1, 10), R(1, 2), 1)]
    assert path[0] == R(-1, 2) and path[1] > path[0] and max(path) > 0 and any(abs(p) < abs(q) for p, q in zip(path, path[1:]))

    # --- band 2 ---
    X = M([[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, 1, -1]]).T
    out["rg-b1"] = fit(X, [10, 6, 4, 0])
    assert fit(X[:, :2], [10, 6, 4, 0]) == out["rg-b1"][:2] and loss(X, [10, 6, 4, 0], out["rg-b1"]) == 0
    G = mats("rg-b2")[0]
    out["rg-b2"] = [*solve(G, [13, 7]), *solve(G, [13, 7], 1)]
    X = np.column_stack([np.ones(6), [0, 1, 2, 3, 4, 4000]])
    H = X @ np.linalg.inv(X.T @ X) @ X.T
    y = rng.normal(size=6) * 5
    out["rg-b3"] = mc.letters(np.allclose((np.eye(6) - H) @ y, y - X @ nfit(X, y)), np.isclose(np.trace(H), 2), H[5, 5] > .999 and abs((H @ y)[5] - y[5]) < .1, False)
    w = sp.Symbol("w")
    L = (5 - 2 * w) ** 2 + 3 * w ** 2
    step = lambda f, a: a - R(1, 20) * sp.diff(f, w).subs(w, a)
    out["rg-b4"] = [step(L, 1), sp.solve(sp.diff(L, w), w)[0]]
    assert step((5 - 2 * w) ** 2, 1) == R(8, 5)
    # b5: two measurements at x = -1 and 1, noise +-sqrt(8), all four sign patterns
    est = lambda l, th, s, xs: [sp.simplify(sum(x * (th * x + sp.sqrt(s) * e) for x, e in zip(xs, es)) / (sum(x * x for x in xs) + l)) for es in __import__("itertools").product((-1, 1), repeat=len(xs))]
    mean = lambda v: sp.simplify(sum(v) / len(v))
    var = lambda v: sp.simplify(mean([x * x for x in v]) - mean(v) ** 2)
    e0, e2 = est(0, 2, 8, (-1, 1)), est(2, 2, 8, (-1, 1))
    out["rg-b5"] = [var(e0), (mean(e2) - 2) ** 2, var(e2)]
    X = [[1, 1], [2, 2], [-1, -1]]
    y = [5, 10, -5]
    ws = {l: fit(X, y, l) for l in (R(1, 10 ** 6), R(1, 2), 3)}
    out["rg-b6"] = mc.letters(all(a == b for a, b in ws.values()), all(a + b < 5 for a, b in ws.values()), all(a + b == 5 for a, b in ws.values()), all(abs(v - 2.5) < 1e-5 for v in ws[R(1, 10 ** 6)]))
    assert all(sum(w) == R(10 * 6) / (2 * 6 + l) for l, w in ws.items())
    A = M([[1, v] for v in (0, 1, 2, 3, 9)])
    h = (A * (A.T * A).inv() * A.T).diagonal()
    out["rg-b7"] = [h[4], h[3]]
    assert [round(float(v), 2) for v in h] == [.38, .28, .22, .2, .92] and sum(h) == 2
    x = [-5, -5, 5, 5]                                            # S_xx = 100 in metres
    y = [-9, -11, 10, 10]
    fac = lambda k: fit([[k * v] for v in x], y, 100)[0] / fit([[k * v] for v in x], y)[0]
    out["rg-b8"] = [fac(1), fac(100)]

    # --- band 3 ---
    ridge = fit([[1], [2]], [3, 6], 9)[0]
    extra = next(N(v) for v in range(1, 50) if fit([[1], [2], [v]], [3, 6, 0])[0] == ridge)
    out["rg-c1"] = [extra, ridge]
    X, y = M([[1, 2], [0, 1], [2, 2]]), M([1, 5, 2])
    assert fit(X, y, 4) == fit(X.col_join(2 * I(2)), y.col_join(sp.zeros(2, 1)))
    S = next(R(k, 2) for k in range(1, 400) if 6 * R(k, 2) / (R(k, 2) + 10) == 4)
    out["rg-c2"] = [6 * S / (S + 20)]
    ok = [True, False, False, False]
    for _ in range(60):
        X, y, z = rng.normal(size=(8, 2)), rng.normal(size=8), rng.normal(size=8)
        old = nfit(X, y)
        new = nfit(np.column_stack([X, z]), y)
        eo, en = ((y - X @ old) ** 2).sum(), ((y - np.column_stack([X, z]) @ new) ** 2).sum()
        ok[0] &= en <= eo + 1e-12
        ok[3] |= en < eo - 1e-6
        C = np.column_stack([X, X[:, 0]])
        ok[1] |= not np.allclose(C @ np.linalg.pinv(C) @ y, X @ old)
        ok[2] |= not np.allclose(C @ nfit(C, y, 1.0), X @ nfit(X, y, 1.0))
    out["rg-c3"] = mc.letters(*ok)
    g = lambda l: sum((mean(e) - 3) ** 2 + var(e) for e in [est(l, 3, 9, (1,))])
    grid = {R(k, 4): g(R(k, 4)) for k in range(0, 17)}
    best = min(grid, key=grid.get)
    out["rg-c4"] = [best, grid[best]]
    assert (grid[0], grid[R(1, 2)], grid[2]) == (9, 5, 5)
    return out
