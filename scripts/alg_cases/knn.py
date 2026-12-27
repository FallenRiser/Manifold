"""Answers for k-nearest-neighbors/by-hand. Every prediction is made by brute force with exact fractions: all distances, sorted, first k.
A tie at the place of the last voter raises an error, so no question depends on an arbitrary choice."""
import random
import re
from collections import Counter, defaultdict
from fractions import Fraction as F
from itertools import product

import math_cases as mc

MOD, PAGE = "src/content/learning/neighbours.tsx", "src/app/learn/k-nearest-neighbors/by-hand/page.tsx"
q = mc.q
rnd = random.Random(4)
MAN, SQ, BIG = (lambda d: sum(d)), (lambda d: sum(v * v for v in d)), (lambda d: max(d))
gap = lambda a, b: [abs(F(x) - F(y)) for x, y in zip(a, b)]


def near(rows, query, k, ruler=SQ, strict=True):
    g = sorted(((ruler(gap(x, query)), i) for i, (x, _) in enumerate(rows)))
    if strict and k < len(g):
        assert g[k - 1][0] != g[k][0], "a tie for the last vote"
    return [(d, rows[i][1]) for d, i in g[:k]]


def vote(rows, query, k, ruler=SQ, weight=lambda d: 1, strict=True):
    t = defaultdict(F)
    for d, label in near(rows, query, k, ruler, strict):
        t[label] += weight(d)
    top = max(t.values())
    win = [l for l, v in t.items() if v == top]
    return win[0] if len(win) == 1 else None


