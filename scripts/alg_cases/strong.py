"""Answers for programming-and-algorithms/bridges-and-strong-pieces. Edges and nodes are really taken away and
the pieces counted; strong pieces come from searching both ways from every node."""
import random
from itertools import combinations, permutations

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/connectivity.tsx", mc.ALG + "bridges-and-strong-pieces/page.tsx"


def reach(g, s):
    seen, todo = {s}, [s]
    while todo:
        for v in g[todo.pop()]:
            if v not in seen:
                seen.add(v)
                todo.append(v)
    return seen


def pieces(g):
    left, n = set(g), 0
    while left:
        left -= reach(g, next(iter(left)))
        n += 1
    return n


def without(g, node=None, edge=None):
    return {u: {v for v in vs if v != node and {u, v} != set(edge or ())} for u, vs in g.items() if u != node}


edges = lambda g: {frozenset((u, v)) for u in g for v in g[u]}
bridges = lambda g: [e for e in edges(g) if pieces(without(g, edge=e)) > pieces(g)]
cuts = lambda g: [v for v in g if pieces(without(g, node=v)) > pieces(g)]
turn = lambda g: {v: {u for u in g if v in g[u]} for v in g}


def strong(g):
    back = turn(g)
    return {frozenset(reach(g, v) & reach(back, v)) for v in g}


def adding(g, good, one=True):
    "fewest edges to add until `good` holds"
    k = 0
    while True:
        for extra in combinations(list(permutations(g, 2) if one else combinations(g, 2)), k):
            h = {u: set(vs) for u, vs in g.items()}
            for u, v in extra:
                h[u].add(v)
                if not one:
                    h[v].add(u)
            if good(h):
                return k
        k += 1


def undirected(pairs):
    g = {}
    for u, v in pairs:
        g.setdefault(u, set()).add(v)
        g.setdefault(v, set()).add(u)
    return g


