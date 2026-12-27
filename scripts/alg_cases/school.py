"""Answers for math-foundations/symbols-and-school-maths. Sums are added up term by term, equations are solved or searched, and
rules are tried on many numbers. None of the page's shortcuts is used."""
import math
import random

import sympy as sp

import math_cases as mc

R, N = sp.Rational, sp.Integer
x = sp.Symbol("x", real=True)
rnd = random.Random(3)
lowest = lambda f: min((f(R(i, 100)), R(i, 100)) for i in range(-2000, 2001))


def compute():
    out = {}
    v = [2, 4, 9]
    m = R(sum(v), 3)
    out["s-w1"] = [sum((k - m) ** 2 for k in v) / 3]
    out["s-w2"] = [N(sum(3 * i - 2 for i in range(1, 21)))]
    lo, hi = 0.0, 5.0
    for _ in range(80):
        t = (lo + hi) / 2
        lo, hi = (t, hi) if 3 ** (2 * t - 1) < 20 else (lo, t)
    out["s-w3"] = [sp.Float(lo, 12)]
    low, at = lowest(lambda c: sum((k - c) ** 2 for k in v))
    out["s-w4"] = [at, low]

    out["sc-a1"] = [N(sum(2 * i + 1 for i in range(1, 6)))]
    out["sc-a2"] = [N(2) ** -3, N(16) ** R(3, 4), N(9) ** R(-1, 2)]
    power = lambda b, y: next(N(k) for k in range(-9, 40) if sp.simplify(b**k - y) == 0)
    out["sc-a3"] = [power(N(2), N(32)), power(sp.E, sp.E**3), power(N(10), R(1, 100))]
    pairs = [(rnd.uniform(0.1, 50), rnd.uniform(0.1, 50)) for _ in range(300)]
    ok = lambda f: all(abs(f(a, b)) < 1e-9 * (1 + a + b) ** 2 for a, b in pairs)
    out["sc-a4"] = mc.letters(ok(lambda a, b: math.sqrt(a * b) - math.sqrt(a) * math.sqrt(b)), ok(lambda a, b: math.sqrt(a + b) - math.sqrt(a) - math.sqrt(b)),
                              ok(lambda a, b: math.log(a * b) - math.log(a) - math.log(b)), ok(lambda a, b: (a + b) ** 2 - a * a - b * b))
    out["sc-a5"] = [sp.rad(150) / sp.pi, sp.sin(sp.rad(150)), sp.cos(sp.rad(150))]
    A, B = {2, 4, 6, 8}, {k for k in range(-20, 20) if 1 <= k < 6}
    out["sc-a6"] = [N(len(A & B)), N(len(A | B))]

    out["sc-b1"] = [N(sum(i * i - i for i in range(1, 11)))]
    roots = sorted(k for k in range(-50, 51) if k * k - 7 * k + 10 == 0)
    out["sc-b2"] = [*map(N, roots), sp.simplify(sum(z**2 for z in sp.solve(x**2 - 5 * x + 3, x)))]
    out["sc-b3"] = [N(len(str(2**100)))]
    v = [3, 5, 7, 9]
    m = R(sum(v), 4)
    out["sc-b4"] = [sum(k - m for k in v), sum((k - m) ** 2 for k in v)]
    lists = [([rnd.randint(-5, 5) for _ in range(n)], [rnd.randint(-5, 5) for _ in range(n)], rnd.randint(2, 6)) for n in (2, 3, 7) for _ in range(50)]
    out["sc-b5"] = mc.letters(all(sum(p + q for p, q in zip(a, b)) == sum(a) + sum(b) for a, b, c in lists), all(sum(p * q for p, q in zip(a, b)) == sum(a) * sum(b) for a, b, c in lists),
                              all(sum(c * p for p in a) == c * sum(a) for a, b, c in lists), all(sum(c for _ in a) == c for a, b, c in lists))
    low, at = lowest(lambda t: 3 * t * t + 12 * t + 7)
    out["sc-b6"] = [at, low]
    t = sp.pi - sp.asin(R(3, 5))
    out["sc-b7"] = [sp.nsimplify(sp.cos(t)), sp.nsimplify(sp.expand_trig(sp.sin(2 * t)))]

    out["sc-c1"] = [N(sum((-1) ** (k + 1) * k for k in range(1, 100)))]
    s = sum(1 / (math.sqrt(k) + math.sqrt(k + 1)) for k in range(1, 25))
    out["sc-c2"] = [sp.nsimplify(round(s, 10))]
    s = sum(math.sin(math.radians(k)) ** 2 for k in range(1, 90))
    out["sc-c3"] = [sp.nsimplify(round(s, 10))]
    p = N(1)
    for k in range(2, 51):
        p *= 1 - R(1, k * k)
    out["sc-c4"] = [p]
    return out
