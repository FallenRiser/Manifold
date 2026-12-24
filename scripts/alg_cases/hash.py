"""Answers for programming-and-algorithms/hash-tables. Every table is really filled; questions about
arrival orders try every order; averages are taken over every case with exact fractions."""
from fractions import Fraction as F
from itertools import combinations, permutations

import math_cases as mc

PAGE = mc.ALG + "hash-tables/page.tsx"


def fill(keys, m, step=lambda k: 1):
    "the table, and the slots each key looked at"
    t, walks = [None] * m, []
    for k in keys:
        s, walk = k % m, []
        while True:
            walk.append(s)
            if t[s] is None:
                break
            s = (s + step(k)) % m
        t[s] = k
        walks.append(walk)
    return t, walks


def looks_missing(t, start):
    "looks for a key that is not there: up to and including the first free slot"
    m = len(t)
    for n in range(m):
        if t[(start + n) % m] is None:
            return n + 1
    return m


def find(t, k):
    "looks until k is found, or None when a free slot stops the search first"
    m = len(t)
    for n in range(m):
        s = (k + n) % m
        if t[s] is None:
            return None
        if t[s] == k:
            return n + 1


def row(s):
    return [None if v == "." else int(v) for v in s.split()]


def compute():
    c, w = mc.shown("src/content/algorithms/hashing.tsx"), mc.shown(PAGE)
    out = {}

    keys = [43, 23, 64, 14, 33]
    t, walks = fill(keys, 10)
    out["h-w1"] = [t.index(33), sum(map(len, walks))]
    hole = [None if v == 23 else v for v in t]
    assert hole == row(w["tHole"])
    out["h-w2"] = [sum(find(hole, k) is None for k in keys if k != 23), find(t, 33)]
    out["h-w3"] = mc.ints(mc.run(w["w3"]))
    full = row(w["tBlock"])
    assert [i for i, v in enumerate(full) if v] == [2, 3, 4, 7] and full == fill([42, 13, 33, 7], 10)[0]
    ends = [(s + looks_missing(full, s) - 1) % 10 for s in range(10)]
    out["h-w4"] = [mc.q(F(ends.count(5), 10)), mc.q(F(ends.count(8), 10)), mc.q(F(sum(looks_missing(full, s) for s in range(10)), 10))]

    out["hh-a1"] = [k - 13 * (k // 13) for k in (40, 65, 100)]
    # expected looks when each look is an independent even draw: E = 1 + a E
    a = F(150, 200)
    out["hh-a2"] = [mc.q(a), mc.q(1 / (1 - a))]
    t, walks = fill([17, 26, 3, 8, 1], 9)
    out["hh-a3"] = [t.index(1), sum(map(len, walks))]
    # a4: slots touched as the table grows, always half full, keys spread evenly
    def cost(job, m):
        ks = [(i * 7919) % (50 * m) for i in range(m // 2)]
        t, walks = fill(ks, m)
        return {"add": sum(map(len, walks)) / len(ks), "find": sum(find(t, k) for k in ks) / len(ks), "all": m}[job]
    flat = lambda job: cost(job, 4001) < 2 * cost(job, 499)
    out["hh-a4"] = mc.letters(flat("all"), flat("add"), flat("all"), flat("find"))
    worst = lambda n: max(len(x) for x in fill([5 + 101 * i for i in range(n)], 101)[1])
    out["hh-a5"] = mc.letters(False, False, worst(40) == 2 * worst(20) == 40, False)

    t, _ = fill([24, 13, 46, 35], 11, step=lambda k: 1 + k % 10)
    out["hh-b1"] = [t.index(k) for k in (13, 46, 35)]
    t, _ = fill([0, 5, 10], 5)
    gone = [None if v == 5 else v for v in t]
    # with a marker (any value that is not a key) the search has to walk on to find 10
    marked = ["deleted" if v == 5 else v for v in t]
    out["hh-b2"] = mc.letters(find(marked, 10) is None, find(gone, 10) is None, marked[1] == "deleted" and find([0, 20, 10, None, None], 10) == 3, False)
    t = row(c["tB3"])
    stored = [v for v in t if v is not None]
    assert any(fill(p, 8)[0] == t for p in permutations(stored))
    out["hh-b3"] = [mc.q(F(sum(find(t, k) for k in stored), len(stored))), mc.q(F(sum(looks_missing(t, s) for s in range(8)), 8))]
    out["hh-b4"] = mc.letters(200 / 50 > 1, False, looks_missing([1] * 8, 3) == 8, all(k % 8 == k % 16 for k in range(100)))
    out["hh-b5"] = mc.ints(mc.run(c["hh-b5"]))

    t = row(c["tC1"])
    out["hh-c1"] = [sum(fill(p, 11)[0] == t for p in permutations([v for v in t if v is not None]))]
    pairs = len(list(combinations(range(40), 2)))
    # expected shared pairs: check "pairs / slots" by listing every placement of a few keys, then use it
    from itertools import product
    for n, m in ((3, 4), (4, 3), (5, 4)):
        every = list(product(range(m), repeat=n))
        assert F(sum(sum(x == y for x, y in combinations(p, 2)) for p in every), len(every)) == F(len(list(combinations(range(n), 2))), m)
    out["hh-c2"] = [mc.q(F(pairs, 390)), next(m for m in range(1, 2000) if F(pairs, m) == 1)]
    totals = {sum(map(len, fill(p, 11)[1])) for p in permutations([14, 25, 36, 4, 16, 9, 20])}
    out["hh-c3"] = [max(totals), min(totals)]
    out["hh-c4"] = mc.letters(*[{(6 * i) % m for i in range(500)} == set(range(m)) for m in (15, 25, 16, 35)])
    return {k: [mc.sp.Integer(x) if isinstance(x, int) else x for x in v] for k, v in out.items()}
