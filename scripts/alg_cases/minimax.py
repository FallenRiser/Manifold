"""Answers for search-and-reasoning/minimax. All trees are read from the drawings on the page (scripts/gametree.py). Coin games are solved
position by position, claims about trees are tried on hundreds of random ones."""
import random
import re
from fractions import Fraction as F
from functools import lru_cache
from itertools import product

import gametree as gt
import math_cases as mc

MOD, PAGE = "src/content/search/minimax.tsx", "src/app/learn/search-and-reasoning/minimax/page.tsx"
q = mc.q
rnd = random.Random(9)
val = gt.value


def rand_tree(depth, b=3, who=("max", "min"), d=0, chance=False):
    if d == depth:
        return ("leaf", F(rnd.randint(-9, 9)), [], None)
    kids = [rand_tree(depth, b, who, d + 1, chance) for _ in range(rnd.randint(2, b))]
    if chance and d % 2:
        return ("chance", "N", [(k, n, c, F(1, len(kids))) for k, n, c, _ in kids], None)
    return (who[d % 2], "N", kids, None)


def swap(g, f):
    k, v, kids, p = g
    return (k, f(v) if k == "leaf" else v, [swap(c, f) for c in kids], p)


def best(g):
    w = [val(c) for c in g[2]]
    return {i for i, x in enumerate(w) if x == (max(w) if g[0] == "max" else min(w))}


def lost(takes, n):
    @lru_cache(None)
    def won(c):
        return any(not won(c - t) for t in takes if t <= c)
    return [c for c in range(1, n) if not won(c)]


def nodes(b, m):
    return 1 if m == 0 else 1 + sum(nodes(b, m - 1) for _ in range(b))


