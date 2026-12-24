"""Answers for search-and-reasoning/alpha-beta-pruning. Trees are read from the drawings and searched with scripts/gametree.py. The best
case is found by trying every order of the children, and claims are tried on hundreds of random trees."""
import random
import re
from fractions import Fraction as F
from itertools import permutations, product

import gametree as gt
import math_cases as mc

MOD, PAGE = "src/content/search/alphaBeta.tsx", "src/app/learn/search-and-reasoning/alpha-beta-pruning/page.tsx"
q, INF = mc.q, gt.INF
rnd = random.Random(11)
leaf = lambda v: ("leaf", F(v), [], None)


def full(b, m, vals=None, who=("max", "min"), d=0):
    vals = iter(vals) if d == 0 and vals is not None else vals
    if d == m:
        return leaf(next(vals) if vals is not None else rnd.randint(0, 99))
    return (who[d % 2], "N", [full(b, m, vals, who, d + 1) for _ in range(b)], None)


def orders(g):
    k, v, kids, p = g
    if k == "leaf":
        return [g]
    return [(k, v, list(s), p) for ch in product(*map(orders, kids)) for s in permutations(ch)]


def ranked(g, best=True):
    "children sorted by true value: the best for the player who moves first, or the worst"
    k, v, kids, p = g
    if k == "leaf":
        return g
    return (k, v, sorted((ranked(c, best) for c in kids), key=gt.value, reverse=(k == "max") == best), p)


count = lambda g: len(gt.prune(g)[1])


