"""Answers for math-foundations/taylor-series. Derivatives at 0 are taken by real differentiation, and endless sums are added up
with 60 digits until nothing changes."""
import mpmath as mp
import sympy as sp

import math_cases as mc

mp.mp.dps = 60
x = sp.Symbol("x", real=True)
R = sp.Rational
num = lambda v: sp.N(v, 30)
D = lambda f, n, at=0: sp.simplify(sp.diff(f, x, n).subs(x, at))
add = lambda term, start=0, stop=1500: mp.fsum(term(n) for n in range(start, stop))
half = mp.mpf(1) / 2


def whole(v, top=64):
    "the simple fraction a long decimal is, if it is one"
    f = sp.nsimplify(sp.Float(str(v), 40), rational=True, tolerance=1e-25)
    assert f.q <= top
    return f


def poly(f, n, at=0):
    return sum(D(f, k, at) / sp.factorial(k) * (x - at) ** k for k in range(n + 1))


def compute():
    out = {}
    out["t-w1"] = [whole(add(lambda n: (2 * mp.mpf(1) / 3) ** n, 2)), whole(add(lambda n: n * half ** n, 1))]
    f = x ** 3 / (1 + x ** 2)
    out["t-w2"] = [D(f, 9), D(f, 8)]
    lim = lambda f: sp.limit(f, x, 0)
    out["t-w3"] = [lim((sp.exp(x) - sp.exp(-x) - 2 * x) / x ** 3), lim((x - sp.sin(x)) / x ** 3)]
    out["t-w4"] = [num(poly(sp.exp(x), 2).subs(x, R(1, 10))), num(poly(sp.sqrt(1 + x), 2).subs(x, R(2, 100)))]
    assert round(float(mp.exp(0.1)), 5) == 1.10517 and abs(mp.sqrt(mp.mpf("1.02")) - mp.mpf("1.0099505")) < 1e-7
    # the expansions in the table
    for f, c in ((sp.exp(x), lambda n: 1 / sp.factorial(n)), (1 / (1 - x), lambda n: 1), (sp.log(1 + x), lambda n: R((-1) ** (n + 1), n) if n else 0)):
        assert all(D(f, n) / sp.factorial(n) == c(n) for n in range(7))
    assert sp.expand(poly(sp.sin(x), 5) - (x - x ** 3 / 6 + x ** 5 / 120)) == 0 and D(sp.exp(-x ** 2), 8) == 1680

    out["ta-a1"] = [whole(add(lambda n: 3 * (mp.mpf(1) / 3) ** n)), whole(add(lambda n: (-half) ** n))]
    out["ta-a2"] = [num(poly(sp.cos(x), 2).subs(x, R(2, 10))), num(poly(sp.sin(x), 3).subs(x, R(2, 10)))]
    same = lambda f, p: sp.expand(poly(f, 3) - p) == 0
    out["ta-a3"] = mc.letters(same(sp.exp(-x), 1 - x + x ** 2 / 2 - x ** 3 / 6), same(sp.log(1 + x), x - x ** 2 / 2 + x ** 3 / 3), same(1 / (1 + x), 1 - x + x ** 2 - x ** 3),
                              sp.expand(poly(sp.cos(x), 2) - (1 - x + x ** 2 / 2)) == 0)
    p = x ** R(1, 2)
    v = sum(sp.diff(p, x, k).subs(x, 4) / sp.factorial(k) * R(4, 10) ** k for k in range(3))
    out["ta-a4"] = [num(v)]
    out["ta-a5"] = [D(x ** 4, 2, 1) / 2, D(x ** 4, 3, 1) / 6]

    out["ta-b1"] = [D(sp.cos(x ** 2), 4), D(sp.cos(x ** 2), 8)]
    out["ta-b2"] = [whole(add(lambda n: (n + 1) * (mp.mpf(1) / 3) ** n)), whole(add(lambda n: n * n * half ** n, 1))]
    quarter = mp.nsum(lambda n: (-1) ** int(n) / (2 * n + 1), [0, mp.inf])
    out["ta-b3"] = [sp.Float(str(add(lambda n: mp.mpf(2) ** n / mp.factorial(n), 0, 90)), 30), sp.Float(str(quarter), 30)]
    # finite: do the partial sums between a thousand and a million terms still move?
    def settles(term):
        a = b = 0.0
        for n in range(1, 400_001):
            b += term(n)
            if n == 1000:
                a = b
        return abs(b - a) < 0.002
    out["ta-b4"] = mc.letters(settles(lambda n: 1 / n ** 2), settles(lambda n: 1 / n), settles(lambda n: (-1) ** n / n), settles(lambda n: n / 2.0 ** min(n, 1000)))
    at2 = lambda c, true: abs(add(lambda n: c(n) * mp.mpf(2) ** n, 0, 150) - true) < 1e-20
    sine = lambda n: (0 if n % 2 == 0 else (1 if n % 4 == 1 else -1)) / mp.factorial(n)
    out["ta-b5"] = mc.letters(at2(lambda n: 1 / mp.factorial(n), mp.e ** 2), at2(sine, mp.sin(2)), at2(lambda n: 1, -1), at2(lambda n: mp.mpf((-1) ** (n + 1)) / n if n else 0, mp.log(3)))
    n = next(n for n in range(1, 40) if mp.e - add(lambda k: 1 / mp.factorial(k), 0, n) < 0.001)
    out["ta-b6"] = [n]
    assert round(float(mp.e - add(lambda k: 1 / mp.factorial(k), 0, 6)), 4) == 0.0016 and round(float(mp.e - add(lambda k: 1 / mp.factorial(k), 0, 7)), 4) == 0.0002
    s = sum(R((-1) ** k) * x ** (2 * k) / sp.factorial(k) for k in range(4))
    out["ta-b7"] = [num(sp.integrate(s, (x, 0, 1)))]
    assert round(float(mp.quad(lambda t: mp.exp(-t * t), [0, 1])), 4) == 0.7468
    a = sp.symbols("a0:6")
    F = sum(c * x ** i for i, c in enumerate(a))
    odd = [c for i, c in enumerate(a) if i % 2]
    even = sp.solve(sp.Poly(sp.expand(F - F.subs(x, -x)), x).coeffs(), odd, dict=True)[0]
    out["ta-b8"] = mc.letters(F.subs(x, 0) == a[0], D(F, 2) == 2 * a[2], all(even[c] == 0 for c in odd), D(F, 3) == 3 * a[3])

    g = 1 / sp.sin(x) ** 2 - 1 / x ** 2
    assert round(float(g.subs(x, 0.1)), 5) == 0.33400
    out["ta-c1"] = [sp.limit(g, x, 0)]
    out["ta-c2"] = [sp.Float(str(add(lambda n: half ** n / n, 1)), 30)]
    h, way = mp.mpf(10), mp.mpf(10)
    for _ in range(900):
        h = h * 3 / 5
        way += 2 * h
    out["ta-c3"] = [whole(way)]
    out["ta-c4"] = [D(x ** 2 * sp.exp(x), 100)]
    return out
