"""Answers for math-foundations/maxima-and-minima. Extremes are found by comparing neighbouring values on a fine grid, so no
derivative test is trusted."""
import math

import sympy as sp

import math_cases as mc

x = sp.Symbol("x", real=True)
R = sp.Rational
num = lambda v: sp.N(v, 30)


def turns(f, lo, hi, n=20_000):
    "[(x, value, 'max' or 'min')] for every turning point, refined by golden section"
    xs = [lo + (hi - lo) * i / n for i in range(n + 1)]
    ys = [f(v) for v in xs]
    out = []
    for i in range(1, n):
        for kind, s in (("max", 1), ("min", -1)):
            if s * ys[i] > s * ys[i - 1] and s * ys[i] > s * ys[i + 1]:
                a, b = xs[i - 1], xs[i + 1]
                for _ in range(90):
                    p, q = a + 0.382 * (b - a), b - 0.382 * (b - a)
                    a, b = (a, q) if s * f(p) >= s * f(q) else (p, b)
                out.append(((a + b) / 2, f((a + b) / 2), kind))
    return out


near = lambda v, d=6: sp.nsimplify(round(v, d), rational=True)
pick = lambda t, kind: [p for p in t if p[2] == kind]
poly = lambda *c: (lambda v: sum(a * v ** i for i, a in enumerate(reversed(c))))


def bends(f, lo, hi):
    "where the second derivative changes sign"
    g = sp.lambdify(x, sp.diff(f, x, 2), "math")
    return mc.crossings(g, lo + 0.000137, hi, 40_000)


