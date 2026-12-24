"""Answers for /learn/databases/file-organisation. Files are really built: rows are placed one at a time, and every read and write of a
block is counted. The rules on the page (rounding, logarithms, b/2, half of the blocks move) are never used, only asserted."""
import math
import re
from fractions import Fraction as F

import sympy as sp

import math_cases as mc

N = sp.Integer
PAGE, SET, LAB = "src/app/learn/databases/file-organisation/page.tsx", "src/content/databases/files.tsx", "src/components/labs/BlockReadsLab.tsx"


def pack(sizes, room, slot=0):
    "rows laid into blocks one after the other, none crossing a border: the bytes used in each block"
    out = [0]
    for s in sizes:
        assert s + slot <= room
        if out[-1] + s + slot > room:
            out.append(0)
        out[-1] += s + slot
    return out


def spanned(n, size, room):
    "blocks used when rows are written byte after byte"
    block, left = 1, room
    for _ in range(n):
        need = size
        while need:
            if not left:
                block, left = block + 1, room
            step = min(need, left)
            need, left = need - step, left - step
    return block


class Store:
    """one file as a list of blocks, counting. `io` lists ("r" or "w", block); a block read twice in one job counts once."""

    def __init__(self, keys, fit):
        self.fit, self.keys, self.io, self.had = fit, list(keys), [], set()
        self.lay()

    def lay(self):
        self.blocks = [self.keys[i:i + self.fit] for i in range(0, len(self.keys), self.fit)]

    def read(self, b):
        if b not in self.had:
            self.had.add(b)
            self.io.append(("r", b))
        return self.blocks[b]

    def write(self, b):
        self.io.append(("w", b))

    def cost(self, job, *a):
        self.io, self.had = [], set()
        getattr(self, job)(*a)
        return len(self.had), len(self.io) - len(self.had)

    def written(self):
        return {b for k, b in self.io if k == "w"}


class Heap(Store):
    def find(self, k):
        for b in range(len(self.blocks)):
            if k in self.read(b):
                return b

    def between(self, lo, hi):
        for b in range(len(self.blocks)):
            self.read(b)

    def insert(self, k):
        assert len(self.read(len(self.blocks) - 1)) < self.fit
        self.write(len(self.blocks) - 1)

    def delete(self, k):
        self.write(self.find(k))


class Sorted(Store):
    def lay(self):
        self.keys.sort()
        super().lay()

    def spot(self, k):
        "the first block whose last row is at least k"
        lo, hi = 0, len(self.blocks) - 1
        while lo <= hi:
            mid = (lo + hi) // 2
            rows = self.read(mid)
            if k > rows[-1]:
                lo = mid + 1
            elif k < rows[0]:
                hi = mid - 1
            else:
                return mid
        return lo

    find = spot

    def between(self, lo, hi):
        b = self.spot(lo)
        while b < len(self.blocks) and self.read(b)[-1] < hi:
            b += 1

    def insert(self, k):
        "really move the rows: whatever block differs afterwards has been read and written"
        self.spot(k)
        after = Sorted(self.keys + [k], self.fit).blocks
        for b, rows in enumerate(after):
            if b >= len(self.blocks):
                self.write(b)
            elif rows != self.blocks[b]:
                self.read(b)
                self.write(b)

    def delete(self, k):
        self.write(self.spot(k))


class Hash(Store):
    def __init__(self, keys, fit, m):
        self.m = m
        super().__init__(keys, fit)

    def lay(self):
        self.buckets = [[] for _ in range(self.m)]
        for k in self.keys:
            self.buckets[k % self.m].append(k)
        self.blocks, self.where = [], [[] for _ in range(self.m)]
        for b, rows in enumerate(self.buckets):
            for i in range(0, max(1, len(rows)), self.fit):
                self.where[b].append(len(self.blocks))
                self.blocks.append(rows[i:i + self.fit])

    def chain(self, k):
        return self.where[k % self.m]

    def find(self, k):
        for i in self.chain(k):
            if k in self.read(i):
                return i

    def between(self, lo, hi):
        for i in range(len(self.blocks)):
            self.read(i)

    def insert(self, k):
        ids = self.chain(k)
        for i in ids:
            self.read(i)
        self.write(ids[-1])
        if len(self.blocks[ids[-1]]) == self.fit:
            self.write("new")

    def delete(self, k):
        self.write(self.find(k))