def strict(g, a=-INF, b=INF):
    "the other convention: stop only when alpha > beta"
    k, v, kids, _ = g
    if k == "leaf":
        return v, 1
    best, n = (-INF if k == "max" else INF), 0
    for c in kids:
        w, s = strict(c, a, b)
        n += s
        best = max(best, w) if k == "max" else min(best, w)
        a, b = (max(a, best), b) if k == "max" else (a, min(b, best))
        if a > b:
            break
    return best, n


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    t = gt.trees(PAGE, "One bad reply is enough")[0]
    assert gt.prune(t) == (3, [3, 8, 2])
    for b, m in ((2, 2), (2, 3), (3, 2), (2, 5), (3, 3), (3, 4), (4, 3)):                                            # the best case, and nothing below it
        for _ in range(6):
            g = full(b, m)
            v = gt.value(g)
            lo, hi = count(ranked(g)), count(ranked(g, False))
            assert gt.prune(g)[0] == gt.prune(ranked(g))[0] == v == strict(g)[0] and lo <= count(g) <= b ** m
            if len(set(gt.leaves(g))) == b ** m:
                assert lo == b ** ((m + 1) // 2) + b ** (m // 2) - 1, (b, m, lo)
    lab = (mc.ROOT / "src/components/labs/SkipLab.tsx").read_text(encoding="utf-8")
    g = gt.parse(re.search(r'TREE = "([^"]+)"', lab)[1], ["max", "min", "max"])
    assert gt.value(g) == 7 and [count(x) for x in (g, ranked(g), ranked(g, False))] == [6, 5, 8]

    # --- worked examples ---
    t = gt.trees(PAGE, "n={1}")[0]
    v, s = gt.prune(t)
    out["a-w1"] = [q(v), q(len(s))]
    assert v == gt.value(t) and [gt.value(gt.find(t, n)) for n in "BCD"] == [4, 2, 3]
    t = gt.trees(PAGE, "n={2}")[0]
    log = {}
    v, s = gt.prune(t, log=log)
    out["a-w2"] = [q(log["0.2.1"][0]), q(log["0.2.1"][1]), q(len(gt.leaves(t)) - len(s)), q(v)]
    assert s == [5, 6, 7, 3, 9, 2, 4, 6, 3] and "[[[5, 6], [7, 4], [3, 9]], [[2, 4], [8, 6]], [[6, 3], [9, 1]]]" in page
    t = gt.trees(PAGE, "n={3}")[0]
    log = {}
    v, s = gt.prune(t, log=log)
    skipped = [x for x in gt.leaves(t) if x not in s]
    assert len(skipped) == 1 and log["1.0.0"] == (6, INF)
    out["a-w3"] = [q(skipped[0]), q(v)]
    g = ranked(full(3, 4, rnd.sample(range(1000), 81)))
    # one move for one side, all replies: the two thin trees, counted for 35 moves
    thin = lambda b, first: len({(i if first else 0, j) for i in range(b) for j in range(b)})
    out["a-w4"] = [q(count(g)), q(thin(35, True) * 2 - 1)]
    assert thin(3, True) * 2 - 1 == count(g) and 35 ** 4 == 1500625

    # --- band 1 ---
    def solve(id_):
        t = gt.trees(MOD, f'id: "{id_}"')[0]
        v, s = gt.prune(t)
        assert v == gt.value(t)
        return [q(v), q(len(s))]
    out["ab-a1"] = solve("ab-a1")
    g = ("min", "N", [leaf(v) for v in (7, 3, 5, 6, 8)], None)
    _, s = gt.prune(g, F(4), F(9))
    out["ab-a2"] = [q(min(9, s[0])), q(5 - len(s))]
    same = depends = exact = free = True
    order_matters = False
    for _ in range(200):
        g = full(3, 3)
        log, v = {}, gt.value(g)
        w, s = gt.prune(g)
        same &= w == v
        order_matters |= count(g) != count(ranked(g))
        # change every skipped end
        seen = [len(s)]

        def walk(n, a, b):
            "the same search, with the skipped ends thrown away"
            k, val, kids, p = n
            if k == "leaf":
                return n, val
            best, new, stop = (-INF if k == "max" else INF), [], False
            for c in kids:
                if stop:
                    new.append(scramble(c))
                    continue
                c2, x = walk(c, a, b)
                new.append(c2)
                best = max(best, x) if k == "max" else min(best, x)
                a, b = (max(a, best), b) if k == "max" else (a, min(b, best))
                stop = a >= b
            exactness.append(best == gt.value(n))
            return (k, val, new, p), best

        def scramble(n):
            return leaf(rnd.choice((-10 ** 6, 10 ** 6))) if n[0] == "leaf" else (n[0], n[1], [scramble(c) for c in n[2]], n[3])
        exactness = []
        h, _ = walk(g, -INF, INF)
        free &= gt.value(h) == v
        exact &= all(exactness)
    out["ab-a3"] = mc.letters(same, order_matters, exact, free)
    out["ab-a4"] = [q(count(ranked(full(4, 3, rnd.sample(range(1000), 64))))), q(64)]
    worst = count(ranked(full(2, 3, rnd.sample(range(100), 8)), False))
    out["ab-a5"] = mc.letters(worst == 8, False, same, all(count(g) <= 27 for g in (full(3, 3) for _ in range(50))))

    # --- band 2 ---
    out["ab-b1"] = solve("ab-b1")
    out["ab-b2"] = solve("ab-b2")
    down = True
    for _ in range(100):
        log = {}
        gt.prune(full(3, 4), log=log)
        for p, (a, b) in log.items():
            up = log[p.rpartition(".")[0]] if p else (a, b)
            down &= a >= up[0] and b <= up[1]
    root_all = all(len({x for x in log if x and "." not in x}) == 3 for log in [dict()] for _ in range(1) if gt.prune(full(3, 3), log=log))
    out["ab-b3"] = mc.letters(down, down, True, not root_all)
    t = gt.trees(MOD, 'id: "ab-b4"')[0]
    out["ab-b4"] = [q(count(t)), q(min(map(count, orders(t))))]
    out["ab-b5"] = [q(next(m for m in range(1, 20) if 10 ** m == 10 ** 6)), q(2 * 10 ** 6 - 1)]
    assert count(ranked(full(10, 2, rnd.sample(range(9999), 100)))) == 2 * 10 - 1
    g = ("max", "A", [("min", "N", [leaf(v) for v in rnd.sample(range(100), 5)], None) for _ in range(4)], None)
    grow = ("max", "A", [("min", "N", [leaf(10 * i + 9 - j) for j in range(5)], None) for i in range(4)], None)
    out["ab-b6"] = [q(count(ranked(g))), q(count(grow))]
    ok = [True] * 4
    for _ in range(400):
        w = rnd.randint(2, 4)
        g = ("max", "A", [("min", "N", [leaf(rnd.randint(0, 20)) for _ in range(rnd.randint(2, 4))], None) for _ in range(w)], None)
        each = [0] * w
        a = -INF
        for i, c in enumerate(g[2]):
            v, s = gt.prune(c, a, INF)
            each[i], a = len(s), max(a, v)
        ok[0] &= each[0] == len(g[2][0][2])
        ok[1] &= min(each) >= 1
        ok[2] &= each[-1] < len(g[2][-1][2])
        h = ranked(g)
        a = gt.value(h[2][0])
        ok[3] &= all(len(gt.prune(c, a, INF)[1]) == 1 for c in h[2][1:])
    out["ab-b7"] = mc.letters(*ok)
    g = ("min", "N", [leaf(v) for v in (12, 15, 10, 3, 1)], None)
    out["ab-b8"] = [q(len(gt.prune(g, F(10), INF)[1])), q(strict(g, F(10), INF)[1])]

    # --- band 3 ---
    v, s = gt.prune(full(2, 4, range(16, 0, -1)))
    assert v == 11 and count(full(2, 4, range(1, 17))) == 12
    out["ab-c1"] = [q(len(s))]
    out["ab-c2"] = [q(count(ranked(full(2, m, rnd.sample(range(10 ** 5), 2 ** m))))) for m in (9, 10)]
    assert 2 ** 6 + 2 ** 5 - 1 == 95 and 2 ** 5 == 32
    bad = ("max", "A", [("min", "B", [leaf(5), leaf(6)], None), ("min", "C", [leaf(2), leaf(-50)], None)], None)
    assert -50 not in gt.prune(bad)[1] and -50 in gt.prune(("max", "A", [("min", "C", [leaf(-50), leaf(2)], None), bad[2][0]], None))[1]
    out["ab-c3"] = mc.letters(free, free, False, False)

    def proof(win, d=0):
        "smallest number of ends that settles a tree with two moves and three levels"
        if d == 3:
            return 1
        mine = (d % 2 == 0) == win
        return proof(win, d + 1) * (1 if mine else 2)
    out["ab-c4"] = [q(proof(True)), q(proof(False))]
    assert 2 + 4 - 1 == count(ranked(full(2, 3, rnd.sample(range(100), 8))))
    return out
