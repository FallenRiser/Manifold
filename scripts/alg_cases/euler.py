"""Answers for programming-and-algorithms/euler-trails. Trails and cycles are searched for, edge by edge or node
by node, so the degree rule on the page is tested and not assumed."""
from itertools import combinations, permutations, product

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/euler.tsx", mc.ALG + "euler-trails/page.tsx"


def longest(edges, start=None, one=False, back=False, goal=None):
    """The most edges one trail can use, by trying every way on. With `back` it has to return to its start.
    Stops as soon as `goal` is reached."""
    touch = {}
    for i, (u, v) in enumerate(edges):
        touch.setdefault(u, []).append((i, v))
        if not one:
            touch.setdefault(v, []).append((i, u))
    best = [0, None]

    def walk(at, used, first, n):
        if (not back or at == first) and n > best[0]:
            best[:] = [n, at]
        if goal and best[0] >= goal:
            return
        for i, v in touch.get(at, []):
            if not used >> i & 1:
                walk(v, used | 1 << i, first, n + 1)
    for s in ([start] if start is not None else sorted(touch)):
        walk(s, 0, s, 0)
    return best


def cycle(adj, size):
    "is there a round trip through exactly `size` different nodes?"
    def walk(at, first, seen):
        if len(seen) == size:
            return first in adj[at]
        return any(walk(v, first, seen | {v}) for v in sorted(adj[at], key=lambda v: len(adj[v] - seen)) if v not in seen)
    return any(walk(s, s, frozenset([s])) for s in adj)


def path(adj):
    def walk(at, seen):
        return len(seen) == len(adj) or any(walk(v, seen | {v}) for v in adj[at] if v not in seen)
    return any(walk(s, frozenset([s])) for s in adj)


def near(edges):
    adj = {}
    for u, v in edges:
        adj.setdefault(u, set()).add(v)
        adj.setdefault(v, set()).add(u)
    return adj


