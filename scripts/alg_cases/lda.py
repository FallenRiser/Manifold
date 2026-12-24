"""Answers for logistic-regression/linear-discriminants. Fisher's ratio is computed from the projected points themselves, and the best
direction is found by maximising that ratio (its derivative is 0), not with the inverse the page uses."""
import math
import re

import numpy as np
import sympy as sp

import math_cases as mc

M, R, N = sp.Matrix, sp.Rational, sp.Integer
MOD, PAGE = "src/content/learning/discriminants.tsx", "src/app/learn/logistic-regression/linear-discriminants/page.tsx"
rng = np.random.default_rng(6)
a = sp.Symbol("a", real=True)
mean = lambda v: sum(v) / N(len(v))
scat1 = lambda v: sum((x - mean(v)) ** 2 for x in v)


def ratio(classes, w):
    "Fisher's ratio from the shadows of the points"
    z = [[sum(p * q for p, q in zip(x, w)) for x in c] for c in classes]
    return sp.simplify((mean(z[1]) - mean(z[0])) ** 2 / (scat1(z[0]) + scat1(z[1])))


def best(f):
    "maximise f(1, a) over a, and compare with the direction (0, 1). Returns (a, value)"
    J = sp.simplify(f([1, a]))
    pts = [v for v in sp.solve(sp.numer(sp.together(sp.diff(J, a))), a) if v.is_real]
    top = max(pts, key=lambda v: float(J.subs(a, v)))
    assert float(J.subs(a, top)) >= float(f([0, 1])) - 1e-12
    return sp.nsimplify(top), sp.nsimplify(J.subs(a, top))


quad = lambda S, d: lambda w: (M(w).dot(M(d))) ** 2 / (M(w).T * S * M(w))[0]
grids = lambda pid, path=MOD: mc.mats(path, pid if path == PAGE else f'id: "{pid}"')
bell2 = lambda x, m, S: -((M(x) - M(m)).T * S.inv() * (M(x) - M(m)))[0] / 2 - sp.log(S.det()) / 2


