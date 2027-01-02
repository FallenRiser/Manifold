"""Answers for optimisation/descent-by-hand: the steps are taken, with slopes from sympy."""
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/optimisation/descent.tsx", "src/app/learn/optimisation/descent-by-hand/page.tsx"
q, R = mc.q, sp.Rational
x, y, w = sp.symbols("x y w", real=True)


def steps(L, start, eta, n):
    keys, cur, out = list(start), dict(start), []
    for _ in range(n):
        cur = {s: cur[s] - eta * sp.diff(L, s).subs(cur) for s in keys}
        out.append([sp.nsimplify(cur[s]) for s in keys])
    return out


def first(cond, lo=1, hi=5000):
    return next(n for n in range(lo, hi) if cond(n))


def length(v):
    return sp.sqrt(sum(sp.Integer(1) * a * a for a in v))


def compute():
    out = {}
    s = steps((x ** 2 + 10 * y ** 2) / 2, {x: 4, y: 1}, R(1, 10), 2)
    out["g-w1"] = [*s[0], *s[1]]
    L = 3 * x ** 2 + y ** 2 / 2
    cs = sorted([sp.diff(L, x, 2), sp.diff(L, y, 2)])
    best = R(2) / (cs[0] + cs[1])
    out["g-w2"] = [2 / cs[1], best, max(abs(1 - best * c) for c in cs)]
    out["g-w3"] = [(2 * R(1, 4)) ** 6, 1 / (2 * R(1, 4)) ** 6]
    g = sp.Matrix([30, 40])
    c = g * 5 / length(g)
    out["g-w4"] = [*c, *[1 - R(1, 10) * v for v in c]]

    s = steps((w - 2) ** 2, {w: 6}, R(1, 4), 2)
    out["gd-a1"] = [s[0][0], s[1][0]]
    L = x ** 2 + 3 * y ** 2
    a = steps(L, {x: 1, y: 1}, R(1, 10), 1)[0]
    out["gd-a2"] = [*a, L.subs({x: a[0], y: a[1]})]
    c = sp.diff(5 * w ** 2, w, 2)
    out["gd-a3"] = [2 / c, 1 / c]
    # steepest of many directions, a valley where it misses the goal, and a slope of zero that is no lowest point
    f = lambda p: (p[0] ** 2 + 25 * p[1] ** 2) / 2
    here, g = (-2.6, 1.0), (-2.6, 25.0)
    n = (g[0] ** 2 + g[1] ** 2) ** .5
    import math
    drop = lambda t: f(here) - f((here[0] + 1e-4 * math.cos(t), here[1] + 1e-4 * math.sin(t)))
    top = max((k / 1000 * 2 * math.pi for k in range(1000)), key=drop)
    aligned = abs(math.cos(top) + g[0] / n) < .01 and abs(math.sin(top) + g[1] / n) < .01
    aims = abs(math.cos(top) - 2.6 / math.hypot(*here)) < .1
    out["gd-a4"] = mc.letters(aligned, aims, sp.diff((w - 3) ** 2, w).subs(w, 3) == 0, False)
    assert sp.diff(w ** 3, w).subs(w, 0) == 0
    out["gd-a5"] = [R(1, 2) ** 10, sp.Integer(2) ** 10]

    eta = sp.symbols("eta", positive=True)
    e = sp.solve(sp.Eq(1 - eta, -(1 - 9 * eta)), eta)[0]
    out["gd-b1"] = [e, 1 - e, q(first(lambda n: (1 - e) ** n < R(1, 10)))]
    g = sp.Matrix([6, 8])
    out["gd-b2"] = [*(g * 5 / length(g)), *[min(v, 5) for v in g]]
    s = steps(2 * w ** 2, {w: 1}, R(6, 10), 3)
    out["gd-b3"] = [s[0][0], s[2][0]]
    ratio = R(1, 10 ** 7) / R(1, 10)
    both = lambda k: (k * R(1, 10 ** 7)) / (k * R(1, 10))
    out["gd-b4"] = mc.letters(ratio < R(1, 1000), both(1000) != ratio, True, R(1, 10) > 1)
    B = sp.Symbol("B", positive=True)
    out["gd-b5"] = [6 / sp.sqrt(9), sp.solve(6 / sp.sqrt(B) - R(1, 2), B)[0]]

    c = sp.Symbol("c")
    k = sp.solve(8 * (1 - R(1, 2) * c) + 2, c)[0]
    out["gd-c1"] = [k, 1 / k]
    a, t = sp.symbols("a t", nonzero=True)
    L = (w * a - t) ** 2
    out["gd-c2"] = [sp.simplify(sp.diff(L, w).subs(w, 0).subs(a, 1000 * a) / sp.diff(L, w).subs(w, 0)), sp.simplify(sp.diff(L, w, 2).subs(a, 1000 * a) / sp.diff(L, w, 2))]
    g = sp.Matrix([30, 40])
    clip = lambda v: v / length(v)
    k = sp.Symbol("k", positive=True)
    out["gd-c3"] = [sp.solve(k * 4 * g[0] - g[0], k)[0], sp.solve(k * clip(4 * g)[0] - clip(g)[0], k)[0]]
    s = steps(x ** 2 - y ** 2, {x: 1, y: R(1, 100)}, R(1, 10), 13)
    out["gd-c4"] = [s[0][0], s[0][1] * 100, q(first(lambda n: s[n - 1][1] > s[n - 1][0], 1, 14))]
    assert first(lambda n: R(1, 10 ** 4) * R(3, 2) ** n > 1) == 23
    return out