def compute():
    out = {}
    # grids are shifted a little, so that a turning point never falls between two equal values
    t = turns(poly(1, -6, 9, 2), -1.0003, 5.0001)
    out["p-w1"] = [near(pick(t, "max")[0][1]), near(pick(t, "min")[0][1]), near(bends(x ** 3 - 6 * x ** 2 + 9 * x + 2, -3, 6)[0], 4)]
    t = turns(lambda v: abs(v) ** (2 / 3) * (5 - v), -2.0003, 4.9001)
    top = pick(t, "max")[0]
    out["p-w2"] = [near(pick(t, "min")[0][0], 3), near(top[0], 4), sp.Float(top[1], 12)]
    t = turns(poly(1, -5, 0, 0, 0, 0), -2.0003, 6.0001)
    out["p-w3"] = [near(pick(t, "max")[0][1], 5), near(pick(t, "min")[0][1], 5)]
    roots = lambda *c: sp.Poly(c, x).count_roots()
    three = [R(c, 50) for c in range(-200, 201) if roots(1, 0, -3, R(c, 50)) == 3]
    assert roots(1, 0, -3, 2) == roots(1, 0, -3, -2) == 2
    out["p-w4"] = [roots(1, 0, -3, 1), min(three) - R(1, 50), max(three) + R(1, 50)]

    t = turns(poly(1, -8, 3), 0.0003, 9.0001)
    out["mx-a1"] = [near(t[0][0], 5), near(t[0][1])]
    t = turns(lambda v: v * math.exp(-v), -1.0003, 9.0001)
    assert len(t) == 1
    out["mx-a2"] = [near(t[0][0], 5), num(sp.exp(-1))]
    assert abs(t[0][1] - math.exp(-1)) < 1e-9
    F = x ** 4 - 4 * x ** 3
    t = turns(sp.lambdify(x, F), -2.0003, 5.0001)
    out["mx-a3"] = mc.letters(sorted(set(sp.solve(sp.diff(F, x), x))) == [0, 3], any(abs(p[0] - 3) < 1e-4 for p in pick(t, "min")), any(abs(p[0]) < 1e-2 for p in pick(t, "max")),
                              [round(v, 3) + 0.0 for v in bends(F, -3, 5)] == [0.0, 2.0])
    t = turns(lambda v: v + 9 / v, 0.1003, 20.0001)
    out["mx-a4"] = [near(t[0][0], 4), near(t[0][1])]
    t = turns(poly(2, -3, -36, 7), -5.0003, 6.0001)
    out["mx-a5"] = [near(pick(t, "max")[0][0], 4), near(pick(t, "min")[0][0], 4)]

    a, b = sp.symbols("a b")
    s = sp.solve([sp.diff(x ** 3 + a * x ** 2 + b * x, x).subs(x, v) for v in (1, 3)], [a, b])
    out["mx-b1"] = [s[a], s[b]]
    t = turns(lambda v: math.log(v) / v, 0.5003, 30.0001)
    assert len(t) == 1 and abs(t[0][0] - math.e) < 1e-4 and math.pi ** math.e < math.e ** math.pi
    out["mx-b2"] = [num(sp.E), num(1 / sp.E)]
    seen = []
    for f in (lambda v: -v ** 4, lambda v: v ** 4, lambda v: v ** 3):
        t = turns(f, -1.0003, 1.0001)
        seen.append(t[0][2] if t else "neither")
    out["mx-b3"] = mc.letters("max" in seen, "min" in seen, "neither" in seen, len(bends(x ** 4, -1, 1)) == 1)
    out["mx-b4"] = [near(v, 4) for v in bends(sp.exp(-x ** 2 / 2), -5, 5)]
    t = turns(lambda v: abs(v * v - 4 * v + 3), -1.0003, 5.0001)
    out["mx-b5"] = [len(t), near(pick(t, "max")[0][1])]
    F = sp.integrate(sp.expand((x - 1) ** 2 * (x - 2) * (x - 3) ** 3), x)
    t = turns(sp.lambdify(x, F), 0.0003, 4.0001)
    has = lambda kind, at: any(abs(p[0] - at) < 5e-3 for p in pick(t, kind))
    out["mx-b6"] = mc.letters(not has("max", 1) and not has("min", 1), has("max", 2), has("min", 3), not t)
    out["mx-b7"] = [roots(3, -4, -12, 0, 6), roots(3, -4, -12, 0, 4)]
    # functions with one valley and nothing else
    ones = [(x ** 2, 6), (sp.exp(x) - x, 6), (-sp.exp(-x ** 2 / 2), 6), (x ** 4, 6), (sp.log(1 + x ** 2), 6)]
    ok = []
    for f, w in ones:
        g, g2 = sp.lambdify(x, f, "math"), sp.lambdify(x, sp.diff(f, x, 2), "math")
        t = turns(g, -w - 0.0003, w + 0.0001)
        grid = [i / 50 for i in range(-w * 50, w * 50 + 1)]
        ok.append((len(t) == 1 and min(map(g, grid)) >= t[0][1] - 1e-9, not pick(t, "max"), all(g2(v) > 0 for v in grid if v), all(sp.limit(f, x, e) == sp.oo for e in (sp.oo, -sp.oo))))
    out["mx-b8"] = mc.letters(*[all(c) for c in zip(*ok)])

    t = turns(lambda c: sum((v - c) ** 2 for v in (2, 3, 7, 12)), 0.0003, 13.0001)
    out["mx-c1"] = [near(t[0][0], 5), near(t[0][1])]
    c = sp.symbols("c0:4")
    F = sum(k * x ** i for i, k in enumerate(c))
    s = sp.solve([F.subs(x, -1) - 4, F.subs(x, 1), sp.diff(F, x).subs(x, -1), sp.diff(F, x).subs(x, 1)], c)
    out["mx-c2"] = [F.subs(s).subs(x, 2)]
    best = max(range(1, 200), key=lambda n: n ** (1 / n))
    out["mx-c3"] = [best, num(sp.Integer(best) ** R(1, best))]
    count = lambda k: len(mc.crossings(lambda v: math.exp(v) - k * v, -5.0001, 8.0003))
    assert count(2.70) == 0 and count(2.75) == 2
    out["mx-c4"] = [num(sp.E), count(3)]
    return out
