"""Answers for math-foundations/chain-rule. Every slope is measured as the limit of a quotient of the whole function, or in high
precision, so the chain rule itself is never used to check the chain rule."""
import mpmath as mp
import sympy as sp

import math_cases as mc

mp.mp.dps = 40
x = sp.Symbol("x", real=True)
Q = sp.Rational
nice = lambda v: sp.nsimplify(sp.Float(str(mp.nstr(v, 25))), rational=True, tolerance=sp.Float("1e-12"))


def D(f, at, n=1):
    "the slope (or bend) of a plain Python function, measured"
    return mp.diff(f, at, n)


def peak(f, lo, hi, n=4000):
    "where a function is largest: a grid, then ever finer around the best point"
    for _ in range(12):
        t = [lo + (hi - lo) * mp.mpf(i) / n for i in range(n + 1)]
        i = max(range(n + 1), key=lambda j: f(t[j]))
        lo, hi = t[max(i - 1, 0)], t[min(i + 1, n)]
        n = 40
    return t[i]


def compute():
    out = {}
    s = lambda t: 1 / (1 + mp.e ** (-t))
    out["c-w1"] = [nice(D(lambda t: (t**2 + 1) ** 5, 1)), nice(D(lambda t: mp.e ** (-(t**2) / 2), 1) * mp.sqrt(mp.e)) * sp.exp(-Q(1, 2))]
    out["c-w2"] = [nice(D(lambda t: mp.sqrt(1 + mp.e ** (2 * t)), 0) * mp.sqrt(2)) / sp.sqrt(2)]
    f = lambda t: t**2 * mp.e ** (-3 * t)
    zero = [mp.findroot(lambda t: D(f, t), g) for g in (0.02, 0.7)]
    assert all(D(f, t) < 0 for t in (-1, -0.1, 0.8, 2, 9)) and all(D(f, t) > 0 for t in (0.1, 0.5))
    out["c-w3"] = [sp.Integer(round(float(zero[0]))), nice(zero[1])]
    top = max(D(s, mp.mpf(i) / 50) for i in range(-400, 401))
    out["c-w4"] = [nice(D(s, 0)), nice(top) ** 10]

    out["ch-a1"] = [nice(D(lambda t: (3 * t - 2) ** 4, 1))]
    out["ch-a2"] = [nice(D(lambda t: mp.e ** (5 * t), 0)), nice(D(lambda t: mp.log(2 * t + 1), 1)), nice(D(lambda t: mp.sqrt(t**2 + 9), 4))]
    out["ch-a3"] = [nice(D(lambda t: mp.sin(3 * t), 0)), nice(D(lambda t: mp.cos(t) ** 2, mp.pi / 4))]
    same = lambda f, g: all(abs(D(f, t) - g(t)) < mp.mpf("1e-15") for t in (mp.mpf("0.3"), mp.mpf("0.8"), mp.mpf("1.9")))
    out["ch-a4"] = mc.letters(same(lambda t: mp.e ** (t**2), lambda t: 2 * t * mp.e ** (t**2)), same(lambda t: mp.log(5 * t), lambda t: 1 / t),
                              same(lambda t: mp.sin(2 * t), lambda t: mp.cos(2 * t)), same(lambda t: (1 - t) ** 3, lambda t: 3 * (1 - t) ** 2))
    g = lambda t: 2 + 4 * (t - 1) + 9 * (t - 1) ** 2
    F = lambda t: 5 + 3 * (t - 2) - 2 * (t - 2) ** 2                            # slope 3 at 2, and 7 at 1
    assert D(F, 1) == 7 and D(F, 2) == 3
    out["ch-a5"] = [nice(D(lambda t: F(g(t)), 1))]

    h = lambda t: t * mp.sqrt(8 - t**2)
    p = peak(h, mp.mpf(-2.8), mp.mpf(2.8))
    out["ch-b1"] = [sp.Integer(round(float(p))), nice(h(mp.mpf(round(float(p)))))]
    assert abs(p - 2) < 1e-6
    R = lambda t: (3 * (mp.mpf(4) / 3 * mp.pi * 125 + 100 * t) / (4 * mp.pi)) ** (mp.mpf(1) / 3)      # the radius itself, as a function of time
    out["ch-b2"] = [sp.Float(str(D(R, 0)), 10)]
    out["ch-b3"] = [nice(D(lambda t: mp.log((1 + t) / (1 - t)), mp.mpf(1) / 2))]
    out["ch-b4"] = [sp.Float(str(D(lambda t: (1 + t) ** t, 1)), 10)]
    inv = lambda y: mp.findroot(lambda t: t**5 + 2 * t + 1 - y, 0.5)
    out["ch-b5"] = [nice(D(inv, 4)), nice(D(inv, 1))]
    ts = [mp.mpf(i) / 10 for i in range(-80, 81)]
    out["ch-b6"] = mc.letters(all(D(s, t) <= mp.mpf(1) / 4 + mp.mpf("1e-20") for t in ts), all(abs(D(s, t) - D(s, -t)) < mp.mpf("1e-20") for t in ts),
                              abs(D(lambda t: s(2 * t), 0) - mp.mpf(1) / 2) < mp.mpf("1e-20"), all(abs(D(lambda t: mp.log(s(t)), t) - s(t)) < 1e-9 for t in ts))
    L = lambda w, b: (w * 2 + b - 1) ** 2
    out["ch-b7"] = [nice(D(lambda w: L(w, 1), 1)), nice(D(lambda b: L(1, b), 1))]
    bell = lambda t: mp.e ** (-(t**2))
    out["ch-b8"] = [nice(D(bell, 0, 2)), sp.Float(str(D(bell, 1, 2)), 10)]

    q = x
    for _ in range(5):
        q = sp.expand(q**2 - q)
    out["ch-c1"] = [sp.Poly(q, x).diff(x).eval(2)]
    out["ch-c2"] = [sp.Poly(sp.expand((x + 1) * (x + 2) ** 2 * (x + 3) ** 3), x).diff(x).eval(0)]
    even, odd = 5 * x**2 / 6, 5 * x**3 / 27                                     # one of each, with slope 5 at 3
    ev = [sp.Poly(k, x).diff(x) for k in (even, odd)]
    assert ev[0].eval(3) == ev[1].eval(3) == 5
    other = sp.Poly(even + (x**2 - 9) ** 2, x).diff(x), sp.Poly(odd + x * (x**2 - 9) ** 2, x).diff(x)      # and a second pair
    assert [other[0].eval(-3), other[1].eval(-3), other[0].eval(0)] == [ev[0].eval(-3), ev[1].eval(-3), ev[0].eval(0)]
    out["ch-c3"] = [ev[0].eval(-3), ev[1].eval(-3), ev[0].eval(0)]
    t = sp.Symbol("t", positive=True)
    f4 = sp.integrate(10 * t**4, t).subs(t, sp.sqrt(t))                         # f(x^2) = 2x^5, so f(t) with x = sqrt t
    out["ch-c4"] = [nice(D(sp.lambdify(t, f4, "mpmath"), 4))]
    return out
