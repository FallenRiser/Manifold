"""Answers for math-foundations/random-variables. Every table is built by listing outcomes; endless ones are summed
exactly by sympy or to a tail far below the last printed place."""
from fractions import Fraction as F
from itertools import combinations, product

import sympy as sp

import math_cases as mc

q, R = mc.q, sp.Rational
k = sp.Symbol("k", integer=True, nonnegative=True)
total = lambda f, lo: sp.simplify(sp.summation(f, (k, lo, sp.oo)))


def table(outcomes):
    "values with their exact chances, every outcome equally likely"
    outcomes = list(outcomes)
    p = {}
    for x in outcomes:
        p[x] = p.get(x, 0) + F(1, len(outcomes))
    return dict(sorted(p.items()))


def median(p):
    climb = 0
    for x in sorted(p):
        climb += p[x]
        if climb >= F(1, 2):
            return x


def compute():
    out = {}
    dice = list(product(range(1, 7), repeat=2))
    w = {x: x * x + 1 for x in range(4)}
    s = sum(w.values())
    out["p-w1"] = [R(1, s), R(w[2] + w[3], s), R(w[3], w[2] + w[3])]
    step = {1: F(2, 10), 3: F(5, 10), 4: F(9, 10), 7: F(1)}
    jump, last = {}, 0
    for x, h in step.items():
        jump[x], last = h - last, h
    out["p-w2"] = [q(jump[4]), q(sum(v for x, v in jump.items() if 1 < x <= 4)), q(sum(v for x, v in jump.items() if 1 <= x < 4))]
    x = {-2: F(10, 100), -1: F(20, 100), 0: F(30, 100), 1: F(25, 100), 2: F(15, 100)}
    y = {}
    for v, p in x.items():
        y[v * v] = y.get(v * v, 0) + p
    out["p-w3"] = [q(y[1]), q(y[4]), median(y)]
    big = table(max(t) for t in product(range(1, 11), repeat=3))
    out["p-w4"] = [q(big[7]), max(big, key=big.get), median(big)]

    a = sp.Symbol("a")
    root = sp.solve(R(4, 10) + 3 * a - 1, a)[0]
    out["pm-a1"] = [root, 3 * root]
    coins = table(sum(t) for t in product((1, -1), repeat=3))
    out["pm-a2"] = [q(coins[1]), q(sum(p for v, p in coins.items() if v > 0))]
    ok = lambda ps: all(p >= 0 for p in ps) and sum(ps) == 1
    out["pm-a3"] = mc.letters(total(R(1, 2) ** k, 1) == 1, ok([F(i, 10) for i in range(1, 5)]), ok([F(i - 2, 2) for i in range(1, 5)]),
                              ok([F(1, i) for i in (1, 2, 3)]))
    p = {1: F(1, 4), 2: F(1, 4), 4: F(1, 2)}
    out["pm-a4"] = [q(sum(v for x, v in p.items() if x <= t)) for t in (3, 4, F(1, 2))]
    rules = [lambda a, b: a + b == 8, max, lambda a, b: a + b < a, lambda a, b: (a, b).count(6)]
    out["pm-a5"] = mc.letters(*[all(isinstance(f(*d), bool) for d in dice) for f in rules])
    c = 1 / total(R(2, 3) ** k, 0)
    out["pm-b1"] = [c, total(c * R(2, 3) ** k, 3)]
    p = {i: F(i * i - (i - 1) ** 2, 25) for i in range(1, 6)}
    out["pm-b2"] = [q(p[4]), q(p[2] + p[3] + p[4])]
    y = table(v * v - v for v in range(-2, 4))
    out["pm-b3"] = [len(y), q(y[2])]
    # every mass function on 2..6 with weights in sixths
    small = [dict(zip(range(2, 7), w)) for w in product(range(7), repeat=5) if sum(w) == 6]
    cdf = lambda p, t: sum(v for x, v in p.items() if x <= t)
    out["pm-b4"] = mc.letters(all(cdf(p, 5) >= cdf(p, 3) for p in small), all(p[4] + p[5] == cdf(p, 5) - cdf(p, 3) for p in small),
                              all(p[3] + p[4] + p[5] == cdf(p, 5) - cdf(p, 3) for p in small), all(p[4] + p[5] + p[6] == 6 - cdf(p, 3) for p in small))
    d = table(abs(a - b) for a, b in dice)
    top = max(d, key=d.get)
    out["pm-b5"] = [top, q(d[top]), q(d[3] + d[4] + d[5])]
    out["pm-c1"] = [q(table(min(t) for t in product(range(1, 7), repeat=4))[2])]
    c = 1 / total(1 / (k * (k + 1)), 1)
    t = {m: total(c / (k * (k + 1)), m) for m in (5, 10)}
    out["pm-c2"] = [c, t[10], t[10] / t[5]]
    mid = table(t[1] for t in combinations(range(1, 10), 3))
    out["pm-c3"] = [q(mid[5]), q(mid[2])]
    # pairs of tables on 1..3 in tenths whose staircases never cross
    ps = [w for w in product(range(11), repeat=3) if sum(w) == 10]
    F3 = lambda w: (w[0], w[0] + w[1], 10)
    med = lambda w: next(i for i, h in enumerate(F3(w)) if h >= 5)
    mode = lambda w: {i for i, v in enumerate(w) if v == max(w)}
    below = [(x, y) for x in ps for y in ps if all(a <= b for a, b in zip(F3(x), F3(y)))]
    tail = lambda w: [10 - h for h in F3(w)]
    out["pm-c4"] = mc.letters(all(a >= b for x, y in below for a, b in zip(tail(x), tail(y))), all(med(x) >= med(y) for x, y in below),
                              all(x[0] == 0 or y[1] == y[2] == 0 for x, y in below), all(max(mode(x)) >= min(mode(y)) for x, y in below))
    return out
