"""Answers for k-means/hierarchical-clustering. Every tree is built from the definition of its linkage, over all pairs of members, and
compared with SciPy's. Dendrograms are read from the strings that the page draws."""
import re
from fractions import Fraction as F
from itertools import combinations, product
from math import comb, factorial

import numpy as np
from scipy.cluster import hierarchy as sh

import math_cases as mc
import search_graph as sg

MOD, PAGE = "src/content/learning/linkage.tsx", "src/app/learn/k-means/hierarchical-clustering/page.tsx"
q = mc.q
mean = lambda g: F(sum(g)) / len(g)
sse = lambda g: sum((x - mean(g)) ** 2 for x in g)
LINK = {"single": lambda d: min(d), "complete": lambda d: max(d), "average": lambda d: F(sum(d)) / len(d)}


def joins(n, dist, how):
    "[(height, members)] from a distance function on 0..n-1"
    groups, out = [[i] for i in range(n)], []
    while len(groups) > 1:
        h, a, b = min((LINK[how]([dist(i, j) for i in x for j in y]), x, y) for x, y in combinations(groups, 2))
        out.append((h, sorted(a + b)))
        groups = [g for g in groups if g not in (a, b)] + [a + b]
    return out


on_line = lambda xs, how: [(h, [xs[i] for i in g]) for h, g in joins(len(xs), lambda i, j: abs(F(xs[i]) - xs[j]), how)]


def dendro(s):
    "(joins as {height: members}, order of the leaves)"
    t, out = re.findall(r"\[|\]|[^\s\[\]]+", s), []

    def node():
        if t[0] != "[":
            return [t.pop(0)]
        t.pop(0)
        a, b = node(), node()
        out.append((F(t.pop(0)), sorted(a + b)))
        t.pop(0)
        return a + b
    leaves = node()
    return sorted(out), leaves


groups_at = lambda s, h: len(dendro(s)[1]) - sum(v <= h for v, _ in dendro(s)[0])
meet = lambda s, a, b: min(h for h, g in dendro(s)[0] if a in g and b in g)


