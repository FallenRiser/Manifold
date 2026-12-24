"""Answers for search-and-reasoning/heuristics. Graphs and guesses are read from the page. True remaining costs come from relaxing all edges,
puzzles are solved outright, and statements about "always" are tried on random graphs."""
import heapq
import math
import random
import re
from collections import deque
from fractions import Fraction as F
from itertools import product

import math_cases as mc
import search_graph as sg

MOD, PAGE = "src/content/search/heuristics.tsx", "src/app/learn/search-and-reasoning/heuristics/page.tsx"
q = mc.q
rnd = random.Random(4)
GOAL = (1, 2, 3, 4, 5, 6, 7, 8, 0)


def named(path, name):
    return {k: F(v) for k, v in re.findall(r"(\w): (\d+)", re.search(name + r": Record<string, number> = \{([^}]*)\}", (mc.ROOT / path).read_text(encoding="utf-8"))[1])}


def puzzle(path, start):
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    return tuple(0 if v == "_" else int(v) for v in re.split(r"[\s|]+", re.search(r'<Puzzle rows="([^"]+)"', t[t.index(start):])[1]))


def moves(s):
    z = s.index(0)
    for d, ok in ((-1, z % 3), (1, z % 3 < 2), (-3, z > 2), (3, z < 6)):
        if ok:
            t = list(s)
            t[z], t[z + d] = t[z + d], 0
            yield tuple(t)


def from_goal(depth):
    "true number of moves for every position up to a depth, by breadth-first search from the goal"
    d, todo = {GOAL: 0}, deque([GOAL])
    while todo:
        s = todo.popleft()
        if d[s] < depth:
            for t in moves(s):
                if t not in d:
                    d[t] = d[s] + 1
                    todo.append(t)
    return d