def compute():
    out = {}
    # --- the text ---
    t = gt.trees(PAGE, "Now somebody answers")[0]
    assert [val(gt.find(t, n)) for n in "BCD"] == [1, 3, 2] and val(t) == 3
    assert lost((1, 2), 13) == [3, 6, 9, 12]
    lab = (mc.ROOT / "src/components/labs/OpponentLab.tsx").read_text(encoding="utf-8")
    careful, coin = [gt.parse(re.search(rf'{n} = "([^"]+)"', lab)[1], ["max", "min", "max"]) for n in ("CAREFUL", "COIN")]
    assert [val(gt.find(careful, n)) for n in "DEFGBC"] == [9, 3, 5, 6, 3, 5] and [val(gt.find(coin, n)) for n in "BC"] == [6, F(11, 2)]
    # an end that never matters against the opponent, and none with the coin
    def effect(g, i, path=()):
        def put(g, n=[0]):
            k, v, kids, p = g
            if k == "leaf":
                n[0] += 1
                return (k, F(x) if n[0] - 1 == i else v, [], p)
            return (k, v, [put(c, n) for c in kids], p)
        res = set()
        for x in range(11):
            res.add(val(put(g, [0])))
        return len(res) > 1
    assert any(not effect(careful, i) for i in range(8))

    # --- worked examples ---
    t = gt.trees(PAGE, "n={1}")[0]
    out["m-w1"] = [q(val(gt.find(t, n))) for n in "BCDA"]
    first = [k for k in (1, 2) if 10 - k in lost((1, 2), 13)]
    assert len(first) == 1
    out["m-w2"] = [q(first[0]), q(lost((1, 2, 3), 30)[0])]
    t = gt.trees(PAGE, "n={3}")[0]
    s = swap(t, lambda v: v * v)
    out["m-w3"] = [q(val(gt.find(g, n))) for g in (t, s) for n in "BC"]
    order = {"P1": 0, "P2": 1, "P3": 2}
    out["m-w4"] = [q(v) for v in gt.players(gt.trees(PAGE, "n={4}")[0], order)]

    # --- band 1 ---
    t = gt.trees(MOD, 'id: "mm-a1"')[0]
    out["mm-a1"] = [q(val(gt.find(t, n))) for n in "BCDA"]
    out["mm-a2"] = [q(len(list(product(range(3), repeat=4)))), q(nodes(3, 4))]

    def play(g, careless):
        "MAX plays by the tree, MIN anything"
        k, v, kids, _ = g
        if k == "leaf":
            return v
        if k == "max":
            return play(max(kids, key=val), careless)
        return play(rnd.choice(kids) if careless else min(kids, key=val), careless)
    never_less, ties = True, True
    for _ in range(300):
        g = rand_tree(4)
        never_less &= play(g, True) >= val(g) and play(g, False) == val(g)
        ties &= len({val(g[2][i]) for i in best(g)}) == 1
    out["mm-a3"] = mc.letters(never_less, not never_less, True, ties)
    out["mm-a4"] = [q(F(3, 10) * 10 - F(7, 10) * 2), q(next(F(k, 240) for k in range(240) if 10 * F(k, 240) - 2 * (1 - F(k, 240)) == F(3, 2)))]
    ok = [True] * 4
    for _ in range(300):
        g = rand_tree(3)
        vals = sorted(set(gt.leaves(g)))
        for i, f in enumerate((lambda v: v + 5, lambda v: v ** 3, lambda v: -v, lambda v: F(vals.index(v) + 1))):
            ok[i] &= best(swap(g, f)) == best(g)
    out["mm-a5"] = mc.letters(*ok)

    # --- band 2 ---
    t = gt.trees(MOD, 'id: "mm-b1"')[0]
    B, C = [lambda x, n=n: val(gt.find(gt.put(t, {"x": x}), n)) for n in "BC"]
    out["mm-b1"] = [q(next(x for x in range(-20, 21) if B(x) >= C(x))), q(max(val(gt.put(t, {"x": x})) for x in range(-20, 200)))]
    lines = [{(i, j) for j in range(3)} for i in range(3)] + [{(j, i) for j in range(3)} for i in range(3)] + [{(i, i) for i in range(3)}, {(i, 2 - i) for i in range(3)}]
    rate = lambda X, O: sum(not (l & O) for l in lines) - sum(not (l & X) for l in lines)
    out["mm-b2"] = [q(rate({(1, 1)}, {(0, 0)})), q(rate({(1, 1)}, {(0, 1)}))]

    @lru_cache(None)
    def ttt(X, O, turn):
        if any(l <= O for l in lines):
            return -1
        if any(l <= X for l in lines):
            return 1
        free = {(i, j) for i in range(3) for j in range(3)} - X - O
        if not free:
            return 0
        w = [ttt(X | {f}, O, "O") if turn == "X" else ttt(X, O | {f}, "X") for f in free]
        return max(w) if turn == "X" else min(w)
    fz = frozenset
    assert ttt(fz({(1, 1)}), fz({(0, 1)}), "X") == 1 and ttt(fz({(1, 1)}), fz({(0, 0)}), "X") == 0
    ok = [True] * 2
    for _ in range(400):
        g = swap(rand_tree(3, chance=True), lambda v: v + 10)
        ok[0] &= best(swap(g, lambda v: 3 * v + 2)) == best(g)
        ok[1] &= best(swap(g, lambda v: v * v)) == best(g)
    half = ("chance", "N", [("leaf", F(0), [], F(1, 2)), ("leaf", F(1), [], F(1, 2))], None)
    out["mm-b3"] = mc.letters(ok[0], ok[1], val(half) not in gt.leaves(half), min(gt.leaves(half)) >= val(half))
    out["mm-b4"] = [q(v) for v in gt.players(gt.trees(MOD, 'id: "mm-b4"')[0], order)]
    L = lost((1, 3, 4), 24)
    assert L[:5] == [2, 7, 9, 14, 16]
    out["mm-b5"] = [q(v) for v in L[:3]]
    t = gt.trees(MOD, 'id: "mm-b6"')[0]
    mine = gt.players(t, {"you": 0, "Kim": 1})
    hurt = max(min(v[0] for v in gt.leaves(c)) for c in t[2])
    out["mm-b6"] = [q(mine[0]), q(mine[1]), q(hurt)]
    same = True
    for _ in range(200):
        g = rand_tree(3)
        same &= best(g) == best(swap(g, lambda v: v ** 3 + 7))
    # a bad rating: looking one level deeper turns the right move into the wrong one
    g = ("max", "A", [("min", "B", [("leaf", F(5), [], None), ("leaf", F(6), [], None)], None), ("min", "C", [("leaf", F(1), [], None), ("leaf", F(9), [], None)], None)], None)
    rating1, rating2 = {"B": 5, "C": 3}, {5: 0, 6: 0, 1: 4, 9: 4}
    shallow = max(g[2], key=lambda c: rating1[c[1]])[1]
    deep = max(g[2], key=lambda c: min(rating2[int(l[1])] for l in c[2]))[1]
    out["mm-b7"] = mc.letters(True, not (val(gt.find(g, shallow)) > val(gt.find(g, deep))), True, same)
    out["mm-b8"] = [q(F(20 ** 4, 10 ** 6)), q(F(20 ** 6, 10 ** 6))]
    assert round(20 ** 8 / 10 ** 6 / 3600) == 7

    # --- band 3 ---
    def full(vals, who, d=0):
        return ("leaf", F(vals[0]), [], None) if len(vals) == 1 else (who[d % 2], "N", [full(vals[:len(vals) // 2], who, d + 1), full(vals[len(vals) // 2:], who, d + 1)], None)
    out["mm-c1"] = [q(val(full(list(range(1, 17)), w))) for w in (("max", "min"), ("min", "max"))]

    @lru_cache(None)
    def win(total):
        return any(total + k == 100 or (total + k < 100 and not win(total + k)) for k in range(1, 11))
    start = [k for k in range(1, 11) if not win(k)]
    assert len(start) == 1
    second = {next(start[0] + r + k for k in range(1, 11) if not win(start[0] + r + k)) for r in range(1, 11)}
    assert len(second) == 1
    out["mm-c2"] = [q(start[0]), q(second.pop())]
    ok = [True] * 4
    for _ in range(600):
        g = rand_tree(3)
        n, i = len(gt.leaves(g)), rnd.randrange(len(gt.leaves(g)))
        c = [0]

        def up(v):
            c[0] += 1
            return v + 3 if c[0] - 1 == i else v
        h = swap(g, up)
        d = val(h) - val(g)
        ok[0] &= d >= 0
        ok[1] &= d <= 3
        ok[2] &= d > 0
        ok[3] &= d != 0 or best(h) == best(g)
    out["mm-c3"] = mc.letters(*ok)

    def proof(who_free, d=0, path=()):
        "ends under one strategy of `who_free`: one child at their turns, all at the other's"
        if d == 4:
            return {path}
        kids = [0] if (d % 2 == 0) == (who_free == "max") else [0, 1, 2]
        return set().union(*(proof(who_free, d + 1, path + (k,)) for k in kids))
    a, b = proof("max"), proof("min")
    out["mm-c4"] = [q(len(a)), q(len(a | b))]
    return out
