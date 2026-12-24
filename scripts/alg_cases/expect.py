"""Answers for math-foundations/expectation-and-variance. Averages by listing outcomes; waits by solving the full
chain of situations with exact fractions, never by the shortcut the page teaches."""
from fractions import Fraction as F
from itertools import combinations, permutations, product

import sympy as sp

import math_cases as mc

q, R = mc.q, sp.Rational
mean = lambda p, g=lambda x: x: sum(g(x) * w for x, w in p.items())
var = lambda p: mean(p, lambda x: x * x) - mean(p) ** 2


def even(xs):
    xs = list(xs)
    return F(sum(xs), len(xs))


def wait(moves, start):
    """moves[state] = [(chance, cost, next)], next None when finished. Expected total cost from `start`."""
    states = list(moves)
    A = sp.eye(len(states))
    b = sp.zeros(len(states), 1)
    for i, s in enumerate(states):
        assert sum(m[0] for m in moves[s]) == 1
        for p, cost, to in moves[s]:
            b[i] += p * cost
            if to is not None:
                A[i, states.index(to)] -= p
    return A.LUsolve(b)[states.index(start)]


def compute():
    out = {}
    t = R(1, 3)
    both = [wait({"": [(2 * t, 1, ""), (t, 1, "R")], "R": hand}, "") for hand in
            ([(t, 1, None), (2 * t, 1, "")], [(t, 1, None), (t, 1, "R"), (t, 1, "")])]
    assert both == [12, 9]                                  # the two waits in the text and the lab
    X = {-1: F(2, 10), 0: F(1, 10), 2: F(4, 10), 5: F(3, 10)}
    out["e-w1"] = [q(mean(X)), q(mean(X, lambda x: x * x)), q(var(X))]
    # eight people one at a time: how many floors are lit so far
    lit = {0: F(1)}
    for _ in range(8):
        new = {}
        for k, p in lit.items():
            for to, w in ((k, F(k, 5)), (k + 1, F(5 - k, 5))):
                if w:
                    new[to] = new.get(to, 0) + p * w
        lit = new
    out["e-w2"] = [q(mean(lit))]
    out["e-w3"] = [wait({0: [(R(6, 10), 1, None), (R(3, 10), 4, 0), (R(1, 10), 10, 0)]}, 0)]
    out["e-w4"] = [q(even(min(d) for d in product(range(1, 7), repeat=3)))]

    X = {1: F(5, 10), 2: F(3, 10), 4: F(2, 10)}
    out["ex-a1"] = [q(mean(X)), q(var(X))]
    X = {1: F(1, 2), 5: F(1, 2)}
    assert mean(X) == 3 and var(X) == 4
    Y = {2 * x - 5: p for x, p in X.items()}
    out["ex-a2"] = [q(mean(Y)), q(mean(X, lambda x: x * x)), q(var(Y))]
    out["ex-a3"] = [q(even([500 - 5] + [50 - 5] * 4 + [-5] * 195))]
    # all joint tables on {0, 1, 3} x {0, 2} with weights in sixths
    cells = list(product((0, 1, 3), (0, 2)))
    joint = [dict(zip(cells, w)) for w in product(range(4), repeat=6) if sum(w) == 6]
    e = lambda j, g: F(sum(g(x, y) * w for (x, y), w in j.items()), 6)
    ex, ey = (lambda j: e(j, lambda x, y: x)), (lambda j: e(j, lambda x, y: y))
    out["ex-a4"] = mc.letters(all(e(j, lambda x, y: x + y) == ex(j) + ey(j) for j in joint), all(e(j, lambda x, y: x * x) == ex(j) ** 2 for j in joint),
                              all(ex(j) in (0, 1, 3) for j in joint), all(ex(j) <= ey(j) for j in joint if all(x <= y for (x, y), w in j.items() if w)))
    together, apart = {20: F(1, 20), 0: F(19, 20)}, {0: F(1)}
    for _ in range(20):
        apart = {k: apart.get(k, 0) * F(19, 20) + apart.get(k - 1, 0) * F(1, 20) for k in range(len(apart) + 1)}
    assert mean(together) == mean(apart)
    out["ex-a5"] = [q(mean(together))]

    out["ex-b1"] = [wait({k: [(R(k, 4), 1, k), (R(4 - k, 4), 1, k + 1 if k < 3 else None)] if k else [(1, 1, 1)] for k in range(4)}, 0)]
    # listed for 4 to 7 numbers, then a straight line in n carried to 10
    fixed = [even(sum(i == x for i, x in enumerate(p)) for p in permutations(range(n))) for n in range(4, 8)]
    rises = [even(sum(a < b for a, b in zip(p, p[1:])) for p in permutations(range(n))) for n in range(4, 8)]
    line = lambda v: v[-1] + 3 * (v[-1] - v[-2])
    assert len({b - a for a, b in zip(fixed, fixed[1:])}) == len({b - a for a, b in zip(rises, rises[1:])}) == 1
    out["ex-b2"] = [q(line(fixed)), q(line(rises))]
    worth = [F(0)]
    for _ in range(3):
        worth.append(even(max(F(x), worth[-1]) for x in range(1, 7)))
    out["ex-b3"] = [q(worth[2]), q(worth[3])]
    half = R(1, 2)
    walk = lambda cost, win: {i: [(half, cost, i - 1 or None), (half, cost + (win if i == 4 else 0), i + 1 if i < 4 else None)] for i in range(1, 5)}
    out["ex-b4"] = [wait(walk(0, 1), 2), wait(walk(1, 0), 2)]
    small = [{k: F(w, 6) for k, w in enumerate(ws)} for ws in product(range(7), repeat=4) if sum(ws) == 6]
    grid = [F(i, 12) for i in range(-12, 49)]
    best = lambda p, loss: min(mean(p, lambda x: loss(x - c)) for c in grid)
    out["ex-b5"] = mc.letters(all(mean(p) == sum(sum(w for x, w in p.items() if x >= k) for k in (1, 2, 3)) for p in small),
                              all(mean(p, lambda x: F(1, x + 1)) == 1 / (mean(p) + 1) for p in small),
                              all(mean(p, lambda x: (x - mean(p)) ** 2) <= best(p, lambda d: d * d) for p in small),
                              all(mean(p, lambda x: abs(x - mean(p))) <= best(p, abs) for p in small))

    six = {i: F(5, 6) ** (i - 1) * F(1, 6) for i in range(1, 400)}
    after = lambda n: sum(p for i, p in six.items() if i > n)
    out["ex-b6"] = mc.letters(abs(mean(six) - 6) < 1e-9, max(six, key=six.get) == 6, after(6) < F(1, 2),
                              abs(sum((i - 10) * p for i, p in six.items() if i > 10) / after(10) - 6) < 1e-9)
    assert next(i for i in six if 1 - after(i) >= F(1, 2)) == 4
    move = lambda p, f: {f(x): w for x, w in p.items()}
    some = [p for p in small if var(p)]
    out["ex-b7"] = mc.letters(all(var(move(p, lambda x: x + 5)) == var(p) for p in small), all(var(move(p, lambda x: -x)) == -var(p) for p in some),
                              all(var(move(p, lambda x: 2 * x)) == 2 * var(p) for p in some), all(max(p.values()) == 1 for p in small if var(p) == 0))

    # the first ace, card by card
    stay, first = F(1), F(0)
    for i in range(1, 53):
        hit = F(4, 53 - i) if 53 - i >= 4 else F(1)
        first += i * stay * min(hit, 1)
        stay *= 1 - min(hit, 1)
    out["ex-c1"] = [q(first)]
    flips = list(product("HT", repeat=12))
    out["ex-c2"] = [q(even(1 + sum(a != b for a, b in zip(f, f[1:])) for f in flips)),
                    q(even(sum(f[i:i + 3] == ("H",) * 3 for i in range(10)) for f in flips))]
    subs = [s for n in range(11) for s in combinations(range(1, 11), n)]
    out["ex-c3"] = [q(even(map(sum, subs))), q(even(max(s, default=0) for s in subs))]
    p = R(2, 3)
    out["ex-c4"] = [wait({i: [(p, 1, i + 1 if i < 2 else None), (1 - p, 1, 0)] for i in range(3)}, 0)]
    return out