def compute():
    out = {}
    page, mod = [(mc.ROOT / p).read_text(encoding="utf-8") for p in (PAGE, MOD)]
    # --- the text ---
    five = [1, 3, 6, 10, 18]
    trees = re.findall(r'<Dendro t="([^"]+)"', page)
    for s, how in zip(trees[:2], ("single", "complete")):
        assert [(h, sorted(map(int, g))) for h, g in dendro(s)[0]] == [(h, sorted(g)) for h, g in on_line(five, how)]
    rng = np.random.default_rng(3)
    for _ in range(20):                                                                                              # against SciPy, and the update rules
        P = rng.normal(size=(8, 2))
        D = np.sqrt(((P[:, None] - P[None]) ** 2).sum(-1))
        for how in LINK:
            assert np.allclose([float(h) for h, _ in joins(8, lambda i, j: F(float(D[i, j])), how)], sh.linkage(P, how)[:, 2])
        a, b, c = [0, 1, 2], [3], [4, 5]
        m = lambda x, y: np.mean([D[i, j] for i in x for j in y])
        assert np.isclose(m(a + b, c), (3 * m(a, c) + m(b, c)) / 4)
        # the proof: together at h exactly if there is a walk in steps of at most h
        Z = sh.linkage(P, "single")
        W = D.copy()
        for k in range(8):
            W = np.minimum(W, np.maximum(W[:, k:k + 1], W[k:k + 1, :]))                                             # smallest possible longest step
        coph = sh.cophenet(Z, None)
        from scipy.spatial.distance import squareform
        assert np.allclose(squareform(coph), W)
    # the lab: two groups by each linkage
    lab = (mc.ROOT / "src/components/labs/LinkageLab.tsx").read_text(encoding="utf-8")
    P = np.array([[float(v) for v in p.split(",")] for p in re.findall(r"\[([\d.]+, [\d.]+)\]", re.search(r"START: P2\[\] = \[(.*)\];", lab)[1])])
    two = {m: {frozenset(np.flatnonzero(c == v)) for v in (1, 2)} for m in ("single", "complete", "ward", "average") for c in [sh.fcluster(sh.linkage(P, m), 2, "maxclust")]}
    row = frozenset(range(8))
    assert len(P) == 11 and row in two["single"] and row not in two["complete"] and row not in two["ward"] and row in two["average"]

    # --- worked examples ---
    _, rows = mc.tables(PAGE, "n={1}")[None]
    T = [[int(v) for v in r[1:]] for r in rows]
    assert all(T[i][j] == T[j][i] for i in range(4) for j in range(4))
    J = {how: joins(4, lambda i, j: F(T[i][j]), how) for how in LINK}
    assert all([h for h, _ in v[:2]] == [3, 4] and v[1][1] == [2, 3] for v in J.values())
    out["h-w1"] = [q(J[how][2][0]) for how in ("single", "complete", "average")]
    A, B, C = [2, 4], [9], [12, 14]
    rise = lambda x, y: sse(x + y) - sse(x) - sse(y)
    out["h-w2"] = [q(rise(A, B)), q(rise(B, C)), q(sse(A) + sse(B + C))]
    assert rise(A, C) == 100
    s = trees[2]
    out["h-w3"] = [q(groups_at(s, F(7, 2))), q(groups_at(s, 5)), q(meet(s, "A", "F")), q(meet(s, "A", "C"))]
    g = sg.graph(PAGE, "n={4}")
    names = sorted(g)
    d = lambda i, j: g[names[i]].get(names[j], F(11))
    J = joins(6, d, "single")
    three = [[i] for i in range(6)]
    for h, m in J[:3]:
        three = [x for x in three if not set(x) <= set(m)] + [m]
    out["h-w4"] = [q(h) for h, _ in J] + [q(max(map(len, three)))]
    assert len(three) == 3

    # --- band 1 ---
    out["hc-a1"] = [q(h) for h, _ in on_line([2, 5, 11, 12, 20], "single")]
    d = [abs(a - b) for a in (1, 2) for b in (6, 10)]
    out["hc-a2"] = [q(LINK[h](d)) for h in LINK]
    out["hc-a3"] = mc.letters(all(len(on_line(five, h)) == 4 for h in LINK), False, True, len({tuple(on_line(five, h)[0][1]) for h in LINK}) == 1)
    s = re.search(r'id: "hc-a4".*?<Dendro t="([^"]+)"', mod, re.S)[1]
    out["hc-a4"] = [q(groups_at(s, 3)), q(meet(s, "C", "E"))]
    pairs = lambda n: n * (n - 1) // 2
    out["hc-a5"] = mc.letters(pairs(7) == sum(1 for _ in combinations(range(7), 2)), 95 < pairs(10000) / pairs(1000) < 105, pairs(10 ** 6) * 8 < 10 ** 11, all(5 * n < pairs(n) for n in range(12, 3000)))
    assert pairs(1000) == 499500 and 5 * 11 == pairs(11)

    # --- band 2 ---
    six = [1, 4, 6, 11, 14, 22]
    J = on_line(six, "complete")
    out["hc-b1"] = [q(h) for h, _ in J]
    assert all(h == max(g) - min(g) for h, g in J)
    chain = on_line(list(range(1, 51)), "single")
    ok = all(h == max(abs(a - b) for a in g for b in g) for xs in (six, five, [3, 4, 9, 11, 30]) for h, g in on_line(xs, "complete"))
    assert {h for h, _ in chain} == {1}
    out["hc-b2"] = mc.letters(row in two["single"], True, 49 > 1, not ok)
    dA, dB = [8] * 3, [4]
    out["hc-b3"] = [q(min(dA + dB)), q(max(dA + dB)), q(mean(dA + dB))]
    Pg, Qg = [-1, 1] * 5, [2, 4] * 5
    assert mean(Pg) == 0 and mean(Qg) == 3
    out["hc-b4"] = [q(rise(Pg, Qg)), q(rise(Qg, [8]))]
    low = high = True
    for _ in range(40):
        xs = [int(v) for v in rng.choice(200, 6, replace=False)]
        for how in ("single", "complete"):
            J = on_line(xs, how)
            for a, b in combinations(xs, 2):
                h = min(h for h, g in J if a in g and b in g)
                low &= how != "single" or h <= abs(a - b)
                high &= how != "complete" or h >= abs(a - b)
    s = re.search(r'id: "hc-b5".*?<Dendro t="([^"]+)"', mod, re.S)[1]
    side = dendro(s)[1]
    assert meet(s, "B", "C") == 9 and side.index("C") == side.index("B") + 1
    out["hc-b5"] = mc.letters(dendro("[[A B 1] C 3]")[0] == dendro("[C [B A 1] 3]")[0], False, low, high)
    L = [2, 3, 3, 5, 9, 12]
    xs = [0]
    for v in L:
        xs.append(xs[-1] + v)                                                                                        # a line whose gaps are the edges
    H = sorted(h for h, _ in on_line(xs, "single"))
    left = lambda h: len(xs) - sum(v <= h for v in H)
    span = [F(k, 2) for k in range(0, 40) if left(F(k, 2)) == 3]
    out["hc-b6"] = [q(len(xs)), q(left(4)), q(span[0]), q(next(F(k, 2) for k in range(0, 40) if left(F(k, 2)) < 3))]
    ways = lambda n: len({frozenset((frozenset(c), frozenset(range(n)) - frozenset(c))) for k in range(1, n) for c in combinations(range(n), k)})
    assert [ways(n) for n in range(2, 9)] == [2 ** (n - 1) - 1 for n in range(2, 9)] and pairs(20) == 190
    out["hc-b7"] = [q(ways(6)), q((2 ** 20 - 2) // 2)]
    A, B, C = np.array([0, 0.]), np.array([8, 0.]), np.array([4, 7.])
    n = np.linalg.norm
    assert n(A - B) < n(A - C) and np.isclose(n(A - C), n(B - C))
    out["hc-b8"] = [q(F(n(A - B)).limit_denominator(1000)), q(F(n((A + B) / 2 - C)).limit_denominator(1000))]

    # --- band 3 ---
    gaps, xs = [3, 1, 4, 1, 5, 9, 2, 6], [0]
    for v in gaps:
        xs.append(xs[-1] + v)
    J = on_line(xs, "single")
    parts = [g for h, g in J[:-1] if not any(set(g) < set(m) for _, m in J[:-1])]
    left_part = max(parts, key=lambda g: -min(g))
    out["hc-c1"] = [q(J[-1][0]), q(len(left_part)), q(9 - len(left_part))]

    def orders(s):
        t = re.findall(r"\[|\]|[^\s\[\]]+", s)

        def node():
            if t[0] != "[":
                return [[t.pop(0)]]
            t.pop(0)
            a, b = node(), node()
            t.pop(0), t.pop(0)
            return [x + y for x in a for y in b] + [y + x for x in a for y in b]
        return node()
    counts = set()
    for s in ("[[[[A B 1] C 2] D 3] E 4]", "[[[A B 1] C 3] [D E 2] 5]"):
        O = {tuple(o) for o in orders(s)}
        counts.add((len(O), sum(abs(o.index("A") - o.index("B")) == 1 for o in O)))
    assert len(counts) == 1 and factorial(5) == 120
    out["hc-c2"] = [q(v) for v in counts.pop()]
    ok = {how: True for how in LINK}
    first = True
    for _ in range(300):
        D = np.zeros((5, 5), int)
        for (i, j), v in zip(combinations(range(5), 2), rng.choice(np.arange(20, 90), 10, replace=False)):
            D[i, j] = D[j, i] = v
        for how in LINK:
            a, b = joins(5, lambda i, j: F(int(D[i, j])), how), joins(5, lambda i, j: F(int(D[i, j]) ** 2), how)
            ok[how] &= [g for _, g in a] == [g for _, g in b]
            first &= a[0][1] == b[0][1]
    out["hc-c3"] = mc.letters(ok["single"], ok["complete"], ok["average"], first)
    assert (1 + 81) / 2 == 41 and 5.5 ** 2 == 30.25
    fit = set()
    for a, b, c in product(range(1, 10), repeat=3):
        D = {(0, 1): a, (0, 2): b, (1, 2): c}
        f = lambda i, j: F(D[min(i, j), max(i, j)])
        if [h for h, _ in joins(3, f, "single")] == [2, 5] and [h for h, _ in joins(3, f, "complete")] == [2, 7]:
            fit.add((joins(3, f, "average")[1][0], a + b + c))
    assert len(fit) == 1
    out["hc-c4"] = [q(v) for v in fit.pop()]
    assert comb(4, 2) == 6
    return out
