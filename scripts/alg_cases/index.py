"""Answers for /learn/databases/indexes. Indexes are built entry by entry and followed, block by block. Which conditions an ordered index
can use is asked of a real SQLite database, and the rows of the lab are read from its source and looked up here once more."""
import math
import random
import re
import sqlite3
from fractions import Fraction as F
from functools import lru_cache
from itertools import combinations, permutations, product

import sympy as sp

import math_cases as mc

N = sp.Integer
PAGE, SET, LAB = "src/app/learn/databases/indexes/page.tsx", "src/content/databases/indexes.tsx", "src/components/labs/IndexLookupLab.tsx"


@lru_cache(None)
def halving(b):
    "most reads when b sorted blocks are halved, the middle one read each time"
    if b == 0:
        return 0
    mid = (b - 1) // 2
    return 1 + max(halving(mid), halving(b - 1 - mid))


def cut(v, n):
    return [v[i:i + n] for i in range(0, len(v), n)]


class Tree:
    "levels of an index over sorted entries: levels[0] is the lowest, each block a list of (key, position below)"

    def __init__(self, keys, fan):
        self.levels = [cut([(k, i) for i, k in enumerate(keys)], fan)]
        while len(self.levels[-1]) > 1:
            self.levels.append(cut([(b[0][0], i) for i, b in enumerate(self.levels[-1])], fan))

    def sizes(self):
        return [len(lv) for lv in self.levels]

    def down(self, key):
        "blocks read on the way to the last entry that isn't larger, and that entry's position"
        at, reads = 0, 0
        for lv in reversed(self.levels):
            reads += 1
            fit = [e for e in lv[at] if e[0] <= key]
            at = (fit or lv[at])[-1 if fit else 0][1]
        return reads, at

    def stretch(self, key):
        "blocks read to see every entry with this key: down to the first one, then its neighbours on the lowest level"
        hold = [i for i, b in enumerate(self.levels[0]) if b[0][0] <= key <= b[-1][0] and any(k == key for k, _ in b)]
        return len(self.levels) - 1 + len(hold)


def sizes(n, fan):
    "blocks on each level for n entries, without building them"
    out = [len(range(0, n, fan))]
    while out[-1] > 1:
        out.append(len(range(0, out[-1], fan)))
    return out


def sparse(blocks, k):
    "is k in the table, says a sparse index: look into the block of the last first key that isn't larger"
    fit = [b for b in blocks if b[0] <= k]
    return bool(fit) and k in max(fit, key=lambda b: b[0])


def used(columns, where, extra="note", what="*"):
    "the columns that SQLite narrows the search with, or None for a scan"
    db = sqlite3.connect(":memory:")
    names = re.findall(r"\w+", columns)
    db.execute(f"CREATE TABLE T ({', '.join(f'{c} INTEGER' if c in ('day', 'price') else f'{c} TEXT' for c in [*names, extra])})")
    db.execute(f"CREATE INDEX I ON T ({columns})")
    step = db.execute(f"EXPLAIN QUERY PLAN SELECT {what} FROM T {where}").fetchall()[0][3]
    return re.findall(r"(\w+)[=<>]+\?", step) if step.startswith("SEARCH") else None


def lab():
    "rows, sizes and a lookup of my own: {(kind, column, from, to): (index blocks, table blocks)}"
    t = (mc.ROOT / LAB).read_text(encoding="utf-8")
    fit, ent, wide = map(int, re.search(r"FIT = (\d+), ENTRIES = (\d+), WIDE = (\d+)", t).groups())
    rows = [(int(a), b) for a, b in re.findall(r'\[(\d+), "(\w+)"\]', t)]
    towns = sorted({r[1] for r in rows})
    asks = [(0, v, v) for v in range(10, 100)] + [(0, v, v + wide) for v in range(10, 100 - wide)] + [(1, a, a) for a in towns] + [(1, a, b) for a, b in zip(towns, towns[1:])]
    out = {}
    for kind, own in (("none", None), ("primary", 0), ("clustering", 1), ("secondary", 1)):
        data = cut(sorted(rows, key=lambda r: r[own]) if kind in ("primary", "clustering") else rows, fit)
        for col, lo, hi in asks:
            want = [b for b, rs in enumerate(data) if any(lo <= r[col] <= hi for r in rs)]
            if own != col:
                got = list(range(want[0] + 1)) if col == 0 and lo == hi and want else list(range(len(data)))
                out[kind, col, lo, hi] = (set(), set(got))
                continue
            keys = sorted((r[col], b) for b, rs in enumerate(data) for r in rs)
            if kind == "primary":
                keys = [(rs[0][0], b) for b, rs in enumerate(data)]
            if kind == "clustering":
                keys = [(a, min(b for k, b in keys if k == a)) for a in towns]
            index, seen, a, z = cut(keys, ent), set(), 0, len(cut(keys, ent)) - 1
            while a <= z:                                    # halve until the first entry that counts is certain
                m = (a + z) // 2
                seen.add(m)
                before = index[m][-1][0] < lo
                after = index[m][0][0] >= lo if kind == "secondary" else index[m][0][0] > lo
                if not before and not after:
                    a = m
                    break
                a, z = (m + 1, z) if before else (a, m - 1)
            if kind == "secondary":
                while a < len(index):
                    seen.add(a)
                    if index[a][-1][0] > hi:
                        break
                    a += 1
                out[kind, col, lo, hi] = (seen, set(want))
                continue
            before = [b for k, b in keys if k <= lo]
            if not before and lo == hi:
                out[kind, col, lo, hi] = (seen, set())
                continue
            b = before[-1] if before else 0
            got = {b}
            while b + 1 < len(data) and (data[b][-1][col] < hi if col == 0 else data[b][-1][col] <= hi):
                b += 1
                got.add(b)
            assert set(want) <= got, (kind, col, lo, hi)
            out[kind, col, lo, hi] = (seen, got)
    return rows, fit, ent, out


