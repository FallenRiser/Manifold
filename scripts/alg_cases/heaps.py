"""Answers for programming-and-algorithms/heaps, from the statements.

Paper problems run on a small min-heap written here. Questions about what is POSSIBLE are settled by
listing every heap of a small size, or by growing heaps one value at a time for the larger ones.
"""
import re
from itertools import permutations

import math_cases as mc

PAGE = mc.ALG + "heaps/page.tsx"


def is_heap(a):
    return all(a[(i - 1) // 2] <= a[i] for i in range(1, len(a)))


def push(a, x):
    a.append(x)
    i, n = len(a) - 1, 0
    while i and a[i] < a[(i - 1) // 2]:
        p = (i - 1) // 2
        a[i], a[p], i, n = a[p], a[i], p, n + 1
    return n


def sink(a, i, end=None, big=False):
    end, n = len(a) if end is None else end, 0
    better = (lambda x, y: x > y) if big else (lambda x, y: x < y)
    while True:
        kids = [k for k in (2 * i + 1, 2 * i + 2) if k < end]
        if not kids:
            return n
        k = kids[1] if len(kids) == 2 and better(a[kids[1]], a[kids[0]]) else kids[0]
        if not better(a[k], a[i]):
            return n
        a[i], a[k], i, n = a[k], a[i], k, n + 1


def take(a):
    top, last = a[0], a.pop()
    if a:
        a[0] = last
        sink(a, 0)
    return top


def level_order(s):
    "a drawn tree as the list it stands for; fails if the shape has a gap"
    out, todo = [], [mc.tree(s)]
    while todo:
        t = todo.pop(0)
        if t is None:
            assert not any(todo), "not a complete tree"
            break
        out.append(int(t[0]))
        todo += [t[1], t[2]]
    assert is_heap(out)
    return out


def places(n, rank):
    """indices where the rank-th smallest of n different numbers can be. A heap is filled by writing
    1, 2, 3, ... each time into a free place whose parent is already filled; follow every such history."""
    states = {frozenset()}
    for step in range(rank):
        nxt, last = set(), set()
        for s in states:
            for i in range(n):
                if i not in s and (i == 0 or (i - 1) // 2 in s):
                    nxt.add(s | {i})
                    last.add(i)
        states = nxt
    return last


def compute():
    c, w = mc.shown("src/content/algorithms/heaps.tsx"), mc.shown(PAGE)
    out = {}

    a = [3, 8, 5, 12, 10, 9, 6]
    assert is_heap(a)
    push(a, 4)
    out["h-w1"] = a
    a = level_order(w["w2"])
    take(a)
    out["h-w2"] = a
    out["h-w3"] = mc.ints(mc.run(w["w3"]))
    out["h-w4"] = [len(places(15, 3)), len(places(15, 15))]
    drawn, row = w["tShow"], re.search(r'cells=\{\[(.*?)\]\}', (mc.ROOT / PAGE).read_text(encoding="utf-8"))[1]
    assert level_order(drawn) == [int(v) for v in re.findall(r"\d+", row)]      # tree and list agree on the page

    back = {k: i for i in range(50) for k in (2 * i + 1, 2 * i + 2)}
    out["hp-a1"] = [back[11], 23, 24] if back[23] == back[24] == 11 else None
    out["hp-a2"] = mc.letters(*map(is_heap, ([1, 4, 2, 9, 5, 3, 8], [2, 3, 6, 7, 4, 5, 9], [1, 2, 3, 4, 5, 6, 7], [3, 5, 4, 6, 5, 2, 8])))
    a = level_order(c["tA3"])
    n = push(a, 3)
    out["hp-a3"] = [n, a[1]]
    # worst case of taking the smallest from 100: remove the top, last item sinks as far as the tree goes
    a = list(range(100))                                    # sorted, and its last item is the largest: it sinks to the bottom
    top_swaps = 0
    for first in (list(range(100)), deepest(99)):
        b = first[:]
        if len(b) == 100:
            b[0] = b.pop()
        top_swaps = max(top_swaps, sink(b, 0))
    height = max(len(bin(i + 1)) - 3 for i in range(99))
    assert top_swaps <= height
    out["hp-a4"] = [sum(2 * i + 1 >= 100 for i in range(100)), height if top_swaps == height else None]
    heaps7 = [p for p in permutations(range(1, 8)) if is_heap(p)]
    assert len(places(20, 1)) == 1
    out["hp-a5"] = mc.letters(places(20, 1) == {0}, leaves(20) == {19}, places(20, 2) == {1, 2}, all(p[1] < p[2] for p in heaps7))

    a = [1, 4, 2, 9, 5, 6, 3, 10]
    assert is_heap(a) and [take(a), take(a)] == [1, 2]
    out["hp-b1"] = a
    out["hp-b2"] = mc.ints(mc.run(c["hp-b2"]))
    assert all(leaves(n) == places(n, n) for n in range(1, 13))      # the largest sits exactly where nothing is below
    out["hp-b3"] = mc.letters(60 in leaves(100), 40 in leaves(100), 5 in places(100, 3), 8 in places(100, 3))
    # b4: how many items each job has to touch, for growing n; logarithmic jobs grow by a constant per doubling
    ns = [2 ** k - 1 for k in range(4, 12)]
    logs = lambda f: all(f(b) - f(a) <= 2 for a, b in zip(ns, ns[1:]))
    out["hp-b4"] = mc.letters(logs(lambda n: sink(deepest(n), 0)), logs(lambda n: len(leaves(n))),
                              logs(lambda n: push(list(range(1, n)), 0)), logs(lambda n: n))     # D: 17 can be anywhere but the top
    a = [4, 9, 2, 7, 6, 8]
    for i in range(len(a) // 2 - 1, -1, -1):
        sink(a, i, big=True)
    a[0], a[-1] = a[-1], a[0]
    sink(a, 0, end=len(a) - 1, big=True)
    out["hp-b5"] = a

    out["hp-c1"] = [sum(map(is_heap, permutations(range(6))))]
    # c2: brute force for small n, then a list that reaches the same bound for 1000
    most = lambda n: max(build(list(p)) for p in permutations(range(n)))
    depth = lambda i, n: 0 if 2 * i + 1 >= n else 1 + depth(2 * i + 1, n)
    bound = lambda n: sum(depth(i, n) for i in range(n))
    assert all(most(n) == bound(n) for n in range(1, 8))
    assert build(hardest(1000)) == bound(1000)
    out["hp-c2"] = [bound(1000)]
    out["hp-c3"] = mc.ints(mc.run(c["hp-c3"]))
    out["hp-c4"] = [len(leaves(1000)) - 1, len(places(1000, 2)) - 1]
    return {k: [mc.sp.Integer(x) if isinstance(x, int) else x for x in v] for k, v in out.items()}


def leaves(n):
    return {i for i in range(n) if 2 * i + 1 >= n}


def deepest(n):
    "a heap of n items whose top has just been replaced by something that sinks all the way down the left side"
    a = list(range(n))
    i = 0
    while 2 * i + 1 < n:                                    # make the left child the smaller one on the way
        k = 2 * i + 1
        if k + 1 < n and a[k + 1] < a[k]:
            a[k], a[k + 1] = a[k + 1], a[k]
        i = k
    a[0] = 10 * n
    return a


def build(a):
    n = sum(sink(a, i) for i in range(len(a) // 2 - 1, -1, -1))
    assert is_heap(a)
    return n


def hardest(n):
    "undo the building: pull the item at the bottom of each leftmost path up to its top"
    a = list(range(n))
    for i in range(n // 2):
        path = [i]
        while 2 * path[-1] + 1 < n:
            path.append(2 * path[-1] + 1)
        low = a[path[-1]]
        for p, q in zip(path[::-1], path[-2::-1]):
            a[p] = a[q]
        a[i] = low
    return a
