"""B+ trees and B-trees, written from the rules, for checking /learn/databases/b-plus-trees.

It reads the strings that src/components/btreeDraw.tsx draws:

    "30(10 20(5|10 15|20 25)|40(30 35|40 45))"

the keys of a node, then its children in brackets, separated by |. A node is a pair (keys, kids), and kids is
None in a leaf. p is the most children of an inner node, m the most keys in a leaf.

Conventions, the same as on the page: a key equal to a separator is on its right; a node that is too full keeps the
larger half on the left; a node that is too empty asks its left neighbour, then its right one, then merges with the left
one if there is one; a separator changes only when two nodes borrow or merge.
"""
from itertools import count

half = lambda n: -(-n // 2)


def parse(s):
    i = 0

    def node():
        nonlocal i
        j = i
        while i < len(s) and s[i] not in "(|)":
            i += 1
        keys = [int(v) for v in s[j:i].split()]
        if i == len(s) or s[i] != "(":
            return keys, None
        kids = []
        while s[i] in "(|":
            i += 1
            kids.append(node())
        assert s[i] == ")"
        i += 1
        return keys, kids
    t = node()
    assert i == len(s), s
    return t


def text(t):
    keys = " ".join(map(str, t[0]))
    return keys if t[1] is None else f"{keys}({'|'.join(map(text, t[1]))})"


def rows(t):
    "the nodes, level by level"
    out, row = [], [t]
    while row:
        out.append(row)
        row = [c for n in row for c in n[1] or []]
    return out


levels = lambda t: len(rows(t))
nodes = lambda t: sum(map(len, rows(t)))
leaves = lambda t: [t] if t[1] is None else [x for c in t[1] for x in leaves(c)]
keys = lambda t: [k for n in leaves(t) for k in n[0]]
inner_keys = lambda t: [k for r in rows(t) for n in r if n[1] is not None for k in n[0]]


def broken(t, p, m, plus=True):
    "every rule of a B+ tree (or, with plus=False, of a B-tree, where a leaf holds up to p - 1 keys) that t breaks"
    out, depths = [], set()
    least = half(m) if plus else half(p) - 1

    def go(n, lo, hi, depth):
        ks, kids = n
        if any(a >= b for a, b in zip(ks, ks[1:])):
            out.append(f"order {ks}")
        if any(k < lo or k >= hi or (not plus and k == lo) for k in ks):
            out.append(f"side {ks}")
        if kids is None:
            depths.add(depth)
            if len(ks) > m or (depth and len(ks) < least):
                out.append(f"leaf size {ks}")
            return
        if len(kids) != len(ks) + 1:
            out.append(f"children {ks}")
        if len(kids) > p or len(kids) < (half(p) if depth else 2):
            out.append(f"inner size {ks}")
        for c, a, b in zip(kids, [lo, *ks], [*ks, hi]):
            go(c, a, b, depth + 1)
    go(t, float("-inf"), float("inf"), 0)
    if len(depths) > 1:
        out.append("uneven")
    return out


def path(t, k):
    "the nodes a search for k reads, root first"
    out = [t]
    while t[1] is not None:
        t = t[1][sum(s <= k for s in t[0])]
        out.append(t)
    return out


def span(t, lo, hi):
    "keys from lo to hi, and how many nodes are read: down once, then along the leaves to the first key above hi"
    chain, down = leaves(t), path(t, lo)
    i, read, got = next(i for i, n in enumerate(chain) if n is down[-1]), len(down), []
    while True:
        got += [k for k in chain[i][0] if lo <= k <= hi]
        if any(k > hi for k in chain[i][0]) or i + 1 == len(chain):
            return got, read
        i, read = i + 1, read + 1


def insert(t, k, p, m, log=None):
    """The tree with k in it. log collects ("copy", key) for a leaf split, ("move", key) for an inner split, ("root", key)."""
    log = [] if log is None else log

    def go(n):
        "the one or two nodes that replace n, and the key between them"
        ks, kids = n
        if kids is None:
            ks = sorted([*ks, k])
            if len(ks) <= m:
                return [(ks, None)], None
            h = half(len(ks))
            log.append(("copy", ks[h]))
            return [(ks[:h], None), (ks[h:], None)], ks[h]
        i = sum(s <= k for s in ks)
        new, sep = go(kids[i])
        kids = kids[:i] + new + kids[i + 1:]
        ks = ks[:i] + ([] if sep is None else [sep]) + ks[i:]
        if len(kids) <= p:
            return [(ks, kids)], None
        h = half(len(kids))
        log.append(("move", ks[h - 1]))
        return [(ks[:h - 1], kids[:h]), (ks[h:], kids[h:])], ks[h - 1]
    new, sep = go(t)
    if sep is None:
        return new[0]
    log.append(("root", sep))
    return [sep], new


def delete(t, k, p, m, log=None):
    """The tree without k. log collects ("lend" or "merge", "leaf" or "inner") and ("shrink", "root")."""
    log = [] if log is None else log
    size = lambda n: len(n[0]) if n[1] is None else len(n[1])
    least = lambda n: half(m) if n[1] is None else half(p)

    def go(n):
        ks, kids = n
        if kids is None:
            assert k in ks
            return [x for x in ks if x != k], None
        ks, kids = list(ks), list(kids)
        i = sum(s <= k for s in ks)
        kids[i] = go(kids[i])
        if size(kids[i]) >= least(kids[i]):
            return ks, kids
        kind = "leaf" if kids[i][1] is None else "inner"
        for j in (i - 1, i + 1):                            # the left neighbour first
            if 0 <= j < len(kids) and size(kids[j]) > least(kids[j]):
                a, b = min(i, j), max(i, j)
                (ka, ca), (kb, cb) = kids[a], kids[b]
                if kind == "leaf":
                    both, h = ka + kb, len(ka) + (1 if j > i else -1)
                    kids[a], kids[b], ks[a] = (both[:h], None), (both[h:], None), both[h]
                else:                                       # all keys in a row, with the separator between
                    both, c, h = ka + [ks[a]] + kb, ca + cb, len(ca) + (1 if j > i else -1)
                    kids[a], kids[b], ks[a] = (both[:h - 1], c[:h]), (both[h:], c[h:]), both[h - 1]
                log.append(("lend", kind))
                return ks, kids
        a = i - 1 if i else 0
        (ka, ca), (kb, cb) = kids[a], kids[a + 1]
        kids[a:a + 2] = [(ka + kb, None) if kind == "leaf" else (ka + [ks[a]] + kb, ca + cb)]
        del ks[a]
        log.append(("merge", kind))
        return ks, kids
    t = go(t)
    if t[1] is not None and len(t[1]) == 1:
        log.append(("shrink", "root"))
        return t[1][0]
    return t


def build(order, p, m, log=None):
    t = ([], None)
    for k in order:
        t = insert(t, k, p, m, log)
    return t


def pack(ks, p, m):
    "from sorted keys, bottom up, every node full except the last one or two of a level"
    def cut(xs, most):
        out = [xs[i:i + most] for i in range(0, len(xs), most)]
        if len(out) > 1 and len(out[-1]) < half(most):      # the last two share
            both = out[-2] + out[-1]
            out[-2:] = [both[:half(len(both))], both[half(len(both)):]]
        return out
    low = lambda n: n[0][0] if n[1] is None else low(n[1][0])
    row = [(x, None) for x in cut(list(ks), m)]
    while len(row) > 1:
        row = [([low(c) for c in x[1:]], x) for x in cut(row, p)]
    return row[0]


def fits(n, p, m, L):
    "is there a tree with n keys and L levels? By adding up what the children can hold, as sets of numbers of keys"
    def sums(kid, lo, hi):
        "all totals of lo to hi children; a set of numbers is an int with those bits set"
        total, out = 1, 0
        for c in range(1, hi + 1):
            nxt, bits, s = 0, kid, 0
            while bits:
                if bits & 1:
                    nxt |= total << s
                bits >>= 1
                s += 1
            total = nxt & ((1 << (n + 1)) - 1)
            if c >= lo:
                out |= total
        return out
    if L == 1:
        return n <= m
    row = sum(1 << j for j in range(half(m), m + 1))
    for _ in range(L - 2):
        row = sums(row, half(p), p)
    return bool(sums(row, 2, p) >> n & 1)


def levels_for(n, p, m):
    "the numbers of levels that a tree with n keys can have"
    out = []
    for L in count(1):
        if fits(n, p, m, L):
            out.append(L)
        elif out or 2 ** (L - 1) > n:
            return out


# ---- B-trees, where the records hang on every key --------------------------------------------------

def b_insert(t, k, p):
    "a B-tree of order p: at most p children, p - 1 keys in every node, and the middle key moves up"
    def go(n):
        ks, kids = n
        i = sum(s < k for s in ks)
        if kids is None:
            ks = ks[:i] + [k] + ks[i:]
        else:
            new, sep = go(kids[i])
            kids = kids[:i] + new + kids[i + 1:]
            ks = ks[:i] + ([] if sep is None else [sep]) + ks[i:]
        if len(ks) <= p - 1:
            return [(ks, kids)], None
        h = half(p) - 1
        return [(ks[:h], kids and kids[:h + 1]), (ks[h + 1:], kids and kids[h + 1:])], ks[h]
    new, sep = go(t)
    return new[0] if sep is None else ([sep], new)


def b_path(t, k):
    "the nodes a search in a B-tree reads: it stops where it meets k"
    out = [t]
    while k not in t[0] and t[1] is not None:
        t = t[1][sum(s < k for s in t[0])]
        out.append(t)
    return out


b_keys = lambda t: t[0] if t[1] is None else [x for i, c in enumerate(t[1]) for x in b_keys(c) + t[0][i:i + 1]]