def compute():
    out = {}
    # --- the text and the lab ---
    src = (mc.ROOT / "src/components/labs/FisherShadowLab.tsx").read_text(encoding="utf-8")
    pairs = lambda k: [(sp.nsimplify(p, rational=True), sp.nsimplify(q, rational=True)) for p, q in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)\]", re.search(k + r"[^=]*= (\[.*?\]);", src)[1])]
    shape, means = pairs("SHAPE"), pairs("MEANS")
    two = [[(m[0] + s[0], m[1] + s[1]) for s in shape] for m in means]
    t, J = best(lambda w: ratio(two, w))
    num = lambda w: [np.array([[float(v) for v in x] for x in c]) @ (np.array(w, float) / np.linalg.norm(np.array(w, float))) for c in two]
    info = lambda w: (lambda z: ((z[1].mean() - z[0].mean()) ** 2, sum(((v - v.mean()) ** 2).sum() for v in z)))(num(w))
    d = [means[1][0] - means[0][0], means[1][1] - means[0][1]]
    (g1, s1), (g2, s2) = info(d), info([1, t])
    assert round(g1) == 10 and round(s1) == 30 and round(g2) == 4 and round(s2, 1) == 5.5
    apart = lambda z: z[0].min() > z[1].max() or z[1].min() > z[0].max()
    assert apart(num([1, t])) and not apart(num(d))
    for _ in range(40):                                         # the formula, against random directions and in more dimensions
        X = [rng.normal(size=(7, 3)) @ rng.normal(size=(3, 3)) + rng.normal(size=3) for _ in range(2)]
        S = sum((x - x.mean(0)).T @ (x - x.mean(0)) for x in X)
        dd = X[1].mean(0) - X[0].mean(0)
        f = lambda w: (w @ dd) ** 2 / (w @ S @ w)
        w = np.linalg.solve(S, dd)
        assert np.isclose(f(w), dd @ w) and all(f(v) <= f(w) + 1e-9 for v in rng.normal(size=(200, 3)))
        Y = np.concatenate([np.zeros(7), np.ones(7)])
        ls = np.linalg.lstsq(np.column_stack([np.vstack(X), np.ones(14)]), Y, rcond=None)[0][:3]
        assert np.allclose(np.cross(ls, w), 0, atol=1e-8 * np.linalg.norm(w) * 10)
    for K, dim in ((3, 10), (6, 4), (2, 50), (4, 10)):          # rank of the between-class scatter
        m = rng.normal(size=(K, dim))
        assert np.linalg.matrix_rank((m - m.mean(0)).T @ (m - m.mean(0))) == min(K - 1, dim)

    # --- worked examples ---
    S = grids("n={1}", PAGE)[0]
    d = [5 - 1, 2 - 1]
    t, J = best(quad(S, d))
    w = [5, -2]
    assert R(w[1], w[0]) == t and (M(w).T * S * M(w))[0] == 72 and quad(S, d)(d) < R(7, 2)
    out["l-w1"] = [t, J, R(M(w).dot(M([1, 1])) + M(w).dot(M([5, 2])), 2)]
    A, B = [(0, 0), (4, 2)], [(6, 3), (8, 1)]
    ctr = lambda c: [mean([p[i] for p in c]) for i in (0, 1)]
    SW = sum(((M(p) - M(ctr(c))) * (M(p) - M(ctr(c))).T for c in (A, B) for p in c), sp.zeros(2))
    t, J = best(lambda w: ratio([A, B], w))
    out["l-w2"] = [SW[0, 0], SW[0, 1], SW[1, 1], t, J]
    x1, x2 = sp.symbols("x1 x2")
    S = grids("n={3}", PAGE)[0]
    lo = sp.expand(bell2([x1, x2], [4, 2], S) - bell2([x1, x2], [0, 0], S))
    out["l-w3"] = [lo.coeff(x1), lo.coeff(x2), lo.subs({x1: 0, x2: 0}), lo.subs({x1: 1, x2: 3})]
    assert sp.degree(lo, x1) == sp.degree(lo, x2) == 1 and 1 + 9 == (4 - 1) ** 2 + (3 - 2) ** 2
    tri = lambda n: len([(i, j) for i in range(n) for j in range(i + 1)])
    out["l-w4"] = [N(min(3, 10)), N(4 * 10 + tri(10) + 3), N(4 * 10 + 4 * tri(10) + 3)]

    # --- band 1 ---
    out["ld-a1"] = [ratio([[(1,), (3,)], [(6,), (8,), (10,)]], [1])]
    S = grids("ld-a2")[0]
    out["ld-a2"] = [*best(quad(S, [4, -5]))]
    t, J = best(quad(S, [1, 1]))
    f = quad(S, [4, -5])
    out["ld-a3"] = mc.letters(True, True, t == 1, all(f([v * p for p in (1, -2)]) == f([1, -2]) for v in (-3, 2)))
    assert t == R(2, 5)
    p0, p1 = 1 + 2 * 1, 5 + 2 * 3
    out["ld-a4"] = [N(p0), N(p1), R(p0 + p1, 2)]
    out["ld-a5"] = [N(min(K - 1, dim)) for K, dim in ((3, 10), (6, 4), (2, 50))]            # tried on random means above

    # --- band 2 ---
    out["ld-b1"] = [*best(lambda w: ratio([[(1, 0), (3, 2)], [(3, 11), (5, 7)]], w))]
    x = sp.Symbol("x", real=True)
    lo = sp.expand(-(x - 16) ** 2 / 18 + (x - 10) ** 2 / 18)
    out["ld-b2"] = [sp.solve(lo, x)[0], sp.nsimplify(lo.coeff(x)), lo.subs(x, 19)]
    # C: two classes that a line separates perfectly still give finite weights
    X = [np.array([[0, 0], [1, 0.5], [0, 1.]]), np.array([[5, 5], [6, 4], [6, 6.]])]
    S = sum((v - v.mean(0)).T @ (v - v.mean(0)) for v in X)
    w = np.linalg.solve(S, X[1].mean(0) - X[0].mean(0))
    assert (X[0] @ w).max() < (X[1] @ w).min()
    out["ld-b3"] = mc.letters(True, True, not np.isfinite(w).all(), True)
    cl = [[N(1), N(3)], [N(5), N(7)], [N(9), N(11)]]
    al = sum(cl, [])
    out["ld-b4"] = [scat1(al), sum(map(scat1, cl)), sum(len(c) * (mean(c) - mean(al)) ** 2 for c in cl)]
    lo = lambda k: sp.expand(-(x - 4) ** 2 / 8 + x ** 2 / 8) - k            # A is e^k times as frequent
    out["ld-b5"] = [sp.solve(lo(2), x)[0], sp.solve(lo(-2), x)[0]]
    long = [np.array([[v, .1 * math.sin(v) + s] for v in np.linspace(-5, 5, 21)]) for s in (0, 1)]
    pc = np.linalg.svd(np.vstack(long) - np.vstack(long).mean(0))[2][0]
    g = lambda w: (lambda z: (z[1].mean() - z[0].mean()) ** 2 / sum(((v - v.mean()) ** 2).sum() for v in z))([c @ w for c in long])
    out["ld-b6"] = mc.letters(g(pc) < .01 * g(np.array([0, 1.])), True, False, True)
    out["ld-b7"] = [N(15 + tri(5) + 2), N(15 + 3 * tri(5) + 2)]
    assert tri(5) == 15 and tri(50) == 1275
    S, d = grids("ld-a2")[0], [4, -5]
    G = sp.diag(10, 1)
    S2, d2 = G * S * G, list(G * M(d))
    (t1, J1), (t2, J2) = best(quad(S, d)), best(quad(S2, d2))
    X = np.vstack([rng.normal(size=(30, 2)), rng.normal(size=(30, 2)) + [1, 2]])
    pcs = [np.linalg.svd((X * k) - (X * k).mean(0))[2][0] for k in ([1, 1], [10, 1])]
    same = sp.simplify(M([1, t1]).dot(M([x1, x2])) * 10 - M([10, 10 * t1]).dot(M([x1, x2]))) == 0 and t2 == 10 * t1
    out["ld-b8"] = mc.letters(not same, J1 != J2, t2 != t1, not np.allclose(abs(pcs[0]), abs(pcs[1])))
    assert (S2[0, 0], d2[0]) == (200, 40) and R(40 ** 2, 200) + 5 == J2 == 13

    # --- band 3 ---
    S = grids("ld-c1")[0]
    out["ld-c1"] = [*best(quad(S, [1, 0]))]
    assert quad(S, [1, 0])([1, 0]) == 1 and (M([1, R(-4, 5)]).T * S * M([1, R(-4, 5)]))[0] == R(36, 100)
    line, plane = np.outer([0, 1, 2.5, 4], rng.normal(size=7)) + rng.normal(size=7), rng.normal(size=(5, 2)) @ rng.normal(size=(2, 7)) + rng.normal(size=7)
    rank = lambda m: N(int(np.linalg.matrix_rank((m - m.mean(0)).T @ (m - m.mean(0)))))
    out["ld-c2"] = [rank(line), rank(plane)]
    ok = [True] * 4
    S = M([[1, 0], [0, 4]])
    for _ in range(12):
        m0, m1, v = [M([N(int(k)) for k in rng.integers(-4, 5, 2)]) for _ in range(3)]
        if m0 == m1:
            continue
        T = M([[3, 1], [1, 2]])
        f = lambda p, q, X=T: sp.expand(bell2([x1, x2], q, X) - bell2([x1, x2], p, X))
        g1, mid = f(m0, m1), (m0 + m1) / 2
        ok[0] &= g1.subs({x1: mid[0], x2: mid[1]}) == 0
        w = M([g1.coeff(x1), g1.coeff(x2)])
        ok[1] &= w[0] * (m1 - m0)[1] == w[1] * (m1 - m0)[0]
        g3 = g1 + 3                                              # another share of the classes adds a constant
        ok[2] &= g3.coeff(x1) == g1.coeff(x1) and g3.coeff(x2) == g1.coeff(x2)
        ok[3] &= sp.expand(f(m0 + v, m1 + v).subs({x1: x1 + v[0], x2: x2 + v[1]}, simultaneous=True) - g1) == 0
    out["ld-c3"] = mc.letters(*ok)
    lo = sp.expand(bell2([x1, x2], [1, 1], S) - bell2([x1, x2], [0, 0], S))
    assert (lo.coeff(x1), lo.coeff(x2)) == (1, R(1, 4))
    out["ld-c4"] = [R(6, 10) / 3 * -1]                           # the same direction was shown above on random data
    return out
