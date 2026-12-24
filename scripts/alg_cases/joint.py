"""Answers for math-foundations/joint-distributions. Tables by listing outcomes, densities by exact integrals, and every
region checked again by counting small squares."""
from fractions import Fraction as F
from itertools import product

import numpy as np
import sympy as sp

import math_cases as mc

x, y = sp.symbols("x y", positive=True)
R, E, oo, q = sp.Rational, sp.exp, sp.oo, mc.q
num = lambda v: sp.N(v, 30)
G = (np.arange(2000) + 0.5) / 2000
X, Y = np.meshgrid(G, G)


def share(event, tol, exact, inside=None, scale=1.0):
    "the share of an evenly filled square (or part of it) where the event holds, against the exact answer"
    a, b = X * scale, Y * scale
    keep = np.ones_like(X, bool) if inside is None else inside(a, b)
    assert abs(np.mean(event(a, b)[keep]) - float(exact)) < tol, exact
    return exact


def mass(f, box, event=None):
    "volume over small squares, f as a numpy function"
    (a, b), (c, d) = box
    U, V = a + (b - a) * X, c + (d - c) * Y
    v = f(U, V) * (event(U, V) if event else 1)
    return float(v.sum() / 2000 ** 2 * (b - a) * (d - c))


def compute():
    out = {}
    p = {(0, 0): F(1, 10), (0, 1): F(2, 10), (1, 0): F(2, 10), (1, 1): F(1, 10), (2, 0): F(1, 10), (2, 1): F(3, 10)}
    P = lambda f: sum(w for k, w in p.items() if f(*k))
    assert P(lambda a, b: True) == 1
    out["j-w1"] = [q(P(lambda a, b: a == 1)), q(P(lambda a, b: b == 1)), q(p[2, 1] / P(lambda a, b: a == 2))]
    c = 1 / sp.integrate(x + 2 * y, (x, 0, 1), (y, 0, 1))
    out["j-w2"] = [c, sp.integrate(c * (x + 2 * y), (y, 0, 1), (x, 0, R(1, 2)))]
    f = 6 * x
    fy = sp.integrate(f, (x, 0, y))
    assert sp.integrate(fy, (y, 0, 1)) == 1
    out["j-w3"] = [sp.integrate(fy, (y, 0, R(1, 2))), sp.integrate(f / fy, (x, 0, R(1, 4))).subs(y, R(1, 2))]
    assert abs(mass(lambda a, b: np.where(a < b, 6 * a, 0), ((0, 1), (0, 1)), lambda a, b: b < 0.5) - 1 / 8) < 1e-3
    out["j-w4"] = [share(lambda a, b: abs(a - b) < 0.25, 1e-3, R(7, 16)), num(share(lambda a, b: a * b < 0.5, 1e-3, R(1, 2) + sp.integrate(1 / (2 * x), (x, R(1, 2), 1))))]
    # the coffee table in the text
    T = np.array([[24, 4, 2], [20, 14, 6], [6, 12, 12]])
    assert T.sum() == 100 and list(T.sum(1)) == [30, 40, 30] and list(T.sum(0)) == [50, 30, 20] and np.trace(T) == 50

    t = {(0, 0): F(2, 10), (0, 1): F(1, 10), (1, 0): F(3, 10)}
    t[1, 1] = 1 - sum(t.values())
    out["jo-a1"] = [q(t[1, 1]), q(t[0, 0] + t[1, 0]), q(t[0, 1] / (t[0, 1] + t[1, 1]))]
    assert abs(mass(lambda a, b: np.full_like(a, 1 / 6), ((0, 2), (0, 3)), lambda a, b: a + b < 2) - 1 / 3) < 1e-3
    out["jo-a2"] = [1 / sp.integrate(1, (x, 0, 2), (y, 0, 3)), sp.integrate(R(1, 6), (y, 0, 2 - x), (x, 0, 2))]
    t = {(0, 0): F(12, 100), (0, 1): F(28, 100), (1, 0): F(18, 100), (1, 1): F(42, 100)}
    r = lambda a: t[a, 0] + t[a, 1]
    k = lambda b: t[0, b] + t[1, b]
    out["jo-a3"] = mc.letters(all(t[a, b] == r(a) * k(b) for a, b in t), t[0, 1] / r(0) == F(7, 10), t[0, 0] + t[1, 1] == F(54, 100), r(0) == F(3, 10))

    def splits(f, inside, top):
        "does the product of the margins give the density back at every point of a grid?"
        s = (np.arange(400) + 0.5) / 400 * top
        A, B = np.meshgrid(s, s, indexing="ij")
        d = np.where(inside(A, B), f(A, B), 0.0)
        h = top / 400
        return bool(np.max(np.abs(np.outer(d.sum(1) * h, d.sum(0) * h) - d)) < 0.02)
    every = lambda a, b: np.ones_like(a, bool)
    out["jo-a4"] = mc.letters(splits(lambda a, b: 4 * a * b, every, 1), splits(lambda a, b: 8 * a * b, lambda a, b: a < b, 1),
                              splits(lambda a, b: np.exp(-a - b), every, 12), splits(lambda a, b: a + b, every, 1))
    dice = [(min(d), max(d)) for d in product(range(1, 7), repeat=2)]
    out["jo-a5"] = [q(F(dice.count((2, 5)), 36)), q(F(dice.count((2, 5)), sum(s == 2 for s, _ in dice)))]

    c = 1 / sp.integrate(sp.integrate(x * y, (x, 0, y)), (y, 0, 2))
    out["jo-b1"] = [c, sp.integrate(sp.integrate(c * x * y, (x, 0, y)), (y, 0, 1))]
    out["jo-b2"] = [num(sp.integrate(sp.integrate(E(-y), (y, x, oo)), (x, 0, 1)))]
    fy = sp.integrate(2, (x, 0, y))
    out["jo-b3"] = [fy.subs(y, R(8, 10)), sp.integrate(2 / fy, (x, R(2, 10), y)).subs(y, R(8, 10))]
    none = {d: F(1, 6) * F(sum(h.count("H") == 0 for h in product("HT", repeat=d)), 2 ** d) for d in range(1, 7)}
    out["jo-b4"] = [q(sum(none.values())), q(none[1] / sum(none.values()))]
    ok = lambda v: all(c >= 0 for c in (v, F(7, 10) - v, F(6, 10) - v, 1 - F(7, 10) - F(6, 10) + v))
    out["jo-b5"] = mc.letters(*[ok(F(v, 100)) for v in (30, 42, 60, 65)])
    # B and C on the flat triangle and on 6x; D on a product
    good, bad = [], []
    for f in (sp.Integer(2), 6 * x):
        fy = sp.integrate(f, (x, 0, y))
        cond = f / fy
        good.append(sp.simplify(sp.integrate(cond, (x, 0, y)) - 1) == 0)
        bad.append(sp.simplify(sp.integrate(cond, (y, x, 1)) - 1) == 0)
    margin = sp.integrate(sp.integrate(6 * x, (y, x, 1)), (x, 0, 1)) == 1
    out["jo-b6"] = mc.letters(margin, all(good), all(bad), splits(lambda a, b: 12 * a * a * b * (a < 1) / 2, every, 1))
    D = (2 * X - 1) ** 2 + (2 * Y - 1) ** 2 < 1
    assert abs(np.mean((abs(2 * X - 1) + abs(2 * Y - 1) < 1)[D]) - 2 / np.pi) < 1e-3
    edge = sp.sqrt(1 - R(8, 10) ** 2)
    out["jo-b7"] = [num(2 / sp.pi), (edge - R(3, 10)) / (2 * edge)]
    g = (np.arange(200) + 0.5) / 200
    A, B, C = np.meshgrid(g, g, g, indexing="ij")
    assert abs(np.mean((A < B) & (B < C)) - 1 / 6) < 0.01 and abs(np.mean(C > A * B) - 3 / 4) < 0.005
    z = sp.Symbol("z", positive=True)
    out["jo-c1"] = [sp.integrate(sp.integrate(sp.integrate(1, (x, 0, y)), (y, 0, z)), (z, 0, 1)), sp.integrate(1 - x * y, (x, 0, 1), (y, 0, 1))]
    out["jo-c2"] = [sp.integrate(sp.integrate(E(-x), (x, 2 * y, oo)) * E(-y), (y, 0, oo))]
    real = lambda b, c: b * b >= c
    out["jo-c3"] = [share(real, 1e-3, sp.integrate(x ** 2, (x, 0, 1))), share(real, 1e-3, (sp.integrate(x ** 2, (x, 0, 2)) + 8) / 16, scale=4.0)]
    lo, hi = np.minimum(X, Y), np.maximum(X, Y)
    fits = np.mean(np.maximum(np.maximum(lo, hi - lo), 1 - hi) < 0.5)
    assert abs(fits - 0.25) < 1e-3
    out["jo-c4"] = [sp.nsimplify(round(float(fits), 2))]
    return out