full = lambda n: list(combinations(range(n), 2))
teams = lambda m, n: [(i, 100 + j) for i in range(m) for j in range(n)]
odd = lambda edges: sum(len([e for e in edges if v in e]) % 2 for v in {x for e in edges for x in e})
pairs = lambda s, sep="-": [tuple(map(int, e.split(sep))) for e in s.split()]


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    env = pairs(w["gW1"])
    n, end = longest(env, 4)
    assert n == len(env)
    out = {"e-w1": [odd(env), end], "e-w3": mc.ints(mc.run(w["w3"]))}
    # the seven bridges, with extra ones tried until a trail and a circuit exist
    old = [("a", "b"), ("a", "b"), ("a", "c"), ("a", "c"), ("a", "d"), ("b", "d"), ("c", "d")]
    need = {}
    for k in range(4):
        for extra in product(combinations("abcd", 2), repeat=k):
            e = old + list(extra)
            for name, back in (("trail", False), ("round", True)):
                if name not in need and longest(e, back=back, goal=len(e))[0] == len(e):
                    need[name] = k
    out["e-w2"] = [need["trail"], need["round"]]
    out["e-w4"] = [longest(full(5), goal=10)[0], len({min(p, (p[0],) + p[:0:-1]) for p in permutations(range(5)) if p[0] == 0})]

    def least(edges, nodes, one=False):
        "fewest edges to add for a round trip along every edge"
        k = 0
        while True:
            for extra in product(permutations(nodes, 2) if one else combinations(nodes, 2), repeat=k):
                e = edges + list(extra)
                if longest(e, one=one, back=True, goal=len(e))[0] == len(e):
                    return k
            k += 1
    six = [(1, 2), (1, 3), (1, 4), (1, 5), (2, 4), (2, 6), (3, 4), (4, 5), (4, 6)]
    assert sorted(len(v) for v in near(six).values()) == [2, 2, 2, 3, 4, 5]
    out["eu-a1"] = [odd(six), least(six, range(1, 7))]
    whole = lambda e: longest(e, back=True, goal=len(e))[0] == len(e)
    ring = lambda n: [(i, (i + 1) % n) for i in range(n)]
    out["eu-a2"] = mc.letters(whole(ring(9)), odd(full(6)) == 0, whole(full(7)), whole([(i, i + 1) for i in range(4)]))
    a3 = pairs(c["gA3"])
    n, end = longest(a3, 1)
    assert n == len(a3)
    out["eu-a3"] = [end, len(a3)]
    bow = [(1, 2), (2, 3), (3, 1), (3, 4), (4, 5), (5, 3)]
    graphs = [e for n in (4, 5) for k in range(n - 1, n + 3) for e in combinations(full(n), k) if len(near(e)) == n]
    has = {e: cycle(near(e), len(near(e))) for e in graphs}
    degs = lambda e: tuple(sorted(len(v) for v in near(e).values()))
    kinds = {}
    for e in graphs:
        kinds.setdefault(degs(e), set()).add(has[e])
    out["eu-a4"] = mc.letters(all(min(degs(e)) >= 2 for e in graphs if has[e]), not any(has[e] for e in graphs if len(e) == len(near(e)) - 1),
                              odd(bow) != 0 or cycle(near(bow), 5), False)
    # the same degrees with and without a round trip: two rings of three against one ring of six
    assert cycle(near(ring(6)), 6) and not cycle(near(ring(3) + [(u + 3, v + 3) for u, v in ring(3)]), 6)
    out["eu-a5"] = [least(pairs(c["gA5"], ">"), range(1, 5), one=True)]

    def strokes(edges):
        "fewest trails that cover every edge once: extra edges that turn it into one circuit"
        return max(1, odd(edges) // 2)
    # a star with ten points has ten odd ends, and each stroke covers at most two of its lines
    star = [(0, i) for i in range(1, 11)]
    assert odd(star) == 10 and longest(star)[0] == 2
    out["eu-b1"] = [len(star) // longest(star)[0], strokes(star + [(1, 2)])]
    out["eu-b2"] = mc.letters(whole(teams(2, 4)), whole(teams(3, 3)), odd(teams(4, 6)) == 0, whole(teams(2, 3)))
    drop = lambda n: next(k for k in range(9) if any(odd([e for e in full(n) if e not in d]) <= 2 for d in combinations(full(n), k)))
    out["eu-b3"] = [len(full(9)) - drop(9), len(full(8)) - drop(8)]
    out["eu-b4"] = mc.ints(mc.run(c["eu-b4"]))
    t = teams(4, 5)
    out["eu-b5"] = mc.letters(path(near(t)), cycle(near(t), 9), odd(t) <= 2, len(t) == 20)
    out["eu-c1"] = [len(full(k)) - drop(k) + k for k in (7, 6)]
    assert longest(full(6), goal=13)[0] == 13

    def shortest(base, size):
        "shortest string holding every code, by breadth-first search over (last digits, codes seen)"
        first = {("",) + (frozenset(),)}
        layer, n = first, 0
        while True:
            n += 1
            nxt = set()
            for tail, seen in layer:
                for d in range(base):
                    s = tail + str(d)
                    got = seen | {s} if len(s) == size else seen
                    if len(got) == base ** size:
                        return n
                    nxt.add((s[-(size - 1):], got))
            layer = nxt
    for base, size in ((2, 2), (3, 2), (2, 3)):
        assert shortest(base, size) == base ** size + size - 1
    out["eu-c2"] = [10 ** 4 + 4 - 1]

    def board(n):
        return {(i, j): {(i + a, j + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if 0 <= i + a < n and 0 <= j + b < n}
                for i in range(n) for j in range(n)}
    most = lambda n: 2 * min(sum((i + j) % 2 for i, j in board(n)), sum((i + j + 1) % 2 for i, j in board(n)))
    # the bound is reached: leave out a corner of the 5 by 5 board, and nothing of the 6 by 6
    five = {k: v - {(0, 0)} for k, v in board(5).items() if k != (0, 0)}
    assert cycle(five, 24) and cycle(board(6), 36)
    out["eu-c3"] = [most(5), most(6)]
    # degree 4 everywhere: two clumps through one node, and rings joined to second neighbours
    clump = lambda s: [(s + u, s + v) for u, v in full(5) if (u, v) != (0, 1)] + [(99, s), (99, s + 1)]
    pair = clump(0) + clump(10)
    braids = [ring(n) + [(i, (i + 2) % n) for i in range(n)] for n in range(5, 10)]
    four = braids + [pair]
    assert all(set(map(len, near(e).values())) == {4} for e in four)
    one = lambda e: len(reach(near(e))) == len(near(e))

    def reach(adj):
        seen, todo = {next(iter(adj))}, [next(iter(adj))]
        while todo:
            for v in adj[todo.pop()]:
                if v not in seen:
                    seen.add(v)
                    todo.append(v)
        return seen
    out["eu-c4"] = mc.letters(all(whole(e) for e in four[:4]) and odd(pair) == 0, all(len(e) == 2 * len(near(e)) for e in four),
                              all(one(e[:i] + e[i + 1:]) for e in four for i in range(len(e))), all(cycle(near(e), len(near(e))) for e in four))
    return out
