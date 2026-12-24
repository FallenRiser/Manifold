"""Answers for programming-and-algorithms/simple-sorts. The sorts are written here from their definitions,
one pass at a time, and every general claim is tested on all orders of a short list."""
import random
import re
from itertools import combinations, permutations

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/simpleSorts.tsx", mc.ALG + "simple-sorts/page.tsx"


def passes(kind, v, early=False, key=lambda x: x):
    "(list after every pass, comparisons, swaps)"
    v, n = list(v), len(v)
    looks = swaps = 0
    seen = [v[:]]
    for k in range(n - 1):
        before = swaps
        if kind == "selection":
            m = k
            for i in range(k + 1, n):
                looks += 1
                if key(v[i]) < key(v[m]):
                    m = i
            if m != k:
                v[k], v[m] = v[m], v[k]
                swaps += 1
        elif kind == "bubble":
            for i in range(n - 1 - k):
                looks += 1
                if key(v[i]) > key(v[i + 1]):
                    v[i], v[i + 1] = v[i + 1], v[i]
                    swaps += 1
        else:
            j = k + 1
            while j > 0:
                looks += 1
                if key(v[j - 1]) <= key(v[j]):
                    break
                v[j - 1], v[j] = v[j], v[j - 1]
                swaps += 1
                j -= 1
        seen.append(v[:])
        if early and kind == "bubble" and swaps == before:
            break
    return seen, looks, swaps


inverted = lambda v: sum(a > b for a, b in combinations(v, 2))


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {}
    v = [7, 4, 9, 2, 8, 3]
    out["s-w1"] = [x for k in ("selection", "bubble", "insertion") for x in passes(k, v)[0][2]]
    out["s-w2"] = list(passes("insertion", [6, 1, 5, 2, 4, 3])[1:])
    out["s-w3"] = mc.ints(mc.run(w["w3"]))
    # the average is exact over all orders for short lists; twenty items follow the same fraction of the pairs
    for n in range(2, 8):
        orders = list(permutations(range(n)))
        assert 4 * sum(passes("insertion", p)[2] for p in orders) == n * (n - 1) * len(orders)
    out["s-w4"] = [mc.q(mc.F(sum(1 for _ in combinations(range(20), 2)), 2))]

    # what the page says for any list: swaps are inverted pairs, and the comparison rule for insertion
    for p in permutations(range(6)):
        assert passes("bubble", p)[2] == passes("insertion", p)[2] == inverted(p)
        front = sum(all(x > p[i] for x in p[:i]) for i in range(1, 6))
        assert passes("insertion", p)[1] == inverted(p) + 5 - front

    out["so-a1"] = passes("selection", [8, 3, 6, 1, 9, 4])[0][3]
    runs = [(p, passes("bubble", p)[0]) for p in permutations(range(7))]
    out["so-a2"] = mc.letters(all(s[2][-2:] == [5, 6] for _, s in runs), all(s[2][:2] == [0, 1] for _, s in runs),
                              all(s[2][:3] == sorted(s[2][:3]) for _, s in runs), all(t[-2:] == s[2][-2:] for _, s in runs for t in s[2:]))
    rnd = random.Random(1)
    lists = [rnd.sample(range(12), 12) for _ in range(300)]
    looks = {passes("selection", x)[1] for x in lists}
    assert len(looks) == 1
    cyc = list(range(1, 12)) + [0]                                  # one long cycle: every pass has to swap
    out["so-a3"] = [looks.pop(), max(passes("selection", x)[2] for x in lists + [cyc])]
    six = list(permutations(range(6)))
    ins = {p: passes("insertion", p) for p in six}
    out["so-a4"] = mc.letters(len({passes("selection", p)[1] for p in six}) == 1,
                              min(x[1] for x in ins.values()) == ins[tuple(range(6))][1],
                              passes("bubble", range(6))[1] < passes("bubble", range(5, -1, -1))[1],
                              all(t[:4] == x[0][3][:4] for x in ins.values() for t in x[0][3:]))
    out["so-a5"] = [passes("bubble", [4, 1, 3, 5, 2])[2]]

    out["so-b1"] = mc.ints(mc.run(c["so-b1"]))
    start, now = [3, 6, 2, 8, 5, 1], [2, 3, 6, 8, 5, 1]
    out["so-b2"] = mc.letters(*[passes(k, start)[0][n] == now for k, n in (("selection", 1), ("bubble", 1), ("insertion", 2), ("insertion", 3))])
    up = list(range(30))
    out["so-b3"] = [passes("insertion", up)[1], passes("insertion", up[::-1])[1], passes("selection", up)[1]]
    # read the four lists off the page itself
    t = (mc.ROOT / CONTENT).read_text(encoding="utf-8")
    shown = re.findall(r"<>((?:\d[ab]?, ){3}\d[ab]?)</>", t[t.index('"so-b4"'):t.index('"so-b5"')])
    assert len(shown) == 4
    keep = []
    for s in shown:
        end = passes("selection", s.split(", "), key=lambda x: int(x[0]))[0][-1]
        keep.append(end.index("2a") < end.index("2b"))
    out["so-b4"] = mc.letters(*keep)
    worst = max(passes("insertion", list(range(10, 110)) + tail)[1]
                for tail in [[4, 3, 2, 1, 0], [0, 1, 2, 3, 4]] + [rnd.sample(range(-9, 200), 5) for _ in range(200)])
    out["so-b5"] = [worst, passes("selection", range(105))[1]]

    v = list(range(51, 101)) + list(range(1, 51))
    out["so-c1"] = [passes("selection", v)[2], passes("bubble", v)[2]]
    out["so-c2"] = [len(passes("bubble", [3, 7, 4, 1, 8, 2, 6, 5], early=True)[0]) - 1]
    out["so-c3"] = [sum(passes("bubble", p)[0][1] == [1, 2, 3, 4, 5] for p in permutations(range(1, 6)))]
    v = list(range(40))
    while inverted(v) < 300:                                        # any list with 300 inverted pairs will do
        i = rnd.choice([i for i in range(39) if v[i] < v[i + 1]])
        v[i], v[i + 1] = v[i + 1], v[i]
    assert passes("insertion", v)[2] == 300
    out["so-c4"] = [passes("insertion", v[::-1])[2]]
    return out
