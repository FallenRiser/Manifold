"""Answers for math-foundations/densities. Exact integrals of the density in the statement; functions of X are checked
by pushing a fine even spread of values through them, so no formula from the page is trusted."""
import numpy as np
import sympy as sp

import math_cases as mc

x, y, c, m = sp.symbols("x y c m", positive=True)
s = sp.Symbol("s", real=True)
R, E, oo = sp.Rational, sp.exp, sp.oo
I = lambda f, a, b, v=x: sp.simplify(sp.integrate(f, (v, a, b)))
U = (np.arange(2_000_000) + 0.5) / 2_000_000                # an even spread over 0 to 1


def root(eq, lo, hi):
    "the solution in the range"
    got = [z for z in sp.solve(eq, m) if lo <= float(z) <= hi]
    assert len(got) == 1, got
    return got[0]


def close(a, b, tol=1e-3):
    assert abs(float(a) - float(b)) < tol, (a, b)
    return a


def compute():
    out = {}
    k = 1 / I(x * (2 - x), 0, 2)
    f = k * x * (2 - x)
    out["d-w1"] = [k, I(f, 1, 2), I(f, R(1, 2), 1)]
    F = 1 - 1 / x ** 2
    f = sp.diff(F, x)
    assert I(x * x * f, 1, oo) == oo
    out["d-w2"] = [F.subs(x, 4) - F.subs(x, 2), root(1 - 1 / m ** 2 - R(1, 2), 1, 9), I(x * f, 1, oo)]
    mean = I(2 * x * x, 0, 1)
    out["d-w3"] = [mean, I(2 * x ** 3, 0, 1) - mean ** 2, root(I(2 * x, 0, m) - R(1, 2), 0, 1)]
    Y = (3 * U - 1) ** 2
    at = lambda Y, v, w=1e-3: np.mean(np.abs(Y - v) < w / 2) / w
    out["d-w4"] = [close(R(2, 3), np.mean(Y <= 1)), close(R(2, 3), at(Y, 0.25), 5e-3), close(R(1, 9), at(Y, 2.25), 5e-3)]

    k = 1 / I(x ** 2, 0, 3)
    out["de-a1"] = [k, I(k * x ** 2, 0, 1)]
    F = x ** 2 / 16
    out["de-a2"] = [F.subs(x, 2) - F.subs(x, 1), sp.diff(F, x).subs(x, 2)]

    def density(f, a, b):
        grid = [a + (b - a) * R(i, 50) for i in range(1, 50)]
        return I(f, a, b) == 1 and all(f.subs(x, g) >= 0 for g in grid)
    out["de-a3"] = mc.letters(density(R(1, 2) + 0 * x, 0, 2), density(3 * x ** 2, 0, 1), density(x - R(1, 2), 0, 2), density(E(-x), 0, 1))
    out["de-a4"] = [I(x, 0, 1) + I(2 - x, 1, R(3, 2)), I(x * x, 0, 1) + I(x * (2 - x), 1, 2)]
    out["de-a5"] = [I(3 * x ** 3, 0, 1), sp.N(R(1, 2) ** R(1, 3), 30)]
    assert I(3 * x ** 2, 0, R(1, 2) ** R(1, 3)) == R(1, 2)
    a, b = sp.symbols("a b")
    line = sp.solve([sp.integrate(a + b * x, (x, 0, 1)) - 1, sp.integrate(x * (a + b * x), (x, 0, 1)) - R(6, 10)], [a, b])
    out["de-b1"] = [line[a], line[b]]
    Y = -np.log(U)
    out["de-b2"] = [close(sp.N(E(-2), 30), np.mean(Y > 2)), close(sp.N(E(-1), 30), at(Y, 1.0), 5e-3)]
    # B and C: shrink a window onto 3 under a continuous density; D: compare 2X with X near one place
    f = 6 * (x - R(5, 2)) * (R(7, 2) - x)
    assert I(f, R(5, 2), R(7, 2)) == 1
    shrink = [I(f, 3 - R(1, 10 ** i), 3 + R(1, 10 ** i)) for i in (1, 3, 6)]
    point = 0 if shrink[-1] < R(1, 10 ** 5) else shrink[-1]
    X = np.sqrt(U)                                          # density 2x
    half = abs(at(2 * X, 1.0) - 0.5 * at(X, 0.5)) < 5e-3
    out["de-b3"] = mc.letters(float(f.subs(x, 3)) > 1, f.subs(x, 3) == point, point == 0, half)
    lap = E(-x) / 2
    out["de-b4"] = [2 * I(lap, 1, oo), 2 * I(x * x * lap, 0, oo)]
    P = lambda a, b: I(2 * x, a, b)
    out["de-b5"] = [P(R(1, 2), 1) / P(R(1, 4), 1), I(2 * x * x, 0, R(1, 2)) / P(0, R(1, 2))]
    def cdf(f, top):
        g = np.linspace(0, float(top) if top != oo else 1e6, 200_001)
        v = sp.lambdify(x, f, "numpy")(g)
        return abs(v[0]) < 1e-12 and np.all(np.diff(v) >= -1e-12) and abs(v[-1] - 1) < 1e-5 and v.max() <= 1 + 1e-12
    out["de-b6"] = mc.letters(cdf(1 - E(-x ** 2), 40), cdf(x / (1 + x), oo), cdf(x * (3 - 2 * x), 1), cdf(sp.sin(x), sp.pi / 2))
    long, short = np.maximum(U, 1 - U), np.minimum(U, 1 - U)
    out["de-c1"] = [close(R(3, 4), long.mean(), 1e-6), close(R(2, 3), np.mean(long > 2 * short), 1e-5)]
    f = -sp.diff(1 / (1 + x) ** 3, x)
    mean = I(x * f, 0, oo)
    out["de-c2"] = [mean, I(x * x * f, 0, oo) - mean ** 2]
    g = (np.arange(3000) + 0.5) / 3000
    A, B = np.meshgrid(g, g)
    D = np.minimum(np.minimum(A, 1 - A), np.minimum(B, 1 - B))
    out["de-c3"] = [close(R(1, 6), D.mean(), 1e-5), close((1 - 1 / sp.sqrt(2)) / 2, np.median(D), 4e-4)]
    # symmetric about 2: a hill, a box, and two hills with a valley
    shapes = [R(3, 4) * (1 - (s - 2) ** 2), R(1, 2) + 0 * s, R(3, 2) * (s - 2) ** 2]
    J = lambda f, a, b: sp.integrate(f, (s, a, b))
    assert all(J(f, 1, 3) == 1 for f in shapes)
    ts = [R(i, 10) for i in range(11)]
    out["de-c4"] = mc.letters(all(J(s * f, 1, 3) == 2 for f in shapes), all(J(f, 1, 2) == R(1, 2) for f in shapes),
                              all(f.subs(s, 2) >= f.subs(s, 2 + t) for f in shapes for t in ts), all(J(f, 1, 2 + t) + J(f, 1, 2 - t) == 1 for f in shapes for t in ts))
    return out