def halving(b):
    "most reads a binary search over b blocks can need, over every place it can end"
    f = Sorted([2 * i for i in range(b)], 1)
    return N(max(f.cost("find", k)[0] for k in range(-1, 2 * b)))


def books(b):
    "log2 of b, rounded up, from the powers of 2. Equal to the worst case unless b is a power of 2"
    e = 0
    while 2 ** e < b:
        e += 1
    return e


def extend(keys, fit, bits=1):
    "extendible hashing on the last bits of the key: (entries in the directory, buckets as {ending: keys})"
    depth, buckets = bits, {format(i, f"0{bits}b"): [] for i in range(2 ** bits)}

    def home(k):
        return next(e for e in buckets if format(k, "032b").endswith(e))
    for k in keys:
        while len(buckets[home(k)]) == fit:
            e = home(k)
            old = buckets.pop(e)
            if len(e) == depth:
                depth += 1
            buckets["0" + e], buckets["1" + e] = [], []
            for o in old:
                buckets[home(o)].append(o)
        buckets[home(k)].append(k)
    return 2 ** depth, buckets


def lab_keys():
    t = (mc.ROOT / LAB).read_text(encoding="utf-8")
    fit, buckets, wide = map(int, re.search(r"FIT = (\d+), BUCKETS = (\d+), WIDE = (\d+)", t).groups())
    return [int(v) for v in re.search(r"KEYS = \[([^\]]*)\]", t)[1].split(",")], fit, buckets, wide


