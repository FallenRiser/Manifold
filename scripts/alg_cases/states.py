"""Answers for search-and-reasoning (states and uninformed search). Graphs and trees are read from the page, and every count is a count of
what a search really does, on real trees and puzzles."""
import re
from collections import deque
from itertools import product

import math_cases as mc
import search_graph as sg

MOD, PAGE = "src/content/search/states.tsx", "src/app/learn/search-and-reasoning/page.tsx"
q = mc.q


def levels(start, nexts, limit=10 ** 6):
    "distance of everything that can be reached"
    d, todo = {start: 0}, deque([start])
    while todo:
        s = todo.popleft()
        for t in nexts(s):
            if t not in d and len(d) < limit:
                d[t] = d[s] + 1
                todo.append(t)
    return d


def jugs(a, b):
    def nexts(s):
        x, y = s
        p, r = min(x, b - y), min(y, a - x)
        return {(a, y), (x, b), (0, y), (x, 0), (x - p, y + p), (x + r, y - r)} - {s}
    return levels((0, 0), nexts)


def tree(text):
    "children of every node of 'A(B(D,E),C)', in order"
    kids, i = {}, 0

    def node():
        nonlocal i
        m = re.match(r"\w+", text[i:])
        if not m:
            return None
        name = m[0]
        i += len(name)
        kids[name] = []
        if i < len(text) and text[i] == "(":
            while text[i] != ")":
                i += 1
                c = node()
                if c:
                    kids[name].append(c)
            i += 1
        return name
    root = node()
    return root, kids


def walk(root, kids, newest, stop=None, watch=None, test_early=False):
    """tree search. Returns the nodes taken, up to the goal `stop`. `watch` collects the size of the waiting list after each expansion.
    With test_early, returns the expanded nodes at the moment the goal is generated."""
    waiting, taken = [root], []
    while waiting:
        n = waiting.pop(0)
        taken.append(n)
        if not test_early and stop is not None and n == stop:
            return taken
        new = list(kids(n))
        if test_early and stop in new:
            return taken
        waiting = new + waiting if newest else waiting + new
        if watch is not None:
            watch.append(len(waiting))
    return taken


def full(b, depth):
    "a full tree: a node is the tuple of the turns that lead to it"
    return lambda n: [n + (k,) for k in range(b)] if len(n) < depth else []


