"""Answers for /learn/databases/b-plus-trees. Every tree is the string the page draws, and every insert, delete, search and
range is run on it by scripts/bplus_tree.py, which checks all rules after each change. Questions about all trees go through
thousands of random ones, questions about shapes through every shape."""
import random
import re
from itertools import count, permutations

import sympy as sp

import bplus_tree as B
import math_cases as mc

N = sp.Integer
PAGE, SET, LAB = "src/app/learn/databases/b-plus-trees/page.tsx", "src/content/databases/bplus.tsx", "src/components/labs/LeafSplitLab.tsx"
half = B.half


def most(cost, room):
    "the largest whole number whose cost fits, by trying them all"
    n = 0
    while cost(n + 1) <= room:
        n += 1
    return N(n)


def trees(seed, runs, steps=45, top=60, deletes=True):
    "random trees on the way: (p, m, before, key, log, after)"
    R = random.Random(seed)
    for _ in range(runs):
        p, m, t = R.randint(3, 6), R.randint(2, 5), ([], None)
        for _ in range(steps):
            k, log = R.randrange(top), []
            there = k in B.keys(t)
            if there and not deletes:
                continue
            new = (B.delete if there else B.insert)(t, k, p, m, log)
            assert not B.broken(new, p, m), (p, m, B.text(t), k)
            yield p, m, t, k, there, log, new
            t = new


def full(n, p, m):
    return len(n[0]) == m if n[1] is None else len(n[1]) == p


def shapes(n, p):
    "every possible list of level sizes above n leaves"
    if n == 1:
        return [[]]
    return [[q] + rest for q in range(1, n) if q * (half(p) if q > 1 else 2) <= n <= q * p for rest in shapes(q, p)]


