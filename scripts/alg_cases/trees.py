"""Answers for programming-and-algorithms/binary-trees. Shapes are built one by one and counted."""
import functools

import math_cases as mc

HERE = "src/content/algorithms/trees.tsx"
PAGE = mc.ALG + "binary-trees/page.tsx"


@functools.lru_cache(None)
def shapes(n):
    "every binary tree with n nodes, as nested (left, right) pairs"
    if n == 0:
        return (None,)
    return tuple((a, b) for i in range(n) for a in shapes(i) for b in shapes(n - 1 - i))


@functools.lru_cache(None)
def full(leaves):
    "every tree with this many leaves where a node has two children or none"
    if leaves == 1:
        return ((None, None),)
    return tuple((a, b) for i in range(1, leaves) for a in full(i) for b in full(leaves - i))


def bare(t):
    "drop the values from (value, left, right)"
    return None if t is None else (bare(t[1]), bare(t[2]))


def height(t):
    return -1 if t is None else 1 + max(height(t[0]), height(t[1]))


def kinds(t):
    "how many nodes have 0, 1 and 2 children"
    n = [0, 0, 0]

    def go(v):
        if v is not None:
            n[(v[0] is not None) + (v[1] is not None)] += 1
            go(v[0])
            go(v[1])
    go(t)
    return n


def depths(t, d=0):
    "the depths of the leaves"
    if t is None:
        return []
    return [d] if t == (None, None) else depths(t[0], d + 1) + depths(t[1], d + 1)


def grow(kids):
    """Build a tree that uses each number in `kids` once as a node's number of children, by giving a leaf
    that many children again and again. Returns (nodes, leaves). The order cannot matter; try a few."""
    seen = set()
    for order in (sorted(kids), sorted(kids, reverse=True), kids[1::2] + kids[::2]):
        leaves, nodes = 1, 1
        for k in order:
            leaves, nodes = leaves - 1 + k, nodes + k
        seen.add((nodes, leaves))
    assert len(seen) == 1
    return seen.pop()


def compute():
    c, w = mc.shown(HERE), mc.shown(PAGE)
    out = {}
    nodes, leaves = grow([2] * 25 + [1] * 9)
    out["t-w1"] = [leaves, nodes, nodes - 1]
    # heights a two-or-none tree can have, by its number of leaves
    reach = {1: {0}}
    for L in range(2, 17):
        reach[L] = {1 + max(a, b) for i in range(1, L) for a in reach[i] for b in reach[L - i]}
    out["t-w2"] = [min(reach[16]), max(reach[16])]
    src = w["w3"]
    assert eval(src.split("def f")[0].split("=", 1)[1]) == mc_num(mc.tree(w["tW3"]))      # the picture is the code
    out["t-w3"] = mc.ints(mc.run(src))
    nodes, leaves = grow([5] * 4 + [3] * 6 + [1] * 2)
    out["t-w4"] = [nodes, leaves]

    # a1: the pair (one-child, two-child) that makes 40 nodes with 12 leaves
    hit = [(a, b) for a in range(41) for b in range(41) if grow([2] * b + [1] * a) == (40, 12)]
    assert len(hit) == 1
    out["bt-a1"] = [hit[0][0] + 2 * hit[0][1], hit[0][0]]
    t = bare(mc.tree(c["tA2"]))
    out["bt-a2"] = [height(t), kinds(t)[0], kinds(t)[2]]
    # heights and node counts possible together, up to height 6, by joining two sides
    can = {-1: {0}}
    for h in range(7):
        below = {n for k in range(-1, h) for n in can[k]}
        can[h] = {1 + a + b for a in can[h - 1] for b in below}
    out["bt-a3"] = mc.letters(*[n in can[5] for n in (5, 6, 40, 64)])

    def perfect(h):
        return None if h < 0 else (perfect(h - 1), perfect(h - 1))

    def less_one(t):
        "every way to take away one leaf"
        if t == (None, None):
            return [None]
        return [(x, t[1]) for x in (less_one(t[0]) if t[0] else [])] + [(t[0], x) for x in (less_one(t[1]) if t[1] else [])]
    hs = range(1, 6)
    out["bt-a4"] = mc.letters(all(sum(kinds(perfect(h))) == 2 ** (h + 1) - 1 for h in hs),
                              all(kinds(perfect(h))[0] > sum(kinds(perfect(h))[1:]) for h in hs),
                              all(kinds(perfect(h))[0] == 2 ** (h - 1) for h in hs),
                              all(height(x) == h for h in hs for x in less_one(perfect(h))))
    most = {h: max(can[h]) for h in range(7)}
    top = {0: 1}                                            # most leaves at each height, from the two sides
    for h in range(1, 9):
        top[h] = 2 * top[h - 1]
    assert all(top[h] == max(kinds(t)[0] for n in range(1, 8) for t in shapes(n) if height(t) == h) for h in (1, 2))
    out["bt-a5"] = [min(h for h in most if most[h] >= 100), min(h for h in top if top[h] >= 100)]

    i = next(i for i in range(61) if grow([4] * i)[0] == 61)
    out["bt-b1"] = [i, grow([4] * i)[1]]
    out["bt-b2"] = mc.ints(mc.run(c["bt-b2"]))
    many = [t for L in range(2, 9) for t in full(L) if height(t) >= 2]
    size = lambda t: sum(kinds(t))
    out["bt-b3"] = mc.letters(all(size(t) % 2 for t in many), all(size(t) >= 2 * height(t) + 1 for t in many),
                              all(kinds(t)[0] == 2 ** height(t) for t in many), all(2 * kinds(t)[0] == size(t) + 1 for t in many))
    count = lambda t: 0 if t is None else sum(kinds(t))
    out["bt-b4"] = [len(shapes(5)), sum(count(t[0]) == 2 for t in shapes(5))]
    # a complete tree of 200 nodes on spots 0..199, children 2i + 1 and 2i + 2
    row = lambda i: 0 if i == 0 else 1 + row((i - 1) // 2)
    rows = [row(i) for i in range(200)]
    out["bt-b5"] = [max(rows), rows.count(max(rows)), sum(2 * i + 1 >= 200 for i in range(200))]

    @functools.lru_cache(None)
    def runs(files):
        return 0 if files == 1 else 1 + min(runs(files - k + 1) for k in range(2, min(4, files) + 1))
    out["bt-c1"] = [runs(100), runs(102)]
    tot = [sum(depths(t)) for t in full(8)]
    out["bt-c2"] = [min(tot), max(tot)]
    lists = {tuple(sorted(depths(t))) for L in range(1, 6) for t in full(L)}
    out["bt-c3"] = mc.letters(*[x in lists for x in ((1, 2, 3, 3), (2, 2, 2, 3, 3), (2, 2, 3, 3, 3), (1, 3, 3, 3, 3))])
    hs = [height(t) for t in shapes(5)]
    out["bt-c4"] = [hs.count(4), hs.count(3)]
    return out


def mc_num(t):
    return None if t is None else (int(t[0]), mc_num(t[1]), mc_num(t[2]))