def compute():
    out = {}
    # --- the text and the lab ---
    j = jugs(3, 5)
    assert len(j) == 16 and min(d for s, d in j.items() if 4 in s) == 6 and all(x in (0, 3) or y in (0, 5) for x, y in j)
    src = (mc.ROOT / "src/components/labs/FrontierLab.tsx").read_text(encoding="utf-8")
    maze = sg.parse(re.search(r'MAZE = "([^"]+)"', src)[1])
    b, d = sg.bfs(maze, "S", "G"), sg.dfs(maze, "S", "G")
    assert (len(b[0]), len(b[1]) - 1, len(d[0]), len(d[1]) - 1) == (9, 3, 5, 4)
    free = sg.bfs(maze, "S", "G", remember=False)
    assert 9 < len(free[0]) <= 40 and len(free[1]) == 4 and sg.dfs(maze, "S", "G", remember=False, cap=2000) is None
    grid = levels((0, 0), lambda s: [(s[0] + 1, s[1]), (s[0] - 1, s[1]), (s[0], s[1] + 1), (s[0], s[1] - 1)] if abs(s[0]) + abs(s[1]) < 10 else [])
    assert len(grid) == 221 and sum(4 ** k for k in range(11)) > 10 ** 6
    seen = []
    walk((), full(10, 6), True, stop=(0,) * 6, watch=seen)
    assert seen[5] == 55 == 9 * 6 + 1
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    way = re.search(r"\(0, 0\) &\\to \(\d, \d\).*?\\end", page, re.S)[0].replace(", ", ",")     # one state on each line
    steps = [tuple(map(int, s)) for s in re.findall(r"\((\d),(\d)\)", way)]
    assert len(steps) == 7 and all(j[b] <= j[a] + 1 for a, b in zip(steps, steps[1:])) and steps[-1] == (3, 4) and [j[s] for s in steps] == list(range(7))
    # the other way round: fill the 3 first, and never pour back
    s, n = (0, 0), 0
    while 4 not in s:
        x, y = s
        s = (3, y) if x == 0 else ((x, 0) if y == 5 else (x - min(x, 5 - y), y + min(x, 5 - y)))
        n += 1
    assert n == 8

    # --- worked examples ---
    g = sg.graph(PAGE, "n={1}")
    b, d = sg.bfs(g, "S", "G"), sg.dfs(g, "S", "G")
    assert "".join(b[0]) == "SABCDEFHG" and "".join(b[1]) == "SBEG" and "".join(d[1]) == "SADHG"
    out["s-w1"] = [q(len(b[0])), q(len(b[1]) - 1), q(len(d[0])), q(len(d[1]) - 1)]
    assert b[0].index("E") + 1 == 6
    out["s-w2"] = [q(4 * 6), q(len(j)), q(min(d for s, d in j.items() if 4 in s))]
    last = (2,) * 4
    lev = walk((), full(3, 4), False, stop=last)
    early = walk((), full(3, 4), False, stop=last, test_early=True)
    out["s-w3"] = [q(len(lev)), q(len(early)), q(sum(len(n) == 3 for n in early) * 3)]
    size = []
    for b in (2, 3, 10):                                        # small depths by walking, so that the formula is no assumption
        w = []
        walk((), full(b, 3), False, stop=(0,) * 3, watch=w)
        assert w[-1] == b ** 3
    out["s-w4"] = [q(10 ** 6), q(seen[5])]

    # --- band 1 ---
    t = walk((), full(2, 5), False)
    out["st-a1"] = [q(len(t)), q(sum(len(n) == 5 for n in t))]
    st = list(product(range(20), range(4), range(10)))
    out["st-a2"] = [q(len(st)), q(2 * len(st))]
    ok = [True, True, True, True]
    import random
    rnd = random.Random(1)
    for _ in range(200):
        V = "SABCDG"
        g = {u: {} for u in V}
        for u, v in rnd.sample([(u, v) for u in V for v in V if u != v], 9):
            g[u][v] = rnd.randint(1, 9)
        paths = sg.all_paths(g, "S", "G")
        b, d = sg.bfs(g, "S", "G"), sg.dfs(g, "S", "G")
        assert (b is None) == (d is None) == (not paths)
        if paths:
            few, cheap = min(map(len, paths)), min(sg.cost(g, p) for p in paths)
            ok[0] &= len(b[1]) == few
            ok[1] &= len(d[1]) == few
            ok[2] &= b[2] == cheap
    out["st-a3"] = mc.letters(*ok)
    root, kids = tree(re.search(r'id: "st-a4".*?<TreeDraw t="([^"]+)"', (mc.ROOT / MOD).read_text(encoding="utf-8"), re.S)[1])
    b, d = walk(root, kids.get, False), walk(root, kids.get, True)
    assert "".join(b) == "ABCDEFGHIJ" and "".join(d) == "ABDEHICFGJ"
    out["st-a4"] = [q(o.index(n) + 1) for n in "FH" for o in (b, d)]
    loop = sg.parse("S-A G>S")
    out["st-a5"] = mc.letters(True, True, False, sg.dfs(loop, "S", "G", remember=False, cap=500) is None and len(loop) == 3)

    # --- band 2 ---
    g = sg.graph(MOD, 'id: "st-b1"')
    b, d = sg.bfs(g, "S", "G"), sg.dfs(g, "S", "G")
    assert "".join(b[0]) == "SABCDFEG" and "".join(b[1]) == "SBFG" and "".join(d[0]) == "SACEDFG" and "".join(d[1]) == "SADFG"
    out["st-b1"] = [q(len(b[0])), q(len(b[1]) - 1), q(len(d[0])), q(len(d[1]) - 1)]
    first = (0, 0, 0)
    out["st-b2"] = [q(len(walk((), full(4, 3), False, stop=first)) - 1), q(len(walk((), full(4, 3), False, stop=first, test_early=True)))]
    out["st-b3"] = mc.letters(True, True, False, False)
    out["st-b4"] = [q(len(walk((), full(2, 4), True, stop=g))) for g in ((1,) * 4, (0,) * 4)]
    assert [len(walk((), full(2, 4), False, stop=g)) for g in ((1,) * 4, (0,) * 4)] == [31, 16]
    cells = [s for s, d in grid.items() if d <= 3]
    out["st-b5"] = [q(len(cells)), q(len(walk((), full(4, 3), False)))]
    change = []
    for _ in range(100):                                        # rename the neighbours: another order, the same length
        g = {u: {} for u in "SABCDG"}
        for u, v in rnd.sample([(u, v) for u in g for v in g if u != v], 9):
            g[u][v] = 1
        new = dict(zip("SABCDG", ["S", *rnd.sample("ABCD", 4), "G"]))
        g2 = {new[u]: {new[v]: 1 for v in g[u]} for u in g}
        a, b = sg.bfs(g, "S", "G"), sg.bfs(g2, "S", "G")
        change.append(bool(a) and len(a[1]) != len(b[1]))
    by_depth = sg.ordered({u: dict.fromkeys(v, 1) for u, v in maze.items()}, "S", "G", lambda v, d: d)
    assert len(by_depth[1]) == len(sg.bfs(maze, "S", "G")[1])
    out["st-b6"] = mc.letters(True, True, True, any(change))
    k = levels((0, 0), lambda s: [(s[0] + a, s[1] + b) for a in (-2, -1, 1, 2) for b in (-2, -1, 1, 2) if abs(a) != abs(b) and 0 <= s[0] + a < 3 and 0 <= s[1] + b < 3])
    out["st-b7"] = [q(k[(2, 2)]), q(len(k))]
    assert {s for s, d in k.items() if d == 1} == {(1, 2), (2, 1)} and {s for s, d in k.items() if d == 2} == {(2, 0), (0, 2)} and {s for s, d in k.items() if d == 3} == {(0, 1), (1, 0)}
    w1, w2 = [], []
    walk((), full(3, 6), True, stop=(0,) * 6, watch=w1)
    walk((), full(3, 5), False, stop=(0,) * 5, watch=w2)
    out["st-b8"] = [q(w1[4]), q(w2[-1])]

    # --- band 3 ---
    amounts = lambda a, b: {x for s in jugs(a, b) for x in s} - {0}
    out["st-c1"] = [q(len(amounts(6, 9))), q(len(amounts(4, 9)))]
    assert amounts(6, 9) == {3, 6, 9}
    flip = levels((0,) * 5, lambda s: [tuple(1 - v if i in (k, k + 1) else v for i, v in enumerate(s)) for k in range(4)])
    out["st-c2"] = [q(len(flip)), q(flip[(1, 0, 0, 0, 1)])]
    dive = []
    for b, m in ((2, 3), (3, 3), (4, 2)):
        f = full(b, m)
        goal = lambda n, m=m: len(n) == m
        d, w = [()], [()]
        a = next(i for i, n in enumerate(walk((), f, True)) if goal(n)) + 1
        c = next(i for i, n in enumerate(walk((), f, False)) if goal(n))
        s1, s2 = [], []
        walk((), f, True, stop=(0,) * m, watch=s1)
        walk((), f, False, stop=(0,) * m, watch=s2)
        dive.append((a == m + 1, c == sum(b ** i for i in range(m)), True, max(s1) > max(s2)))
    out["st-c3"] = mc.letters(*[all(d[i] for d in dive) for i in range(4)])
    num = levels(1, lambda n: [v for v in (3 * n, n + 2) if v <= 45])
    out["st-c4"] = [q(num[41]), q(num[45])]
    ways = [{1}]
    for _ in range(3):
        ways.append({v for n in ways[-1] for v in (3 * n, n + 2)})
    assert ways[2] == {5, 9} and ways[3] == {7, 11, 15, 27}
    return out
