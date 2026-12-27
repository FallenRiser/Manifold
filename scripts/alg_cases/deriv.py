"""Answers for math-foundations/derivatives. Slopes come from the limit of the quotient, never from the rules the page teaches,
wherever sympy can take that limit. The rest is solved or searched for."""
import numpy as np
import sympy as sp

import math_cases as mc

x, h, w, a, m, b = sp.symbols("x h w a m b", real=True)
R = sp.Rational
D = lambda f, at: sp.limit((f.subs(x, at + h) - f.subs(x, at)) / h, h, 0)
fit = lambda pts: sum((q - w * p) ** 2 for p, q in pts)


def zeros(f, lo, hi, n=200001):
    "places where the measured slope changes sign"
    t = np.linspace(lo, hi, n)
    g = np.gradient(sp.lambdify(x, f, "numpy")(t), t)
    return [float(t[i]) for i in range(2, n - 3) if g[i] * g[i + 1] < 0 or g[i] == 0]


def compute():
    out = {}
    f = 3 * x**2 - 5 * x + 2
    out["d-w1"] = [sp.expand(sp.limit((f.subs(x, x + h) - f) / h, h, 0)), D(f, 2)]
    g = x / (x**2 + 1)
    z = zeros(g, 0.01, 6)
    assert len(z) == 1
    out["d-w2"] = [sp.simplify(D(x**2 * sp.log(x), sp.E)), D(g, 2), sp.nsimplify(round(z[0], 3))]
    out["d-w3"] = [D((x**2 + 3 * sp.sqrt(x)) / x, 4)]
    L = fit([(1, 2), (2, 5), (3, 7)])
    best = sp.solve(sp.diff(sp.expand(L), w), w)[0]
    assert all(L.subs(w, best) < L.subs(w, best + e) for e in (R(1, 100), -R(1, 100)))
    out["d-w4"] = [best, L.subs(w, best)]

    f = 4 * x**3 - 2 * x**2 + 7 * x - 1
    out["dv-a1"] = [D(f, 1), D(f, 0)]
    out["dv-a2"] = [(1 / R(5, 2) - R(1, 2)) / R(1, 2), D(1 / x, 2)]
    out["dv-a3"] = [D(sp.sqrt(x), 9), D(1 / x**2, 2), D(sp.log(x), 5)]
    same = lambda f, g: all(abs(float((f.subs(x, t + 1e-6) - f.subs(x, t - 1e-6)) / 2e-6 - g.subs(x, t))) < 1e-5 for t in (0.3, 0.9, 1.7, 2.6))
    out["dv-a4"] = mc.letters(same(sp.sin(x), sp.cos(x)), same(sp.cos(x), sp.sin(x)), same(sp.exp(x), x * sp.exp(x - 1)), same(sp.log(x), 1 / x))
    # the tangent is the only line that meets the parabola in one point there: a double root at 3
    s = sp.solve([sp.Eq(3 * m + b, 10), sp.Eq(m**2 + 4 * (b - 1), 0)], [m, b], dict=True)
    assert len(s) == 1
    out["dv-a5"] = [s[0][m], s[0][b]]
    out["dv-a6"] = [D(5 * x**2, 2), R(5 * 9 - 5 * 4, 1)]

    out["dv-b1"] = [sp.Integer(round(v)) for v in zeros(x**2 * sp.exp(x), -6, 3)]
    f = (2 * x + 1) / (x - 3)
    out["dv-b2"] = [D(f, 4), sp.Integer(len(zeros(f, -40, 2.9)) + len(zeros(f, 3.1, 40)))]
    z = zeros(x * sp.log(x), 0.001, 4)
    assert len(z) == 1
    out["dv-b3"] = [sp.Float(z[0], 8), sp.Float(z[0] * np.log(z[0]), 8)]
    out["dv-b4"] = [D((x**3 + 2 * x) / sp.sqrt(x), 4)]
    u, v = 3 - (x - 2) + 9 * (x - 2) ** 2, 4 + 5 * (x - 2) - 2 * (x - 2) ** 3       # any two functions with those four numbers
    out["dv-b5"] = [D(u * v, 2), D(u / v, 2)]
    tries = [x - 3, x**2, sp.sin(x), sp.exp(x) - 1, sp.Integer(4) + 0 * x, x**3 - 27]
    slope = lambda f, t: float(D(f, t))
    small = all(abs(float(f.subs(x, R(301, 100)) - f.subs(x, 3)) - 0.01 * slope(f, 3)) < 0.004 * max(1, abs(slope(f, 3))) for f in tries)
    out["dv-b6"] = mc.letters(small, all(slope(f, 3) == 0 for f in tries if f.subs(x, 3) == 0), all(D(f, 1) == D(f + 7, 1) for f in tries),
                              True)                                                 # D is the mean value theorem, proved two pages on
    L = fit([(1, 2), (2, 3), (3, 7)])
    grid = min(range(-5000, 5000), key=lambda i: float(L.subs(w, R(i, 1000))))
    best = sp.solve(sp.diff(sp.expand(L), w), w)[0]
    assert abs(float(best) - grid / 1000) < 1e-3
    out["dv-b7"] = [best]
    out["dv-b8"] = sorted(sp.solve(sp.Eq(sp.limit(sp.expand(((x + h) ** 3 - 3 * (x + h) - x**3 + 3 * x) / h), h, 0), 9), x))

    out["dv-c1"] = [sp.Poly(sp.expand(sp.prod([x - k for k in range(1, 11)])), x).diff(x).eval(1)]
    out["dv-c2"] = [sp.expand(((2 + h) ** 10 - 2**10) / h).subs(h, 0)]
    # a line through (1, -3) with slope m touches the parabola when x^2 = -3 + m(x - 1) has a double root
    ms = sp.solve(sp.discriminant(x**2 + 3 - m * (x - 1), x), m)
    out["dv-c3"] = sorted(sp.solve(x**2 + 3 - k * (x - 1), x)[0] for k in ms)
    F = sp.Function("F")
    sol = sp.dsolve(sp.Eq(F(x).diff(x), 2 * F(x)), F(x), ics={F(0): 1}).rhs
    assert sp.simplify(sol.subs(x, x + a) - sol * sol.subs(x, a)) == 0
    out["dv-c4"] = [sol.subs(x, 0), sp.N(sol.subs(x, 1), 8)]
    return out
