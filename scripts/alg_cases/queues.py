"""Answers for programming-and-algorithms/queues-and-deques, worked out from the questions."""
import re
import timeit
from collections import deque
from functools import lru_cache
from itertools import permutations

import math_cases as mc

PAGE = mc.ALG + "queues-and-deques/page.tsx"
CONTENT = "src/content/algorithms/queues.tsx"


def ring(m, plan, at=0, size=0):
    "play a ring slot by slot: +3 adds three, -2 takes two. Returns front, next free slot, how many"
    slots, front, rear = [False] * m, at, at
    for _ in range(size):
        slots[rear], rear = True, (rear + 1) % m
    for step in plan:
        for _ in range(abs(step)):
            if step > 0:
                assert not slots[rear], "overflow"
                slots[rear], rear = True, (rear + 1) % m
            else:
                assert slots[front], "empty"
                slots[front], front = False, (front + 1) % m
    return front, rear, sum(slots)


class TwoStacks:
    def __init__(self):
        self.a, self.b, self.moves = [], [], 0

    def add(self, x):
        self.a.append(x)
        self.moves += 1

    def take(self):
        if not self.b:
            while self.a:
                self.b.append(self.a.pop())
                self.moves += 2
        self.moves += 1
        return self.b.pop()


def cost_range(adds, takes):
    "fewest and most moves over every workable mix of adds and takes"
    layer = {(0, 0, 0): (0, 0)}                              # (adds so far, takes so far, on stack two): (min, max)
    for _ in range(adds + takes):
        new = {}

        def put(key, lo, hi):
            old = new.get(key, (lo, hi))
            new[key] = (min(old[0], lo), max(old[1], hi))
        for (k, t, two), (lo, hi) in layer.items():
            one = k - t - two
            if k < adds:
                put((k + 1, t, two), lo + 1, hi + 1)
            if t < takes and k > t:
                c, left = (1, two - 1) if two else (2 * one + 1, one - 1)
                put((k, t + 1, left), lo + c, hi + c)
        layer = new
    return [min(v[0] for v in layer.values()), max(v[1] for v in layer.values())]


def both_ends(n):
    "orders 1..n can leave in, added at the back at any time and taken from either end"
    out = set()

    def go(nxt, d, gone):
        if len(gone) == n:
            out.add(gone)
            return
        if nxt <= n:
            go(nxt + 1, d + (nxt,), gone)
        if d:
            go(nxt, d[1:], gone + (d[0],))
            go(nxt, d[:-1], gone + (d[-1],))
    go(1, (), ())
    return out


def filled_first(n):
    "all n go in first, then leave from either end"
    out = set()

    def go(d, gone):
        if not d:
            out.add(gone)
            return
        go(d[1:], gone + (d[0],))
        go(d[:-1], gone + (d[-1],))
    go(tuple(range(n)), ())
    return out


def quick(make, job):
    "does the time stay put when the container gets 20,000 times longer? The slow one grows a thousandfold"
    best = []
    for n in (100, 2_000_000):
        c = make(range(n))
        best.append(min(timeit.repeat(lambda: job(c), number=1, repeat=40)))
    return best[1] < 60 * best[0] + 2e-6


def turns(need):
    line, left, done, t = deque(range(len(need))), list(need), {}, 0
    while line:
        j = line.popleft()
        t += 1
        left[j] -= 1
        if left[j]:
            line.append(j)
        else:
            done[j] = t
    return [done[j] for j in range(len(need))]


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {}
    out["q-w1"] = list(ring(8, [7, -5, 4, -2]))
    items = [7]
    while items[-1] != 2:
        items.append((items[-1] + 1) % 10)
    front, free, _ = ring(10, [-3, 5], at=7, size=len(items))
    out["q-w2"] = [len(items), front, (free - 1) % 10]
    out["q-w3"] = mc.ints(mc.run(w["w3"]))
    two = TwoStacks()
    for x in range(1, 6):
        two.add(x)
    two.take(), two.take()
    for x in (6, 7):
        two.add(x)
    last = [two.take() for _ in range(4)][-1]
    out["q-w4"] = [last, two.moves]

    f, rear, size = ring(5, [4, -2, 2])
    out["qu-a1"] = [f, rear, size]
    out["qu-a2"] = mc.letters(quick(deque, lambda d: d.popleft()), quick(list, lambda s: s.pop(0)),
                              quick(list, lambda s: s.pop()), quick(deque, lambda d: d.appendleft(7)))
    for k in ("a3", "b1", "c3"):
        out[f"qu-{k}"] = mc.ints(mc.run(c[f"qu-{k}"]))
    want = (1, 2, 3, 4)
    full = [1, 2, 3, 4]
    tipped = [full[::-1][i] for i in range(4)]               # what the second stack holds, bottom first
    out["qu-a4"] = mc.letters(tuple(full[::-1]) == want, tuple(full) == want,
                              want in {tuple(x + 1 for x in o) for o in filled_first(4)}, tuple(tipped[::-1]) == want)
    n = next(s for s in range(12) if (9 + s) % 12 == 4)
    out["qu-a5"] = [n, 11 - n]
    two, each = TwoStacks(), []
    for x in range(20):
        two.add(x)
    for x in range(20):
        was = two.moves
        assert two.take() == x
        each.append(two.moves - was)
    out["qu-b2"] = [two.moves, max(each)]
    t = (mc.ROOT / CONTENT).read_text(encoding="utf-8")
    shown = re.findall(r'"([^"]+)"', re.search(r'id: "qu-b3"[\s\S]*?options: opts\((.*)\),\n', t)[1])
    four = both_ends(4)
    out["qu-b3"] = mc.letters(*[tuple(int(v) for v in s.split(",")) in four for s in shown])
    out["qu-b4"] = turns([5, 2, 4])
    st = [(m, f, s, (f + s) % m) for m in range(2, 9) for f in range(m) for s in range(m + 1)]
    out["qu-b5"] = mc.letters(all(f == e for m, f, s, e in st if s == 0), all(f == e for m, f, s, e in st if s == m),
                              all((s == m - 1) == ((e + 1) % m == f) for m, f, s, e in st if s < m),
                              all(s == abs(e - f) for m, f, s, e in st if s < m))
    out["qu-c1"] = cost_range(100, 60)
    wins = {30: 0, 33: 0}
    for a in range(100 - 8 + 1):
        inside = range(a, a + 8)
        best = 30 if 30 in inside else 33 if 33 in inside else None
        if best:
            wins[best] += 1
    out["qu-c2"] = [wins[30], wins[33]]
    out["qu-c4"] = [len(filled_first(10))]

    # claims made in the text
    assert ring(6, [5, -3, 3])[1] == 2                       # so the last one landed in slot 1
    assert filled_first(3) == {(0, 1, 2), (0, 2, 1), (2, 0, 1), (2, 1, 0)}
    assert set(permutations((1, 2, 3, 4))) - four == {(4, 2, 1, 3), (4, 2, 3, 1)}

    def window(v, k):
        "the deque method from the page, with its moves counted"
        d, best, moves = deque(), [], 0
        for i, x in enumerate(v):
            while d and v[d[-1]] <= x:
                d.pop()
                moves += 1
            d.append(i)
            moves += 1
            if d[0] <= i - k:
                d.popleft()
                moves += 1
            if i >= k - 1:
                best.append(v[d[0]])
        return best, moves
    for k in (1, 3, 7):
        v = [i * 37 % 101 % 13 for i in range(100)]
        best, moves = window(v, k)
        assert best == [max(v[i:i + k]) for i in range(100 - k + 1)] and moves <= 200
    return out