def finish(g, order):
    done, seen = [], set()

    def visit(u):
        seen.add(u)
        for v in sorted(g[u], key=order.index):
            if v not in seen:
                visit(v)
        done.append(u)
    for u in order:
        if u not in seen:
            visit(u)
    return {u: i for i, u in enumerate(done)}


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    g = lambda s: {int(u): set(map(int, vs)) for u, vs in mc.graph(s).items()}
    one = lambda h: len(strong(h)) == 1
    g1, g2 = g(w["gW1"]), g(w["gW2"])
    star = undirected([("s", i) for i in range(6)])
    out = {"s-w1": [len(bridges(g1)), len(cuts(g1))], "s-w2": [len(strong(g2)), adding(g2, one)], "s-w3": mc.ints(mc.run(w["w3"])),
           "s-w4": [adding(star, lambda h: not bridges(h), one=False), adding(star, lambda h: not bridges(h) and not cuts(h), one=False)]}
    a1, a3 = g(c["gA1"]), g(c["gA3"])
    out["cn-a1"] = [len(bridges(a1)), len(cuts(a1))]
    rng = random.Random(3)
    some = [undirected(rng.sample(list(combinations(range(7), 2)), k)) for k in range(5, 14) for _ in range(12)]
    tree = undirected([(i, rng.randrange(i)) for i in range(1, 12)])
    ring = lambda n: undirected([(i, (i + 1) % n) for i in range(n)])
    on_cycle = lambda h, e: (lambda u, v: v in reach(without(h, edge=e), u))(*e)
    out["cn-a2"] = mc.letters(len(bridges(tree)) == 11, not bridges(ring(7)), any(on_cycle(h, e) for h in some for e in bridges(h)),
                              all(pieces(without(h, edge=e)) == pieces(h) + 1 for h in some for e in bridges(h)))
    out["cn-a3"] = [len(strong(a3)), len(reach(a3, 3))]
    arrows = [(lambda es: {v: {b for a, b in es if a == v} for v in range(6)})(rng.sample(list(permutations(range(6), 2)), k)) for k in range(3, 16) for _ in range(12)]
    flows = [{u: {v for v in vs if v > u} for u, vs in h.items()} for h in arrows]
    out["cn-a4"] = mc.letters(all((v in reach(h, u)) == (u in reach(turn(h), v)) for h in arrows for u in h for v in h),
                              all(strong(h) == strong(turn(h)) for h in arrows), all(reach(h, 0) == reach(turn(h), 0) for h in arrows),
                              all(all(v < u for u in turn(h) for v in turn(h)[u]) for h in flows))
    # smallest: tried in full for 4 nodes, then the same argument (one arrow out of every node, n - 1 for a tree)
    few = next(k for k in range(9) for es in combinations(list(permutations(range(4), 2)), k) if one({v: {b for a, b in es if a == v} for v in range(4)}))
    tied = next(k for k in range(9) for es in combinations(list(combinations(range(4), 2)), k) if len(undirected(es)) == 4 and pieces(undirected(es)) == 1)
    assert (few, tied) == (4, 3)
    out["cn-a5"] = [8, 8 - 1]
    out["cn-b1"] = mc.ints(mc.run(c["cn-b1"]))
    b2 = g(c["gB2"])
    out["cn-b2"] = [len(strong(b2)), adding(b2, one)]
    whole = [h for h in arrows if one(h)] + [{1: {2}, 2: {1, 3}, 3: {2}}]
    assert len(whole) > 10
    round_trip = lambda h: any(all(p[(i + 1) % len(p)] in h[p[i]] for i in range(len(p))) for p in permutations(h))
    on_loop = lambda h, v: any(v in reach(h, x) for x in h[v])
    out["cn-b3"] = mc.letters(all(h[v] and turn(h)[v] for h in whole for v in h), all(on_loop(h, v) for h in whole for v in h),
                              all(round_trip(h) for h in whole), all(len(reach(h, v)) == len(h) for h in whole for v in h))
    pair = lambda n: n * (n - 1) // 2
    most5 = max(k for k in range(4, 11) for es in combinations(list(combinations(range(5), 2)), k)
                if len(undirected(es)) == 5 and pieces(undirected(es)) == 1 and bridges(undirected(es)))
    assert most5 == max(pair(a) + pair(5 - a) + 1 for a in range(1, 5))
    out["cn-b4"] = [max(pair(a) + pair(10 - a) + 1 for a in range(1, 10)), len(edges(ring(10)))]
    line = undirected([(i, i + 1) for i in range(1, 8)] + [(1, 4), (2, 4), (6, 8)])
    out["cn-b5"] = [len(bridges(line)), len(cuts(line))]

    def oneway(h):
        es = [tuple(e) for e in edges(h)]
        return any(one({v: {b for i, (a, b) in enumerate(es) if bits >> i & 1 and a == v} | {a for i, (a, b) in enumerate(es) if not bits >> i & 1 and b == v}
                        for v in h}) for bits in range(2 ** len(es)))
    shared = undirected([(0, 1), (1, 2), (2, 0), (0, 3), (3, 4), (4, 0)])
    joined = undirected([(0, 1), (1, 2), (2, 0), (0, 3), (3, 4), (4, 5), (5, 3)])
    out["cn-c1"] = mc.letters(oneway(ring(8)), oneway(undirected([(0, 1), (1, 2), (1, 3)])), oneway(shared), oneway(joined))
    out["cn-c2"] = [len(strong({i: {k * i % 13} for i in range(1, 13)})) for k in (2, 3)]
    row = {i: {i + 1} if i < 100 else set() for i in range(1, 101)}
    for u, v in ((40, 10), (70, 35), (95, 80)):
        row[u].add(v)
    out["cn-c3"] = [len(strong(row)), max(map(len, strong(row)))]
    truth = [True] * 4
    for h in arrows:
        for X, Y in permutations(strong(h), 2):
            if not any(v in Y for u in X for v in h[u]):
                continue
            order = list(h)
            rng.shuffle(order)
            f = finish(h, order)
            say = (not any(v in X for y in Y for v in reach(h, y)), all(Y <= reach(h, x) for x in X),
                   max(f[x] for x in X) > max(f[y] for y in Y), any(X | Y <= s for s in strong(turn(h))))
            truth = [t and s for t, s in zip(truth, say)]
    out["cn-c4"] = mc.letters(*truth)
    # the lab's insight
    lab = (mc.ROOT / "src/components/labs/CutLab.tsx").read_text(encoding="utf-8")
    two, oneg = (g(lab.split(f'const {n} = "')[1].split('"')[0]) for n in ("TWO", "ONE"))
    assert sorted(sorted(e) for e in bridges(two)) == [[3, 4], [5, 7], [6, 8]]
    assert sorted(map(sorted, strong(oneg))) == [[1, 2, 3], [4, 5, 6], [7], [8]]
    return out