def compute():
    out = {}
    w, c = mc.shown(PAGE), mc.shown(SET)
    pic = lambda src, name, p, m: tidy(B.parse(src[name]), p, m)

    def tidy(t, p, m):
        assert not B.broken(t, p, m), (B.broken(t, p, m), B.text(t))
        return t

    # the page: the picture, the table of limits, the two formulas and their numbers, the proof
    t = pic(w, "tMain", 4, 3)
    assert [n[0] for n in B.path(t, 33)] == [[40], [15, 28], [28, 33, 36]] and B.levels(t) == 3
    for p in range(3, 7):
        for m in range(1, 6):
            for L in range(2, 5):
                hi, lo = p ** (L - 1) * m, 2 * half(p) ** (L - 2) * half(m)
                if hi < 900:
                    assert B.fits(hi, p, m, L) and not B.fits(hi + 1, p, m, L) and B.fits(lo, p, m, L) and not B.fits(lo - 1, p, m, L)
    assert 200 ** 2 * 200 == 8_000_000 and 2 * half(200) * half(200) == 20_000 and half(5) == 3
    assert all((m + 1) // 2 == half(m) and 2 * half(m) - 1 <= m for m in range(1, 300))
    for p in range(2, 9):                                   # a full B-tree, counted node by node
        for L in range(1, 5):
            assert sum(p ** i * (p - 1) for i in range(L)) == p ** L - 1

    # what the cell claims, on several shuffles, and the first tree it prints
    space = {}
    exec(w["codeInsert"].split("small = build")[0], space)
    assert (space["MOST_CHILDREN"], space["MOST_KEYS"]) == (4, 3)
    order = [int(v) for v in re.search(r"build\(\[([\d, ]+)\]\)", w["codeInsert"])[1].split(",")]
    as_text = lambda n: " ".join(map(str, n.keys)) + ("" if n.children is None else f"({'|'.join(map(as_text, n.children))})")
    assert as_text(space["build"](order)) == B.text(B.build(order, 4, 3))
    space.update(MOST_CHILDREN=100, MOST_KEYS=100)
    size = lambda keys: len(space["levels"](space["build"](keys))[-1])
    up = list(range(10000))
    assert size(up) == 196 and size(up[::-1]) == 199
    for s in range(3):
        mixed = up[:]
        random.Random(s).shuffle(mixed)
        assert 135 < size(mixed) < 155
    t = B.build(up[:3000], 5, 4)
    assert all(len(n[0]) == 3 for n in B.leaves(t)[:-1])    # nobody comes back to a leaf left behind
    for n in range(1, 200):
        t = B.pack(range(n), 5, 4)
        assert not B.broken(t, 5, 4) and len(B.leaves(t)) == -(-n // 4)

    # the lab: both opening trees, and what putting in 15 does
    lab = (mc.ROOT / LAB).read_text(encoding="utf-8")
    opens = re.findall(r'm: (\d), p: (\d), start: "([^"]+)"', lab)
    want = [[("copy", 15), ("move", 40), ("root", 40)], [("copy", 20), ("move", 25), ("root", 25)]]
    assert len(opens) == 2
    for (m, p, s), logs in zip(opens, want):
        t, log = tidy(B.parse(s), int(p), int(m)), []
        assert full(t, int(p), int(m)) and full(B.path(t, 15)[-1], int(p), int(m)) and 15 not in B.keys(t)
        B.insert(t, 15, int(p), int(m), log)
        assert log == logs

    # worked examples
    out["b-w1"] = [most(lambda p: 6 * p + 14 * (p - 1), 512), most(lambda m: (14 + 8) * m + 6, 512)]
    assert 26 * 6 + 25 * 14 == 506 and 512 // 20 == 25
    can = B.levels_for(120, 5, 4)
    out["b-w2"] = [N(min(can)), N(max(can))]
    assert [max(n for n in range(1, 520) if B.fits(n, 5, 4, L)) for L in (1, 2, 3, 4)] == [4, 20, 100, 500]
    assert [min(n for n in range(1, 330) if B.fits(n, 5, 4, L)) for L in (2, 3, 4, 5, 6)] == [4, 12, 36, 108, 324] and 3 ** 4 * 2 == 162
    t, log, seen = ([], None), [], []
    for k in (50, 20, 70, 30, 60, 80, 10, 25):
        before = len(log)
        t = B.insert(t, k, 3, 3, log)
        if len(log) > before:
            seen.append(t)
    splits = [e for e in log if e[0] != "root"]
    out["b-w3"] = [N(len(splits)), N(B.levels(t))]
    assert log == [("copy", 50), ("root", 50), ("copy", 70), ("copy", 25), ("move", 50), ("root", 50)] and B.nodes(t) == 7
    assert [B.text(x) for x in seen] == [w["tW3a"], w["tW3b"], w["tW3d"]]
    assert B.broken(B.parse(w["tW3c"]), 3, 3) == ["inner size [25, 50, 70]"] and not B.broken(B.parse(w["tW3c"]), 4, 3)
    log = []
    t = B.delete(pic(w, "tW4a", 4, 3), 10, 4, 3, log)
    assert B.text(t) == w["tW4b"] and log == [("lend", "leaf")]
    log = []
    t = B.delete(t, 5, 4, 3, log)
    assert B.text(t) == w["tW4c"] and log == [("merge", "leaf"), ("merge", "inner"), ("shrink", "root")] and len(B.keys(t)) == 7 and not B.fits(7, 4, 3, 3)
    out["b-w4"] = [N(B.levels(t)), *map(N, t[0])]

    # band 1
    worlds = list(trees(1, 260))
    ends = [(p, m, new) for p, m, _, _, _, _, new in worlds]
    five = B.build(range(400), 7, 2)                        # C: a signpost can outlive its key, so no record hangs on it
    six = {len(n[1]) for r in B.rows(five) for n in r if n[1] and len(n[0]) == 5} | {len(n[1]) for _, _, t in ends for r in B.rows(t) for n in r if n[1] and len(n[0]) == 5}
    out["bp-a1"] = mc.letters(all((k in B.keys(new)) != there for _, _, _, k, there, _, new in worlds), six == {6},
                              all(set(B.inner_keys(t)) <= set(B.keys(t)) for _, _, t in ends),
                              all(len({len(B.path(t, k)) for k in range(-1, 61)}) == 1 for _, _, t in ends[::7]))
    t = pic(c, "tA2", 4, 3)
    way = B.path(t, 28)
    assert 28 not in B.keys(t) and way[-1][0] == [30, 33]
    out["bp-a2"] = [N(len(way)), N(min(way[-1][0]))]
    least = lambda n: min(x for x in range(1, n + 1) if 2 * x >= n)
    first = next(new for p, m, *_, log, new in worlds if ("root" in [e[0] for e in log]))
    out["bp-a3"] = [N(9 - 1), N(least(9) - 1), N(least(8)), N(len(first[1]))]
    assert least(7) == 4 and least(8) - 1 == 3
    out["bp-a4"] = mc.letters(*[not B.broken(([s], [([12, 18], None), ([25, 31], None)]), 3, 3) for s in (18, 19, 25, 26)])
    log = []
    t = B.insert(pic(c, "tA5", 4, 3), 30, 4, 3, log)
    assert B.text(t) == "20 30 45(5 10|20 25|30 40|45 60)" and [e[0] for e in log] == ["copy"]
    out["bp-a5"] = [N(log[0][1]), N(B.nodes(t))]

    # band 2
    out["bp-b1"] = [most(lambda p: 8 * p + 12 * (p - 1), 1000), most(lambda m: 22 * m + 8, 1000), most(lambda p: 8 * p + 22 * (p - 1), 1000)]
    assert (34 * 8, 33 * 22, 35 * 8 + 34 * 22) == (272, 726, 1028)
    sure = next(n for n in count(1) if max(B.levels_for(n + 1, 6, 5)) > 4)
    out["bp-b2"] = [N(sure), N(max(n for n in range(1070, 1100) if B.fits(n, 6, 5, 4)))]
    assert B.levels_for(400, 6, 5) == [4, 5] and max(B.levels_for(162, 6, 5)) == 5
    rise, fall = [], []
    a, b = B.build(range(1, 101), 5, 4, rise), B.build(range(100, 0, -1), 5, 4, fall)
    out["bp-b3"] = [N(len(B.leaves(a))), N(len(B.leaves(b))), N(len(B.leaves(B.pack(range(1, 101), 5, 4))))]

    def when(order):
        "the arrivals, counted from 1, at which a leaf splits"
        t, hits = ([], None), []
        for i, k in enumerate(order, 1):
            log = []
            t = B.insert(t, k, 5, 4, log)
            hits += [i] * sum(e[0] == "copy" for e in log)
        return hits
    assert when(range(1, 101)) == list(range(5, 99, 3)) and len(range(5, 99, 3)) == 32 and when(range(100, 0, -1)) == list(range(5, 100, 2)) and len(range(5, 100, 2)) == 48
    assert [len(n[0]) for n in B.leaves(a)] == [3] * 32 + [4] and [len(n[0]) for n in B.leaves(b)] == [4] + [2] * 48
    src = (mc.ROOT / SET).read_text(encoding="utf-8")
    assert re.findall(r"^      <BTreeDraw t=\{(tB4\w)\}", src, re.M) == ["tB4A", "tB4B", "tB4C", "tB4D"]
    bad = [B.broken(B.parse(c[f"tB4{x}"]), 3, 3) for x in "ABCD"]
    assert bad[1] == ["side [5, 20]"] and bad[2] == ["leaf size [15]"] and 18 not in B.keys(B.parse(c["tB4A"]))
    out["bp-b4"] = mc.letters(*[not b for b in bad])
    got, read = B.span(pic(c, "tB5", 4, 3), 22, 47)
    assert got == [25, 30, 35, 40, 45] and read == 3 + 2
    out["bp-b5"] = [N(read), N(read + len(got))]
    log = []
    t = B.insert(pic(c, "tB6", 4, 3), 22, 4, 3, log)
    assert [e[0] for e in log] == ["copy", "move"] and t[0] == [35, 60] and [n[0] for n in B.rows(t)[1]] == [[20, 25], [48], [75]] and [35, 40] in [n[0] for n in B.leaves(t)]
    out["bp-b6"] = [N(log[0][1]), N(log[1][1]), N(B.levels(t))]
    log = []
    t = B.delete(pic(c, "tB7", 4, 3), 15, 4, 3, log)
    assert B.text(t) == c["tB7end"] and log == [("merge", "leaf"), ("lend", "inner")] and B.levels(t) == 3
    out["bp-b7"] = [*map(N, t[0]), N(len(B.leaves(t)))]
    R, once, early, late = random.Random(4), True, False, False
    for _ in range(150):
        p, ks = R.randint(3, 7), R.sample(range(0, 200, 2), R.randint(5, 60))
        t = ([], None)
        for k in ks:
            t = B.b_insert(t, k, p)
        assert not B.broken(t, p, p - 1, plus=False)
        every = [k for row in B.rows(t) for n in row for k in n[0]]
        once &= sorted(every) == sorted(ks)
        early |= any(len(B.b_path(t, k)) < B.levels(t) for k in ks)
        late |= any(len(B.b_path(t, k)) < B.levels(t) for k in range(-1, 201, 2))
    twice = any(set(B.inner_keys(t)) & set(B.keys(t)) for _, _, t in ends)
    room = all(most(lambda p: a * p + k * (p - 1), 512) >= most(lambda p: a * p + (k + r) * (p - 1), 512) for a in range(4, 13) for k in range(4, 21) for r in range(4, 13))
    out["bp-b8"] = mc.letters(once and twice, room, early, late)

    # band 3
    roots = [B.build(o, 4, 3)[0] for o in permutations((10, 20, 30, 40, 50))]
    assert roots.count([30]) == 48
    out["bp-c1"] = [N(roots.count([40]))]
    # every shape above 57 leaves
    ways = shapes(57, 5)
    signs = {57 + sum(s[:-1]) - sum(s) for s in ways}       # children (every node but the root) minus inner nodes
    assert len(signs) == 1 and [12, 3, 1] in ways and all(len(B.inner_keys(t)) == len(B.leaves(t)) - 1 for _, _, t in ends)
    out["bp-c2"] = [N(signs.pop()), N(min(map(sum, ways)))]
    assert 57 + 12 + 3 - 16 == 56
    seen = set()
    for run in range(400):
        R = random.Random(run)
        p, m, t, log = R.randint(4, 6), R.randint(2, 4), ([], None), []
        for k in R.sample(range(500), 60):
            t = B.insert(t, k, p, m, log)
            kinds = [e[0] for e in log]
            assert kinds.count("copy") + kinds.count("move") == B.nodes(t) - B.levels(t)
            if list(map(len, B.rows(t))) == [1, 4, 14]:
                seen.add((kinds.count("copy"), kinds.count("move"), kinds.count("root")))
    assert len(seen) == 1
    a, b, tops = seen.pop()
    assert tops == 2
    out["bp-c3"] = [N(a), N(b)]
    tall, back, one, signs = True, True, True, True
    for p, m, t, k, there, log, new in worlds:
        d = B.levels(new) - B.levels(t)
        if there:
            one &= d >= -1
        else:
            tall &= d < 1 or all(full(n, p, m) for n in B.path(t, k))
            back &= B.delete(new, k, p, m) == t
        signs &= set(B.inner_keys(new)) <= set(B.keys(new))
    out["bp-c4"] = mc.letters(tall, back, one, signs)
    t = B.insert(pic(c, "tC4", 4, 4), 5, 4, 4)
    assert B.text(t) == "30 50(5 10 20|30 40|50 60)" and B.text(B.delete(t, 5, 4, 4)) == c["tC4end"]
    assert B.text(B.delete(B.parse("20(5 10|20 30 40)"), 20, 4, 4)) == "20(5 10|30 40)"
    return out
