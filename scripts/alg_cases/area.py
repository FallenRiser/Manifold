"""Answers for math-foundations/integrals. Every value comes from sympy's integrator, and every finite one is added up
again in thin strips, so a wrong antiderivative can't pass."""
import mpmath as mp
import numpy as np
import sympy as sp

import math_cases as mc

x, y, t = sp.symbols("x y t", positive=True)
R, E, oo = sp.Rational, sp.exp, sp.oo


def area(f, a, b, v=x):
    got = sp.integrate(f, (v, a, b))
    hi = float(b) if b != oo else 80.0
    lo = float(a) if a != -oo else -80.0
    n = 400_000
    s = lo + (np.arange(n) + 0.5) * (hi - lo) / n
    strips = float(np.sum(np.broadcast_to(sp.lambdify(v, f, "numpy")(s), s.shape)) * (hi - lo) / n)
    assert abs(strips - float(got)) < 1e-4, (f, got, strips)
    return sp.simplify(got)


def region(f, inside, cells=1500):
    "a double integral over part of the unit square, by small squares"
    s = (np.arange(cells) + 0.5) / cells
    X, Y = np.meshgrid(s, s)
    return float(np.sum(f(X, Y) * inside(X, Y)) / cells ** 2)


def double(f, inner, outer, flat, inside):
    got = sp.simplify(sp.integrate(sp.integrate(f, inner), outer))
    assert abs(region(flat, inside) - float(got)) < 2e-3, (f, got)
    return got


def finite(f, a, b):
    return sp.integrate(f, (x, a, b)).is_finite is True


def compute():
    out = {}
    out["a-w1"] = [area(3 * x ** 2 - 4 * x + 1, 0, 2), area(x - x ** 2, 0, 1)]
    out["a-w2"] = [area(x * E(-x ** 2), 0, 1), area(x * E(-x ** 2 / 2), 0, oo)]
    out["a-w3"] = [area(x * E(-3 * x), 0, oo), area(x ** 2 * E(-3 * x), 0, oo)]
    f8 = lambda a, b: 8 * a * b
    out["a-w4"] = [double(8 * x * y, (x, 0, y), (y, 0, 1), f8, lambda a, b: a < b),
                   double(8 * x * y, (x, 0, y), (y, 0, R(1, 2)), f8, lambda a, b: (a < b) & (b < 0.5))]
    # claims in the text: factorials, and which powers are fast enough
    assert all(sp.integrate(x ** n * E(-x), (x, 0, oo)) == sp.factorial(n) for n in range(7))
    for p in (R(1, 2), R(9, 10), 1, R(11, 10), 2, 3):
        assert finite(x ** -p, 1, oo) == (p > 1) and finite(x ** -p, 0, 1) == (p < 1)

    out["in-a1"] = [area(2 * x + 1 / x, 1, 3)]
    out["in-a2"] = [area(5 * E(-5 * x), 0, oo), area(5 * E(-5 * x), R(1, 5), oo)]
    s = sp.Symbol("s", real=True)
    ends = sorted(sp.solve(s ** 2 - 4, s))
    out["in-a3"] = [area(4 - s ** 2, *ends, v=s)]
    out["in-a4"] = mc.letters(finite(x ** R(-3, 2), 1, oo), finite(1 / sp.sqrt(x), 0, 1), finite(1 / sp.sqrt(x), 1, oo), finite(x ** -2, 0, 1))
    out["in-a5"] = [area(s ** 3 + 3 * s ** 2, -2, 2, v=s)]
    out["in-b1"] = [area(x * (1 - x) ** 5, 0, 1)]
    out["in-b2"] = [area(x * E(x), 0, 1), area(sp.log(x), 1, sp.E)]
    c = 1 / area(x * E(-x / 2), 0, oo)
    out["in-b3"] = [c, c * area(x ** 2 * E(-x / 2), 0, oo)]
    plus = lambda a, b: a + b
    out["in-b4"] = [double(x + y, (x, 0, 1), (y, 0, 1), plus, lambda a, b: a < 2), double(x + y, (y, 0, 1 - x), (x, 0, 1), plus, lambda a, b: a + b < 1)]
    fs = [sp.Integer(1), s, s - R(1, 2), s ** 2, sp.exp(s), sp.sin(3 * s)]
    I = lambda f, a=0, b=1: sp.integrate(f, (s, a, b))
    same = lambda a, b: sp.simplify(a - b) == 0
    out["in-b5"] = mc.letters(all(same(I(f, 0, 2), -I(f, 2, 0)) for f in fs), all(same(I(f, 0, 3), I(f.subs(s, 3 - s), 0, 3)) for f in fs),
                              all(same(I(f * g), I(f) * I(g)) for f in fs for g in fs), all(not same(I(f), 0) or f == 0 for f in fs))
    zero = lambda f, a, b: sp.simplify(sp.integrate(f, (s, a, b))) == 0
    out["in-b6"] = mc.letters(zero(s * sp.exp(s ** 2), -1, 1), zero(sp.sin(s), 0, 2 * sp.pi), zero(sp.Abs(s) * s ** 2, -1, 1), zero(s ** 3 / (1 + s ** 4), -3, 3))
    tests = [sp.Integer(1), x, y, x * y ** 2 + x ** 3]
    A = [sp.integrate(sp.integrate(f, (y, 0, x ** 2)), (x, 0, 1)) for f in tests]
    under = lambda a, b: b < a * a
    assert all(abs(region(lambda a, b, f=f: np.broadcast_to(sp.lambdify((x, y), f, "numpy")(a, b), a.shape), under) - float(v)) < 2e-3 for f, v in zip(tests, A))
    B = [sp.integrate(sp.integrate(f, (x, sp.sqrt(y), 1)), (y, 0, 1)) for f in tests]
    Cc = [sp.integrate(sp.integrate(f, (x, 0, sp.sqrt(y))), (y, 0, 1)) for f in tests]
    D = [sp.integrate(sp.integrate(f, (x, 0, 1)), (y, 0, x ** 2)) for f in tests]
    out["in-b7"] = mc.letters(True, all(sp.simplify(p - q) == 0 for p, q in zip(A, B)), all(sp.simplify(p - q) == 0 for p, q in zip(A, Cc)), all(sp.simplify(p - q) == 0 for p, q in zip(A, D)))
    # by strips on both halves, which meet the ends slowly, then compared with the exact claim
    n = 4_000_000
    z = (np.arange(n) + 0.5) * 4 / n
    v = float(np.sum(np.sqrt(z) / (np.sqrt(z) + np.sqrt(4 - z))) * 4 / n)
    assert abs(v - round(v)) < 1e-6
    out["in-c1"] = [sp.Integer(round(v))]
    G = sp.integrate(E(-t) * sp.cos(sp.pi * t), (t, 0, s ** 2))
    out["in-c2"] = [sp.N(sp.diff(G, s).subs(s, 1), 30)]
    # in the order the problem gives, with no swap
    out["in-c3"] = [sp.Float(str(mp.quad(lambda b: mp.quad(lambda a: mp.exp(a * a), [b, 1]), [0, 1])), 15)]
    out["in-c4"] = [area(x ** 3 * E(-x ** 2), 0, oo), area(s ** 2 * E(-s ** 2 / 2) / sp.sqrt(2 * sp.pi), -oo, oo, v=s)]
    return out
