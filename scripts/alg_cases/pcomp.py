"""Answers for pca/by-hand. Variances along components are the extremes over many directions or exact eigenvalues, rebuilt points are the
nearest points on the axis, and covariance matrices are counted row by row."""
import math
import re
from fractions import Fraction as F

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/learning/components.tsx", "src/app/learn/pca/by-hand/page.tsx"
q, R = mc.q, sp.Rational
rng = np.random.default_rng(7)


def cov(rows):
    "mean of the products of the centred columns, exact"
    n, d = len(rows), len(rows[0])
    m = [F(sum(r[k] for r in rows)) / n for k in range(d)]
    return sp.Matrix(d, d, lambda i, j: q(sum((F(r[i]) - m[i]) * (F(r[j]) - m[j]) for r in rows) / n)), m


def eig(S):
    "eigenvalues, largest first"
    out = []
    for v, k in sp.Matrix(S).eigenvals().items():
        out += [sp.nsimplify(v)] * k
    return sorted(out, key=lambda v: -float(v))


def turn(S, n=200_000):
    "largest variance over directions of a 2 by 2 matrix, by turning"
    a = np.linspace(0, math.pi, n + 1)
    S = np.array(S, float)
    return (S[0, 0] * np.cos(a) ** 2 + 2 * S[0, 1] * np.cos(a) * np.sin(a) + S[1, 1] * np.sin(a) ** 2)


