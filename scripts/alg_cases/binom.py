"""Answers for math-foundations/binomial. Distributions are built one try at a time, or by listing hands, so the
binomial formula itself is under test."""
from fractions import Fraction as F
from itertools import combinations

import sympy as sp

import math_cases as mc

q, R = mc.q, sp.Rational
mean = lambda p, g=lambda x: x: sum(g(x) * w for x, w in p.items())
var = lambda p: mean(p, lambda x: x * x) - mean(p) ** 2


def tries(n, p, start=None):
    d = dict(start or {0: F(1)})
    for _ in range(n):
        new = {}
        for k, w in d.items():
            new[k + 1] = new.get(k + 1, 0) + w * p
            new[k] = new.get(k, 0) + w * (1 - p)
        d = new
    return dict(sorted(d.items()))


peak = lambda d: [k for k, w in d.items() if w == max(d.values())]


def compute():
    out = {}
    d = tries(5, F(8, 10))
    out["b-w1"] = [q(d[4]), q(d[4] + d[5]), q(var(d))]
    hands = list(combinations([1] * 4 + [0] * 6, 3))
    out["b-w2"] = [q(F(sum(sum(h) == 2 for h in hands), len(hands))), q(tries(3, F(4, 10))[2])]
    out["b-w3"] = peak(tries(20, F(3, 10))) + peak(tries(19, F(3, 10)))
    # calls one at a time: how many successes so far, and stop at the third
    p, alive, third, first = F(2, 10), {0: F(1)}, {}, F(1)
    for i in range(1, 400):
        new = {}
        for k, w in alive.items():
            new[k] = new.get(k, 0) + w * (1 - p)
            if k == 2:
                third[i] = w * p
            else:
                new[k + 1] = new.get(k + 1, 0) + w * p
        alive = {k: F(w).limit_denominator(10 ** 60) for k, w in new.items()}
        if i <= 3:
            first *= 1 - p
    out["b-w4"] = [q(first), q(third[8]), sp.Integer(round(float(mean(third)), 9))]
    assert abs(float(mean(third)) - 15) < 1e-9

    d = tries(4, F(1, 6))
    out["bi-a1"] = [q(d[2]), q(mean(d))]
    fits = [(n, F(i, 100)) for n in range(1, 200) for i in range(1, 100) if n * F(i, 100) == 6 and 6 * (1 - F(i, 100)) == F(42, 10)]
    assert len(fits) == 1 and var(tries(*fits[0])) == F(42, 10)
    out["bi-a2"] = [fits[0][0], q(fits[0][1])]
    u = lambda a, b: {k: F(1, b - a + 1) for k in range(a, b + 1)}
    out["bi-a3"] = [q(mean(u(1, 9))), q(var(u(1, 9)))]
    # the four conditions, tested: is the chance of a yes on try 2 the same after a yes and after a no?
    aces = (F(3, 51), F(4, 51))
    fixed_tries, same = (True, True, False, True), (True, aces[0] == aces[1], True, True)
    out["bi-a4"] = mc.letters(*[a and b for a, b in zip(fixed_tries, same)])
    x = sp.Symbol("x")
    top = sp.solve(sp.diff(x * (1 - x), x), x)[0]
    out["bi-a5"] = [top, top * (1 - top)]
    d = tries(10, F(1, 4))
    out["bi-b1"] = [q(1 - d[0] - d[1])]
    p = next(F(i, 64) for i in range(65) if tries(3, F(i, 64)).get(0) == F(1, 64))
    out["bi-b2"] = [q(p), q(tries(3, p)[2])]
    ab = [(a, 14 - a) for a in range(-40, 7) if var(u(a, 14 - a)) == 10]
    assert len(ab) == 1
    out["bi-b3"] = list(ab[0])
    a, b = R(1, 3), R(1, 4)
    k = sp.Symbol("k", integer=True, positive=True)
    quiet = (1 - a) * (1 - b)
    out["bi-b4"] = [sp.summation(k * quiet ** (k - 1) * (1 - quiet), (k, 1, sp.oo)), sp.summation(quiet ** (k - 1) * a * b, (k, 1, sp.oo))]
    p, n, m = F(3, 10), 3, 4
    dx, dy = tries(n, p), tries(m, p)
    mix = lambda f: {v: sum(w1 * w2 for i, w1 in dx.items() for j, w2 in dy.items() if f(i, j) == v) for v in {f(i, j) for i in dx for j in dy}}
    flip = {n - i: w for i, w in dx.items()}
    twice = {2 * i: w for i, w in dx.items()}
    out["bi-b5"] = mc.letters(mix(lambda i, j: i + j) == tries(n + m, p), flip == tries(n, 1 - p), twice == tries(2 * n, p), min(mix(lambda i, j: i - j)) >= 0)
    # four parts from the box in order: how many faulty, and which draw was which
    def draws(box, left, n, got=()):
        if n == 0:
            yield got, F(1)
            return
        for bad, share in ((1, F(left, box)), (0, F(box - left, box))):
            if share:
                for g, w in draws(box - 1, left - bad, n - 1, got + (bad,)):
                    yield g, w * share
    box = list(draws(20, 5, 4))
    X = {}
    for g, w in box:
        X[sum(g)] = X.get(sum(g), 0) + w
    P = lambda f: sum(w for g, w in box if f(g))
    out["bi-b6"] = mc.letters(mean(X) == 1, var(X) < F(3, 4), P(lambda g: g[2]) == F(1, 4), P(lambda g: g[0] and g[2]) == P(lambda g: g[0]) * P(lambda g: g[2]))
    claims = []
    for p in (F(1, 10), F(1, 2), F(4, 5)):
        g = lambda i: (1 - p) ** (i - 1) * p
        beyond = lambda n: 1 - sum(g(i) for i in range(1, n + 1))
        low = lambda i: beyond(i - 1) ** 2 - beyond(i) ** 2     # the smaller of two is exactly i
        claims.append((all(beyond(m + n) == beyond(m) * beyond(n) for m in range(5) for n in range(5)), all(g(1) >= g(i) for i in range(2, 30)),
                       abs(float(sum(g(i) for i in range(2, 400, 2)) - sum(g(i) for i in range(1, 400, 2)))) < 1e-9, all(low(i + 1) * low(1) == low(i) * low(2) for i in range(1, 12))))
    out["bi-b7"] = mc.letters(*[all(c) for c in zip(*claims)])
    d = tries(5, F(3, 10))
    out["bi-c1"] = [q(d[0] + d[2] + d[4])]
    # the series, game by game
    live, win, seven = {(0, 0): F(1)}, F(0), F(0)
    for g in range(1, 8):
        if g == 7:
            seven = sum(live.values())
        new = {}
        for (i, j), w in live.items():
            for (s, t), pr in (((i + 1, j), F(6, 10)), ((i, j + 1), F(4, 10))):
                if s == 4:
                    win += w * pr
                elif t < 4:
                    new[s, t] = new.get((s, t), 0) + w * pr
        live = new
    out["bi-c2"] = [q(seven), q(win)]
    out["bi-c3"] = [q(mean(tries(10, F(4, 10)), lambda v: v * (v - 1))), q(mean(tries(3, F(1, 2)), lambda v: F(1, v + 1)))]
    miss = R(2, 3)
    shots = lambda i: miss ** (i - 1) * R(1, 3)
    ana = sp.summation(shots(2 * k - 1), (k, 1, sp.oo))
    out["bi-c4"] = [ana, sp.simplify(sp.summation((2 * k - 1) * shots(2 * k - 1), (k, 1, sp.oo)) / ana)]
    return out
