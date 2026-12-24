"""graphs-and-paths. Counts are made by listing graphs, not by the formulas on the page."""
import random
from itertools import combinations, product

import math_cases as mc

CONTENT = "src/content/algorithms/graphs.tsx"
PAGE = mc.ALG + "graphs-and-paths/page.tsx"


def pieces(n, edges):
    left, count = set(range(n)), 0
    g = {i: set() for i in range(n)}
    for u, v in edges:
        g[u].add(v)
        g[v].add(u)
    while left:
        todo = [left.pop()]
        count += 1
        while todo:
            for v in g[todo.pop()] & left:
                left.discard(v)
                todo.append(v)
    return count


def far(g, s):
    d, ring = {s: 0}, [s]
    while ring:
        new = []
        for u in ring:
            for v in g[u]:
                if v not in d:
                    d[v] = d[u] + 1
                    new.append(v)
        ring = new
    return d


def drawable(ds):
    "can these be the degrees of a simple graph? list every graph on that many nodes"
    n, want = len(ds), sorted(ds)
    pairs = list(combinations(range(n), 2))
    if sum(ds) % 2 or max(ds) >= n:
        return False
    return any(sorted(sum(i in e for e in es) for i in range(n)) == want for es in combinations(pairs, sum(ds) // 2))


def trees(n):
    "every labelled tree on n nodes, decoded from its Pruefer code"
    for code in product(range(n), repeat=n - 2):
        deg = [1 + code.count(i) for i in range(n)]
        es = []
        for c in code:
            leaf = next(i for i in range(n) if deg[i] == 1)
            es.append((leaf, c))
            deg[leaf] -= 1
            deg[c] -= 1
        es.append(tuple(i for i in range(n) if deg[i] == 1))
        yield es


def two_colour(n, edges):
    return any(all(c[u] != c[v] for u, v in edges) for c in product((0, 1), repeat=n))


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {}
    out["g-w1"] = [n for n in range(4, 23) if 4 * 3 + (n - 4) * 2 == 2 * 11]
    assert drawable([3, 3, 3, 3, 2, 2]) and len(out["g-w1"]) == 1
    # most edges while disconnected, by listing on small n, then the same construction search for 10
    for n in range(3, 6):
        pairs = list(combinations(range(n), 2))
        most = max(m for m in range(len(pairs) + 1) for es in combinations(pairs, m) if pieces(n, es) > 1)
        assert most == max(mc.comb(a, 2) + mc.comb(n - a, 2) for a in range(1, n))
    most = max(mc.comb(a, 2) + mc.comb(10 - a, 2) for a in range(1, 10))
    out["g-w2"] = [most, most + 1]
    out["g-w3"] = mc.ints(mc.run(w["w3"]))
    ring = [0, 1, 1, 2, 2, 2, 3, 3]
    ok = [(u, v) for u, v in combinations(range(8), 2) if abs(ring[u] - ring[v]) <= 1]
    g = {i: [v for e in ok for v in e if i in e and v != i] for i in range(8)}
    assert [far(g, 0)[i] for i in range(8)] == ring             # all of them together really give these distances
    banned = 0
    for u, v in combinations(range(8), 2):                      # and any other edge would change one
        if (u, v) not in ok:
            h = {i: g[i] + [v] * (i == u) + [u] * (i == v) for i in g}
            banned += [far(h, 0)[i] for i in range(8)] != ring
    out["g-w4"] = [banned, len(ok)]

    a1 = [4, 3, 3, 2, 1, 1]
    assert drawable(a1)
    out["gr-a1"] = [sum(a1) // 2]
    a2 = mc.graph(c["gA2"])
    out["gr-a2"] = [max(sum(v in a2[u] for u in a2) for v in a2), len(set(a2) - set(far(a2, "3")))]
    out["gr-a3"] = mc.letters(*map(drawable, ([3] * 5, [4, 1, 1, 1, 1], [5, 3, 2, 1, 1], [2] * 5)))
    out["gr-a4"] = [10_000 ** 2, sum(1 for _ in range(25_000) for _ in range(2))]
    n, t = 6, list(trees(6))
    assert len(t) == 6 ** 4 and all(pieces(n, e) == 1 for e in t)

    def loops(es):                                              # simple cycles, by trying every subset of edges
        return sum(1 for k in range(3, n + 1) for s in combinations(es, k)
                   if all(sum(i in e for e in s) in (0, 2) for i in range(n)) and pieces(n, s) == n - k + 1)
    some = t[::37]
    out["gr-a5"] = mc.letters(
        all(len(e) == n - 1 for e in t),
        all(sum(sum(i in x for x in e) == 1 for i in range(n)) == 2 for e in t),
        all(pieces(n, [x for x in e if x != cut]) == 2 for e in t for cut in e),
        all(loops(e + [p]) == 1 for e in some for p in combinations(range(n), 2) if p not in e and p[::-1] not in e))

    path = [(i, i + 1) for i in range(14)]                      # 14 edges, no cycle
    split = [(i, 19) for i in range(5, 19)]
    assert pieces(20, path) == pieces(20, split)
    joins = [(14 + i, 15 + i) for i in range(5)]
    out["gr-b1"] = [pieces(20, path), pieces(20, path + joins)]
    g = mc.graph(c["gB2"])

    def walks(u, v, k):
        return int(u == v) if k == 0 else sum(walks(x, v, k - 1) for x in g[u])
    out["gr-b2"] = [walks("1", "4", 2), walks("1", "4", 3)]
    cyc = lambda k: [(i, (i + 1) % k) for i in range(k)]
    out["gr-b3"] = mc.letters(two_colour(6, cyc(6)), two_colour(7, cyc(7)), two_colour(4, list(combinations(range(4), 2))),
                              all(two_colour(6, e) for e in t))
    cross = lambda k: sum((a < k) != (b < k) for a, b in combinations(range(9), 2))
    out["gr-b4"] = [cross(3), max(map(cross, range(10)))]
    base = {"S": ["A"], "A": ["B"], "B": ["C"], "C": []}
    fits = lambda u, v: far({x: base[x] + [v] * (x == u) for x in base}, "S") == {"S": 0, "A": 1, "B": 2, "C": 3}
    out["gr-b5"] = mc.letters(fits("A", "C"), fits("C", "A"), fits("C", "S"), fits("S", "B"))

    # c1: turn random graphs into their two traces until one matches; every match has the same counts
    rng, seen = random.Random(1), set()
    for _ in range(60000):
        k = rng.randint(6, 9)
        es = rng.sample(list(combinations(range(k), 2)), rng.randint(9, 15))
        A = [[int((min(i, j), max(i, j)) in es) for j in range(k)] for i in range(k)]
        sq = [[sum(A[i][x] * A[x][j] for x in range(k)) for j in range(k)] for i in range(k)] if len(es) in (11, 12, 13) else None
        if sq and sum(sq[i][i] for i in range(k)) == 24 and sum(sq[i][x] * A[x][i] for i in range(k) for x in range(k)) == 30:
            seen.add((len(es), sum({(a, b), (a, d), (b, d)} <= set(es) for a, b, d in combinations(range(k), 3))))
            if _ > 4000:
                break
    assert len(seen) == 1
    out["gr-c1"] = list(seen.pop())
    out["gr-c2"] = mc.ints(mc.run(c["gr-c2"]))
    # c3: the same statement for 6 nodes and degree 3, over every graph, then random and extreme ones on 10
    pairs = list(combinations(range(6), 2))
    truth = [True] * 4

    def judge(n, es, least):
        nb = [{b if a == i else a for a, b in es if i in (a, b)} for i in range(n)]
        if min(map(len, nb)) < n // 2:
            return
        truth[0] &= len(es) >= least
        truth[1] &= any(nb[a] & nb[b] for a, b in es)
        truth[2] &= pieces(n, es) == 1
        truth[3] &= all(nb[a] & nb[b] for a, b in combinations(range(n), 2) if b not in nb[a])
    for mask in range(1 << 15):
        if bin(mask).count("1") >= 9:
            judge(6, [p for i, p in enumerate(pairs) if mask >> i & 1], 9)
    judge(10, [(a, b) for a in range(5) for b in range(5, 10)], 25)
    for _ in range(3000):
        judge(10, rng.sample(list(combinations(range(10), 2)), rng.randint(25, 34)), 25)
    out["gr-c3"] = mc.letters(*truth)
    # c4: hang degree-4 nodes together in random tree shapes and count the leaves needed
    got = set()
    for _ in range(300):
        deg = [0] * 8
        for i in range(1, 8):
            j = rng.choice([x for x in range(i) if deg[x] < 4])
            deg[i] += 1
            deg[j] += 1
        got.add(sum(4 - d for d in deg))
    assert len(got) == 1
    out["gr-c4"] = list(got)
    return out