def loo(rows, k):
    return sum(vote(rows[:i] + rows[i + 1:], x, k) != l for i, (x, l) in enumerate(rows))


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    assert (MAN([3, 4]), SQ([3, 4]), BIG([3, 4])) == (7, 25, 4)
    for _ in range(300):
        d = [rnd.randint(0, 9) for _ in range(rnd.randint(1, 4))]
        assert BIG(d) ** 2 <= SQ(d) <= MAN(d) ** 2
        a, b, x = [[rnd.randint(-6, 6) for _ in range(2)] for _ in range(3)]
        lhs = 2 * sum((p - s) * v for p, s, v in zip(b, a, x)), sum(p * p for p in b) - sum(p * p for p in a)
        assert (SQ(gap(x, a)) <= SQ(gap(x, b))) == (lhs[0] <= lhs[1])
    # the claim of the proof, on a grid of labelled points: delete a point whose touching cells all share its label, nothing changes
    grid = [(F(i, 2), F(j, 2)) for i in range(-2, 24) for j in range(-2, 24)]
    done = 0
    for _ in range(40):
        pts = [((rnd.randint(0, 10), rnd.randint(0, 10)), rnd.choice("AB")) for _ in range(9)]
        pts = list({p: l for p, l in pts}.items())
        pts = [(p, "A" if p[0] + p[1] < 10 else "B") for p, _ in pts]
        own = {g: sorted((SQ(gap(g, p)), i) for i, (p, _) in enumerate(pts)) for g in grid}
        for i, (p, l) in enumerate(pts):
            # who becomes nearest inside the cell of i once i is gone? By the proof, only cells that touch it
            heirs = {pts[r[1][1]][1] for r in own.values() if r[0][1] == i and r[0][0] < r[1][0]}
            if heirs == {l}:
                rest = pts[:i] + pts[i + 1:]
                assert all(near(rest, g, 1, strict=False)[0][1] == pts[r[0][1]][1] or r[0][0] == r[1][0] for g, r in own.items())
                done += 1
    assert done > 20
    inside = lambda name: re.search(name + r" = \[(.*?)\]\n", page, re.S)[1]
    rows = [((F(x),), l) for x, l in zip(re.findall(r"[\d.]+", inside("lengths")), re.findall(r"[AB]", inside("species")), strict=True)]
    e = [loo(rows, k) for k in (1, 3, 5, 7, 9)]
    assert len(rows) == 13 and min(e) == e[1] < e[0] and e[4] > e[1]

    # --- the lab ---
    src = (mc.ROOT / "src/components/labs/NeighbourShapesLab.tsx").read_text(encoding="utf-8")
    pts = [((F(a), F(b)), c) for a, b, c in re.findall(r"\[([\d.]+), ([\d.]+), ([01])\]", re.search(r"ROWS: Row\[\] = (.*?);\n", src)[1])]
    assert len(pts) == 12 and Counter(c for _, c in pts) == {"0": 6, "1": 6}
    places = [(F(i, 2), F(j, 2)) for i in range(1, 20) for j in range(1, 15)]
    differ = sum(len({vote(pts, g, 3, f, strict=False) for f in (MAN, SQ, BIG)}) > 1 for g in places)
    assert differ > 15                                           # there are places where the three rulers disagree

    # --- worked examples ---
    P = {1: (0, 5), 2: (3, 3), 3: (4, 0)}
    rows = [(p, i) for i, p in P.items()]
    out["k-w1"] = [q(f(gap(P[2], (0, 0)))) for f in (MAN, SQ, BIG)] + [q(near(rows, (0, 0), 1, f)[0][1]) for f in (MAN, SQ, BIG)]
    rows = [((1,), "red"), ((2,), "blue"), ((-2,), "blue"), ((4,), "blue")]
    tot = Counter()
    for d, l in near(rows, (0,), 4):
        tot[l] += 1 / d
    out["k-w2"] = [q(1), q(3), q(tot["red"]), q(tot["blue"])]
    a, b = (1, 1), (5, 3)
    even = lambda p: SQ(gap(p, a)) == SQ(gap(p, b))
    out["k-w3"] = [q(F(a[0] + b[0], 2)), q(F(a[1] + b[1], 2)), q(next(x for x in range(-20, 21) if even((x, 0)))), q(next(y for y in range(-20, 21) if even((0, y)))), q(2 * 4 + 1)]
    assert even((3, 2)) and all(even((x, 8 - 2 * x)) for x in range(-5, 9)) and (SQ(gap((4, 1), a)), SQ(gap((4, 1), b))) == (9, 5)
    rows = [((x,), l) for x, l in mc.tables(PAGE, "n={4}")[None][1]]
    out["k-w4"] = [q(loo(rows, k)) for k in (1, 3, 5)]
    assert all(vote([r for r in rows if r[0] != (4,)], (4,), k) == "A" for k in (1, 3, 5))

    # --- band 1 ---
    d = gap((1, 2, 3), (4, 0, 9))
    r = next(v for v in range(50) if v * v == SQ(d))
    out["kn-a1"] = [q(MAN(d)), q(r), q(BIG(d))]
    D, V = [1, 2, 2], [10, 16, 22]
    out["kn-a2"] = [q(F(sum(V), 3)), q(sum(F(v, d) for v, d in zip(V, D)) / sum(F(1, d) for d in D))]
    ok = [True, True]
    for _ in range(60):
        rows = list({(rnd.randint(0, 30), rnd.randint(0, 30)): rnd.choice("AAB") for _ in range(9)}.items())
        ok[0] &= all(vote(rows, x, 1) == l for x, l in rows)
        most = Counter(l for _, l in rows).most_common()
        if len(most) < 2 or most[0][1] != most[1][1]:
            ok[1] &= vote(rows, (rnd.randint(-9, 40), 3), len(rows)) == most[0][0]
    line = [((F(i),), "B" if i > 20 or i in (4, 9, 15) else "A") for i in range(41) if i not in (23, 30, 36)] + [((F(i),), "A") for i in (23, 30, 36)]
    jumps = lambda k: sum(a != b for a, b in zip(*(lambda v: (v, v[1:]))([vote(line, (F(x) + F(1, 7),), k) for x in range(40)])))
    out["kn-a3"] = mc.letters(*ok, jumps(1) > jumps(3) >= jumps(7), False)
    out["kn-a4"] = [q(50_000 * 20), q(1000 * 50_000 * 20)]
    same = lambda f, g: all(near(rows, (0, 0), 1, f)[0][1] == near(rows, (0, 0), 1, g)[0][1] for rows in ([((3, 3), 1), ((0, 5), 2)],))
    out["kn-a5"] = mc.letters(True, same(MAN, SQ) and same(SQ, BIG), all(MAN([0, v, 0]) ** 2 == SQ([0, v, 0]) == BIG([0, v, 0]) ** 2 for v in range(9)), True)
    assert (MAN([3, 3]), MAN([0, 5]), BIG([3, 3]), BIG([0, 5])) == (6, 5, 3, 5)

    # --- band 2 ---
    rows = [((x, y), l) for x, y, l in mc.tables(MOD, 'id: "kn-b1"')[None][1]]
    out["kn-b1"] = [q(sum(l == "yes" for _, l in near(rows, (5, 5), 3, f))) for f in (MAN, SQ, BIG)]
    A, B = (7, 1), (1, 2)
    far = lambda c: [x * x + (c * y) ** 2 for x, y in (A, B)]
    c = next(F(k, 8) for k in range(8, 200) if far(F(k, 8))[0] == far(F(k, 8))[1])
    out["kn-b2"] = [q(far(1)[0]), q(far(1)[1]), q(c)]
    assert far(c + 1)[0] < far(c + 1)[1] and far(c)[0] == 65
    odd2 = all(2 * v != k for k in (1, 3, 5, 7) for v in range(k + 1))
    odd3 = all(sorted(v)[-1] != sorted(v)[-2] for k in (3, 5) for v in product(range(k + 1), repeat=3) if sum(v) == k)
    scale = all(max((sum(1 / F(d) for d in s), i) for i, s in enumerate(two))[1] == max((sum(1 / (4 * F(d)) for d in s), i) for i, s in enumerate(two))[1]
                for two in [([rnd.randint(1, 9) for _ in range(3)], [rnd.randint(1, 9) for _ in range(2)]) for _ in range(300)])
    out["kn-b3"] = mc.letters(odd2, odd3, True, not scale)
    even = lambda x, y: SQ([x, y]) == SQ(gap((x, y), (6, 2)))
    out["kn-b4"] = [q(next(F(k, 4) for k in range(-80, 80) if even(F(k, 4), y))) for y in (1, 4)]
    rng = 60 - 20
    out["kn-b5"] = [q(F(10, rng) ** 2), q(1), q(next(y for y in range(1, 99) if F(y, rng) ** 2 == 1))]
    data = [((F(x),), F(y)) for x, y in ((1, 5), (2, 1), (4, 7), (6, 3), (9, 8))]
    pred = lambda x, k: (lambda n: sum(v for _, v in n) / k)(near(data, (F(x),), k, strict=False))
    xs = [F(i, 10) for i in range(-50, 200)]
    vals = [pred(x, 2) for x in xs]
    out["kn-b6"] = mc.letters(max(pred(x, k) for x in xs for k in (1, 2, 3)) <= 8, all(pred(x[0], 1) == y for x, y in data), pred(100, 2) != pred(50, 2), len(set(vals)) <= 5)
    cells = lambda d: F(sum(all(v < 2 for v in p) for p in product(range(4), repeat=d)), 4 ** d)
    out["kn-b7"] = [q(cells(3)), q(cells(1) ** 10)]
    assert round(.1 ** .1, 2) == .79 and cells(5) == F(1, 32) and 1000 / 8 == 125
    out["kn-b8"] = [q(3 * F(1, 9)), q(1 / F(3, 2) ** 2)]

    # --- band 3 ---
    rows = [((-4,), "A"), ((0,), "B"), ((10,), "A"), ((14,), "B")]
    n = 60                                                       # count the middles of tiny pieces of the line
    hits = sum(vote(rows, (F(2 * i + 1, 2 * n),), 1) == "B" for i in range(-10 * n, 20 * n))
    out["kn-c1"] = [q(F(hits, n))]
    data = [((F(x),), F(x * x)) for x in range(1, 6)]
    out["kn-c2"] = [q(pred2) for pred2 in ((lambda x: sum(v for _, v in near(data, (F(x),), 3)) / 3)(x) for x in (100, 3))]
    assert sum(v for _, v in near(data, (F(6),), 3)) / 3 == F(50, 3)
    rows = [((x,), "A") for x in (1, 2, 3)] + [((x,), "B") for x in (7, 8, 9)]
    test = [(F(i, 20) + F(1, 997),) for i in range(-60, 300)]
    base = [vote(rows, t, 1, strict=False) for t in test]
    drop = lambda *gone: [vote([r for r in rows if r[0][0] not in gone], t, 1, strict=False) for t in test] == base
    out["kn-c3"] = mc.letters(drop(1, 2), drop(3), drop(8, 9), drop(7))
    assert drop(1, 2, 8, 9)
    res = []
    for a, b in ((5, 5), (6, 4)):
        rows = [((rnd.random(),), l) for l in "A" * a + "B" * b]
        res.append(q(loo(rows, 9)))
    out["kn-c4"] = res
    return out
