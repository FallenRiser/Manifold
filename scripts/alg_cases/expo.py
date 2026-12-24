"""Answers for math-foundations/uniform-and-exponential. Exact integrals of the density, with races and sums checked on
an even grid of cases, so the shortcuts on the page are tested."""
from itertools import permutations

import numpy as np
import sympy as sp

import math_cases as mc

t, u, v, w = sp.symbols("t u v w", positive=True)
R, E, oo = sp.Rational, sp.exp, sp.oo
I = lambda f, a, b, x=t: sp.simplify(sp.integrate(f, (x, a, b)))
expo = lambda mean: E(-t / mean) / mean
num = lambda x: sp.N(x, 30)


def stats(f, a, b):
    m = I(t * f, a, b)
    return m, sp.simplify(I(t * t * f, a, b) - m ** 2)


def grid(n, k):
    "every combination of k evenly spread numbers in 0 to 1"
    g = (np.arange(n) + 0.5) / n
    return np.meshgrid(*[g] * k, indexing="ij")


def close(a, b, tol):
    assert abs(float(a) - float(b)) < tol, (a, b)
    return a


def compute():
    out = {}
    f = R(1, 30)
    out["e-w1"] = [*stats(f, 0, 30), I(f, 10, 15) / I(f, 10, 30)]
    f = expo(8)
    out["e-w2"] = [num(I(f, 12, oo)), num(I(f, 4, 8)), num(8 * sp.log(2))]
    assert I(f, 0, 8 * sp.log(2)) == R(1, 2)
    fs = [expo(m) for m in (2, 3, 6)]
    tail = sp.simplify(sp.prod([sp.integrate(g.subs(t, u), (u, t, oo)) for g in fs]))
    others = sp.simplify(sp.integrate(fs[0].subs(t, u), (u, t, oo)) * sp.integrate(fs[2].subs(t, u), (u, t, oo)))
    out["e-w3"] = [I(tail, 0, oo), I(fs[1] * others, 0, oo), num(tail.subs(t, 2))]
    f = expo(5)
    capped = I(t * f, 0, 10) + 10 * I(f, 10, oo)
    k = sp.Symbol("k", integer=True, positive=True)
    up = sum(num(i * I(f, i - 1, i)) for i in range(1, 400))
    out["e-w4"] = [num(capped), up]

    out["ue-a1"] = [*stats(R(1, 6), 3, 9), I(R(1, 6), 7, 9)]
    f = R(1, 2) * E(-t / 2)
    m, var = stats(f, 0, oo)
    out["ue-a2"] = [m, sp.sqrt(var), num(I(f, 0, 2))]
    claims = []
    for mean in (R(1, 2), 1, 7):
        f = expo(mean)
        m, var = stats(f, 0, oo)
        half = sp.solve(sp.Eq(I(f, 0, u), R(1, 2)), u)[0]
        claims.append((m ** 2 == var, bool(num(half) < m), all(num(f.subs(t, 0)) >= num(f.subs(t, R(i, 3))) for i in range(1, 30)), I(f, m, oo) == R(1, 2)))
    out["ue-a3"] = mc.letters(*[all(c) for c in zip(*claims)])
    half = sp.solve(sp.Eq((2 * u) ** 2 / 12, 3), u)[0]
    out["ue-a4"] = [5 - half, 5 + half]
    mean = 3 / sp.log(2)
    f = expo(mean)
    assert abs(float(I(f, 0, 3)) - 0.5) < 1e-12
    out["ue-a5"] = [sp.nsimplify(sp.simplify(E(-9 / mean))), num(mean)]
    f = expo(10)
    out["ue-b1"] = [num(I(f, 15, oo) / I(f, 10, oo)), num(I(f, 15, oo))]
    # the second event: two gaps of ten minutes added, by integrating over both
    two = sp.simplify(sp.integrate(expo(10).subs(t, u) * expo(10).subs(t, t - u), (u, 0, t)))
    out["ue-b2"] = [I(t * two, 0, oo), num(I(two, 20, oo))]
    ok = []
    for a, b in ((1, 2), (3, R(1, 2))):
        fa, fb = a * E(-a * t), b * E(-b * t)
        Ga, Gb = E(-a * t), E(-b * t)
        first = I(fa * Gb, 0, oo)
        both = I(fa * Gb, R(3, 4), oo)
        top = sp.diff((1 - Ga) * (1 - Gb), t)
        m, var = stats(top, 0, oo)
        ok.append((sp.simplify(Ga * Gb - E(-(a + b) * t)) == 0, first == R(a) / (a + b), sp.simplify(m ** 2 - var) == 0,
                   sp.simplify(both - first * (Ga * Gb).subs(t, R(3, 4))) == 0))
    out["ue-b3"] = mc.letters(*[all(c) for c in zip(*ok)])
    U = (np.arange(1_000_000) + 0.5) / 1_000_000
    Y = 3 + 4 * U
    out["ue-b4"] = [close(R(4, 3), Y.var(), 1e-6), close(R(1, 2), np.mean(Y ** 2 < 25), 1e-5)]
    tails = [lambda s: float(sp.exp(-R(s, 10))), lambda s: max(0, 1 - s / 20), lambda s: 0.5 ** s, lambda s: 1.0 * (s < 7)]
    forget = lambda G: all(abs(G(s + d) - G(s) * G(d)) < 1e-12 for s in range(12) for d in range(12))
    out["ue-b5"] = mc.letters(*[forget(G) for G in tails])
    T = -np.log(U)
    up = np.ceil(T)
    p = 1 - np.exp(-1)
    same = lambda X, G: all(abs(np.mean(X > s) - G(s)) < 1e-4 for s in (0.3, 1.0, 2.5, 4.0))
    sq = T ** 2
    out["ue-b6"] = mc.letters(all(abs(np.mean(up == i) - p * (1 - p) ** (i - 1)) < 1e-5 for i in range(1, 7)), same(2 * T, lambda s: np.exp(-s / 2)),
                              any(same(sq, lambda s, m=m: np.exp(-s / m)) for m in np.linspace(0.5, 4, 141)), same(1 - np.exp(-T), lambda s: max(0, 1 - s)))
    G = E(-t / 6)
    out["ue-b7"] = [I(G * G, 0, oo), I(1 - (1 - G) ** 2, 0, oo)]
    out["ue-c1"] = [num(sp.integrate(sp.integrate(E(-u - v), (v, 0, 1 - u)), (u, 0, 1)))]
    # shares of the square, cube and 4-cube, then the series
    part = [float(np.mean(sum(grid(n, k)) <= 1)) for k, n in ((2, 1500), (3, 160), (4, 44))]
    for got, want in zip(part, (1 / 2, 1 / 6, 1 / 24)):
        close(got, want, 6e-3)
    out["ue-c2"] = [num(sum(1 / sp.factorial(i) for i in range(30)))]
    order = {}
    for p3 in permutations((1, 2, 3)):
        a, b, c = p3
        order[p3] = sp.integrate(sp.integrate(sp.integrate(c * E(-c * w), (w, v, oo)) * b * E(-b * v), (v, u, oo)) * a * E(-a * u), (u, 0, oo))
    assert sum(order.values()) == 1 and min(order, key=order.get) == (1, 2, 3)
    out["ue-c3"] = [order[1, 2, 3]]
    A = np.stack(grid(36, 4))
    lo, hi = 60 * A.min(axis=0).mean(), 60 * A.max(axis=0).mean()
    s = sp.Symbol("s", positive=True)
    first = sp.integrate(((60 - s) / 60) ** 4, (s, 0, 60))
    last = sp.integrate(1 - (s / 60) ** 4, (s, 0, 60))
    out["ue-c4"] = [close(first, lo, 0.05), close(last - first, hi - lo, 0.05)]
    return out
