"""Answers for decision-trees/by-hand. Impurities are counted from lists of labels, Gini as the chance that two draws differ. Best cuts,
best subtrees under a price and smallest trees are found by trying all of them."""
import math
import random
import re
from fractions import Fraction as F
from itertools import combinations, product

import math_cases as mc

MOD, PAGE = "src/content/learning/trees.tsx", "src/app/learn/decision-trees/by-hand/page.tsx"
q = mc.q
rnd = random.Random(8)

err = lambda s: F(len(s) - max(map(s.count, set(s))), len(s))
gini = lambda s: F(sum(a != b for a in s for b in s), len(s) ** 2)                         # two draws with putting back
ent = lambda s: sum(s.count(v) / len(s) * math.log2(len(s) / s.count(v)) for v in set(s))
rows = lambda y, n: ["y"] * y + ["n"] * n


def after(groups, f):
    n = sum(map(len, groups))
    return sum((F(len(g), n) if f is not ent else len(g) / n) * f(g) for g in groups if g)


gain = lambda groups, f: f(sum(groups, [])) - after(groups, f)
split = lambda table, j: [[r[-1] for r in table if r[j] == v] for v in sorted({r[j] for r in table})]
sse = lambda ys: sum((y - F(sum(ys), len(ys))) ** 2 for y in ys)
cuts = lambda labels: [(labels[:k], labels[k:]) for k in range(1, len(labels))]


