"""Answers for search-and-reasoning/mixed-search-and-logic. Graphs, game trees, formulas and networks are read from the page as drawn, and
searched, played, or tried in every row and small world."""
import random
import re
from fractions import Fraction as F
from itertools import product

import sympy as sp

import bayesnet as B
import gametree as gt
import logic as L
import math_cases as mc
import search_graph as sg

MOD = "src/content/search/mixedSearch.tsx"
N, q = sp.Integer, mc.q


def compute():
    out = {}
    I = lambda i: f'id: "xs-{i}"'
    fo = lambda i: L.fos(MOD, I(i))
    text = (mc.ROOT / MOD).read_text(encoding="utf-8")
    states = [(room, dirt) for room in range(6) for dirt in product((0, 1), repeat=6)]
    out["xs-1"] = [N(len(states)), N(sum(not any(d) for _, d in states))]
    g = sg.graph(MOD, I(2))
    h = sg.values(MOD, "const H2", "H2")
    assert set(h) == set(g) and all(h[v] <= sg.cheapest({**sg.turned(g)}, "G").get(v, 99) for v in g)
    out["xs-2"] = [q(sg.blind(g, "S", "G", False)[2]), q(sg.ucs(g, "S", "G")[2]), q(sg.greedy(g, h, "S", "G")[2])]
    assert sg.astar(g, h, "S", "G")[2] == 6
    want = "Key(ana) & all x (x != ana -> ~Key(x))"
    out["xs-3"] = mc.letters(*(L.agree(want, f, sizes=(1, 2, 3)) for f in fo(3)[:4]))

    def deepen(b, goal):
        "nodes taken in all rounds, by walking the tree. goal is a path"
        n = 0
        for limit in range(len(goal) + 1):
            todo = [()]
            while todo:
                p = todo.pop()
                n += 1
                if p == goal:
                    return n
                if len(p) < limit:
                    todo += [p + (c,) for c in reversed(range(b))]
    out["xs-4"] = [N(deepen(5, (4, 4))), N(sum(5 ** d for d in range(3)))]
    t = gt.trees(MOD, I(5))[0]
    v = lambda x: gt.value(("max", "A", [*t[2][:2], ("chance", "D", [("leaf", F(x), [], F(1, 2)), ("leaf", F(0), [], F(1, 2))], None)], None))
    other = max(gt.value(c) for c in t[2][:2])
    out["xs-5"] = [q(gt.value(t)), q(2 * other)]
    assert v(8) == gt.value(t) and v(F("5.9")) == other and v(F("6.1")) > other
    n = B.nets(MOD, I(6))[0]
    out["xs-6"] = mc.letters(*(B.promised(n, a, b, tuple(z)) for a, b, z in B.inds(MOD, I(6))))
    kb = fo(7)[:4]
    w = L.every(kb, "ABCD")
    out["xs-7"] = [N(len(w)), N(sum("D" in x for x in w)), N(int(L.follows(kb, fo(7)[4])))]
    dist, todo = {2: 0}, [2]
    while todo:
        x = todo.pop(0)
        for y in (2 * x, x - 3):
            if -40 <= y <= 400 and y not in dist:
                dist[y] = dist[x] + 1
                todo.append(y)
    out["xs-8"] = [N(dist[7]), N(sum(x in dist for x in range(1, 13)))]
    cs = [next(iter(L.clauses(L.parse(f)))) for f in fo(9)[:4]]

    def steps(cs):
        level, n = {frozenset(cs)}, 0
        while level and not any(frozenset() in s for s in level):
            level = {s | {r} for s in level for a in s for b in s for r in L.resolve(a, b) if r not in s}
            n += 1
            if n > 6:
                return None
        return n
    need = sum(bool(L.every([f for f in fo(9)[:4] if f != g], "PQR")) for g in fo(9)[:4])
    out["xs-9"] = [N(steps(cs)), N(need)]
    out["xs-10"] = [N(5000 * 2 // 100), sp.sqrt(sp.Rational(16, 100) / 100)]
    things = [1, 2, 3, 4]
    D = {"D": {(x, y) for x in things for y in things if y % x == 0}}
    out["xs-11"] = [N(int(L.holds(L.parse(f), things, D))) for f in fo(11)[1:4]]
    n = B.nets(MOD, I(12))[0]
    out["xs-12"] = [q(B.P(n, B.on("Z"))), q(B.P(n, B.on("Y"), B.on("Z")))]
    t = gt.trees(MOD, I(13))[0]
    val, seen = gt.prune(t)
    assert val == gt.value(t)
    out["xs-13"] = [q(val), N(len(seen))]
    last = (t[0], t[1], [t[2][2], t[2][0], t[2][1]], t[3])
    assert len(gt.prune(last)[1]) == 7
    rule = "D -> S"                                                   # dessert only if the soup is finished
    out["xs-14"] = mc.letters(L.follows([rule, "~D"], "~S"), L.follows([rule, "D"], "S"), L.follows([rule, "~S"], "~D"), L.follows([rule, "S"], "D"))
    tabs = ["ABC", "CD", "DE", "E"]
    from itertools import permutations
    out["xs-15"] = [N(B.sizes(tabs, "C")[0]), N(B.sizes(tabs, "E")[0]), N(max(B.sizes(tabs, "EDCB")))]
    assert min(max(B.sizes(tabs, o)) for o in permutations("BCDE")) == 8
    rows = re.search(r'<Puzzle rows="([^"]+)"', text[text.index(I(16)):])[1].replace("|", " ").split()
    goal = "1 2 3 4 5 6 7 8 _".split()
    wrong = [v for v in rows if v != "_" and rows.index(v) != goal.index(v)]
    man = lambda v: sum(abs(a - b) for a, b in zip(divmod(rows.index(v), 3), divmod(goal.index(v), 3)))
    out["xs-16"] = [N(len(wrong)), N(sum(map(man, wrong)))]
    win = {0: True}                                                   # nobody left a coin: the other one took the last and lost
    for k in range(1, 21):
        win[k] = any(not win[k - m] for m in (1, 2, 3) if m <= k)
    best = [m for m in (1, 2, 3) if not win[15 - m]]
    assert len(best) == 1
    out["xs-17"] = [N(best[0]), N(sum(not win[k] for k in range(1, 21)))]
    rules = []
    for f in fo(18):
        x = L.parse(f)
        rules.append((L.atoms(x[1]), x[2][0]))
    know, rounds, found = {"A", "B"}, 0, 0
    while "F" not in know:
        new = {c for need_, c in rules if need_ <= know} - know
        assert new
        know |= new
        found += len(new)
        rounds += 1
    out["xs-18"] = [N(found), N(rounds)]
    f, *gs = fo(19)[:5]
    out["xs-19"] = mc.letters(*(L.agree(f"~({f})", g, sizes=(1, 2), cap=6000, rnd=random.Random(4)) for g in gs))
    n = B.nets(MOD, I(20))[0]
    out["xs-20"] = [N(len(B.blanket(n, v))) for v in "BE"]
    p = F(1, 5)
    chance = lambda f: sum((p if "P" in on else 1 - p) * (p if "Q" in on else 1 - p) for on in L.models(f, "PQ"))
    out["xs-21"] = [q(chance(f)) for f in fo(21)[:2]]
    rnd, ok = random.Random(9), [True] * 4
    for _ in range(400):
        names = "SABCDG"
        g = {v: {} for v in names}
        for a in names:
            for b in names:
                if a < b and rnd.random() < .4:
                    g[a][b] = g[b][a] = F(1)
        true = sg.cheapest(g, "G")
        if "S" not in true:
            continue
        h = {v: F(rnd.randint(0, int(true.get(v, 5)))) for v in names}
        ok[0] &= sg.blind(g, "S", "G", False)[2] == true["S"]
        ok[1] &= sg.greedy(g, h, "S", "G")[2] == true["S"]

        def deep(v, left, seen):
            return v == "G" or left > 0 and any(deep(u, left - 1, seen | {u}) for u in g[v] if u not in seen)
        ok[2] &= next(d for d in range(9) if deep("S", d, {"S"})) == true["S"]
        ok[3] &= sg.astar(g, {v: F(0) for v in names}, "S", "G")[2] == true["S"]
    out["xs-22"] = mc.letters(*ok)
    n = B.nets(MOD, I(23))[0]
    a, b = n["E"][1][(1,)], n["E"][1][(0,)]
    out["xs-23"] = [q(2 * a / (2 * a + 6 * b)), q(B.P(n, B.on("X"), B.on("E")))]
    lead = lambda k, up: ("leaf", F(k), [], None)

    def perfect(depth, value, up=True):
        "a tree with 3 moves everywhere, value known, best move first and all others worse"
        if depth == 0:
            return ("leaf", F(value), [], None)
        worse = -1 if up else 1
        return ("max" if up else "min", "", [perfect(depth - 1, value + worse * i * 100 ** depth, not up) for i in range(3)], None)
    t = perfect(4, 0)
    out["xs-24"] = [N(len(gt.leaves(t))), N(len(gt.prune(t)[1]))]
    vals = set()
    for g_ in range(21):                                              # any place on the way, any admissible guess
        vals |= {g_ + h_ for h_ in range(20 - g_ + 1)}
    out["xs-25"] = mc.letters(*(v in vals for v in (0, 14, 20, 21)))
    return out
