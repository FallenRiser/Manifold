"""Answers for math-foundations/limits. Each limit is found by sympy and then approached with 60-digit arithmetic, so the two
have to agree."""
import mpmath as mp
import sympy as sp

import math_cases as mc

x = sp.Symbol("x", real=True)
n = sp.Symbol("n", positive=True)
R, oo = sp.Rational, sp.oo
mp.mp.dps = 60


def lim(f, a, side="+-", v=x):
    got = sp.limit(f, v, a, side) if side != "+-" else sp.limit(f, v, a)
    g = sp.lambdify(v, f, "mpmath")
    if a == oo:
        spots = [mp.mpf(10) ** 12]
    else:
        spots = [mp.mpf(str(sp.N(a, 50))) + s * mp.mpf(10) ** -9 for s in ((1, -1) if side == "+-" else (1,) if side == "+" else (-1,))]
    for s in spots:
        assert abs(g(s) - mp.mpf(str(sp.N(got, 50)))) < 1e-4 * max(1, abs(float(got))), (f, a, got, g(s))
    return sp.simplify(got)


def exists(f, a=0):
    "do values close to a, on both sides, bunch together?"
    g = sp.lambdify(x, f, "mpmath")
    v = [g(a + s * mp.mpf(10) ** -8 * (1 + mp.mpf(i) / 37)) for s in (1, -1) for i in range(60)]
    return max(v) - min(v) < 1e-6


def compute():
    out = {}
    num = lambda v: sp.N(v, 30)
    out["l-w1"] = [lim((x ** 2 - x - 6) / (x ** 2 - 9), 3), lim((sp.sqrt(x + 31) - 6) / (x - 5), 5)]
    out["l-w2"] = [lim((3 * x ** 2 - x) / (2 * x ** 2 + 5), oo), lim(sp.sqrt(n ** 2 + 6 * n) - n, oo, v=n)]
    out["l-w3"] = [lim(sp.sin(3 * x) / sp.tan(5 * x), 0), lim((1 - sp.cos(2 * x)) / (x * sp.sin(x)), 0)]
    out["l-w4"] = [num(lim(((n + 3) / (n - 1)) ** n, oo, v=n)), num(lim(sp.cos(x) ** (1 / x ** 2), 0))]
    # the standard ones on the page
    assert [lim(f, 0) for f in (sp.sin(x) / x, (1 - sp.cos(x)) / x ** 2, (sp.exp(x) - 1) / x, sp.log(1 + x) / x, ((1 + x) ** 5 - 1) / x)] == [1, R(1, 2), 1, 1, 5]

    out["li-a1"] = [lim((x ** 3 - 8) / (x - 2), 2), lim((x ** 2 + 3) / (x + 1), 1)]
    step = lambda v: abs(v - 2) / (v - 2)
    out["li-a2"] = [sp.Integer(step(2 - 1e-9)), sp.Integer(step(2 + 1e-9))]
    out["li-a3"] = [lim((5 * x ** 3 - 2 * x) / (1 - 2 * x ** 3), oo), lim((x + 1) / x ** 2, oo)]
    out["li-a4"] = mc.letters(*[lim(f, 0) == 1 for f in (sp.sin(x) / x, (sp.exp(x) - 1) / x, sp.tan(x) / x, (1 - sp.cos(x)) / x)])
    out["li-a5"] = [lim(sp.sin(4 * x) / (7 * x), 0), lim(sp.log(1 + 3 * x) / x, 0)]
    out["li-b1"] = [lim((sp.sqrt(1 + x) - sp.sqrt(1 - x)) / x, 0), lim((x - sp.sqrt(3 * x - 2)) / (x ** 2 - 4), 2)]
    out["li-b2"] = [lim((sp.exp(2 * x) - 1 - 2 * x) / x ** 2, 0)]
    out["li-b3"] = [lim(x * sp.log(x), 0, "+"), lim(x ** x, 0, "+")]
    assert round(0.01 ** 0.01, 3) == 0.955
    out["li-b4"] = [num(lim((1 - 1 / n) ** n, oo, v=n)), num(lim((1 + 2 / n) ** (3 * n), oo, v=n))]
    out["li-b5"] = mc.letters(*[exists(f) for f in (x * sp.sin(1 / x), sp.sin(1 / x), sp.Abs(x) / x, x ** 2 / sp.Abs(x))])
    a = sp.Symbol("a")
    a0 = sp.solve((x ** 2 + a * x - 10).subs(x, 2), a)[0]
    out["li-b6"] = [a0, lim((x ** 2 + a0 * x - 10) / (x - 2), 2)]

    def form(f, g, at):
        ends = [sp.limit(h, x, at, "+") for h in (f, g)]
        return ends == [0, 0] or all(e in (oo, -oo) for e in ends)
    out["li-b7"] = mc.letters(form(sp.sin(x), x, 0), form(x ** 2 + 1, x + 1, 0), form(sp.log(x), x, oo), form(sp.exp(x), x ** 2, 0))
    far = lambda f, L: abs(sp.lambdify(x, f, "mpmath")(mp.mpf(10) ** 700) - L) < mp.mpf("0.001")
    out["li-b8"] = mc.letters(sp.limit(n ** 100 / R(101, 100) ** n, n, oo) == 0, far(sp.log(x) / x ** R(1, 100), 0), far((x + sp.sin(x)) / x, 1), sp.limit(sp.exp(x + 1) / sp.exp(x), x, oo) == 1)

    N = 20000
    s1, s4 = sum(range(1, N + 1)) / N ** 2, sum(k ** 4 for k in range(1, N + 1)) / N ** 5
    want = [sp.integrate(x, (x, 0, 1)), sp.integrate(x ** 4, (x, 0, 1))]
    assert abs(s1 - 0.5) < 1e-3 and abs(s4 - 0.2) < 1e-3
    out["li-c1"] = want
    v = (mp.mpf(2) ** 4000 + mp.mpf(3) ** 4000 + mp.mpf(5) ** 4000) ** (mp.mpf(1) / 4000)
    assert abs(v - round(v)) < 1e-9
    out["li-c2"] = [sp.Integer(round(v))]
    out["li-c3"] = [lim((sp.tan(x) - sp.sin(x)) / x ** 3, 0)]
    g = lambda k: k * (mp.mpf(2) ** (mp.mpf(1) / k) - 1)
    assert [round(float(g(k)), 3) for k in (1, 2, 10)] == [1.0, 0.828, 0.718] and round(float((mp.tan(0.1) - mp.sin(0.1)) / 0.001), 4) == 0.5013
    out["li-c4"] = [num(lim(n * (2 ** (1 / n) - 1), oo, v=n))]
    return out
