"""Answers for math-foundations/optimising-on-an-interval. Extremes come from searching the whole range on a fine grid and
refining, so an end point can win without being told to."""
import math

import sympy as sp

import math_cases as mc

R = sp.Rational
num = lambda v: sp.N(v, 30)
near = lambda v, d=5: sp.nsimplify(round(v, d), rational=True)


def best(f, lo, hi, s=1, n=20_000):
    "(place, value) of the largest value of s*f on a closed range"
    xs = [lo + (hi - lo) * i / n for i in range(n + 1)]
    i = max(range(n + 1), key=lambda j: s * f(xs[j]))
    a, b = xs[max(i - 1, 0)], xs[min(i + 1, n)]
    for _ in range(90):
        p, q = a + 0.382 * (b - a), b - 0.382 * (b - a)
        a, b = (a, q) if s * f(p) >= s * f(q) else (p, b)
    x = max((a, b, (a + b) / 2, xs[i]), key=lambda v: s * f(v))
    return x, f(x)


top = lambda f, lo, hi: best(f, lo, hi, 1)
low = lambda f, lo, hi: best(f, lo, hi, -1)


def compute():
    out = {}
    f = lambda v: 2 * v ** 3 - 9 * v * v + 12 * v
    out["i-w1"] = [near(top(f, 0, 3)[1]), near(low(f, 0, 3)[1]), near(top(f, 0, 2.4)[1])]
    assert abs(f(2.4) - 4.608) < 1e-12 and abs(f(2.5) - 5) < 1e-12
    V = lambda v: v * (24 - 2 * v) ** 2
    x, v = top(V, 0, 12)
    out["i-w2"] = [near(x, 4), near(v)]
    assert V(3) == 972 and V(5) == 980
    f = lambda v: 2 * v + 800 / v + 30
    x, v = low(f, 0.5, 500)
    out["i-w3"] = [near(x, 3), near(v), near(low(f, 0.5, 10)[1])]
    e = sp.E
    out["i-w4"] = [num(1 - (e - 3) / e), num(1 - R(1, 10) * (e - 3))]
    # the lab: the winner on -2 to b changes where b reaches 2
    g = lambda v: v ** 3 - 3 * v
    assert round(top(g, -2, 3)[1], 6) == 18 and top(g, -2, 1.9)[0] < 0 < top(g, -2, 2.1)[0] and abs(g(2) - g(-1)) < 1e-12

    f = lambda v: v * v - 6 * v + 5
    out["op-a1"] = [near(low(f, 0, 4)[1]), near(top(f, 0, 4)[1])]
    f = lambda v: v ** 3 - 12 * v
    out["op-a2"] = [near(top(f, -3, 5)[1]), near(low(f, -3, 5)[1])]
    grid = [i / 7 for i in range(-28, 29)]
    chord = lambda f: all(f((a + b) / 2) <= (f(a) + f(b)) / 2 + 1e-12 for a in grid for b in grid)
    out["op-a3"] = mc.letters(chord(lambda v: math.exp(-v)), chord(lambda v: v ** 4), chord(abs), chord(lambda v: v ** 3))
    out["op-a4"] = [near(top(lambda v: v * (100 - 2 * v), 0, 50)[1])]
    # a largest value with both ends out: does going closer to the ends still beat the best point well inside?
    def has(f):
        inner = max(f(i / 1000) for i in range(100, 901))
        return max(f(10.0 ** -k) for k in range(1, 9)) <= inner and max(f(1 - 10.0 ** -k) for k in range(1, 9)) <= inner
    out["op-a5"] = mc.letters(has(lambda v: v), has(lambda v: v * (1 - v)), has(lambda v: 5), has(lambda v: 1 / v))

    x, v = low(lambda v: math.hypot(v - 4, math.sqrt(v)), 0, 9)
    out["op-b1"] = [near(x, 4), num(sp.sqrt(R(1, 4) + R(7, 2)))]
    assert abs(v - math.sqrt(3.75)) < 1e-9
    x, _ = low(lambda t: 2 * math.pi * t * t + 2 * math.pi * t * (16 / t ** 2), 0.2, 9)
    out["op-b2"] = [near(x, 4), near(16 / x ** 2, 3)]
    out["op-b3"] = [near(top(lambda v: 2 * v * (12 - v * v), 0, math.sqrt(12))[1])]
    # convex paths from (0, 4) to (10, 2) with first slope -1: slopes that never fall, in steps of a tenth
    seen = []
    for k in range(1, 100):                                 # -1 for a while, then the one slope that ends at 2
        t = k / 10
        s = (2 - (4 - t)) / (10 - t)
        if s >= -1:
            seen.append(4 - min(5, t) + s * max(0, 5 - t))
    assert max(seen) < 3 and min(seen) >= -1 and max(seen) > 2.95 and abs(min(seen) + 1) < 1e-9
    out["op-b4"] = [R(4 + 2, 2), sp.Integer(4 - 5)]
    # every convex path on 0..10 with a slope from a small list on each piece (0-2, 2-5, 5-8, 8-10), slopes never falling
    from itertools import combinations_with_replacement
    ok = [True] * 4
    for s in combinations_with_replacement([R(k, 6) for k in range(-12, 13)], 4):
        v = [R(0)]
        for w, m in zip((2, 3, 3, 2), s):
            v.append(v[-1] + w * m)
        f0, f2, f5, f8, f10 = v
        ok[0] &= max(v) in (f0, f10)
        ok[1] &= min(v) in (f0, f10)
        if f2 == f8:
            ok[2] &= f5 <= f2
            ok[3] &= f10 >= f2
    out["op-b5"] = mc.letters(*ok)
    a1 = R(3) - R(9 - 7, 6)
    a2 = a1 - (a1 ** 2 - 7) / (2 * a1)
    out["op-b6"] = [num(a1), num(a2)]
    x, v = top(lambda p: (p - 10) * (200 - 4 * p), 0, 50)
    out["op-b7"] = [near(x, 4), near(v)]

    def lands(eta):
        v = R(1)
        for _ in range(200):
            v -= eta * 2 * v
        return abs(v) < R(1, 1000)
    out["op-b8"] = mc.letters(*[lands(R(e_, 10)) for e_ in (1, 5, 9, 10)])

    out["op-c1"] = [near(low(lambda t: (5 - 2 * t) ** 2 + t * t, -9, 9)[1])]
    x, v = top(lambda t: t ** 3 * (10 - t) ** 2, 0, 10)
    out["op-c2"] = [near(x, 4), near(v, 3)]
    x, v = low(lambda t: math.hypot(3, t) + math.hypot(5, 6 - t), 0, 6)
    assert abs(x - 2.25) < 1e-4
    out["op-c3"] = [near(v)]
    x, v = low(lambda t: max(2 * t + 1, 7 - t), -9, 9)
    out["op-c4"] = [near(x, 4), near(v, 4)]
    return out