def nearest(p, v):
    "nearest point to p on the line through 0 along v"
    t = sp.Symbol("t", real=True)
    d = sum((q(F(a)) - t * q(F(b))) ** 2 for a, b in zip(p, v))
    s = sp.solve(sp.diff(d, t), t)[0]
    return [s * q(F(b)) for b in v], d.subs(t, s)


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    assert eig([[R(5, 2), 2], [2, R(5, 2)]]) == [R(9, 2), R(1, 2)]
    for _ in range(30):
        X = rng.normal(size=(9, 4)) @ rng.normal(size=(4, 4))
        X -= X.mean(0)
        S = X.T @ X / 9
        w, V = np.linalg.eigh(S)
        w, V = w[::-1], V[:, ::-1]
        sv = np.linalg.svd(X, compute_uv=False)
        assert np.allclose(sv ** 2 / 9, w) and np.isclose(w.sum(), np.trace(S)) and np.allclose((X @ V).T @ (X @ V) / 9, np.diag(w))
        for k in range(1, 5):
            Z = X @ V[:, :k] @ V[:, :k].T
            assert np.isclose(((X - Z) ** 2).sum(1).mean(), w[k:].sum())
        u = rng.normal(size=4)
        u /= np.linalg.norm(u)
        assert u @ S @ u <= w[0] + 1e-9 and np.isclose((u @ S @ u) + ((X - np.outer(X @ u, u)) ** 2).sum(1).mean(), np.trace(S))
    # the lab: the best angle moves when the units change
    lab = (mc.ROOT / "src/components/labs/TurnAxisLab.tsx").read_text(encoding="utf-8")
    raw = [tuple(int(v) for v in p.split(",")) for p in re.findall(r"\[(\d, \d)\]", re.search(r"RAW: V\[\] = \[(.*)\];", lab)[1])]
    ang = [np.argmax(turn(cov([(x, y * k) for x, y in raw])[0].tolist())) * 180 / 200_000 for k in (1, 2)]
    assert len(raw) == 8 and ang[1] - ang[0] > 10

    # --- worked examples ---
    rows = [tuple(map(int, p)) for p in re.findall(r"\((\d), (\d)\)", re.search(r"The rows are ([^.]*)\.", page)[1])]
    S, m = cov(rows)
    e = eig(S)
    assert len(rows) == 4 and m == [5, 3] and S[0, 0] == S[1, 1]
    out["p-w1"] = [S[0, 0], S[0, 1], e[0], e[1], e[0] / sum(e)]
    S = sp.Matrix([[6, 2], [2, 3]])
    e = eig(S)
    v = (S - e[0] * sp.eye(2)).nullspace()[0]
    back, off = nearest((3, 4), [F(str(x)) for x in v])
    out["p-w2"] = [*e, *back, off]
    sd = [sp.sqrt(100), sp.sqrt(4)]
    rho = R(12) / (sd[0] * sd[1])
    e = eig([[1, rho], [rho, 1]])
    out["p-w3"] = [rho, *e, e[0] / 2]
    top = turn([[100, 12], [12, 4]])
    assert round(top.max(), 1) == 101.5 and round(top.min(), 1) == 2.5 and round(top.max() / 104, 2) == .98
    Q1, _ = np.linalg.qr(np.column_stack([np.ones(9), rng.normal(size=(9, 3))]))                                     # a centred table with these singular values
    X = Q1[:, 1:4] @ np.diag([6, 3, 2.]) @ np.linalg.qr(rng.normal(size=(3, 3)))[0]
    w = np.linalg.eigvalsh(X.T @ X / 9)[::-1]
    assert np.allclose(X.mean(0), 0)
    out["p-w4"] = [q(F(w[0]).limit_denominator(1000)), q(F(w[0] / w.sum()).limit_denominator(1000)), q(F(w[2]).limit_denominator(1000))]

    # --- band 1 ---
    S, m = cov([(3, 1), (-1, 1), (-2, -2)])
    assert m == [0, 0]
    out["pc-a1"] = [S[0, 0], S[0, 1], S[1, 1]]
    lam = [F(5), F(3), F(3, 2), F(1, 2)]
    out["pc-a2"] = [q(sum(lam[:2]) / sum(lam)), q(next(k for k in range(1, 5) if sum(lam[:k]) >= F(9, 10) * sum(lam)))]
    out["pc-a3"] = mc.letters(True, True, False, False)                                                             # A: u and -u give equal squares. B and C were tried above
    S = sp.Matrix([[5, 3], [3, 5]])
    e = eig(S)
    out["pc-a4"] = [*e, e[0] / S.trace()]
    back, off = nearest((5, 5), (F(3, 5), F(4, 5)))
    out["pc-a5"] = [q(F(5) * F(3, 5) + F(5) * F(4, 5)), back[0] + 2, back[1] + 1]

    # --- band 2 ---
    a, b, c = sp.symbols("a b c")
    v, w = sp.Matrix([R(3, 5), R(4, 5)]), sp.Matrix([R(4, 5), -R(3, 5)])
    S = sp.Matrix([[a, b], [b, c]])
    s = sp.solve(list(S * v - 9 * v) + list(S * w - 4 * w), [a, b, c])
    out["pc-b1"] = [s[a], s[b], s[c]]
    P = [(1, 2), (2, 1), (4, 6), (5, 3)]
    axis = lambda rows: np.argmax(turn(cov(rows)[0].tolist())) * 180 / 200_000
    X = rng.normal(size=(30, 5)) @ rng.normal(size=(5, 5))
    Z = (X - X.mean(0)) / X.std(0)
    at45 = all(abs(np.argmax(turn([[1, r], [r, 1]])) * 180 / 200_000 - (45 if r > 0 else 135)) < .01 for r in (-.9, -.2, .1, .5, .8))
    out["pc-b2"] = mc.letters(abs(axis(P) - axis([(10 * x, y) for x, y in P])) > 1, np.isclose(Z.var(0).sum(), 5), at45, abs(axis(P) - axis([(x + 5, y) for x, y in P])) > .01)
    lam = [12, 5, 2, 1]
    out["pc-b3"] = [q(sum(lam[2:])), q(50 * sum(lam[2:])), q(F(sum(lam[2:]), sum(lam)))]
    S, _ = cov([(1, 2), (2, 4), (3, 6)])
    e = eig(S)
    v = (S - e[0] * sp.eye(2)).nullspace()[0]
    out["pc-b4"] = [e[0], e[1], v[1] / v[0]]
    X = rng.normal(size=(20, 60))
    X0 = X - X.mean(0)
    G = np.array([(100, 1), (100.1, -1), (99.9, 3), (100, -3.)])
    raw_dir, cen_dir = [np.linalg.svd(M)[2][0] for M in (G, G - G.mean(0))]
    out["pc-b5"] = mc.letters(True, True, abs(abs(raw_dir @ cen_dir) - 1) < 1e-3, np.linalg.matrix_rank(X0) == 19)    # A and B were tried above
    D = np.array([(1, 3), (1, 1), (-1, -1), (-1, -3.)])
    v = np.linalg.eigh(D.T @ D)[1][:, 1]
    back = np.outer(D @ v, v)
    assert np.allclose(np.abs(back[0]).round(2), (1.21, 2.91))
    X = rng.normal(size=(12, 5)) @ rng.normal(size=(5, 5))
    X -= X.mean(0)
    V = np.linalg.eigh(X.T @ X)[1][:, ::-1]
    errs = [((X - X @ V[:, :k] @ V[:, :k].T) ** 2).sum() for k in range(6)]
    out["pc-b6"] = mc.letters(errs[5] < 1e-18, all(a >= b - 1e-12 for a, b in zip(errs, errs[1:])), True, abs(back[0, 0]) <= 1)
    along = lambda S, u: (sp.Matrix([u]) * sp.Matrix(S) * sp.Matrix(u))[0] / sum(x * x for x in u)
    out["pc-b7"] = [along([[4, 1], [1, 2]], (1, 1)), along([[4, 1], [1, 2]], (1, -1))]
    assert eig([[4, 1], [1, 2]])[0] == 3 + sp.sqrt(2)
    S = sp.Matrix([[9, 6], [6, 4]])
    e = eig(S)
    v = (S - e[0] * sp.eye(2)).nullspace()[0]
    out["pc-b8"] = [*e, v[1] / v[0]]

    # --- band 3 ---
    hexa = [(2 * sp.cos(sp.pi * k / 3), 2 * sp.sin(sp.pi * k / 3)) for k in range(6)]
    S = sp.Matrix(2, 2, lambda i, j: sp.simplify(sum(p[i] * p[j] for p in hexa) / 6))
    e = eig(S)
    out["pc-c1"] = [e[0], e[0] / sum(e)]
    S = sp.Matrix(10, 10, lambda i, j: 1 if i == j else R(2, 5))
    e = eig(S)
    assert e.count(e[1]) == 9
    out["pc-c2"] = [e[0], e[1]]
    e = eig([[1, R(3, 10)], [R(3, 10), 1]])
    T = turn([[1, .3], [.3, 1]]), turn([[1, -.3], [-.3, 1]])
    X, Y = rng.normal(size=400), None
    Y = .3 * X + math.sqrt(1 - .09) * rng.normal(size=400)
    X, Y = X - X.mean(), Y - Y.mean()
    X, Y = X / X.std(), Y / Y.std()
    out["pc-c3"] = mc.letters(abs(T[0].argmax() * 180 / 200_000 - 45) < .01, abs(((X + Y) * (X - Y)).mean()) < 1e-9, abs(T[1].argmax() * 180 / 200_000 - 135) < .01, e[0] / 2 == R(3, 10))
    assert e[0] / 2 == R(65, 100)
    fit = [(a, b, c) for a in range(21) for b in range(a + 1) for c in range(b + 1) if a + b + c == 20 and b + c == 8 and c == 3]
    assert len(fit) == 1
    out["pc-c4"] = [q(v) for v in fit[0]]
    return out
