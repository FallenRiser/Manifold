"""Answers for programming-and-algorithms/binary-search-trees. Trees are (key, left, right), built by inserting,
and anything about arrival orders goes through all of them."""
from fractions import Fraction as F
from itertools import permutations

import math_cases as mc

HERE = "src/content/algorithms/bst.tsx"
PAGE = mc.ALG + "binary-search-trees/page.tsx"


def insert(t, k):
    if t is None:
        return (k, None, None)
    return (t[0], insert(t[1], k), t[2]) if k < t[0] else (t[0], t[1], insert(t[2], k))


def build(keys):
    t = None
    for k in keys:
        t = insert(t, k)
    return t


def delete(t, k):
    if k < t[0]:
        return (t[0], delete(t[1], k), t[2])
    if k > t[0]:
        return (t[0], t[1], delete(t[2], k))
    if t[1] is None or t[2] is None:
        return t[1] or t[2]
    s = min(pre(t[2]))
    return (s, t[1], delete(t[2], s))


def path(t, k):
    out = []
    while t is not None:
        out.append(t[0])
        if t[0] == k:
            break
        t = t[1] if k < t[0] else t[2]
    return out


pre = lambda t: [] if t is None else [t[0]] + pre(t[1]) + pre(t[2])
ino = lambda t: [] if t is None else ino(t[1]) + [t[0]] + ino(t[2])
post = lambda t: [] if t is None else post(t[1]) + post(t[2]) + [t[0]]
height = lambda t: -1 if t is None else 1 + max(height(t[1]), height(t[2]))
leaves = lambda t: set() if t is None else {t[0]} if t[1] is None and t[2] is None else leaves(t[1]) | leaves(t[2])
num = lambda t: None if t is None else (int(t[0]), num(t[1]), num(t[2]))


def drawn(src, name):
    return num(mc.tree(src[name]))


def compute():
    c, w = mc.shown(HERE), mc.shown(PAGE)
    out = {}
    # the pictures on the page: a search tree, and the same one without its root
    t = drawn(w, "tMain")
    assert ino(t) == sorted(ino(t)) and delete(t, 8) == drawn(w, "tAfter") and path(t, 5) == [8, 3, 6, 4]

    t = build([9, 4, 12, 6, 2, 7, 15])
    assert t == drawn(w, "tW1")
    out["b-w1"] = [height(t), len(path(t, 8))]
    bad = drawn(w, "tW2")
    order = ino(bad)
    assert order != sorted(order)
    swap = lambda t, a, b: None if t is None else (b if t[0] == a else t[0], swap(t[1], a, b), swap(t[2], a, b))
    fine = lambda t: all(a < b for a, b in zip(ino(t), ino(t)[1:]))
    fixes = {k: [x for x in range(0, 30) if fine(swap(bad, k, x))] for k in order}
    assert [k for k in fixes if fixes[k]] == [10]           # only one key can be the wrong one
    out["b-w2"] = [min(fixes[10]), max(fixes[10])]
    space = {}
    exec(w["w3"].split("def f")[0], space)
    assert space["t"] == drawn(w, "tW3")
    out["b-w3"] = mc.ints(mc.run(w["w3"]))
    out["b-w4"] = [sum(build(p) == drawn(w, "tW4") for p in permutations(range(1, 7)))]

    t = build([5, 8, 3, 7, 1, 9, 4, 6])
    assert t == num(mc.tree("5(3(1,4),8(7(6),9))"))
    out["bs-a1"] = [height(t), len(leaves(t))]
    h = 0
    while 2 ** (h + 1) - 1 < 1000:
        h += 1
    line = 0                                                # sorted arrivals: each key goes one deeper
    for _ in range(999):
        line += 1
    out["bs-a2"] = [h, line]
    say = lambda s: [int(x) for x in s.split()]
    out["bs-a3"] = mc.letters(*[height(build(say(s))) == 4 for s in ("1 2 3 4 5", "5 1 4 2 3", "3 1 2 4 5", "1 5 4 2 3")])
    trees = {build(p) for n in range(2, 7) for p in permutations(range(1, 2 * n, 2))}       # odd keys leave gaps

    def kept(t, k):
        "does adding k leave every other node where it was, with k as a leaf?"
        new = insert(t, k)
        drop = lambda v: None if v is None or v == (k, None, None) else (v[0], drop(v[1]), drop(v[2]))
        return k in leaves(new) and drop(new) == t
    kid = lambda t, k: t if t[0] == k else kid(t[1], k) if k < t[0] else kid(t[2], k)
    out["bs-a4"] = mc.letters(all(ino(t) == sorted(ino(t)) for t in trees), all(kid(t, min(ino(t)))[1] is None for t in trees),
                              all(max(ino(t)) in leaves(t) for t in trees),
                              all(kept(t, k) for t in trees for k in range(0, 2 * len(ino(t)) + 1, 2)))
    for pid, pic in (("bs-a5", "tA5"), ("bs-b1", "tB1")):
        space = {}
        exec(c[pid].split("def f")[0], space)
        assert space["t"] == drawn(c, pic)
        out[pid] = mc.ints(mc.run(c[pid]))

    def possible(keys):
        "can a search look at these, in this order? Insert them in this order and see if the path is a line to the last"
        return path(build(keys), keys[-1]) == keys
    out["bs-b2"] = mc.letters(*[possible(say(s)) for s in ("80 20 60 30 50 45", "10 90 30 70 25 45", "50 12 48 14 45", "60 40 55 65 45")])
    fit = {t for t in map(build, permutations([5, 10, 15, 20, 25, 30])) if pre(t) == [20, 10, 5, 15, 30, 25]}
    assert len(fit) == 1
    out["bs-b3"] = post(fit.pop())
    six = {t for t in map(build, permutations(range(1, 7))) if t[0] == 3}
    out["bs-b4"] = [len(six), sum(4 in leaves(t) for t in six)]
    t = drawn(c, "tB5")
    assert ino(t) == sorted(ino(t))
    t = delete(t, t[0])
    t = delete(t, t[0])
    assert t == num(mc.tree("65(30(20,40),70(,80))"))
    out["bs-b5"] = [t[0], height(t)]

    seven = list(permutations(range(1, 8)))
    out["bs-c1"] = [mc.q(F(sum(2 in path(build(p), 5) for p in seven), len(seven)))]
    out["bs-c2"] = [sum(height(build(p)) == 5 for p in permutations(range(1, 7)))]
    lists = {tuple(pre(build(p))) for p in permutations(range(1, 5))}
    out["bs-c3"] = [len(lists), sum(p[0] == 3 for p in lists)]
    same = build([5, 2, 8, 1, 3, 7, 9])
    assert same == drawn(c, "tC4")
    out["bs-c4"] = mc.letters(*[build(say(s)) == same for s in ("5 8 9 2 7 3 1", "5 2 1 3 8 9 7", "5 3 2 8 1 7 9", "5 8 7 9 2 3 1")])
    assert sum(build(p) == same for p in permutations([1, 2, 3, 5, 7, 8, 9])) == 80
    return out