def explanation():
    "the numbers in the text, the lab's texts and the proof"
    fan = 1000 // (12 + 8)
    assert fan == 50 and sizes(2500, fan) == [50, 1] and halving(50) == 6 and halving(2500) == 12 and 10_000 / 4 == 2500
    assert sizes(10_000, fan) == [200, 4, 1] and halving(200) == 8 and sum(sizes(10_000, fan)) == 205 and 2500 / 2 == 1250
    t = Tree(range(10_000), fan)
    assert t.sizes() == [200, 4, 1] and t.down(731) == (3, 731) and sizes(1_000_000, 100) == [10_000, 100, 1]
    assert len(cut(range(3000), 4)) == 750 < 2500 < 3000
    for b in range(1, 3000):                                 # the logarithm on the page, for sizes that aren't a power of 2
        if b & (b - 1):
            assert 2 ** (halving(b) - 1) < b <= 2 ** halving(b)
    # the proof
    rng = random.Random(1)
    for _ in range(3000):
        n, f = rng.randint(1, 10 ** 6), rng.randint(2, 200)
        got = sizes(n, f)
        assert got == [-(-n // f ** (i + 1)) for i in range(len(got))] and f ** len(got) >= n and (len(got) == 1 or f ** (len(got) - 1) < n)
        assert sum(got) < F(n, f - 1) + len(got)
    assert 207 < F(10_000, 49) + 3 < 208 and round(100 / 49) == 2
    # the lab
    rows, fit, ent, out = lab()
    cost = lambda kind, a, b, c=1: len(out[kind, c, a, b][0]) + len(out[kind, c, a, b][1])
    towns, full = sorted({r[1] for r in rows}), len(cut(rows, fit))
    assert len(rows) == len({r[0] for r in rows}) == 24 and full == 8 and sum(r[1] == "Kota" for r in rows) == 4
    assert {a: cost("secondary", a, a) for a in towns} == {"Agra": 7, "Goa": 10, "Kota": 6, "Pune": 11}
    assert all((len(out["secondary", 1, a, b][0]), len(out["secondary", 1, a, b][1])) == (3, 8) for a, b in zip(towns, towns[1:]))
    assert all(cost("clustering", a, a) <= 5 for a in towns)
    # the table "ordered or hashed", its middle column
    assert used("name", "WHERE name = 'Ana'") and used("name", "WHERE name >= 'An' AND name < 'Ao'") and used("town, day", "WHERE town = 'Goa'") == ["town"]
    db = sqlite3.connect(":memory:")
    db.executescript("CREATE TABLE T (name TEXT, note TEXT); CREATE INDEX I ON T (name)")
    assert [r[3] for r in db.execute("EXPLAIN QUERY PLAN SELECT * FROM T ORDER BY name")] == ["SCAN T USING INDEX I"]
    assert "USING COVERING INDEX" in db.execute("EXPLAIN QUERY PLAN SELECT MIN(name) FROM T").fetchall()[0][3]


def compute():
    explanation()
    out = {}
    rows = 4000 // 200
    blocks = len(cut(range(90_000), rows))
    index = len(cut(range(blocks), 4000 // 20))
    out["i-w1"] = [N(index), N(halving(index) + 1), N(halving(blocks))]
    assert blocks == 4500 and F(4500, 200) == F("22.5")
    keys = sorted((["open"] * 18_000) + ["shut"] * 42_000)
    t = Tree(keys, 200)
    assert t.sizes() == [300, 2, 1] and t.stretch("open") == 92
    out["i-w2"] = [N(t.stretch("open") + 18_000), N(3000), N(1 + len(cut(range(18_000), 60_000 // 3000)))]
    assert F(18_000, 3000) == 6
    lv = sizes(1_000_000, 1024 // 16)
    out["i-w3"] = [N(len(lv)), N(sum(lv)), N(len(lv) + 1)]
    assert lv == [15625, 245, 4, 1] and round(15625 / 64, 1) == 244.1 and round(245 / 64, 1) == 3.8 and 15625 - 244 * 64 == 9 and 64 ** 3 == 262_144 and 16.5e6 < 64 ** 4 < 17e6
    order = list(product(range(100), range(1, 366), range(20)))     # town, day, one order; Goa is town 5
    fits = {"town": lambda o: o[0] == 5, "day": lambda o: 1 <= o[1] <= 7}
    got = []
    for cols in ("town, day", "day, town"):
        helps = used(cols, "WHERE town = 'Goa' AND day BETWEEN 1 AND 7")
        got.append(N(sum(all(fits[c](o) for c in set(helps)) for o in order)))
    out["i-w4"] = got
    assert len(order) == 730_000 and sum(fits["town"](o) and fits["day"](o) for o in order) == 140

    out["ix-a1"] = [N(len(cut(range(12_000), 10))), N(12_000)]
    out["ix-a2"] = [N(512 // 16), N(len(cut(range(5000), 32)))]
    assert 156 * 32 == 4992 and 5000 / 32 == 156.25
    # one table: rows in one order. Is there an order that is sorted by both columns?
    rng = random.Random(2)
    two = [(1, 9), (2, 4), (3, 6)]
    both = any(list(p) == sorted(p, key=lambda r: r[0]) and list(p) == sorted(p, key=lambda r: r[1]) for p in permutations(two))
    right = {"dense": True, "sorted": True, "unsorted": True}
    for _ in range(300):
        v = rng.sample(range(100), 24)
        mixed, tidy = cut(v, 4), cut(sorted(v), 4)
        entries = sorted((k, b) for b, r_ in enumerate(mixed) for k in r_)
        for k in range(100):
            right["dense"] &= any(e == k and k in mixed[b] for e, b in entries) == (k in v)
            right["sorted"] &= sparse(tidy, k) == (k in v)
            right["unsorted"] &= sparse(mixed, k) == (k in v)
    assert right["sorted"]
    out["ix-a3"] = mc.letters(both, right["dense"], right["dense"], right["unsorted"])
    t = Tree(range(500_000), 100)
    out["ix-a4"] = [N(len(t.sizes())), N(sum(t.sizes()))]
    assert halving(5000) == 13 and round(5100 / 5000) == 1
    text = (mc.ROOT / SET).read_text(encoding="utf-8")

    def options(pid):
        part = text[text.index(f'id: "{pid}"'):]
        line = part[part.index("options: opts("):part.index("verify:")]
        return [mc.html_text(c) for c in re.findall(r"<code>(.*?)</code>", line)]
    q = options("ix-a5")
    out["ix-a5"] = mc.letters(*[used("town, name", f"WHERE {w}") is not None for w in q])
    assert len(q) == 4 and used("town, name", "WHERE town = 'Goa' AND name = 'Ana'") == ["town", "name"]

    table = len(cut(range(36_000), 12))
    s, d = len(cut(range(table), 150)), len(cut(range(36_000), 150))
    out["ix-b1"] = [N(halving(s) + 1), N(halving(d) + 1), N(halving(table))]
    assert (table, s, d) == (3000, 20, 240) and halving(240) - halving(20) == 3 and 2 ** 3 < 12 < 2 ** 4
    b = halving(len(cut(range(3000), 100)))
    out["ix-b2"] = [N(b + 1 + 20), N(b + 2)]
    assert b == 5
    dense, thin = Tree(range(0, 20_000, 2), 30), Tree(range(0, 20_000, 2 * 20), 30)     # even numbers only: 777 isn't there, 778 is
    assert (len(dense.levels), len(thin.levels)) == (3, 2)
    known = lambda tree, k: any(e == k for b_ in tree.levels[0] for e, _ in b_)
    table = cut(list(range(0, 20_000, 2)), 20)
    ask = lambda k: (dense.down(k)[0], thin.down(k)[0] + (0 if known(thin, k) else 1))
    assert not known(dense, 777) and 778 in table[thin.down(778)[1]]
    out["ix-b3"] = [N(ask(777)[0]), N(ask(777)[1]), N(dense.down(778)[0] + 1)]
    t = Tree([1] * 600 + [7] * 400 + [8] * 99_000, 100)
    assert len(t.sizes()) == 3 and sum(all(k == 7 for k, _ in b_) for b_ in t.levels[0]) == 4
    query = mc.shown(SET)["ix-b4"]
    got = []
    for cols in ("customer", "customer, day"):
        db = sqlite3.connect(":memory:")
        db.executescript(f"CREATE TABLE Orders (nr INTEGER, customer INTEGER, day INTEGER, price INTEGER); CREATE INDEX I ON Orders ({cols})")
        step = lambda s_: "COVERING" in db.execute("EXPLAIN QUERY PLAN " + s_).fetchall()[0][3]
        got.append(N(t.stretch(7) + (0 if step(query) else 400)))
        assert not step(query.replace("SELECT day", "SELECT day, price"))
    out["ix-b4"] = got
    assert t.stretch(7) == 6
    # a hash index helps if the condition names finitely many values: count the fitting names as longer names are allowed
    test = {"name = 'Ana'": lambda s_: s_ == "Ana", "name LIKE 'An%'": lambda s_: s_.startswith("An"), "name < 'C'": lambda s_: s_ < "C",
            "name IN ('Ana', 'Ben')": lambda s_: s_ in ("Ana", "Ben")}
    pool = [["".join(p) for n in range(1, top + 1) for p in product("ABCaen", repeat=n)] for top in (3, 4)]
    q = options("ix-b5")
    assert q == list(test)
    out["ix-b5"] = mc.letters(*[len({sum(map(test[w], names)) for names in pool}) == 1 for w in q])
    assert all(used("name", f"WHERE {w}") for w in q if "LIKE" not in w)
    q = options("ix-b6")
    out["ix-b6"] = mc.letters(*[len(set(used("town, day, price", f"WHERE {w}") or [])) >= 2 for w in q])
    assert len(q) == 4 and used("town, day, price", f"WHERE {q[3]}") == ["town", "day"] and used("town, day, price", f"WHERE {q[1]}") == ["town"] == used("town, day, price", f"WHERE {q[2]}")
    names = ["customer", "day", "price", "note"]
    base = [(1, 5, 90, 3), (2, 5, 40, 3), (1, 8, 70, 4)]
    ix = [("customer",), ("day",), ("customer", "day"), ("price",)]
    content = lambda rs, cols: sorted((tuple(r_[names.index(c)] for c in cols), i) for i, r_ in enumerate(rs))
    differ = lambda new: N(sum(content(base, c) != content(new, c) for c in ix))
    out["ix-b7"] = [differ([*base, (3, 9, 10, 1)]), differ([(1, 6, 90, 3), *base[1:]]), differ([(1, 5, 90, 9), *base[1:]])]
    bits = dict(p.split() for p in re.search(r'cols="value bits" rows="([^"]*)"', text)[1].split("|"))
    assert all(sum(int(bits[c][i]) for c in ("red", "blue", "green")) == 1 == sum(int(bits[c][i]) for c in ("small", "large")) for i in range(8))
    red = [bits["red"][i] == "1" and bits["large"][i] == "1" for i in range(8)]
    blue = [bits["blue"][i] == "1" or bits["small"][i] == "1" for i in range(8)]
    out["ix-b8"] = [N(sum(red)), N(sum(blue))]
    assert "".join(str(int(v)) for v in red) == "00110000" and "".join(str(int(v)) for v in blue) == "11001111"

    even = lambda fit: next(N(p) for p in range(1, 101) if all(F(p, 100) * fit * blocks_ == blocks_ for blocks_ in (100, 700, 5000)))
    out["ix-c1"] = [even(20), even(10)]
    fit = [40, 10 ** 6 - 40, 1, 10 ** 6 // 3]
    out["ix-c2"] = mc.letters(*[10 * n < 50_000 for n in fit])
    assert fit[1] == 999_960 and all(n > 50_000 for n in (fit[1], fit[3]))

    def largest(levels, per):
        "the largest number of rows, found by trying: does one row more need another level?"
        lo, hi = 1, 1
        while len(sizes(len(range(0, hi, per)), 60)) <= levels:
            lo, hi = hi, 2 * hi
        while hi - lo > 1:
            mid = (lo + hi) // 2
            lo, hi = (mid, hi) if len(sizes(len(range(0, mid, per)), 60)) <= levels else (lo, mid)
        return N(lo)
    out["ix-c3"] = [largest(3, 1), largest(3, 10)]
    pool = [p for n in (1, 2, 3) for p in permutations("cdp", n)]            # customer, day, price

    def fewest(queries):
        return next(N(n) for n in range(1, 6) for s_ in combinations(pool, n) if all(any(set(i[:len(q_)]) == set(q_) for i in s_) for q_ in queries))
    out["ix-c4"] = [fewest(["c", "d", "cd", "dp", "cp"]), fewest(["c", "d", "cd", "dp"])]
    serves = lambda s_, q_: any(set(i[:len(q_)]) == set(q_) for i in s_)
    assert all(serves([("c", "d"), ("d", "p"), ("p", "c")], q_) for q_ in ("c", "d", "cd", "dp", "cp")) and not serves([("d", "c"), ("d", "p")], "c")
    return out
