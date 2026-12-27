"""Answers for search-and-reasoning/greedy-and-a-star. Graphs and guesses are read from the page and searched with scripts/search_graph.py;
the best cost is always compared with a list of all ways. The lab's map is searched again here, from its constants."""
import heapq
import random
import re
from fractions import Fraction as F
from itertools import product

import math_cases as mc
import search_graph as sg

MOD, PAGE = "src/content/search/astar.tsx", "src/app/learn/search-and-reasoning/greedy-and-a-star/page.tsx"
q = mc.q
rnd = random.Random(3)


def named(path, name):
    return {k: F(v) for k, v in re.findall(r"(\w): (\d+)", re.search(name + r": Record<string, number> = \{([^}]*)\}", (mc.ROOT / path).read_text(encoding="utf-8"))[1])}


def deepen(kids, f, start, goal):
    "iterative deepening on f. kids(state) and f(path). Returns (limits, states taken in all rounds)"
    limits, taken = [f([start])], []
    while True:
        above, n = [], 0

        def go(path):
            nonlocal n
            if f(path) > limits[-1]:
                above.append(f(path))
                return False
            n += 1
            return path[-1] == goal or any(go(path + [k]) for k in kids(path[-1]) if k not in path)
        found = go([start])
        taken.append(n)
        if found:
            return limits, taken
        limits.append(min(above))


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    best = lambda g: min(sg.cost(g, p) for p in sg.all_paths(g, "S", "G"))

    # --- the text: random graphs. Never too high and opened again: always the best. States below C* are always taken ---
    for _ in range(400):
        V = "SABCDG"
        g = {u: {} for u in V}
        for u, v in rnd.sample([(u, v) for u in V for v in V if u != v], 11):
            g[u][v] = F(rnd.randint(1, 9))
        if not sg.all_paths(g, "S", "G"):
            continue
        d = sg.to_goal(g, "G")
        h = {v: F(rnd.randint(0, int(d[v]))) if v in d else F(rnd.randint(0, 9)) for v in V}
        a = sg.astar(g, h, "S", "G", reopen=True)
        assert a[2] == best(g)
        assert sg.astar(g, dict.fromkeys(V, F(0)), "S", "G")[0] == sg.ucs(g, "S", "G")[0]
        if sg.consistent(g, h, "G"):
            once, gs, C = sg.astar(g, h, "S", "G"), sg.cheapest(g, "S"), best(g)
            assert once[2] == C and len(set(a[0])) == len(a[0]) and {v for v in gs if gs[v] + h[v] < C} <= set(once[0]) and all(gs[v] + h[v] <= C for v in once[0])

    # --- the lab ---
    src = (mc.ROOT / "src/components/labs/SearchDialLab.tsx").read_text(encoding="utf-8")
    W, H = (int(re.search(rf"{k} = (\d+)", src)[1]) for k in ("COLS", "ROWS"))
    walls = {tuple(map(int, c)) for c in re.findall(r'"(\d+),(\d+)"', re.search(r"WALLS = \[(.*?)\]", src)[1])}
    S, G = [tuple(map(int, re.search(rf"{k}: Cell = \[(\d+), (\d+)\]", src).groups())) for k in ("START", "GOAL")]
    man = lambda a, b: abs(a[0] - b[0]) + abs(a[1] - b[1])

    def field(w, walls, S=S, G=G, W=W, H=H, tie=lambda c: (man(c, G), c)):
        best, done, heap = {S: 0}, [], [(w * man(S, G), tie(S), S)]
        while heap:
            _, _, c = heapq.heappop(heap)
            if c in done:
                continue
            done.append(c)
            if c == G:
                return len(done), best[c]
            for dx, dy in ((1, 0), (0, 1), (-1, 0), (0, -1)):
                n = (c[0] + dx, c[1] + dy)
                if 0 <= n[0] < W and 0 <= n[1] < H and n not in walls and n not in done and best[c] + 1 < best.get(n, 10 ** 6):
                    best[n] = best[c] + 1
                    heapq.heappush(heap, (best[n] + w * man(n, G), tie(n), n))
    dial = {w: field(w, walls) for w in (0, .5, 1, 1.5, 2, 3, 4)}
    assert dial[0] == (69, 12) and dial[1] == (33, 12) and dial[2] == (28, 14) and dial[3] == (23, 16) and field(1, set()) == (9, 8)

    # --- worked examples ---
    g = sg.parse(re.search(r'const G1 = "([^"]+)"', page)[1])
    h = named(PAGE, "HW")
    gr, a = sg.greedy(g, h, "S", "G"), sg.astar(g, h, "S", "G")
    log = []
    sg.astar(g, h, "S", "G", watch=log)
    assert "".join(gr[1]) == "SCEG" and "".join(a[0]) == "SACBEG" and "".join(a[1]) == "SBEG" and sg.consistent(g, h, "G")
    assert [{v: int(c + h[v]) for v, c in x.items()} for x in log[:4]] == [{"A": 11, "B": 13, "C": 12}, {"B": 13, "C": 12, "D": 15}, {"B": 13, "D": 15, "E": 15}, {"D": 15, "E": 13}]
    assert sorted(int(sg.cost(g, p)) for p in sg.all_paths(g, "S", "G")) == [13, 15, 15, 17]
    out["a-w1"] = [q(gr[2]), q(len(gr[0])), q(a[2]), q(len(a[0]))]
    cell = eval(re.search(r"edges = (\{.*?\})\nh = ", page, re.S)[1])
    assert cell == {u: {v: int(c) for v, c in vs.items()} for u, vs in g.items()} and eval(re.search(r"\nh = (\{.*\})", page)[1]) == h
    # w2: a graph with exactly these counts: a star of 80 leaves cheaper than the goal, with chosen guesses
    star = {"S": {"G": F(40), **{f"x{i:02}": F(39) for i in range(80)}}, "G": {}, **{f"x{i:02}": {} for i in range(80)}}
    res = [len(sg.ucs(star, "S", "G")[0])]
    for low in (45, 30):                                        # S itself is one of the states below 40
        guess = {"S": F(0), "G": F(0), **{f"x{i:02}": F(0 if i < low else 5) for i in range(80)}}
        res.append(len(sg.astar(star, guess, "S", "G")[0]))
    out["a-w2"] = [q(res[0] - 1), q(res[1] - 1), q(res[2] - 1)]
    g3, h3 = sg.graph(PAGE, "n={3}"), named(PAGE, "H3")
    x, y = sg.astar(g3, h3, "S", "G"), sg.astar(g3, h3, "S", "G", reopen=True)
    assert "".join(y[0]) == "SBABG" and sg.admissible(g3, h3, "G") and not sg.consistent(g3, h3, "G")
    out["a-w3"] = [q(x[2]), q(y[2])]
    lim, n = deepen(lambda s: sorted(g[s]), lambda p: sg.cost(g, p) + h[p[-1]], "S", "G")
    assert n == [2, 3, 5]
    out["a-w4"] = [*map(q, lim), q(sum(n))]

    # --- band 1 ---
    wait = {"A": (4, 7), "B": (6, 4), "C": (3, 9)}
    f = {k: sum(v) for k, v in wait.items()}
    assert min(f, key=f.get) == min(wait, key=lambda k: wait[k][1]) == "B" and min(wait, key=lambda k: wait[k][0]) == "C"
    out["as-a1"] = [q(f[k]) for k in "ABC"]
    g, h = sg.graph(MOD, 'id: "as-a2"'), named(MOD, "HA2")
    out["as-a2"] = [q(sg.greedy(g, h, "S", "G")[2]), q(sg.astar(g, h, "S", "G")[2])]
    log = []
    sg.astar(g, h, "S", "G", watch=log)
    assert next(int(x["G"]) for x in log if "G" in x) == 10
    out["as-a3"] = mc.letters(True, False, False, True)                                     # A was tried above, C is refuted by a2
    out["as-a4"] = [q(man((2, 3), (7, 1))), q(4 + man((2, 3), (7, 1)))]
    trap = sg.parse("S>A:1 S>G:3 A>B:1 B>C:1 C>D:1")
    ht = {"S": F(3), "A": F(1), "B": F(1), "C": F(1), "D": F(1), "G": F(2)}
    ex = sg.parse("S>A:10 S>B:2 A>G:1 B>G:5")
    he = sg.to_goal(ex, "G")
    assert (sg.greedy(ex, he, "S", "G")[2], sg.astar(ex, he, "S", "G")[2]) == (11, 7)
    long = sg.greedy(trap, {**ht, "G": F(2)}, "S", "G")
    cheap = sg.parse("S>A:5 S>G:3 A>B:1 B>C:1 C>D:1")
    out["as-a5"] = mc.letters(sg.greedy(ex, he, "S", "G")[2] > best(ex), True, len(sg.greedy(cheap, ht, "S", "G")[0]) <= len(sg.ucs(cheap, "S", "G")[0]), sg.greedy(ex, he, "S", "G")[2] == best(ex))
    assert long

    # --- band 2 ---
    g, h = sg.graph(MOD, 'id: "as-b1"'), named(MOD, "HB1")
    a, u, gr = sg.astar(g, h, "S", "G"), sg.ucs(g, "S", "G"), sg.greedy(g, h, "S", "G")
    assert sg.consistent(g, h, "G") and "".join(a[0]) == "SADBG" and "".join(u[0]) == "SADBCEFG" and "".join(gr[1]) == "SBDG" and a[2] == best(g)
    d = sg.cheapest(g, "S")
    assert (d["C"], d["E"], d["F"]) == (4, 4, 6)
    out["as-b1"] = [q(len(a[0])), q(a[2]), q(len(u[0])), q(gr[2])]
    fs = {"S": 8, "A": 9, "B": 10, "C": 12, "D": 12, "E": 14}
    out["as-b2"] = [q(sum(v < 12 for v in fs.values())), q(sum(v <= 12 for v in fs.values()))]
    out["as-b3"] = mc.letters((9 + 5) - (7 + 5) == 2, False, True, True)                    # the last one was tried above
    t = {"S": "AB", "A": "EK", "B": "CD", "D": "FG"}
    assert 'TreeDraw t="S(A(E,K),B(C,D(F,G)))"' in (mc.ROOT / MOD).read_text(encoding="utf-8")
    fb = named(MOD, "FB4")
    lim, n = deepen(lambda s: t.get(s, ""), lambda p: fb[p[-1]], "S", "G")
    out["as-b4"] = [*map(q, lim[:3]), q(len(lim))]
    assert lim[3] == fb["G"] and n[:3] == [2, 4, 6]
    w = next(F(k, 100) for k in range(1, 500) if 4 + 7 * F(k, 100) == 9 + 3 * F(k, 100))
    out["as-b5"] = [q(w), q(4 + 7 * w)]
    hill = [int(v) for v in re.search(r"HILL = \[([^\]]+)\]", (mc.ROOT / MOD).read_text(encoding="utf-8"))[1].split(",")]

    def climb(i):
        while True:
            j = max((k for k in (i - 1, i + 1) if 0 <= k < len(hill)), key=lambda k: hill[k])
            if hill[j] <= hill[i]:
                return i
            i = j
    tops = [climb(i) for i in range(10)]
    out["as-b6"] = mc.letters(True, len(set(tops)) > 1, True, False)
    out["as-b7"] = [q(tops[1] + 1), q(sum(hill[t] == max(hill) for t in tops))]
    g, h = sg.graph(MOD, 'id: "as-b8"'), named(MOD, "HB8")
    x, y = sg.astar(g, h, "S", "G"), sg.astar(g, h, "S", "G", reopen=True)
    assert "".join(y[0]) == "SCACDG" and sg.admissible(g, h, "G") and y[2] == best(g)
    out["as-b8"] = [q(x[2]), q(y[2]), q(len(y[0]))]

    # --- band 3 ---
    for _ in range(100):                                        # raising every guess by 5 changes nothing
        g = {u: {} for u in "SABCDG"}
        for u, v in rnd.sample([(u, v) for u in g for v in g if u != v], 11):
            g[u][v] = F(rnd.randint(1, 9))
        h = {v: F(rnd.randint(0, 8)) for v in g}
        a, b = sg.astar(g, h, "S", "G"), sg.astar(g, {v: c + 5 for v, c in h.items()}, "S", "G")
        assert a == b
    out["as-c1"] = [q(9), q(14)]
    sizes = [field(1, set(), (0, 0), (3, 3), 20, 20, tie) [0] for tie in (lambda c: (man(c, (3, 3)), c), lambda c: (-man(c, (3, 3)), c), lambda c: (c == (3, 3), c))]
    big = [field(1, set(), (0, 0), (9, 9), 10, 10, tie)[0] for tie in (lambda c: (man(c, (9, 9)), c), lambda c: (c == (9, 9), c))]
    out["as-c2"] = [q(min(sizes)), q(max(sizes))]
    assert big == [19, 100]
    line = {i: [i + 1] for i in range(6)}
    rounds = deepen(lambda s: line.get(s, []), lambda p: F(3 * (len(p) - 1), 2), 0, 6)[0]
    out["as-c3"] = mc.letters(True, True, rounds[0] == 0, len(rounds) == 1)
    # sliding puzzle: h changes by exactly 1 with every move
    h8 = lambda s: sum(abs(i % 3 - (v - 1) % 3) + abs(i // 3 - (v - 1) // 3) for i, v in enumerate(s) if v)
    s = [1, 2, 3, 4, 5, 6, 7, 8, 0]
    fs = set()
    for k in range(3000):
        z = s.index(0)
        n = rnd.choice([z + dx for dx, ok in ((-1, z % 3), (1, z % 3 < 2), (-3, z > 2), (3, z < 6)) if ok])
        t = s[:]
        t[z], t[n] = t[n], 0
        assert abs(h8(t) - h8(s)) == 1
        fs.add(1 + h8(t) - h8(s))
        s = t
    assert fs == {0, 2}
    lims = list(range(14, 21, 2))
    out["as-c4"] = [q(len(lims)), q(lims[1])]
    return out
