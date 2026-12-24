"""Answers for programming-and-algorithms/tree-traversals. Trees are (value, left, right). The drawn ones are
read from the page, and "how many trees" is answered by listing them all."""
import functools
import random
from collections import Counter

import math_cases as mc

HERE = "src/content/algorithms/traversals.tsx"
PAGE = mc.ALG + "tree-traversals/page.tsx"

pre = lambda t: [] if t is None else [t[0]] + pre(t[1]) + pre(t[2])
ino = lambda t: [] if t is None else ino(t[1]) + [t[0]] + ino(t[2])
post = lambda t: [] if t is None else post(t[1]) + post(t[2]) + [t[0]]


def level(t):
    out, row = [], [t]
    while row:
        out += [v[0] for v in row]
        row = [k for v in row for k in v[1:] if k]
    return out


@functools.lru_cache(None)
def shapes(n):
    if n == 0:
        return (None,)
    return tuple((0, a, b) for i in range(n) for a in shapes(i) for b in shapes(n - 1 - i))


def label(t):
    "number the nodes 1, 2, 3, … in preorder"
    k = 0

    def go(v):
        nonlocal k
        if v is None:
            return None
        k += 1
        me = k
        return (me, go(v[1]), go(v[2]))
    return go(t)


def facts(t):
    "for every node: depth, whether it is a leaf, and the set of nodes from it down"
    out = {}

    def go(v, d):
        if v is None:
            return set()
        here = {v[0]} | go(v[1], d + 1) | go(v[2], d + 1)
        out[v[0]] = (d, len(here) == 1, here)
        return here
    go(t, 0)
    return out


