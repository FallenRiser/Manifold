"""Answers for math-foundations/continuity-and-differentiability. Seams are solved by sympy; points without a derivative
are found by comparing slopes from both sides at very small steps."""
import math

import mpmath as mp
import sympy as sp

import math_cases as mc

mp.mp.dps = 50
x, h = sp.symbols("x h", real=True)
a, b, k, m = sp.symbols("a b k m")
R = sp.Rational
num = lambda v: sp.N(v, 30)


def slopes(f, at):
    "one-sided slopes at two tiny steps, or None where they don't settle"
    out = []
    for s in (-1, 1):
        v = [(f(at + s * e) - f(at)) / (s * e) for e in (mp.mpf(10) ** -12, mp.mpf(10) ** -14)]
        out.append(v[1] if abs(v[0] - v[1]) < 1e-6 else None)
    return out


def smooth(f, at=mp.mpf(0)):
    l, r_ = slopes(f, at)
    return l is not None and r_ is not None and abs(l - r_) < 1e-6


cbrt = lambda v: mp.sign(v) * abs(v) ** (mp.mpf(1) / 3)


def compute():
    out = {}
    out["s-w1"] = [sp.limit((x ** 2 - 9) / (x - 3), x, 3), sp.solve(sp.Eq((m * x + 1).subs(x, 2), (x ** 2 + m).subs(x, 2)), m)[0]]
    s = sp.solve([(x ** 2 + 1 - a * x - b).subs(x, 2), sp.diff(x ** 2 + 1 - a * x, x).subs(x, 2)], [a, b])
    out["s-w2"] = [s[a], s[b]]
    f = lambda v: v * v * mp.sin(1 / v) if v else mp.mpf(0)
    g = lambda v: v * abs(v)
    assert all(abs(t) < 1e-9 for F in (f, g) for t in slopes(F, mp.mpf(0)))
    out["s-w3"] = [0, 0, sum(not smooth(lambda v: abs(v * v - 4), mp.mpf(i) / 4) for i in range(-20, 21))]
    F = x ** 3 - x
    c = [v for v in sp.solve(sp.diff(F, x) - (F.subs(x, 2) - F.subs(x, 0)) / 2, x) if 0 < v < 2]
    out["s-w4"] = [num(c[0]), len(mc.crossings(lambda v: v ** 3 + v - 1, -10, 10))]
    assert not smooth(abs) and not smooth(lambda v: abs(v) ** (mp.mpf(2) / 3))

    out["co-a1"] = [sp.limit(sp.sin(5 * x) / x, x, 0), sp.limit((1 - sp.cos(x)) / x ** 2, x, 0)]
    G = (x + 1) / (x ** 2 - x - 2)
    bad = sp.solve(x ** 2 - x - 2, x)
    lim = {v: sp.limit(G, x, v) for v in bad}
    out["co-a2"] = [next(v for v in lim.values() if v.is_finite), next(v for v, l in lim.items() if not l.is_finite)]
    out["co-a3"] = mc.letters(not smooth(abs), not smooth(cbrt), not smooth(lambda v: v * abs(v)), not smooth(lambda v: abs(v) ** 3))
    F = x ** 2 - 4 * x
    out["co-a4"] = [sp.solve(sp.diff(F, x) - (F.subs(x, 5) - F.subs(x, 1)) / 4, x)[0]]
    # many continuous paths from -1 to 2: zigzags through random heights
    import random
    rng = random.Random(4)
    paths = [[-1.0] + [rng.uniform(-3, 4) for _ in range(rng.randrange(6))] + [2.0] for _ in range(400)]
    takes = lambda p, v: any(min(u, w) <= v <= max(u, w) for u, w in zip(p, p[1:]))
    out["co-a5"] = mc.letters(all(takes(p, 0) for p in paths), all(takes(p, 1) for p in paths), all(max(p) == 2 for p in paths), all(max(p) in p for p in paths))

    s = sp.solve([(a * x ** 2 + b - sp.log(x) - 3).subs(x, 1), sp.diff(a * x ** 2 - sp.log(x), x).subs(x, 1)], [a, b])
    out["co-b1"] = [s[a], s[b]]
    p = sp.prod([x + i for i in range(6)])
    out["co-b2"] = [sp.diff(sp.expand(p), x).subs(x, 0)]
    t = sp.Symbol("t", positive=True)
    inv = 1 / sp.diff(x ** 3 + x, x).subs(x, [v for v in sp.solve(x ** 3 + x - 10, x) if v.is_real][0])
    out["co-b3"] = [num(sp.diff(t ** t, t).subs(t, 2)), inv]
    # the extremes over all paths whose slope is one of a few allowed values on each fifth
    from itertools import product
    ends = [3 + sum(v) for v in product((-2, -1, 0, 1, 2), repeat=5)]
    out["co-b4"] = [min(ends), max(ends)]
    assert not smooth(abs)
    out["co-b5"] = mc.letters(smooth(lambda v: v + abs(v)), smooth(lambda v: v * abs(v)), smooth(lambda v: abs(v) ** 2), smooth(lambda v: abs(v ** 3)))
    F = sp.log(1 + sp.exp(x))
    out["co-b6"] = [sp.simplify(sp.diff(F, x, i).subs(x, 0)) for i in (1, 2)]
    # functions inside the bound, some of them very rough: a second derivative needs a first one nearby
    rough = lambda v: v * v if int(mp.floor(abs(v) * mp.mpf(10) ** 20 / 7)) % 2 else mp.mpf(0)
    inside = [lambda v: v * v, lambda v: -v * v / 2, lambda v: v * v * mp.sin(1 / v) if v else mp.mpf(0), rough]
    zero = lambda f: all(abs((f(s_ * mp.mpf(10) ** -e)) / mp.mpf(10) ** -e) < mp.mpf(10) ** -e * 1.01 for s_ in (1, -1) for e in (5, 9, 13))
    near = lambda f: abs(f(mp.mpf(10) ** -12)) < 1e-20
    out["co-b7"] = mc.letters(all(f(mp.mpf(0)) == 0 for f in inside), all(near(f) for f in inside), all(zero(f) for f in inside),
                              all(smooth(f, mp.mpf("0.0123456")) for f in inside))
    fine = [i / 1000 for i in range(1, 2000)]
    out["co-b8"] = [sum(math.floor(v * v) != math.floor((v + 1e-3) ** 2) for v in fine if v + 1e-3 < 2),
                    sum(not smooth(lambda v: mp.floor(v) + abs(v - mp.mpf(1) / 2), mp.mpf(i) / 4) for i in range(1, 12))]

    F = 3 * x + x ** 2
    y = sp.Symbol("y")
    assert sp.expand(F.subs(x, x + y) - F - F.subs(x, y) - 2 * x * y) == 0 and sp.diff(F, x).subs(x, 0) == 3
    out["co-c1"] = [F.subs(x, 2)]
    most = max(sp.Poly(x ** 4 + A * x + B_, x).count_roots() for A in range(-6, 7) for B_ in range(-6, 7))
    out["co-c2"] = [len(mc.crossings(lambda v: v ** 5 + 5 * v - 6, -10, 10)), most]
    right, left, n = x ** 4, -x ** 4, 0
    while sp.diff(right, x).subs(x, 0) == sp.diff(left, x).subs(x, 0):
        right, left, n = sp.diff(right, x), sp.diff(left, x), n + 1
    out["co-c3"] = [n]
    out["co-c4"] = [len(mc.crossings(lambda v: math.sin(v) - v / 10, -11.03, 11.017))]
    return out
