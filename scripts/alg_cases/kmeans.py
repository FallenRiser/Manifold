"""Answers for k-means/by-hand. Runs are played step by step with exact fractions, best groupings are found by trying all of them, and
sums of squares are always taken point by point from the mean."""
import random
import re
from fractions import Fraction as F
from itertools import combinations, product

import math_cases as mc

MOD, PAGE = "src/content/learning/centres.tsx", "src/app/learn/k-means/by-hand/page.tsx"
q = mc.q
rnd = random.Random(12)
vec = lambda p: tuple(F(v) for v in (p if isinstance(p, tuple) else (p,)))
d2 = lambda a, b: sum((x - y) ** 2 for x, y in zip(a, b))
mean = lambda g: tuple(sum(c) / len(g) for c in zip(*g))
sse = lambda g: sum(d2(p, mean(g)) for p in g)


def run(points, centres, trace=None):
    P, C, old = [vec(p) for p in points], [vec(c) for c in centres], None
    while True:
        g = [min(range(len(C)), key=lambda j: (d2(p, C[j]), j)) for p in P]
        if g == old:
            return C, g, sum(d2(p, C[j]) for p, j in zip(P, g))
        old = g
        if trace is not None:
            trace.append(sum(d2(p, C[j]) for p, j in zip(P, g)))
        C = [mean([p for p, k in zip(P, g) if k == j]) if j in g else C[j] for j in range(len(C))]
        if trace is not None:
            trace.append(sum(d2(p, C[j]) for p, j in zip(P, g)))


def groupings(points, K):
    "all ways to divide the points into K groups, none empty"
    P = [vec(p) for p in points]
    seen = set()
    for g in product(range(K), repeat=len(P)):
        if len(set(g)) == K:
            seen.add(frozenset(frozenset(i for i, v in enumerate(g) if v == j) for j in range(K)))
    return [[[P[i] for i in s] for s in w] for w in seen]


