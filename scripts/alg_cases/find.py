"""Answers for programming-and-algorithms/linear-and-binary-search. Looks are counted by searching for
every position of a list, never by the logarithm formula the page teaches."""
from fractions import Fraction as F

import math_cases as mc

PAGE = mc.ALG + "linear-and-binary-search/page.tsx"


class Watched(list):
    "a list that remembers which places were read"
    def __init__(self, v):
        super().__init__(v)
        self.read = []

    def __getitem__(self, i):
        if isinstance(i, int):
            self.read.append(i)
        return super().__getitem__(i)


def search(a, x):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        v = a[mid]
        if v == x:
            return mid
        lo, hi = (mid + 1, hi) if v < x else (lo, mid - 1)
    return -1


def first(a, x):
    lo, hi = 0, len(a)
    while lo < hi:
        mid = (lo + hi) // 2
        lo, hi = (mid + 1, hi) if a[mid] < x else (lo, mid)
    return lo


def looks(n, x):
    a = Watched(range(n))
    search(a, x)
    return len(a.read)


def most(n):
    return max(looks(n, x) for x in [v + d for v in range(n) for d in (0, 0.5)] + [-1])


def compute():
    c, w = mc.shown("src/content/algorithms/searching.tsx"), mc.shown(PAGE)
    out = {}

    a = Watched([4, 9, 13, 18, 22, 27, 31, 37, 42, 50, 58])
    search(a, 37)
    out["f-w1"] = [list.__getitem__(a, i) for i in a.read]
    out["f-w2"] = [most(63), most(64)]
    out["f-w3"] = mc.ints(mc.run(w["w3"]))
    done = lambda t: t // 3 + t // 5 >= 100
    tests = lambda n: max(halvings(n, k) for k in range(1, n + 1))
    out["f-w4"] = [next(t for t in range(1, 1000) if done(t)), tests(300)]

    a = Watched([3, 8, 14, 19, 25, 30, 36, 41, 47])
    assert search(a, 20) == -1
    out["fi-a1"] = [len(a.read), list.__getitem__(a, a.read[-1])]
    out["fi-a2"] = [most(500), most(5000)]
    out["fi-a3"] = [mc.q(F(sum(range(1, 100)), 99)), 99]
    # a4: right on lists with copies and of any length; wrong when out of order; reading alone cannot jump in a chain
    ok = lambda a: all((search(a, x) != -1) == (x in a) for x in range(12))
    out["fi-a4"] = mc.letters(not ok([1, 3, 3, 3, 7]), not ok([5, 1, 9]), chain_steps(1 << 12) > 100 * most(1 << 12), not all(ok(list(range(n))) for n in range(12)))
    each = [looks(15, x) for x in range(15)]
    out["fi-a5"] = [each.count(3), sum(v <= 3 for v in each)]

    ns = [2 ** k for k in (12, 14, 16)]
    grow = [copied(n) for n in ns]
    ratio = grow[2] / grow[1]                               # four times the list: 1, a bit over 1, 4, or more than 4.2
    assert mc.run(c["fi-b1"]) == ["True"]
    out["fi-b1"] = mc.letters(ratio < 1.01, 1.01 < ratio < 2, 3.9 < ratio < 4.1, ratio > 4.2)
    out["fi-b2"] = [mc.q(F(sum(each), 15))]
    copies = [[1] * i + [3] * k + [7] * j for i in range(5) for k in range(6) for j in range(5)]
    out["fi-b3"] = mc.letters(
        all(search(v, 3) == v.index(3) for v in copies if 3 in v),
        all(first(v, 4) - first(v, 3) == v.count(3) for v in copies),
        True,                                               # a list of n copies: the walk covers all n
        any(search(v, 3) == -1 for v in copies if 3 in v))
    hang = lambda up, a, b: any((x, y) == (lo, hi) for lo in range(20) for hi in range(lo + 1, 20)
                                for m in [(lo + hi + up) // 2] for x, y in [(m + a, hi), (lo, m - b)])
    out["fi-b4"] = mc.letters(hang(0, 1, 0), hang(0, 0, 1), hang(1, 0, 1), hang(1, 1, 0))
    out["fi-b5"] = [next(k for k in range(1, 5000) if 1024 * k > 10240 + 11 * k)]

    # c1: the peak at every possible place of 1,000, found by comparing neighbours
    worst = 0
    for top in range(1000):
        lo, hi, n = 0, 999, 0
        while lo < hi:
            mid, n = (lo + hi) // 2, n + 1
            lo, hi = (mid + 1, hi) if mid < top else (lo, mid)
        assert lo == top
        worst = max(worst, n)
    assert 2 ** (worst - 1) < 1000                          # fewer yes-or-no answers cannot tell the places apart
    out["fi-c1"] = [worst]
    out["fi-c2"] = mc.ints(mc.run(c["fi-c2"]))
    p, n = 1, 1
    while p <= 1000:
        p, n = 2 * p, n + 1
    out["fi-c3"] = [n + most(p - p // 2 - 1)]
    # c4: A and C by the method, on every small sorted list; B and D by changing one unread place
    small = [sorted(v) for n in range(1, 7) for v in combos(n)]
    def over_half(v):
        m = v[len(v) // 2]
        return 2 * (first(v, m + 1) - first(v, m)) > len(v)
    a_ok = all(over_half(v) == any(2 * v.count(x) > len(v) for x in v) for v in small)
    c_ok = all(first(v, 3) - first(v, 1) == sum(1 <= x <= 2 for x in v) for v in small)
    even = list(range(2, 202, 2))
    fooled = all(len(set(even[:i] + [even[i - 1]] + even[i + 1:])) < 100 and sum(even[:i] + [even[i - 1]] + even[i + 1:]) != sum(even) for i in range(1, 100))
    out["fi-c4"] = mc.letters(a_ok, not fooled, c_ok, not fooled)
    return {k: [mc.sp.Integer(x) if isinstance(x, int) else x for x in v] for k, v in out.items()}


def halvings(n, answer):
    "yes-or-no tests used to find `answer` among 1..n"
    lo, hi, k = 1, n, 0
    while lo < hi:
        mid, k = (lo + hi) // 2, k + 1
        lo, hi = (lo, mid) if answer <= mid else (mid + 1, hi)
    return k


def chain_steps(n):
    "links followed when the middle of a linked list has to be walked to in every round"
    steps = 0
    while n:
        steps, n = steps + n // 2, n // 2
    return steps


def copied(n):
    "items copied by the slicing version in its worst case, searching to the left for something missing"
    total = 0
    while n:
        n //= 2
        total += n
    return total


def combos(n):
    from itertools import combinations_with_replacement
    return combinations_with_replacement(range(4), n)