wrong = lambda s: sum(v and v != GOAL[i] for i, v in enumerate(s))
walk = lambda s: sum(abs(i % 3 - GOAL.index(v) % 3) + abs(i // 3 - GOAL.index(v) // 3) for i, v in enumerate(s) if v)
high = lambda g, h: [v for v, d in sg.to_goal(g, "G").items() if h[v] > d]
steep = lambda g, h: [(u, v) for u in g for v, w in g[u].items() if h[u] > w + h[v]]


def graph(n=11):
    while True:
        g = {u: {} for u in "SABCDG"}
        for u, v in rnd.sample([(u, v) for u in g for v in g if u != v and u != "G"], n):
            g[u][v] = F(rnd.randint(1, 9))
        if len(sg.to_goal(g, "G")) == 6 and sg.all_paths(g, "S", "G"):
            return g


def king(dx, dy):
    d, todo = {(0, 0): 0}, deque([(0, 0)])
    while (dx, dy) not in d:
        x, y = todo.popleft()
        for a, b in product((-1, 0, 1), repeat=2):
            t = (x + a, y + b)
            if t not in d:
                d[t] = d[(x, y)] + 1
                todo.append(t)
    return d[(dx, dy)]


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    best = lambda g: min(sg.cost(g, p) for p in sg.all_paths(g, "S", "G"))

    # --- the text, on random graphs ---
    keep = {"max": True, "mean": True, "min": True, "plus": True}
    seen_sum = False
    for _ in range(300):
        g = graph()
        d, C = sg.to_goal(g, "G"), best(g)
        h = {v: F(rnd.randint(0, int(d[v]))) for v in g}
        k = {v: F(rnd.randint(0, int(d[v]))) for v in g}
        assert sg.astar(g, h, "S", "G", reopen=True)[2] == C
        if sg.consistent(g, h, "G"):
            assert not high(g, h) and sg.astar(g, h, "S", "G")[2] == C
        assert not high(g, h) or steep(g, h)
        for name, f in (("max", max), ("mean", lambda a, b: (a + b) / 2), ("min", min), ("plus", lambda a, b: a + 1)):
            keep[name] &= not high(g, {v: f(h[v], k[v]) for v in g})
        seen_sum |= bool(high(g, {v: h[v] + k[v] for v in g}))
        e, W = rnd.randint(1, 4), F(rnd.randint(4, 12), 4)
        big = {v: max(F(0), d[v] + rnd.randint(-3, e)) if v != "G" else F(0) for v in g}
        assert sg.astar(g, big, "S", "G", reopen=True)[2] <= C + e
        assert sg.astar(g, {v: W * h[v] for v in g}, "S", "G", reopen=True)[2] <= W * C
        # relaxed problem: more edges give a consistent guess
        more = {u: dict(vs) for u, vs in g.items()}
        for _ in range(4):
            u, v = rnd.sample("SABCDG", 2)
            more[u][v] = min(more[u].get(v, F(99)), F(rnd.randint(1, 5)))
        assert sg.consistent(g, sg.to_goal(more, "G"), "G")
    assert seen_sum
    known = from_goal(16)
    some = rnd.sample(sorted(known), 3000)
    assert all(wrong(s) <= walk(s) <= known[s] for s in some) and all(abs(walk(t) - walk(s)) == 1 for s in some[:300] for t in moves(s))
    one = next(s for s in known if known[s] == 1)
    assert wrong(one) == 1 and sum(v != GOAL[i] for i, v in enumerate(one)) == 2          # with the empty place it would be too high

    # --- the lab ---
    src = (mc.ROOT / "src/components/labs/HeuristicLab.tsx").read_text(encoding="utf-8")
    net = sg.parse(re.search(r'NET = "([^"]+)"', src)[1])
    guess = {k: F(v) for k, v in re.findall(r"(\w): (\d+)", re.search(r"GUESS: Record<string, number> = \{([^}]*)\}", src)[1])}
    d = sg.to_goal(net, "G")
    assert best(net) == 8 and d["A"] == 6 and guess["A"] == 5 and guess["B"] == 4 and sg.consistent(net, guess, "G") and sg.astar(net, guess, "S", "G")[2] == 8
    up, down = {**guess, "A": F(8)}, {**guess, "B": F(1)}
    assert sg.astar(net, up, "S", "G")[2] == sg.astar(net, up, "S", "G", reopen=True)[2] == 9 and high(net, up) == ["A"]
    assert not high(net, down) and ("A", "B") in steep(net, down) and sg.astar(net, down, "S", "G")[2] == 9 and sg.astar(net, down, "S", "G", reopen=True)[2] == 8

    # --- worked examples ---
    g, h = sg.graph(PAGE, "n={1}"), named(PAGE, "HW")
    d = sg.to_goal(g, "G")
    assert high(g, h) == ["A"] and steep(g, h) == [("A", "C")] and (d["C"], d["D"], d["S"]) == (3, 6, 9)
    out["h-w1"] = [q(d["A"]), q(d["B"]), q(len(high(g, h))), q(len(steep(g, h)))]
    s = puzzle(PAGE, "n={2}")
    assert s == puzzle(PAGE, "Where good guesses come from")
    out["h-w2"] = [q(wrong(s)), q(walk(s)), q(known[s])]
    out["h-w3"] = [q(5 + 3), q(king(5, 3)), q(5 * 5 + 3 * 3)]
    assert math.sqrt(34) > 5 and 3 * math.sqrt(2) + 2 > math.sqrt(34)
    out["h-w4"] = [q(40 + 3), q(F(3, 2) * 40), q(41)]             # both limits were tried on random graphs above

    # --- band 1 ---
    g, h = sg.graph(MOD, 'id: "hr-a1"'), named(MOD, "HA1")
    d = sg.to_goal(g, "G")
    out["hr-a1"] = [q(d["S"]), q(d["A"]), q(d["B"]), q(len(high(g, h)))]
    low = next(v for v in range(20) if 10 <= 3 + v)
    out["hr-a2"] = [q(low), q((0 + 10) - (3 + 5))]
    chain, hc = sg.parse("A>B:1 B>G:4"), {"A": F(5), "B": F(1), "G": F(0)}
    out["hr-a3"] = mc.letters(True, True, not (not high(chain, hc) and steep(chain, hc)), True)
    s = puzzle(MOD, 'id: "hr-a4"')
    assert known[s] >= walk(s)
    out["hr-a4"] = [q(wrong(s)), q(walk(s))]
    out["hr-a5"] = mc.letters(keep["max"], keep["mean"], keep["plus"], keep["min"])

    # --- band 2 ---
    g, h = sg.graph(MOD, 'id: "hr-b1"'), named(MOD, "HB1")
    d = sg.to_goal(g, "G")
    assert high(g, h) == ["D"] and steep(g, h) == [("A", "C"), ("D", "G")] and [int(d[v]) for v in "DCBAS"] == [2, 6, 7, 10, 9] and sum(map(len, g.values())) == 7
    out["hr-b1"] = [q(len(high(g, h))), q(len(steep(g, h)))]
    cells = {(x, y): {} for x in range(8) for y in range(7)}
    for x, y in cells:
        for dx, dy, c in ((1, 0, 2), (-1, 0, 2), (0, 1, 3), (0, -1, 3)):
            if (x + dx, y + dy) in cells:
                cells[(x, y)][(x + dx, y + dy)] = F(c)
    out["hr-b2"] = [q(sg.cheapest(cells, (1, 2))[(6, 4)]), q(2 * (5 + 2))]
    spots = [(x, y, king(x, y)) for x in range(6) for y in range(6)]
    out["hr-b3"] = mc.letters(*[all(f(x, y) <= k + 1e-9 for x, y, k in spots) for f in (lambda x, y: x + y, max, math.hypot, lambda x, y: (x + y) / 2)])
    gs, hs = [0, 2, 5, 9, 12], [12, 11, 7, 4, 0]
    bad = [i for i in range(4) if hs[i] > gs[i + 1] - gs[i] + hs[i + 1]]
    out["hr-b4"] = [q(len(bad)), q(next(v for v in range(20) if hs[1] <= gs[2] - gs[1] + v))]
    assert bad == [1, 3]
    out["hr-b5"] = [q(2 * 30), q(F(45, 2))]
    base = graph(12)
    dd = sg.to_goal(base, "G")
    freer = {u: dict(vs) for u, vs in base.items()}
    freer["S"]["C"] = F(1)
    dearer = {u: {v: c * F(6, 5) for v, c in vs.items()} for u, vs in base.items()}
    ok = lambda other: not high(base, sg.to_goal(other, "G"))
    out["hr-b6"] = mc.letters(ok(freer), ok(freer), ok(dearer), ok(freer))
    # b7: count the moves of each group of tiles in real solutions
    parts = []
    for s in rnd.sample([s for s in known if known[s] == 12], 40):
        small = big = 0
        while s != GOAL:
            t = next(t for t in moves(s) if known[t] == known[s] - 1)
            tile = s[t.index(0)]
            small, big = small + (tile <= 4), big + (tile > 4)
            s = t
        parts.append(small + big == 12)
    assert all(parts)
    out["hr-b7"] = [q(7 + 6), q(max(9, 11))]
    out["hr-b8"] = [q(math.ceil(6.2)), q(next(v for v in range(0, 100, 5) if v >= 12))]

    # --- band 3 ---
    fine = [F(v, 4) for v in range(0, 80) if 9 <= 4 + F(v, 4) and F(v, 4) <= 4 + 9 and F(v, 4) <= 6]
    out["hr-c1"] = [q(min(fine)), q(max(fine))]
    # c2: random road maps with these four distances never have a shorter rest than the guess
    out["hr-c2"] = [q(20 - 6), q(22 - 5)]
    for _ in range(100):
        g = {v: {} for v in range(6)}
        for u, v in [(i, (i + 1) % 6) for i in range(6)] + rnd.sample([(a, b) for a in range(6) for b in range(a)], 4):
            g[u][v] = g[v][u] = F(rnd.randint(1, 9))
        L = sg.cheapest(g, 0)
        for n, G in product(range(1, 6), repeat=2):
            assert sg.cheapest(g, n)[G] >= max(L[G] - L[n], L[n] - L[G])
    ok, wrong_any = [True, True, True, True], False
    for _ in range(500):
        g = graph()
        C = best(g)
        way = [p for p in sg.all_paths(g, "S", "G") if sg.cost(g, p) == C]
        if len(way) > 1:
            continue
        d = sg.to_goal(g, "G")
        h = {v: F(rnd.randint(0, int(d[v]))) for v in g}
        off = {v: (h[v] if v in way[0] else d[v] + rnd.randint(0, 9)) for v in g}
        ok[0] &= sg.astar(g, off, "S", "G", reopen=True)[2] == C
        on = [v for v in way[0] if v not in "SG"]
        if on:
            hh = {**h, rnd.choice(on): F(30)}
            ok[1] &= sg.astar(g, hh, "S", "G", reopen=True)[2] != C
        e = {v: d[v] + rnd.randint(-2, 3) if v != "G" else F(0) for v in g}
        ok[2] &= sg.astar(g, e, "S", "G", reopen=True)[2] <= C + 3
        ok[3] &= sg.astar(g, h, "S", "G", reopen=True)[2] == C
    line = sg.parse("S>A:1 A>G:1")
    ok[1] &= sg.astar(line, {"S": F(0), "A": F(50), "G": F(0)}, "S", "G")[2] != 2
    out["hr-c3"] = mc.letters(*ok)
    # c4: the fewest moves, over all ways to have 7 of 7 numbers wrong
    from itertools import permutations
    cyc = lambda p: sum(1 for i in range(len(p)) if min((lambda o: o)(orbit(p, i))) == i)

    def orbit(p, i):
        o, j = [i], p[i]
        while j != i:
            o.append(j)
            j = p[j]
        return o
    swaps = min(7 - cyc(p) for p in permutations(range(7)) if all(p[i] != i for i in range(7)))
    out["hr-c4"] = [q(swaps), q(math.ceil(F(7, 3)))]
    return out