def subtrees(t):
    "all ways to cut a tree back: each way is the list of nodes that become leaves. t = (name, left, right) or (name,)"
    if len(t) == 1:
        return [[t[0]]]
    return [[t[0]]] + [a + b for a in subtrees(t[1]) for b in subtrees(t[2])]


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    mixes = [(["a"], 0, 0, 0), (list("aaab"), F(1, 4), F(3, 8), .811), (list("aab"), F(1, 3), F(4, 9), .918), (list("ab"), F(1, 2), F(1, 2), 1), (list("abc"), F(2, 3), F(2, 3), 1.585)]
    for s, e, g, h in mixes:
        assert err(s) == e and gini(s) == g and round(ent(s), 3) == h
    for K in range(2, 6):
        s = list(range(K))
        assert err(s) == gini(s) == 1 - F(1, K) and abs(ent(s) - math.log2(K)) < 1e-12
    hunger, car = [rows(8, 2), rows(2, 8)], [rows(5, 5), rows(5, 5)]
    assert gini(hunger[0]) == F(32, 100) and gain(hunger, gini) == F(18, 100) and gain(car, gini) == 0
    # the proof: gain = weighted squared distance of the shares, never negative, for all three measures
    for _ in range(300):
        gs = [[rnd.choice("abc") for _ in range(rnd.randint(1, 7))] for _ in range(rnd.randint(2, 4))]
        a = sum(gs, [])
        direct = sum(F(len(g), len(a)) * (F(g.count(k), len(g)) - F(a.count(k), len(a))) ** 2 for g in gs for k in "abc")
        assert gain(gs, gini) == direct >= 0 and gain(gs, ent) > -1e-9 and gain(gs, err) >= 0
        y = [[F(rnd.randint(0, 20)) for _ in range(rnd.randint(1, 6))] for _ in range(2)]
        n1, n2, m1, m2 = len(y[0]), len(y[1]), F(sum(y[0]), len(y[0])), F(sum(y[1]), len(y[1]))
        assert sse(y[0] + y[1]) - sse(y[0]) - sse(y[1]) == F(n1 * n2, n1 + n2) * (m1 - m2) ** 2
    # the lab: over all 4,096 colourings, the lowest Gini and entropy lie only where the colour changes
    lab = (mc.ROOT / "src/components/labs/TreeCutLab.tsx").read_text(encoding="utf-8")
    start = re.search(r'START = "([BO]+)"', lab)[1]
    low = lambda s, f: [k for k in range(1, len(s)) if abs(after((s[:k], s[k:]), f) - min(after(c, f) for c in cuts(s))) < 1e-9]
    assert low(list(start), err) == [4, 6] and low(list(start), gini) == [4] == low(list(start), ent) and after((list(start)[:4], list(start)[4:]), err) == F(2, 12)
    fast = [[0 if min(a, b) == 0 else 2 * a * b / (a + b) for b in range(13)] for a in range(13)]                # size times Gini
    for w in product((0, 1), repeat=12):
        if 0 < sum(w) < 12:
            t, l, best = sum(w), 0, []
            for k in range(1, 12):
                l += w[k - 1]
                best.append(fast[l][k - l] + fast[t - l][12 - k - t + l])
            m = min(best)
            assert all(w[k - 1] != w[k] for k in range(1, 12) if best[k - 1] < m + 1e-9)

    # --- worked examples ---
    H = {(3, 1): .811, (1, 3): .811, (4, 8): .918, (1, 4): .722}                                                # as given on the page
    given = lambda groups: sum((y + n) * H.get((y, n), 0) for y, n in groups) / sum(y + n for y, n in groups)
    for (y, n), h in H.items():
        assert round(ent(rows(y, n)), 3) == h
    H[(6, 2)] = H[(2, 6)] = .811
    P, Q = [(6, 2), (2, 6)], [(4, 0), (4, 8)]
    out["d-w1"] = [1 - given(P), 1 - given(Q)]
    P, Q = [rows(*g) for g in P], [rows(*g) for g in Q]
    assert err(sum(P, [])) == F(1, 2) and after(P, err) == after(Q, err) == F(4, 16) and after(P, gini) == F(3, 8) and after(Q, gini) == F(1, 3) and round((0 + .918) / 2, 3) == .459
    xs = [(2, "n"), (3, "n"), (5, "y"), (6, "y"), (8, "n"), (9, "y"), (11, "y"), (12, "y")]
    lab8 = [c for _, c in xs]
    worth = {F(xs[k - 1][0] + xs[k][0], 2): after((lab8[:k], lab8[k:]), gini) for k in range(1, 8) if lab8[k - 1] != lab8[k]}
    every = [after(c, gini) for c in cuts(lab8)]
    assert worth == {F(4): F(5, 24), F(7): F(7, 16), F(17, 2): F(3, 10)} and min(every) == F(5, 24) and gini(lab8) == F(15, 32) and every[0] == F(7, 8) * F(20, 49)
    out["d-w2"] = [q(len(worth)), min(worth, key=worth.get), q(min(every))]
    assert out["d-w2"][1] == 4
    out["d-w2"][1] = q(4)
    g = 1 - 5 / 8 * .722
    assert round(g, 3) == .549 and round(ent(rows(3, 5)), 3) == .954 and abs(gain([[v] for v in rows(4, 4)], ent) - 1) < 1e-9
    out["d-w3"] = [q(F(1, 3)), g / .954]
    assert abs(math.log2(8) - 3) < 1e-12 and round(gain([rows(3, 0), rows(1, 4)], ent) / ent(rows(3, 5)), 3) == .575
    wrong = {k: int(v) for k, v in re.findall(r'"?(\w)"?: (\d+)', re.search(r"const WRONG[^{]*\{([^}]*)\}", page)[1])}
    assert re.search(r'<TreeDraw t="([^"]+)"', page)[1] == "R(a(1,2),b(3,c(4,5)))"
    T = ("R", ("a", ("1",), ("2",)), ("b", ("3",), ("c", ("4",), ("5",))))
    price = lambda al: min((sum(wrong[v] for v in s) + al * len(s), len(s), sum(wrong[v] for v in s)) for s in subtrees(T))    # ties go to the smaller tree
    full = price(F(1, 100))
    first = next(F(k, 100) for k in range(1, 900) if price(F(k, 100))[1] < full[1])
    last = next(F(k, 100) for k in range(1, 900) if price(F(k, 100))[1] == 1)
    out["d-w4"] = [q(first), q(price(F(5, 2))[1]), q(price(F(5, 2))[2]), q(last)]
    best = {n: min(sum(wrong[v] for v in s) for s in subtrees(T) if len(s) == n) for n in range(1, 6)}
    assert best == {5: 5, 4: 6, 3: 8, 2: 11, 1: 15} and [best[n] + F(5, 2) * n for n in (5, 4, 3, 2, 1)] == [F(35, 2), 16, F(31, 2), 16, F(35, 2)]

    # --- band 1 ---
    s = ["a"] * 5 + ["b"] * 3 + ["c"] * 2
    out["te-a1"] = [q(err(s)), q(gini(s))]
    out["te-a2"] = [q(gini(rows(3, 7))), q(after([rows(3, 1), rows(0, 6)], gini))]
    out["te-a3"] = mc.letters(all(f(["a"] * 5) == 0 for f in (err, gini, ent)), max(gini(rows(a, 40 - a)) for a in range(41)) <= F(1, 2), ent(list("abcd")) == 1, gini(list("abcd")) == F(3, 4))
    col = [3, 3, 5, 8, 8, 8, 11, 20]
    ways = {frozenset((c, frozenset(range(5)) - c)) for k in range(1, 5) for c in map(frozenset, combinations(range(5), k))}
    out["te-a4"] = [q(len({tuple(v <= c for v in col) for c in range(0, 25)} - {(True,) * 8, (False,) * 8})), q(len(ways))]
    out["te-a5"] = [q(F(2 + 4 + 9, 3)), q(sse([2, 4, 9]))]
    assert sum((y - 4) ** 2 for y in (2, 4, 9)) == 29

    # --- band 2 ---
    cafe = mc.tables(MOD, 'id: "te-b1"')[None][1]
    out["te-b1"] = [q(after(split(cafe, j), gini)) for j in range(3)]
    assert gini([r[-1] for r in cafe]) == F(15, 32)
    cell = [tuple(re.findall(r'"(\w+)"', x)) for x in re.findall(r"\(([^()]*\"(?:yes|no)\")\)", re.search(r"rows = \[(.*?)\]\n\ndef", page, re.S)[1])]
    assert [list(c) for c in cell] == cafe                                                                      # the code uses the same table
    lab10 = list("YYYNYNNNNY")
    out["te-b2"] = [q(len(cuts(lab10))), q(sum(a[-1] != b[0] for a, b in cuts(lab10))), q(min(after(c, err) for c in cuts(lab10)) * 10)]
    assert [after(cuts(lab10)[k - 1], err) * 10 for k in (3, 5, 4, 9)] == [2, 2, 3, 4]
    ok = [True] * 4
    for _ in range(300):
        gs = [rows(rnd.randint(0, 5), rnd.randint(0, 5)) or ["y"] for _ in range(rnd.randint(2, 4))]
        v, a = gain(gs, ent), sum(gs, [])
        ok[0] &= v > -1e-9
        ok[1] &= (abs(v) < 1e-9) == (len({F(g.count("y"), len(g)) for g in gs}) == 1)
        ok[2] &= abs(gain([[x] for x in a], ent) - ent(a)) < 1e-9
        ok[3] &= abs(gain([g * 2 for g in gs], ent) - 2 * v) < 1e-9
    out["te-b3"] = mc.letters(*ok)
    size = lambda *n: ent(sum(([i] * k for i, k in enumerate(n)), []))
    out["te-b4"] = [F(1, 2) / F(size(8, 4, 4)), F(4, 10) / F(size(8, 8)), 1 / F(size(*[1] * 16))]
    out["te-b4"] = [q(F(v).limit_denominator(100)) for v in out["te-b4"]]

    def count(d):                                                                                              # leaves and questions of the full tree
        return (1, 0) if d == 0 else tuple(2 * a + b for a, b in zip(count(d - 1), (0, 1)))
    leaves, asked = [1], 0
    while len(leaves) < 23:
        leaves.pop(rnd.randrange(len(leaves)))
        leaves += [1, 1]
        asked += 1
    out["te-b5"] = [q(count(4)[0]), q(count(4)[1]), q(asked)]
    xor = [(a, b, int(a != b)) for a in (0, 1) for b in (0, 1)]
    deeper = True                                                                                              # a further split never raises the training error
    for _ in range(200):
        g = [rows(rnd.randint(0, 6), rnd.randint(0, 6)) for _ in range(2)]
        if all(g):
            deeper &= after(g, err) <= err(g[0] + g[1])
    sizes = [price(F(k, 10))[1] for k in range(1, 60)]
    out["te-b6"] = mc.letters(all(gain(split(xor, j), ent) == 0 for j in (0, 1)), not deeper, sizes == sorted(sizes, reverse=True), True)
    ok = [True] * 2
    for _ in range(200):
        x, y = rnd.sample(range(1, 60), 9), [rnd.choice("ab") for _ in range(9)]
        parts = lambda f: {frozenset(i for i in range(9) if f(x[i]) <= c) for c in map(f, x)}
        ok[0] &= parts(lambda v: v) == parts(lambda v: 100 * v)
        ok[1] &= parts(lambda v: v) == parts(math.log)
    out["te-b7"] = mc.letters(ok[0], ok[1], False, deeper)
    ys = [2, 4, 10, 12]
    left = {k: sse(ys[:k]) + sse(ys[k:]) for k in (1, 2, 3)}
    assert left[1] == left[3] == F(104, 3) and min(left, key=left.get) == 2
    out["te-b8"] = [q(sse(ys)), q(min(left.values())), q(F(10 + 12, 2))]

    # --- band 3 ---
    g = [rows(8, 0), rows(4, 4)]
    out["te-c1"] = [q((err(g[0] + g[1]) - after(g, err)) * 16), q(gain(g, gini))]
    par = [(a, b, c, (a + b + c) % 2) for a, b, c in product((0, 1), repeat=3)]

    def smallest(t):                                                                                           # leaves of the smallest tree without mistakes
        return 1 if len({r[-1] for r in t}) == 1 else min(smallest([r for r in t if r[j] == 0]) + smallest([r for r in t if r[j] == 1]) for j in range(3) if len({r[j] for r in t}) == 2)
    out["te-c2"] = [q(round(max(gain(split(par, j), ent) for j in range(3)), 9)), q(smallest(par))]
    ok = [True] * 3
    for _ in range(4000):
        gs = [[rnd.choice("abc") for _ in range(rnd.randint(1, 3))] for _ in range(rnd.randint(2, 4))]
        a = sum(gs, [])
        if abs(gain(gs, ent) - ent(a)) < 1e-9:
            ok[0] &= all(len(set(x)) == 1 for x in gs)
            ok[1] &= len(gs) >= len(set(a))
            ok[2] &= after(gs, err) == 0
    out["te-c3"] = mc.letters(*ok, False)
    four = {7: 0, 4: 1, 2: 4, 1: 9}
    cost = lambda n, al: four[n] + al * n
    grid = [F(k, 300) for k in range(1, 3000)]
    out["te-c4"] = [q(next(al for al in grid if cost(4, al) >= cost(7, al) - 0 and cost(4, al) <= cost(7, al))), q(next(al for al in grid if cost(1, al) <= min(cost(n, al) for n in (7, 4, 2))))]
    turns = [min(four, key=lambda n: (cost(n, al), n)) for al in grid]
    assert sorted(set(turns), key=turns.index) == [7, 4, 2, 1] and grid[turns.index(2)] == F(3, 2)
    return out