def explanation():
    "the numbers in the text, the worked examples and the solutions"
    room = 1024 - 24
    used = pack([240] * 10_000, room)
    assert len(used) == 2500 and room - used[0] == 40 and used[0] == 4 * 240 and round(room / 240, 2) == 4.17
    assert spanned(10_000, 240, room) == 2400
    assert books(2500) == 12 == halving(2500) and books(10_000) == 14 and 2 ** 11 == 2048 and 2 ** 12 == 4096
    for b in range(1, 200):                                  # the remark about powers of 2
        assert halving(b) == books(b) + (b & (b - 1) == 0)
    # the table of costs, on 2,500 blocks of 4
    keys = [pow(i, 5, 1_000_003) for i in range(1, 9_998)]     # one row short, so that there's room for one more
    heap, srt = Heap(keys, 4), Sorted(keys, 4)
    assert len(heap.blocks) == 2500
    assert abs(sum(i // 4 + 1 for i in range(9_997)) / 9_997 - 1250.5) < 1 and heap.cost("find", 5) == (2500, 0) and heap.cost("insert", 5) == (1, 1)
    assert heap.cost("between", 5, 6) == (2500, 0) and heap.cost("delete", keys[4000]) == (1001, 1)
    moved, there = [], set(srt.keys)
    for k in range(501, 1_000_003, 20_003):
        if k not in there:
            s, (a, c) = srt.cost("find", k)[0], srt.cost("insert", k)
            assert s <= 12
            moved.append(a - s + c)
    assert abs(sum(moved) / len(moved) - 2500) < 100, sum(moved) / len(moved)
    assert 2500 / 2 + 1 == 1251 and 12 + 2500 == 2512 and 12 + 1 == 13
    assert 100 * F("10.1") == 1010 and 10 + 100 * F("0.1") == 20 and F(1010, 20) > 50 and 10 / F("0.1") == 100
    # changing the number of buckets moves at least half of the rows, and usually nearly all
    for m in range(2, 30):
        for n in range(2, 30):
            if m != n:
                full = math.lcm(m, n)
                stay = sum(k % m == k % n for k in range(full))
                assert 2 * stay <= full
    assert sum(k % 10 == k % 11 for k in range(110)) == 10
    # the example of extendible hashing, and the directory drawn on the page
    assert extend([4, 6, 9], 2) == (2, {"0": [4, 6], "1": [9]})
    size, got = extend([4, 6, 9, 8], 2)
    assert size == 4 and got == {"1": [9], "00": [4, 8], "10": [6]}
    drawn = re.search(r'name="directory" cols="[^"]*" rows="([^"]*)"', (mc.ROOT / PAGE).read_text(encoding="utf-8"))[1]
    for row in drawn.split("|"):
        end, rows = row.split()
        assert next(v for e, v in got.items() if end.endswith(e)) == [int(v) for v in rows.split("_and_")]
    # the cell: load, and a quarter of the buckets overflow
    h = Hash([pow(i, 5, 1_000_003) for i in range(1, 10_001)], 4, 3000)
    assert round(100 * F(10_000, 12_000)) == 83 and F(23, 100) < F(sum(len(b) > 4 for b in h.buckets), 3000) < F(26, 100)
    # the proof: 50 blocks is the best size, by trying them all
    share = lambda x: F(2 * (2500 + x), 4 * x) + F(x, 2)
    assert min(range(1, 2500), key=share) == 50 and F(2 * 2500, 4 * 50) == 25 == F(50, 2) and 50 / 2500 == 0.02
    # the lab: what its texts say
    keys, fit, m, wide = lab_keys()
    heap, srt, hsh = Heap(keys, fit), Sorted(keys, fit), Hash(keys, fit, m)
    assert len(set(keys)) == 20 and 41 in keys and 42 not in keys and 15 not in keys
    assert hsh.cost("find", 41) == (1, 0) and {hsh.cost("find", k)[0] for k in range(10, 100)} == {1, 2}
    assert hsh.cost("between", 30, 30 + wide)[0] == len(hsh.blocks) and 30 + wide == 45
    assert srt.cost("insert", 15) == (7, 7) and len(srt.blocks) == 7 and heap.cost("insert", 15) == (1, 1)
    assert srt.cost("between", 30, 45)[0] == 3 and srt.cost("find", 41)[0] == srt.cost("find", 42)[0] == 3 and heap.cost("find", 41)[0] == 7


def compute():
    explanation()
    out = {}
    used = pack([300] * 26_000, 4 * 1024 - 96)
    out["f-w1"] = [N(used[0] // 300), N(4000 - used[0]), N(len(used))]
    assert spanned(26_000, 300, 4000) == 1950 and -(-26_000 * 300 // 4096) == 1905
    keys = range(5, 201, 5)
    ten, eleven = Hash(keys, 4, 10), Hash(keys, 4, 11)
    assert len(keys) == 40 and sorted(map(len, ten.buckets)) == [0] * 8 + [20, 20] and sorted(map(len, eleven.buckets)) == [3] * 4 + [4] * 7
    assert [k % 11 for k in list(keys)[:12]] == [5, 10, 4, 9, 3, 8, 2, 7, 1, 6, 0, 5]
    out["f-w2"] = [N(len(ten.blocks) - 10), N(ten.cost("find", 205)[0]), N(eleven.cost("find", 205)[0])]
    b = len(pack([1] * 60_000, 20))
    srt = Sorted(range(0, 2 * b, 2), 1)                     # one key stands for one block
    # a range from the start of any block over 25 blocks: the search, then the neighbours
    worst = max(srt.cost("between", 2 * i, 2 * (i + 24))[0] for i in range(0, b - 25))
    assert worst <= 36
    out["f-w3"] = [N(b // 2), halving(b), halving(b) + 24]
    left, halves = b, []
    while left > 1:
        left //= 2
        halves.append(left)
    assert halves == [1500, 750, 375, 187, 93, 46, 23, 11, 5, 2, 1] and books(60_000) == 16
    b, log = 1000, halving(1000)
    out["f-w4"] = [N(200 * 2 + 100 * (b // 2) + 2 * b), 200 * (log + b) + 100 * log + 2 * b, N(200 * 2 + 100 * 1 + 2 * 1250)]
    assert log == 10 and 100 * log + 2 * b == 3000

    used = pack([100] * 1003, 512)
    out["fl-a1"] = [N(used[0] // 100), N(len(used))]
    out["fl-a2"] = [N(len(pack([400] * 1000, 1000))), N(spanned(1000, 400, 1000))]
    # a job needs a block if some other content of this block alone would change the answer
    base = [[4 * b + i for i in range(4)] for b in range(9)] + [[36, 37]]
    town = lambda k: k % 5 == 0

    def needs(ask):
        "how many of the ten blocks can change the answer"
        n = 0
        for b in range(10):
            other = [rows if i != b else [500, 999] for i, rows in enumerate(base)]
            n += ask(other) != ask(base)
        return n
    flat = lambda file: [k for rows in file for k in rows]
    out["fl-a3"] = mc.letters(needs(lambda f: 500 in flat(f)) == 10, needs(lambda f: sorted(filter(town, flat(f)))) == 10,
                              sum(Heap(flat(base), 4).cost("insert", 500)) >= 10, needs(lambda f: max(flat(f))) == 10)
    out["fl-a4"] = [halving(700), halving(1400)]
    assert books(700) == 10 and books(1400) == 11
    ids = [pow(i, 5, 1_000_003) for i in range(1, 1501)]
    hf = Hash(ids, 4, 500)
    total, buckets = len(hf.blocks), lambda possible: {v % 500 for v in possible}        # the buckets in which an answer may be
    out["fl-a5"] = mc.letters(hf.cost("find", 70)[0] < total, hf.cost("find", 71)[0] < total, len(buckets(range(10 ** 5))) < 500, len(buckets(range(100_000))) < 500)

    out["fl-b1"] = [N(sum((F(4) + 4 + F("0.2")) for _ in range(50))), N(F(8) + sum(F("0.2") for _ in range(50)))]
    assert 410 - 18 == 392 == 49 * 8
    h = Heap(range(1200), 4)
    costs = [sum(h.cost("delete", k)) for k in range(1200)]    # find the row and write its block, for every row
    assert abs(sum(costs) / 1200 - 151) <= 0.5               # exactly 151.5: the statement takes half of the blocks
    kept = [[k for k in rows if k % 3] for rows in h.blocks]
    out["fl-b2"] = [N(300 // 2 + 1), N(len(kept))]
    assert len(pack([1] * sum(map(len, kept)), 4)) == 200
    days = Sorted([d * 1000 + i for d in range(1, 31) for i in range(8)], 4)
    price = lambda k: (k * 7919) % 50
    spots = [[b for b, rows in enumerate(days.blocks) for k in rows if k // 1000 == d] for d in range(1, 31)]
    together = all(max(v) - min(v) + 1 == len(set(v)) for v in spots)
    ordered = all(price(a) <= price(b) for a, b in zip(days.keys, days.keys[1:]))        # what binary search on the price would need
    days.cost("insert", 5)
    out["fl-b3"] = mc.letters(together, ordered, set(range(len(days.blocks))) <= days.written(), days.blocks[-1][-1] == max(days.keys))
    srt = Sorted(range(0, 2 * (40 * 5 - 1), 2), 5)            # 40 blocks of 5, the last one short by one row
    srt.cost("insert", srt.blocks[30][2] + 1)
    assert srt.written() == set(range(30, 40))
    out["fl-b4"] = [N(len(srt.written() - {30})), N(len(srt.written()))]
    m = next(m for m in range(1, 5000) if F(12_000, 10 * m) <= F(8, 10))
    full = Hash(range(48_000), 10, m)
    assert {len(b) for b in full.buckets} == {32}
    out["fl-b5"] = [N(m), N(full.cost("find", 48_000)[0])]
    both = [(len(pack([s] * 600, 1000)), spanned(600, s, 1000)) for s in range(100, 1001, 10)]
    cross = any((i * 300) // 1000 != (i * 300 + 299) // 1000 for i in range(20))
    out["fl-b6"] = mc.letters(pack([300] * 10, 1000)[0] == 900, all(b < a for a, b in both), 1200 > 1000, not cross)
    assert len(pack([250] * 600, 1000)) == spanned(600, 250, 1000) and (3 * 300, 1000 - 900) == (900, 100)
    lens = [96, 120, 76, 150, 60]
    n = max(i for i in range(6) if sum(lens[:i]) + 4 * i <= 500)
    out["fl-b7"] = [N(n), N(500 - sum(lens[:n]) - 4 * n)]
    assert sum(lens[:4]) == 442 and [v + 4 for v in lens] == [100, 124, 80, 154, 64]
    # each job, block by block, on the same rows in three files (hash at 80% load)
    keys = [pow(i, 5, 1_000_003) for i in range(1, 400)]
    H, S_, X = Heap(keys, 4), Sorted(keys, 4), Hash(keys, 4, 125)
    new = [k for k in range(1, 1_000_003, 9_973) if k not in set(keys)]
    avg = lambda f, job, ks: F(sum(sum(f.cost(job, k)) for k in ks), len(ks))
    add, scan, look = [avg(f, "insert", new) for f in (H, S_, X)], [len(f.blocks) for f in (H, S_, X)], [avg(f, "find", keys[::7]) for f in (H, S_, X)]
    week = [sum(f.cost("between", 100_000, 110_000)) for f in (H, S_, X)]
    good = lambda *cost: all(c[0] <= min(c) for c in cost)
    out["fl-b8"] = mc.letters(good(add, scan), good(look), good(add), good(week))

    n = 0
    while 100 * 1250 + n * 1 >= 100 * 1000 + n * 500:
        n += 1
    out["fl-c1"] = [N(n)]
    assert 50 * 499 == 24_950 and 100 * 250 == 25_000 and 50 * 500 == 25_000
    small, big = Heap(range(400), 4), Heap(range(800), 4)
    chain = lambda rows: {len(range(0, len(b), 4)) for b in Hash(range(rows), 4, 25).buckets}
    middle = lambda f: len(f.written())
    s1, s2 = Sorted(range(0, 800, 2), 4), Sorted(range(0, 1600, 2), 4)
    s1.cost("insert", 401), s2.cost("insert", 801)
    out["fl-c2"] = mc.letters(big.cost("find", -1)[0] == 2 * small.cost("find", -1)[0], all(halving(2 * b) == halving(b) + 1 for b in range(1, 130)),
                              chain(1000) == {10} and chain(2000) == {20}, middle(s2) == middle(s1) + 1)
    assert abs(middle(s1) - 50) <= 1 and abs(middle(s2) - 100) <= 1
    text = (mc.ROOT / SET).read_text(encoding="utf-8")
    pairs = re.findall(r"(\d+) \(([01]{5})\)", text[text.index('"fl-c3"'):text.index('"fl-c4"')])
    keys = [int(k) for k, _ in pairs]
    assert len(keys) == 8 and all(format(int(k), "05b") == b for k, b in pairs)
    size, got = extend(keys, 2)
    assert {tuple(sorted(v)) for v in got.values()} == {(4, 12), (22,), (7,), (5,), (1, 17), (9,)} and extend(keys[::-1], 2)[0] == size
    assert sorted(2 ** (4 - len(e)) for e in got) == [1, 1, 2, 4, 4, 4]
    out["fl-c3"] = [N(size), N(len(got))]
    ten = sum(F(12) + F("0.1") for _ in range(10))
    n = 0
    while 12 + F("0.1") * n < ten:
        n += 1
    assert 12 + F("0.1") * n == ten == 121 and 12 / F("0.1") == 120 and 12 + F("0.1") * 1000 < ten and halving(1000) == 10
    out["fl-c4"] = [N(n)]
    return out