def compute():
    c, w = mc.shown(HERE), mc.shown(PAGE)
    nums = lambda v: [int(x) for x in v]
    out = {}
    # the table on the page
    t, src = mc.tree(w["tMain"]), (mc.ROOT / PAGE).read_text(encoding="utf-8")
    for name, f in (("Preorder", pre), ("Inorder", ino), ("Postorder", post), ("Level order", level)):
        assert f'["{name}", "{" ".join(f(t))}"]' in src, name
    t = mc.tree(w["tW1"])
    out["w-w1"] = nums(pre(t) + post(t))
    every = {n: [label(s) for s in shapes(n)] for n in range(1, 9)}
    fit = [t for t in every[6] if pre(t) == [1, 2, 3, 4, 5, 6] and post(t) == [4, 3, 2, 6, 5, 1]]
    assert any(str(t) == str(num(mc.tree(w["tW2"]))) for t in fit)
    out["w-w2"] = [len(fit)]
    out["w-w3"] = mc.ints(mc.run(w["w3"]))
    leaf = lambda v: (v, None, None)
    assert num(mc.tree(w["tW3"])) == (5, (2, leaf(1), leaf(3)), (8, None, leaf(9)))
    IN, POST = [4, 2, 7, 5, 1, 6, 3], [4, 7, 5, 2, 6, 3, 1]
    fit = [t for t in map(lambda s: dress(s, IN), shapes(7)) if post(t) == POST]      # put the inorder on every shape
    assert len(fit) == 1 and fit[0] == num(mc.tree(w["tW4"]))
    out["w-w4"] = pre(fit[0])

    out["tv-a1"] = nums(ino(mc.tree(c["tA1"])))
    t = mc.tree(c["tA2"])
    out["tv-a2"] = mc.letters(*[nums(post(t)) == x for x in ([7, 2, 9, 5, 8, 1], [2, 9, 7, 8, 5, 1], [9, 2, 8, 1, 5, 7], [7, 2, 5, 9, 8, 1])])
    small = [t for n in range(2, 8) for t in every[n]]
    F = {id(t): facts(t) for t in small}
    isleaf = lambda t, v: F[id(t)][v][1]
    out["tv-a3"] = mc.letters(all(isleaf(t, pre(t)[-1]) for t in small), all(isleaf(t, ino(t)[0]) for t in small),
                              all(isleaf(t, level(t)[-1]) for t in small), all(post(t)[-1] == t[0] for t in small))
    ops = {"+": lambda a, b: a + b, "−": lambda a, b: a - b, "×": lambda a, b: a * b}
    val = lambda t: int(t[0]) if t[1] is None else ops[t[0]](val(t[1]), val(t[2]))
    t = mc.tree(c["tA4"])
    out["tv-a4"] = [val(t), next(i for i, v in enumerate(post(t)) if v in ops)]
    out["tv-a5"] = mc.ints(mc.run(c["tv-a5"]))

    IN = [3, 8, 5, 1, 4, 2, 6]
    fit = [t for t in (dress(s, IN) for s in shapes(7)) if pre(t) == [4, 8, 3, 1, 5, 2, 6]]
    assert len(fit) == 1 and fit[0] == num(mc.tree(c["tB1"]))
    out["tv-b1"] = post(fit[0])
    height = lambda t: -1 if t is None else 1 + max(height(t[1]), height(t[2]))
    lefts = lambda t: t is not None and (t[1] is not None or lefts(t[1]) or lefts(t[2]))
    same = [t for t in small if pre(t) == ino(t)]
    out["tv-b2"] = mc.letters(all(not lefts(t) for t in same), all(height(t) == len(pre(t)) - 1 for t in same),
                              all(post(t) == pre(t)[::-1] for t in same), all(post(t) == pre(t) for t in same))
    out["tv-b3"] = [len(every[4]), sum(ino(t)[0] == 1 for t in every[4])]
    out["tv-b4"] = mc.ints(mc.run(c["tv-b4"]))
    block = lambda order, s: max(map(order.index, s)) - min(map(order.index, s)) + 1 == len(s)
    out["tv-b5"] = mc.letters(*[all(block(f(t), s) for t in small for _, _, s in F[id(t)].values()) for f in (pre, ino, post, level)])

    # c1: random trees of 30 nodes, keeping only those with a node in exactly this position
    rng, hits = random.Random(1), Counter()

    def rand(n):
        if n == 0:
            return None
        k = rng.randrange(n)
        return (0, rand(k), rand(n - 1 - k))
    while sum(hits.values()) < 25:
        t = label(rand(30))
        if post(t)[13] == 9:                                # labels are preorder places, so this is node 9
            d, _, under = facts(t)[9]
            if d == 3:
                after = set(pre(t)[9:]) & set(post(t)[14:])
                hits[(len(under) - 1, len(after))] += 1
    assert len(hits) == 1
    out["tv-c1"] = list(next(iter(hits)))
    # c2: every tree with 12 nodes and 4 leaves, grouped by its postorder (the preorder is 1..12 for all)
    leaves = lambda t: 0 if t is None else 1 if t[1] is None and t[2] is None else leaves(t[1]) + leaves(t[2])
    group = Counter(tuple(post(label(t))) for t in shapes(12) if leaves(t) == 4)
    assert len(set(group.values())) == 1
    out["tv-c2"] = [next(iter(group.values()))]
    depth, k = {}, 0

    def number(d):
        nonlocal k
        if d <= 9:
            number(d + 1)
            k += 1
            depth[k] = d
            number(d + 1)
    number(0)
    out["tv-c3"] = [next(i for i, d in depth.items() if d == 0), depth[240]]
    ok = [True] * 4
    for t in small:
        a, b, i, l = pre(t), post(t), ino(t), level(t)
        for u in a:
            for v in a:
                if a.index(u) < a.index(v) and b.index(u) > b.index(v):
                    for j, x in enumerate((v in F[id(t)][u][2], i.index(u) < i.index(v), l.index(u) < l.index(v), isleaf(t, v))):
                        ok[j] &= x
    out["tv-c4"] = mc.letters(*ok)
    return out


def dress(shape, inorder):
    "put these labels on a shape so that they are its inorder"
    it = iter(inorder)

    def go(t):
        if t is None:
            return None
        a = go(t[1])
        v = next(it)
        return (v, a, go(t[2]))
    return go(shape)


def num(t):
    return None if t is None else (int(t[0]), num(t[1]), num(t[2]))