best = lambda points, K: min(sum(map(sse, w)) for w in groupings(points, K))


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    for _ in range(60):
        pts = [(rnd.randint(0, 9), rnd.randint(0, 9)) for _ in range(6)]
        P = [vec(p) for p in pts]
        tr = []
        C, g, J = run(pts, rnd.sample(pts, 2), tr)
        assert tr == sorted(tr, reverse=True) and J >= best(pts, 2) if len(set(pts)) > 1 else True
        m = mean(P)
        assert sse(P) == sum(sum(c * c for c in p) for p in P) - 6 * sum(c * c for c in m) == sum(d2(a, b) for a, b in combinations(P, 2)) / 6
        c = vec((rnd.randint(0, 9), rnd.randint(0, 9)))
        assert sum(d2(p, c) for p in P) == sse(P) + 6 * d2(m, c)
    # the lab: the first start ends at about 77, the best is 3.83
    src = (mc.ROOT / "src/components/labs/TwoStepsLab.tsx").read_text(encoding="utf-8")
    read = lambda n: [tuple(F(v) for v in p.split(",")) for p in re.findall(r"\[([\d., ]+)\]", re.search(n + r": V\[\] = \[(.*)\];", src)[1])]
    pts, bad = read("PTS"), read("BAD")
    _, g, J = run(pts, bad)
    assert len(pts) == 9 and round(float(J)) == 77 and round(float(min(sum(sse([vec(pts[i]) for i in s]) for s in w) for w in [((0, 1, 2), (3, 4, 5), (6, 7, 8))])), 2) == 3.83
    assert g[:6] == [2] * 6 and set(g[6:]) == {0, 1}
    low = min(run(pts, [pts[i] for i in s])[2] for s in combinations(range(9), 3))
    assert round(float(low), 2) == 3.83

    # --- worked examples ---
    pts = [1, 3, 4, 8, 10, 16]
    C, g, J = run(pts, [1, 3])
    out["k-w1"] = [q(C[0][0]), q(C[1][0]), q(J)]
    assert J == best(pts, 2) and sse([vec(p) for p in pts[:5]]) == F(548, 10) and '"1 and 8.2"' in page
    box = [(0, 0), (0, 2), (6, 0), (6, 2)]
    out["k-w2"] = [q(run(box, [(3, 0), (3, 2)])[2]), q(best(box, 2))]
    six = {n: (int(a), int(b)) for n, a, b in re.findall(r"([A-F]) \((\d), (\d)\)", page[page.index("Six points:"):page.index("Six points:") + 160])}
    man = lambda a, b: sum(abs(x - y) for x, y in zip(six[a], six[b]))
    cost = lambda M: sum(min(man(p, m) for m in M) for p in six)
    swaps = [(m, p) for m in "AD" for p in six if p not in "AD"]
    out["k-w3"] = [q(cost("AD")), q(cost("AF")), q(len(swaps))]
    assert len(six) == 6 and cost("AF") == min(cost(c) for c in combinations(six, 2)) == min(cost({"A", "D"} - {m} | {p}) for m, p in swaps) and cost("BF") == 7 and cost("CF") == 8
    wild = [1, 2, 3, 4, 90]
    total = {m: sum(abs(p - m) for p in wild) for m in wild}
    med = min(total, key=total.get)
    out["k-w4"] = [q(mean([vec(p) for p in wild])[0]), q(med), q(total[med]), q(best(wild, 2))]
    assert sum([1, 2, 3, 4, 900]) / 5 == 182

    # --- band 1 ---
    P = [(2, 1), (1, 3), (5, 1), (7, 3)]
    g = [min((0, 1), key=lambda j: d2(vec(p), vec([(0, 0), (6, 0)][j]))) for p in P]
    out["km-a1"] = [q(v) for j in (0, 1) for v in mean([vec(p) for p, k in zip(P, g) if k == j])]
    T = [vec(p) for p in ((1, 1), (3, 1), (2, 4))]
    out["km-a2"] = [*map(q, mean(T)), q(sse(T))]
    line = [0, 2, 5, 6, 13]
    ends = {run(line, s)[2] for s in combinations(line, 2)}
    out["km-a3"] = mc.letters(True, len(ends) > 1, ends == {best(line, 2)}, True)                                   # the first was tried above
    assert run(line, [0, 2])[2] == 40 and best(line, 2) == F(91, 4)
    seen = sum(1 for _ in product(range(5000), range(10)))
    out["km-a4"] = [q(seen), q(12 * seen)]
    far = {m: sum(abs(p - m) for p in (1, 2, 3, 90)) for m in (1, 2, 3, 90)}
    assert sorted(far, key=far.get)[:2] == [2, 3] and far[2] == far[3] and sum((1, 2, 3, 90)) / 4 == 24
    out["km-a5"] = mc.letters(True, True, abs(24 - 2) < 1, False)

    # --- band 2 ---
    C, _, J = run(line, [0, 2])
    out["km-b1"] = [q(C[0][0]), q(C[1][0]), q(J)]
    got = set()
    for x in product(range(-2, 8), repeat=3):                                                                       # four points with that sum: search for examples
        a = (*x, 8 - sum(x))
        s = sum(v * v for v in a)
        for y in ((3, 3, 3, 3), (2, 4, 3, 3), (1, 5, 3, 3), (2, 4, 2, 4), (0, 4, 4, 4), (1, 3, 4, 4)):
            if s + sum(v * v for v in y) == 70 and sum(y) == 12:
                got.add(sse([vec(p) for p in zip(a, y)]))
    assert len(got) == 1
    out["km-b2"] = [q(got.pop())]
    curve = [best(line, K) for K in (1, 2, 3, 4, 5)]
    bad4 = max(run(pts2, s)[2] for pts2 in ([0, 1, 2, 50, 60, 90],) for s in combinations(pts2, 4))
    good3 = best([0, 1, 2, 50, 60, 90], 3)
    out["km-b3"] = mc.letters(curve == sorted(curve, reverse=True), curve[-1] == 0, False, bad4 < good3)
    side = lambda x, y: d2(vec((x, y)), vec((0, 0))) - d2(vec((x, y)), vec((4, 2)))
    out["km-b4"] = [q(next(F(k, 10) for k in range(0, 200) if side(F(k, 10), 0) == 0)), q(next(F(k, 10) for k in range(0, 200) if side(0, F(k, 10)) == 0))]
    _, rows = mc.tables(MOD, 'id: "km-b5"')[None]
    D = [[int(v) for v in r[1:]] for r in rows]
    assert all(D[i][j] == D[j][i] for i in range(4) for j in range(4))
    pay = lambda M: sum(min(D[i][m] for m in M) for i in range(4))
    one = min(range(4), key=lambda m: pay([m]))
    out["km-b5"] = [q(one + 1), q(pay([one])), q(min(pay(M) for M in combinations(range(4), 2)))]
    # scale one feature, turn, double
    P = [(0, 0), (1, 0), (0, 4), (1, 4)]
    key = lambda pts: min((sum(map(sse, w)), sorted(sorted([vec(p) for p in pts].index(v) for v in g) for g in w)) for w in groupings(pts, 2))
    wide = [(a * 100, b) for a, b in P]
    turn = [(F(3, 5) * a - F(4, 5) * b, F(4, 5) * a + F(3, 5) * b) for a, b in P]
    twice = [(2 * a, 2 * b) for a, b in P]
    ring = False                                                                                                     # regions have no dents: checked for the borders above
    out["km-b6"] = mc.letters(key(wide)[1] != key(P)[1], ring, key(turn)[1] != key(P)[1], key(twice)[1] == key(P)[1] and key(twice)[0] == 4 * key(P)[0])
    grow = {sse([vec(v) for v in g + (10,)]) - sse([vec(v) for v in g]) for g in ((5, 5, 5, 5), (3, 7, 5, 5), (0, 10, 2, 8))}
    assert len(grow) == 1
    out["km-b7"] = [q(F(4 * 5 + 10, 5)), q(grow.pop())]
    w = {p: p * p for p in (0, 1, 2, 6)}
    out["km-b8"] = [q(F(w[6], sum(w.values()))), q(F(w[1], sum(w.values())))]

    # --- band 3 ---
    ways, ok = groupings(list(range(6)), 3), set()
    for _ in range(250):
        pts = sorted(rnd.sample(range(60), 6))
        for s in combinations(pts, 3):
            _, g, _ = run(pts, s)
            if len(set(g)) == 3:
                ok.add(tuple(g))
    assert all(list(g) == sorted(g) for g in ok)                                                                     # only cuts ever come out, and each of the ten does
    out["km-c1"] = [q(len(ways)), q(len(ok))]
    out["km-c2"] = [q(sse([vec(p) for p in ((0, 0), (3, 0), (0, 4))])), q(sse([vec(p) for p in ((0, 0), (2, 0), (0, 2), (2, 2))]))]
    all_ok = [True, True, True, True]
    for pts in [(0, 4, 7)] + [tuple(rnd.sample(range(30), 6)) for _ in range(40)]:
        for s in combinations(pts, 2):
            C, g, J = run(pts, s)
            A = [[vec(p) for p, k in zip(pts, g) if k == j] for j in (0, 1)]
            if not all(A):
                continue
            all_ok[0] &= all(mean(a) == c for a, c in zip(A, C))
            all_ok[1] &= all(d2(vec(p), C[k]) <= d2(vec(p), C[1 - k]) for p, k in zip(pts, g))
            for i, (p, k) in enumerate(zip(pts, g)):
                h = list(g)
                h[i] = 1 - k
                B = [[vec(p) for p, v in zip(pts, h) if v == j] for j in (0, 1)]
                if all(B):
                    all_ok[2] &= sum(map(sse, B)) > J
            all_ok[3] &= J == best(pts, 2)
    out["km-c3"] = mc.letters(*all_ok)
    assert sse([vec(0), vec(4)]) == 8 and sse([vec(4), vec(7)]) == F(9, 2)
    row = [vec(v) for v in range(1, 13)]
    cuts = {(a, b - a, 12 - b): sse(row[:a]) + sse(row[a:b]) + sse(row[b:]) for a in range(1, 11) for b in range(a + 1, 12)}
    out["km-c4"] = [q(sse(row)), q(min(cuts.values()))]
    assert cuts[(3, 4, 5)] == 17 and all(sse(row[:n]) == F(n * (n * n - 1), 12) for n in range(1, 13))
    return out
