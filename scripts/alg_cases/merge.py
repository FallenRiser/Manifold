"""Answers for programming-and-algorithms/merge-sort. Joins are carried out and counted; "fewest" and "most"
come from trying every deal, every order of the list or every way of pairing the files."""
import functools
import math
import re
from itertools import combinations, permutations

import sympy as sp

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/mergeSort.tsx", mc.ALG + "merge-sort/page.tsx"


def join(a, b):
    a, b, out, looks = list(a), list(b), [], 0
    while a and b:
        looks += 1
        out.append(a.pop(0) if a[0] <= b[0] else b.pop(0))
    return out + a + b, looks


def sort(v):
    if len(v) < 2:
        return list(v), 0
    m = len(v) // 2
    (a, x), (b, y) = sort(v[:m]), sort(v[m:])
    out, z = join(a, b)
    return out, x + y + z


def bottom_up(v, passes):
    v, run = list(v), 1
    for _ in range(passes):
        v = [x for i in range(0, len(v), 2 * run) for x in join(v[i:i + run], v[i + run:i + 2 * run])[0]]
        run *= 2
    return v


def deals(m, k):
    every = range(m + k)
    return [join(a, [x for x in every if x not in a])[1] for a in combinations(every, m)]


@functools.lru_cache(None)
def spread(n):
    "every number of comparisons merge sort can make on n different items"
    if n < 2:
        return frozenset([0])
    a, b = n // 2, n - n // 2
    return frozenset(x + y + j for x in spread(a) for y in spread(b) for j in set(deals(a, b)))


@functools.lru_cache(None)
def cheapest(files):
    "fewest rows copied, over every way of joining two files at a time"
    if len(files) == 1:
        return 0
    return min(files[i] + files[j] + cheapest(tuple(sorted([files[i] + files[j]] + [f for h, f in enumerate(files) if h not in (i, j)])))
               for i, j in combinations(range(len(files)), 2))


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {}
    out["m-w1"] = [join([3, 8, 11, 20], [1, 4, 5, 9, 10])[1]]
    six = [sort(p)[1] for p in permutations(range(6))]
    out["m-w2"] = [max(six), min(six)]
    assert sort([1, 2, 3, 4, 5, 6])[1] == 7 and sort([3, 1, 5, 4, 2, 6])[1] == 11
    out["m-w3"] = mc.ints(mc.run(w["w3"]))
    files, run, left = [40, 25, 60, 30, 15], 0, 0
    for f in files:
        left += run + f if run else 0
        run += f
    out["m-w4"] = [cheapest(tuple(sorted(files))), left]
    # the table of most and fewest
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    for name, pick in (("most", max), ("fewest", min)):
        row = re.search(r"\\text\{" + name + r"\} &((?: \d+ &?)+)", page)[1]
        assert [int(x) for x in re.findall(r"\d+", row)] == [pick(spread(n)) for n in range(2, 9)]
    # the picture of the whole sort works its rows out itself; its caption says that list is a worst case
    figure = (mc.ROOT / "src/components/figures/MergeLevels.tsx").read_text(encoding="utf-8")
    drawn = [int(x) for x in re.findall(r"\d", re.search(r"const LIST = \[([^\]]+)\]", figure)[1])]
    assert "the most eight items can need" in figure and sort(drawn) == (sorted(drawn), max(spread(8)))
    assert bottom_up(drawn, 3) == sorted(drawn)

    out["ms-a1"] = [join([4, 6, 13, 15], [2, 5, 7, 8])[1]]
    out["ms-a2"] = [min(deals(5, 8)), max(deals(5, 8))]
    out["ms-a3"] = bottom_up([7, 2, 9, 4, 3, 8, 1, 6], 2)
    same = lambda f: max(f(2 ** j) for j in range(6, 13)) / min(f(2 ** j) for j in range(6, 13)) < 1.05
    sorted_cost = lambda n: sort(range(n))[1] / (n * math.log2(n))
    stable = all([x for x in pairs_sort(p)] == sorted(p, key=lambda t: t[0])
                 for ks in ([1, 1, 0, 2, 1], [2, 0, 2, 0, 1], [0, 0, 0, 1, 1]) for p in [list(zip(ks, range(5)))])
    out["ms-a4"] = mc.letters(same(sorted_cost), len(join(range(0, 10, 2), range(1, 10, 2))[0]) == 10, stable,
                              all(sort(range(n))[1] < n - 1 for n in range(4, 20)))
    seconds = [[1, 3, 10], [6, 7, 8], [10, 11, 12], [1, 3, 4]]
    out["ms-a5"] = mc.letters(*[join([2, 5, 9], s)[1] == 5 for s in seconds])

    out["ms-b1"] = [max(spread(16)), min(spread(16))]
    out["ms-b2"] = mc.ints(mc.run(c["ms-b2"]))
    options = lambda i, j: [[int(x) for x in s.split()] for s in re.findall(r"<>((?:\d ){7}\d)</>", src[src.index(f'"{i}"'):src.index(f'"{j}"')])]
    src = (mc.ROOT / CONTENT).read_text(encoding="utf-8")
    four = options("ms-b3", "ms-b4")
    assert len(four) == 4
    out["ms-b3"] = mc.letters(*[bottom_up(v, 2) == [3, 5, 8, 9, 1, 2, 6, 7] for v in four])
    out["ms-b4"] = [cheapest(tuple(sorted([12, 35, 5, 20, 8])))]

    @functools.lru_cache(None)
    def T(kind, n):
        if n < 2:
            return 1
        return {"A": lambda: T("A", n // 3) + T("A", (n + 1) // 3) + T("A", n - n // 3 - (n + 1) // 3) + n,
                "C": lambda: T("C", max(1, n // 4)) + T("C", n - max(1, n // 4)) + n,
                "D": lambda: T("D", n // 2) + T("D", n - n // 2) + n * n}[kind]()
    def peel(n):
        return sum(range(2, n + 1)) + n
    grows = lambda f: (f(2 ** 16) / (2 ** 16 * 16)) / (f(2 ** 11) / (2 ** 11 * 11)) < 1.15      # flat against n log n
    out["ms-b5"] = mc.letters(grows(lambda n: T("A", n)), grows(peel), grows(lambda n: T("C", n)), grows(lambda n: T("D", n)))

    out["ms-c1"] = [sort(range(1024, 0, -1))[1]]
    four = options("ms-c2", "ms-c3")
    assert len(four) == 4 and max(spread(8)) == 17
    out["ms-c2"] = mc.letters(*[sort(v)[1] == 17 for v in four])
    out["ms-c3"] = [sp.ceiling(sp.log(sp.factorial(5), 2)), max(sort(p)[1] for p in permutations(range(5)))]

    def looks(n):                                           # worst binary search among n + 1 gaps
        return 0 if n == 0 else 1 + looks(n // 2)
    out["ms-c4"] = [10 ** 6 + 20 - 1, 20 * looks(10 ** 6)]
    assert max(deals(9, 3)) == 11                           # the rule used for the first part, on lists small enough to try
    return out


def pairs_sort(v):
    "merge sort on (key, arrival) pairs, comparing keys only"
    if len(v) < 2:
        return v
    a, b, res = pairs_sort(v[:len(v) // 2]), pairs_sort(v[len(v) // 2:]), []
    while a and b:
        res.append(a.pop(0) if a[0][0] <= b[0][0] else b.pop(0))
    return res + a + b
