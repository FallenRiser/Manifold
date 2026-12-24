"""Answers for search-and-reasoning/uniform-cost-and-deepening. Graphs are read from the page. Cheapest ways are found by listing all ways,
rounds of iterative deepening by really running them on a tree."""
import math
import random
import re
from fractions import Fraction as F

import math_cases as mc
import search_graph as sg

MOD, PAGE = "src/content/search/uniformCost.tsx", "src/app/learn/search-and-reasoning/uniform-cost-and-deepening/page.tsx"
q = mc.q
rnd = random.Random(2)
ways = lambda g, s="S", t="G": sorted((sg.cost(g, p), p) for p in sg.all_paths(g, s, t))


def limited(kids, goal, limit):
    "depth-first search with a limit: (nodes taken, found)"
    taken, waiting = 0, [((), 0)]
    while waiting:
        n, d = waiting.pop()
        taken += 1
        if n == goal:
            return taken, True
        if d < limit:
            waiting += [(n + (k,), d + 1) for k in reversed(range(kids))]
    return taken, False


def deepening(b, goal):
    total = 0
    for limit in range(10 ** 4):
        n, found = limited(b, goal, limit)
        total += n
        if found:
            return total, limit


full = lambda b, d: sum(b ** k for k in range(d + 1))


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text and the lab ---
    assert sum((6 - k) * 10 ** k for k in range(6)) == 123456 == sum(full(10, l) for l in range(6)) and full(10, 5) == 111111 and 5 * 9 + 1 == 46
    for b in (2, 3, 5, 10):                                     # the factor gets close to b / (b - 1)
        d = {2: 14, 3: 9, 5: 6, 10: 4}[b]
        f = sum(full(b, l) for l in range(d + 1)) / full(b, d)
        assert f < b / (b - 1) and b / (b - 1) - f < .01
    src = (mc.ROOT / "src/components/labs/DeepeningLab.tsx").read_text(encoding="utf-8")
    names = "ABCDEFGHIJKLMNO"
    where = {n: tuple(int(c) for c in bin(i + 1)[3:]) for i, n in enumerate(names)}
    kids = {k: re.findall(r'"(\w)"', v) for k, v in re.findall(r'(\w): \[("[^\]]+")\]', re.search(r"KIDS.*?= \{(.*?)\};", src)[1])}
    assert all(where[c] == where[p] + (i,) for p, cs in kids.items() for i, c in enumerate(cs)) and len(kids) == 7
    assert deepening(2, where["O"]) == (26, 3) and full(2, 3) == 15 and [full(2, l) for l in range(4)] == [1, 3, 7, 15]
    for n in names:
        assert deepening(2, where[n])[1] == len(where[n])
    for _ in range(150):                                        # uniform cost search against all ways, on random graphs
        V = "SABCDG"
        g = {u: {} for u in V}
        for u, v in rnd.sample([(u, v) for u in V for v in V if u != v], 10):
            g[u][v] = F(rnd.randint(0, 9))
        w, r = ways(g), sg.ucs(g, "S", "G")
        assert bool(w) == bool(r)
        if r:
            d = sg.cheapest(g, "S")
            assert r[2] == w[0][0] and [d[v] for v in r[0]] == sorted(d[v] for v in r[0]) and {v for v in d if d[v] < d["G"]} <= set(r[0])

    # --- worked examples ---
    g = sg.graph(PAGE, "n={1}")
    log = []
    r = sg.ucs(g, "S", "G", watch=log)
    assert "".join(r[0]) == "SABCG" and "".join(r[1]) == "SABCG" and {k: int(v) for k, v in log[1].items()} == {"B": 3, "C": 7, "G": 10} and log[3] == {"G": 8, "D": 9}
    out["u-w1"] = [q(next(x["G"] for x in log if "G" in x)), q(r[2]), q(len(r[0]))]
    cell = eval(re.search(r"edges = (\{.*\})\n", page)[1])
    assert cell == {u: {v: int(c) for v, c in vs.items()} for u, vs in g.items()}
    out["u-w2"] = [q(deepening(3, (2, 2, 2))[0]), q(full(3, 3))]
    out["u-w3"] = [q(2 * full(10, 3)), q(full(10, 6))]
    fee = lambda f: (3 * (2 + f), 7 + f)
    out["u-w4"] = [q(v) for f in (0, 1) for v in fee(f)]
    assert fee(F(1, 2))[0] == fee(F(1, 2))[1]

    # --- band 1 ---
    g = sg.graph(MOD, 'id: "uc-a1"')
    out["uc-a1"] = [q(sg.ucs(g, "S", "G")[2]), q(sg.bfs(g, "S", "G")[2])]
    log = []
    sg.ucs(g, "S", "G", watch=log)
    assert log[0]["G"] == 10 and len(ways(g)) == 2
    out["uc-a2"] = [q(deepening(2, (1,) * 4)[0]), q(full(2, 4))]
    ok = [True, True, False, True]                               # C fails on a1, the rest is tried on random graphs above
    for _ in range(60):
        g = {u: {} for u in "SABCDG"}
        for u, v in rnd.sample([(u, v) for u in g for v in g if u != v], 10):
            g[u][v] = F(4)
        r, b = sg.ucs(g, "S", "G"), sg.bfs(g, "S", "G")
        if r:
            d = sg.cheapest(g, "S")
            ok[0] &= [d[v] for v in r[0]] == [d[v] for v in b[0][:len(r[0])]] or len(r[1]) == len(b[1])
    out["uc-a3"] = mc.letters(*ok)
    out["uc-a4"] = [q(limited(2, (0, 0, 0, 0), 3)[0]), q(limited(2, (1,), 5)[0])]
    assert not limited(2, (0, 0, 0, 0), 3)[1]
    r = [deepening(b, (b - 1,) * d)[0] / full(b, d) for b, d in ((2, 8), (3, 6), (5, 4), (10, 4))]
    last = [full(b, d) / deepening(b, (b - 1,) * d)[0] for b, d in ((2, 8), (3, 6), (5, 4))]
    out["uc-a5"] = mc.letters(True, all(deepening(3, g)[1] == len(g) for g in ((), (2,), (0, 1), (2, 2, 0))), all(x > d / 2 for x, d in zip(r, (8, 6, 4, 4))), all(x > .5 for x in last))
    assert r[0] < 2.01 and abs(r[3] - 1.11) < .01

    # --- band 2 ---
    g = sg.graph(MOD, 'id: "uc-b1"')
    r, b = sg.ucs(g, "S", "G"), sg.bfs(g, "S", "G")
    d = sg.cheapest(g, "S")
    assert "".join(r[0]) == "SABCDEG" and "".join(r[1]) == "SBDEG" and "".join(b[1]) == "SACG" and [int(d[v]) for v in r[0]] == [0, 2, 5, 6, 6, 7, 9]
    out["uc-b1"] = [q(len(r[0])), q(r[2]), q(b[2])]
    out["uc-b2"] = [q(2 * full(4, 4)), q(full(4, 8))]
    ok = [False, True, False, False]
    for n in range(300):
        g = {u: {} for u in "SABCDG"} if n else sg.parse("S>A:2 A>B:2 B>G:2 S>G:7")          # the solution's own example first
        for u, v in rnd.sample([(u, v) for u in g for v in g if u != v], 11 if n else 0):
            g[u][v] = F(rnd.randint(1, 9))
        if not ways(g):
            continue
        plus, times = [{u: {v: f(c) for v, c in vs.items()} for u, vs in g.items()} for f in (lambda c: c + 1, lambda c: 3 * c)]
        best = lambda h: {tuple(p) for c, p in ways(h) if c == ways(h)[0][0]}
        ok[0] |= not best(g) & best(plus)
        ok[1] &= best(g) == best(times)
        ok[2] |= sg.bfs(g, "S", "G")[1] != sg.bfs(plus, "S", "G")[1]
        ok[3] |= sg.ucs(g, "S", "G")[0] != sg.ucs(plus, "S", "G")[0]
    out["uc-b3"] = mc.letters(*ok)
    out["uc-b4"] = [q(deepening(10, (9, 9, 9))[0]), q(full(10, 3))]
    assert 3 * 9 + 1 == 28
    D = {"S": 0, "A": 2, "B": 3, "C": 5, "D": 6, "F": 9, "G": 8, "H": 8}
    order = sorted(D, key=lambda v: (D[v], v))
    out["uc-b5"] = [q(order.index("G") + 1), q(sum(v <= D["G"] for v in D.values()))]
    # b6: a chain of 3 steps, one end against both ends with whole levels; and a goal with many ways in
    one, both = 4, 2 * 2
    fan = sg.parse("S>A A>G " + " ".join(f"X{i}>G" for i in range(9)))
    back = len(sg.cheapest(sg.turned(fan), "G"))
    out["uc-b6"] = mc.letters(True, True, True, not (both >= one and back > len(sg.cheapest(fan, "S"))))
    g = sg.parse("S>A:3 S>B:1 B>G:6 A>G:2")
    text = (mc.ROOT / MOD).read_text(encoding="utf-8")
    assert "S to A with the cost 3, S to B with 1, B to G with 6 and A to G with 2" in text
    long, extra = {}, 0
    for u, vs in g.items():
        long.setdefault(u, {})
        for v, c in vs.items():
            chain = [u, *(f"{u}{v}{i}" for i in range(int(c) - 1)), v]
            extra += int(c) - 1
            for a, b in zip(chain, chain[1:]):
                long.setdefault(a, {})[b] = F(1)
                long.setdefault(b, {})
    out["uc-b7"] = [q(extra), q(len(sg.bfs(long, "S", "G")[1]) - 1)]
    assert len(long) == 4 + extra
    out["uc-b8"] = [q(deepening(1, (0,) * 99)[0]), q(100)]

    # --- band 3 ---
    g = sg.parse("S>A:2 S>B:5 B>A:-4 A>G:1")
    out["uc-c1"] = [q(sg.ucs(g, "S", "G")[2]), q(ways(g)[0][0])]
    up = {u: {v: c + 4 for v, c in vs.items()} for u, vs in g.items()}
    assert [int(c) for c, _ in ways(up)] == [11, 14]
    g = sg.graph(MOD, 'id: "uc-c2"')
    via = min(sg.cheapest(g, "S")["D"] + sg.cheapest(g, "D")["G"] for _ in "x")
    assert via == min(c for c, p in ways(g) if "D" in p) and "".join(ways(g)[0][1]) == "SBACEG"
    d = sg.cheapest(g, "S")
    assert {k: int(v) for k, v in d.items()} == {"S": 0, "B": 2, "A": 3, "C": 8, "D": 10, "E": 11, "G": 12}
    out["uc-c2"] = [q(ways(g)[0][0]), q(via)]
    # c3: two goals, one at depth 5 on the right and one at depth 8 on the left; the limit doubles
    goals = {(2,) * 5, (0,) * 8}

    def dls(limit):
        waiting, n = [()], 0
        while waiting:
            v = waiting.pop()
            n += 1
            if v in goals:
                return v, n
            if len(v) < limit:
                waiting += [v + (k,) for k in (2, 1, 0)]
        return None, n
    found, taken, rounds = None, 0, 0
    for limit in (1, 2, 4, 8, 16):
        found, n = dls(limit)
        taken, rounds = taken + n, rounds + 1
        if found:
            break
    worst = sum(full(3, l) for l in (1, 2, 4, 8)) / sum(full(3, l) for l in range(6))       # the only goal is the last node at depth 5
    out["uc-c3"] = mc.letters(found is not None, len(found) == 5, rounds < 6, worst > 5)
    p = {"S": {"G": F(7, 10), "A": F(8, 10), "B": F(9, 10)}, "A": {"G": F(9, 10)}, "B": {"C": F(9, 10)}, "C": {"G": F(9, 10)}, "G": {}}
    prod = lambda w: math.prod(p[a][b] for a, b in zip(w, w[1:]))
    best = max(sg.all_paths(p, "S", "G"), key=prod)
    assert "".join(sg.ucs({u: {v: -math.log(c) for v, c in vs.items()} for u, vs in p.items()}, "S", "G")[1]) == "".join(best)
    out["uc-c4"] = [q(prod(best)), q(len(best) - 1)]
    return out
