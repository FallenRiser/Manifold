"""Answers for programming-and-algorithms/quicksort. Lists are really partitioned and sorted; averages run
over every order of a short list, and chances over every choice of pivot, as exact fractions."""
import functools
import math
import re
from fractions import Fraction as F
from itertools import permutations

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/quicksort.tsx", mc.ALG + "quicksort/page.tsx"


def partition(v, lo, hi, key=lambda x: x):
    i = lo
    for j in range(lo, hi):
        if key(v[j]) < key(v[hi]):
            v[i], v[j] = v[j], v[i]
            i += 1
    v[i], v[hi] = v[hi], v[i]
    return i


def sort(v, key=lambda x: x):
    "(sorted list, comparisons), last item as pivot"
    v, looks, todo = list(v), 0, [(0, len(v) - 1)]
    while todo:
        lo, hi = todo.pop()
        if lo < hi:
            looks += hi - lo
            m = partition(v, lo, hi, key)
            todo += [(lo, m - 1), (m + 1, hi)]
    return v, looks


@functools.lru_cache(None)
def met(lo, hi, a, b):
    "the chance that a and b are compared while sorting lo..hi with random pivots"
    p = F(0)
    for x in range(lo, hi + 1):
        p += 1 if x in (a, b) else met(lo, x - 1, a, b) if x > b else met(x + 1, hi, a, b) if x < a else 0
    return p / (hi - lo + 1)


nums = lambda s: [int(x) for x in s.split()]
could = lambda v: [x for i, x in enumerate(v) if all(y < x for y in v[:i]) and all(y > x for y in v[i + 1:])]


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {}
    v = nums(w["wPass"])
    partition(v, 0, len(v) - 1)
    out["q-w1"] = v
    v = nums(w["wWho"])
    out["q-w2"] = [len(could(v))]
    assert sum(x == i + 1 for i, x in enumerate(v)) == 5
    out["q-w3"] = mc.ints(mc.run(w["w3"]))
    mean = lambda n: F(sum(sort(p)[1] for p in permutations(range(n))), math.factorial(n))
    out["q-w4"] = [mc.q(mean(3)), mc.q(mean(4))]
    H = lambda n: sum(F(1, i) for i in range(1, n + 1))
    A = [F(0)]
    for n in range(1, 101):
        A.append(n - 1 + 2 * sum(A) / n)
        assert A[n] == 2 * (n + 1) * H(n) - 4 * n
    assert all(mean(n) == A[n] for n in range(1, 8))                # the page's recurrence and formula
    assert all(met(1, 9, i, j) == F(2, j - i + 1) for i in range(1, 9) for j in range(i + 1, 10))

    v = nums(c["qA1"])
    partition(v, 0, len(v) - 1)
    out["qs-a1"] = v
    out["qs-a2"] = [sort(range(12))[1], sort([5] * 12)[1]]
    v = [0, 9, 1, 8, 2, 7, 6, 5, 4, 3]
    m = partition(v, 0, 9)
    assert m == 3
    out["qs-a3"] = [len(v[:m]), len(v[m + 1:])]
    ties = [list(zip(ks, "abcde")) for ks in permutations([1, 1, 2, 2, 3])]
    stays = True
    for p in permutations(range(6)):
        u = list(p)
        m = partition(u, 0, 5)
        stays &= sort(u[:m])[0] + [u[m]] + sort(u[m + 1:])[0] == list(range(6))
    src, space, box = w["codeQuick"], {}, [3, 1, 2]
    exec(src[src.index("def quicksort"):src.index("n = 100")], space)
    space["quicksort"](box, 0, 2, lambda lo, hi: hi)                # the very list it was given is sorted now
    out["qs-a4"] = mc.letters(any(sort(t, key=lambda x: x[0])[0] != sorted(t, key=lambda x: x[0]) for t in ties), box == [1, 2, 3],
                              sort(range(400))[1] < 4 * 400 * math.log2(400), stays)

    @functools.lru_cache(None)
    def T(kind, n):
        if n < 2:
            return 0
        if kind == "half":
            return n + T("half", (n - 1) // 2) + T("half", n - 1 - (n - 1) // 2)
        if kind == "tenth":
            return n + T("tenth", n // 10) + T("tenth", n - 1 - n // 10)
        return n + (n - 1) + T("turn", (n - 2) // 2) + T("turn", n - 2 - (n - 2) // 2)      # empty side, then halves
    flat = lambda f: (f(2 ** 17) / (2 ** 17 * 17)) / (f(2 ** 13) / (2 ** 13 * 13)) < 1.2
    out["qs-a5"] = mc.letters(flat(lambda n: T("half", n)), flat(lambda n: T("tenth", n)), flat(lambda n: n * (n - 1) // 2), flat(lambda n: T("turn", n)))

    out["qs-b1"] = mc.ints(mc.run(c["qs-b1"]))
    out["qs-b2"] = mc.letters(*[x in could(nums(c["qB2"])) for x in (2, 5, 8, 9)])
    best = lambda n: 0 if n < 2 else n - 1 + 2 * best((n - 1) // 2)
    counts = [sort(p)[1] for p in permutations(range(7))]
    assert (best(7), 21) == (min(counts), max(counts))
    out["qs-b3"] = [best(15), sort(range(15))[1]]
    text = (mc.ROOT / CONTENT).read_text(encoding="utf-8")
    four = [nums(s) for s in re.findall(r"<>((?:\d ){7}\d)</>", text[text.index('"qs-b4"'):text.index('"qs-b5"')])]
    assert len(four) == 4 and sort(four[3])[1] == 13
    out["qs-b4"] = mc.letters(*[sort(v)[1] == 28 for v in four])
    n, looks = 1023, 0
    while n:
        looks += n - 1
        n = (n - 1) // 2
    out["qs-b5"] = [looks]

    out["qs-c1"] = [mc.q(met(1, 10, 3, 7)), mc.q(met(1, 10, 1, 10))]
    out["qs-c2"] = [sort([0, 1] * 500)[1]]

    def first(v):
        return 0 if len(v) < 2 else len(v) - 1 + first([x for x in v[1:] if x < v[0]]) + first([x for x in v[1:] if x > v[0]])

    def grown(v):
        return (str(v[0]), grown([x for x in v[1:] if x < v[0]]), grown([x for x in v[1:] if x > v[0]])) if v else None
    v = nums(c["qC3"])
    assert grown(v) == mc.tree(c["qC3tree"])
    out["qs-c3"] = [first(v)]
    good = F(sum(k - 1 >= 25 and 100 - k >= 25 for k in range(1, 101)), 100)
    wait = sum(t * good * (1 - good) ** (t - 1) for t in range(1, 200))         # the rest is too small to matter
    out["qs-c4"] = [mc.q(good), mc.q(wait.limit_denominator(1000))]
    return out
