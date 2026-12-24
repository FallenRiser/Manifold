"""Answers for programming-and-algorithms/all-pairs-shortest-paths. Distances come from pricing every route
without repeats; the three loops are run only where the question is about them."""
import random
import re
from itertools import combinations, permutations
from math import inf

import math_cases as mc
import sympy as sp

CONTENT, PAGE = "src/content/algorithms/allPairs.tsx", mc.ALG + "all-pairs-shortest-paths/page.tsx"


def graph(s, num=int):
    g = {}
    for u, way, v, w in re.findall(r"(\d+)([->])(\d+):(-?[\d.]+)(?:@[\d.]+)?", s):
        g.setdefault(int(u), {})[int(v)] = num(w)
        g.setdefault(int(v), {})
        if way == "-":
            g[int(v)][int(u)] = num(w)
    return g


def dist(g, a, b, stops=None, join=lambda x, y: x + y, best=min, start=0):
    "the best route from a to b that repeats no node, using only the given stops"
    found = []

    def walk(u, seen, cost):
        if u == b:
            found.append(cost)
            return
        for v, w in g[u].items():
            if v not in seen and (v == b or stops is None or v in stops):
                walk(v, seen | {v}, join(cost, w))
    walk(a, {a}, start)
    return best(found) if found else inf


def loops(g, order="kij", rounds=None):
    names = sorted(g)
    d = {(i, j): 0 if i == j else g[i].get(j, inf) for i in names for j in names}
    for x in names[:rounds] if order == "kij" else names:
        for y in names:
            for z in names:
                k, i, j = (x, y, z) if order == "kij" else (z, x, y)
                d[i, j] = min(d[i, j], d[i, k] + d[k, j])
    return d


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    g1, g4 = graph(w["gW1"]), graph(w["gW4"])
    out = {"f-w1": [dist(g1, 4, 3), dist(g1, 3, 2), dist(g1, 2, 1)],
           "f-w2": [dist(g1, 1, 4, stops={1, 2}), dist(g1, 1, 4)], "f-w3": mc.ints(mc.run(w["w3"]))}
    assert loops(g1, rounds=2)[1, 4] == dist(g1, 1, 4, stops={1, 2})
    worst = {a: max(dist(g4, a, b) for b in g4 if b != a) for a in g4}
    centre = min(worst, key=worst.get)
    out["f-w4"] = [centre, worst[centre], max(worst.values())]

    out["ap-a1"] = [min(12, 5 + 4), min(12, 5 + 8)]
    out["ap-a2"] = [100 ** 3, 100 ** 2]
    rng = random.Random(5)
    some = []
    while len(some) < 60:
        h = {u: {} for u in range(5)}
        for u, v in rng.sample(list(permutations(range(5), 2)), rng.randint(5, 12)):
            h[u][v] = rng.randint(-3, 9)
        negative = any(h[u][v] + dist(h, v, u) < 0 for u in h for v in h[u])
        some.append((h, negative))
    fine = [h for h, bad in some if not bad]
    right = lambda h, order: all(loops(h, order)[a, b] == dist(h, a, b) for a in h for b in h if a != b)
    assert len(fine) > 15 and len(fine) < 60 and any(min(min(v.values(), default=0) for v in h.values()) < 0 for h in fine)
    ok = all(right(h, "kij") for h in fine)
    out["ap-a3"] = mc.letters(ok, ok, all(right(h, "ijk") for h in fine), all((min(loops(h)[v, v] for v in h) < 0) == bad for h, bad in some))
    t = [[0, 3, 5, 9], [3, 0, 2, 6], [5, 2, 0, 4], [9, 6, 4, 0]]
    far = [max(row) for row in t]
    out["ap-a4"] = [max(far), far.index(min(far)) + 1, min(far)]
    # steps for V nodes and 2V edges, for the ways that give right distances
    V, E = 10 ** 4, 2 * 10 ** 4
    ways = {"B": V * (V + E), "C": V ** 3}
    out["ap-a5"] = [sp.Symbol(min(ways, key=ways.get))]
    b1 = graph(c["gB1"])
    out["ap-b1"] = [dist(b1, 1, 5), dist(b1, 4, 3)]

    def hops(extra=()):
        h = {}
        for u, v in [(1, 2), (2, 3), (3, 4), (4, 5), (2, 6), (6, 7), (7, 5), *extra]:
            h.setdefault(u, {})[v] = 1
            h.setdefault(v, {})[u] = 1
        return dist(h, 1, 5), dist(h, 2, 5)
    assert hops() == (4, 3)
    out["ap-b2"] = mc.letters(*[hops([e]) != (4, 3) for e in ((1, 3), (3, 6), (1, 7), (4, 7))])
    out["ap-b3"] = mc.ints(mc.run(c["ap-b3"]))
    lg = lambda n: sp.log(n, 2)
    n = sp.symbols("n", positive=True)
    heap = lambda e: n * (n + e) * lg(n)
    out["ap-b4"] = mc.letters(True, True, sp.limit(heap(n) / n ** 3, n, sp.oo) == 0, sp.limit(heap(n ** 2 / 2) / n ** 3, n, sp.oo) == 0)
    old = {(1, 2): 3, (1, 3): 5, (1, 4): 9, (2, 3): 2, (2, 4): 6, (3, 4): 4}
    roads = {**old, (1, 4): 2}
    h = {u: {} for u in range(1, 5)}
    for (u, v), x in roads.items():
        h[u][v] = h[v][u] = x
    out["ap-b5"] = [dist(h, 2, 4), dist(h, 1, 3)]
    ring = [min(i, 100 - i) for i in range(100)]
    out["ap-c1"] = [max(ring), sum(ring)]
    row = {i: {i + 1: 1} if i < 10 else {} for i in range(1, 11)}
    row[1][10] = 20
    out["ap-c2"] = [loops(row, rounds=5)[1, 6], loops(row, rounds=5)[1, 10]]
    assert [loops(row, rounds=k)[1, 10] for k in range(5, 11)] == [20, 20, 20, 20, 9, 9]
    ms = ([[0, 3, 5], [3, 0, 2], [5, 2, 0]], [[0, 3, 7], [3, 0, 2], [7, 2, 0]], [[0, 4, 4], [4, 0, 4], [4, 4, 0]], [[0, 1, 2], [1, 0, 2], [2, 2, 0]])

    def possible(m):
        "every graph on three nodes with whole lengths up to 8, or no edge"
        for a, b, d in ((a, b, d) for a in range(1, 10) for b in range(1, 10) for d in range(1, 10)):
            e = {k: x for k, x in (((0, 1), a), ((0, 2), b), ((1, 2), d)) if x < 9}
            h = {u: {} for u in range(3)}
            for (u, v), x in e.items():
                h[u][v] = h[v][u] = x
            if all(dist(h, i, j) == m[i][j] for i, j in combinations(range(3), 2)):
                return True
        return False
    out["ap-c3"] = mc.letters(*map(possible, ms))
    c4 = graph(c["gC4"], lambda s: sp.Rational(s))
    chance = lambda a, b: dist(c4, a, b, join=lambda x, y: x * y, best=max, start=sp.Integer(1))
    out["ap-c4"] = [chance(1, 3), chance(1, 4)]
    return out
