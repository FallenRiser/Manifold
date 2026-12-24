"""breadth-first-search. Searches are run on the graphs the pages draw; the general claims are tried on
every small graph or on many random ones."""
import random
from collections import Counter, deque
from itertools import combinations, permutations, product

import math_cases as mc

CONTENT = "src/content/algorithms/bfs.tsx"
PAGE = mc.ALG + "breadth-first-search/page.tsx"


def bfs(g, s):
    d, out, line = {s: 0}, [], deque([s])
    while line:
        u = line.popleft()
        out.append(u)
        for v in sorted(g[u], key=int):
            if v not in d:
                d[v] = d[u] + 1
                line.append(v)
    return out, d


def orders(g, s):
    "every order a breadth-first search can produce"
    got = set()

    def go(line, seen, out):
        if not line:
            got.add(tuple(out))
            return
        u, rest = line[0], line[1:]
        new = [v for v in g[u] if v not in seen]
        for p in permutations(new):
            go(rest + list(p), seen | set(new), out + [u])
    go([s], {s}, [])
    return got


def routes(g, s, t):
    "the shortest routes from s to t, by trying every route without repeats"
    best, todo = {}, [[s]]
    while todo:
        p = todo.pop()
        if p[-1] == t:
            best[len(p) - 1] = best.get(len(p) - 1, 0) + 1
        elif len(p) <= 7:
            todo += [p + [v] for v in g[p[-1]] if v not in p]
    return [min(best), best[min(best)]]


def dists(n, edges, s=0):
    g = {str(i): {} for i in range(n)}
    for u, v in edges:
        g[str(u)][str(v)] = g[str(v)][str(u)] = 1
    return bfs(g, str(s))[1]


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {}
    o, d = bfs(mc.graph(w["g1"]), "1")
    out["b-w1"] = [int(o[4]), d["3"]]
    out["b-w2"] = [len(orders(mc.graph(w["g2"]), "1"))]
    out["b-w3"] = mc.ints(mc.run(w["w3"]))
    out["b-w4"] = routes(mc.graph(w["g4"]), "1", "7")

    o, d = bfs(mc.graph(c["gA1"]), "1")
    out["bf-a1"] = [Counter(d.values())[2], int(o[-1])]
    out["bf-a2"] = mc.ints(mc.run(c["bf-a2"]))
    rng = random.Random(3)
    same = [True] * 4
    for _ in range(300):                                        # two runs with shuffled neighbour orders
        es = rng.sample(list(combinations(range(7), 2)), rng.randint(6, 12))
        runs = []
        for _ in range(2):
            g = {i: [a + b - i for a, b in es if i in (a, b)] for i in range(7)}
            for v in g.values():
                rng.shuffle(v)
            dd, seq, tree, line = {0: 0}, [], set(), deque([0])
            while line:
                u = line.popleft()
                seq.append(u)
                for v in g[u]:
                    if v not in dd:
                        dd[v] = dd[u] + 1
                        tree.add((u, v))
                        line.append(v)
            runs.append((dd, seq, tree, set(dd)))
        for i in range(4):
            same[i] &= runs[0][i] == runs[1][i]
    out["bf-a3"] = mc.letters(*same)

    def cells(n, extra):                                        # matrix cells read by a full search
        A = [[0] * n for _ in range(n)]
        for i in range(n - 1):
            A[i][i + 1] = A[i + 1][i] = 1
        for a, b in rng.sample(list(combinations(range(n), 2)), extra):
            A[a][b] = A[b][a] = 1
        seen, line, looks = {0}, deque([0]), 0
        while line:
            u = line.popleft()
            for v in range(n):
                looks += 1
                if A[u][v] and v not in seen:
                    seen.add(v)
                    line.append(v)
        return looks
    sparse, dense = [cells(n, 0) for n in (20, 40)], [cells(n, 5 * n) for n in (20, 40)]
    assert sparse == dense == [400, 1600]                       # V squared, whatever E is
    out["bf-a4"] = mc.letters(False, False, True, False)
    rings = [1, 4, 6, 3]
    es, start = [], 0
    for a, b in zip(rings, rings[1:]):
        es += [(start + rng.randrange(a), start + a + j) for j in range(b)]
        start += a
    dd = dists(sum(rings), es)
    assert [Counter(dd.values())[k] for k in range(4)] == rings
    out["bf-a5"] = [len(dd), sum(v != "0" for v in dd)]

    can = orders(mc.graph(c["gB1"]), "1")
    out["bf-b1"] = mc.letters(*[tuple(x) in can for x in ("1326547", "1234657", "1235467", "1325467")])
    path = [(i, i + 1) for i in range(11)]
    got = set()
    for _ in range(50):
        es = path + rng.sample([e for e in combinations(range(12), 2) if e not in path], 9)
        g = {i: [a + b - i for a, b in es if i in (a, b)] for i in range(12)}
        seen, line, looks, old = {0}, deque([0]), 0, 0
        while line:
            for v in g[line.popleft()]:
                looks += 1
                old += v in seen
                if v not in seen:
                    seen.add(v)
                    line.append(v)
        got.add((looks, old))
    assert len(got) == 1
    out["bf-b2"] = list(got.pop())
    # b3: rings against brute force on every graph with 5 nodes; lengths fail on a triangle
    pairs, ok = list(combinations(range(5), 2)), [True, True, True]
    for mask in range(1 << 10):
        es = [p for i, p in enumerate(pairs) if mask >> i & 1]
        dd = {int(k): v for k, v in dists(5, es).items()}
        adj = lambda a, b: (min(a, b), max(a, b)) in es
        for v in range(1, 5):
            real = [k for k in range(1, 5) for p in permutations([x for x in range(1, 5) if x != v], k - 1)
                    if all(adj(a, b) for a, b in zip((0, *p), (*p, v)))]
            ok[0] &= dd.get(v) == (min(real) if real else None)
        cut = any(all((a in s) == (b in s) for a, b in es) for k in range(1, 5) for s in combinations(range(5), k))
        ok[1] &= (len(dd) == 5) == (not cut)
        if len(dd) == 5:
            col = any(all(x[a] != x[b] for a, b in es) for x in product((0, 1), repeat=5))
            ok[2] &= col == all(dd[a] != dd[b] for a, b in es)
    triangle = {("s", "t"): 10, ("s", "m"): 1, ("m", "t"): 1}
    out["bf-b3"] = mc.letters(*ok, triangle["s", "t"] <= triangle["s", "m"] + triangle["m", "t"])

    def flood(starts):
        wet, t = set(starts), 0
        while len(wet) < 20:
            wet |= {(a, b) for r, k in wet for a, b in ((r+1, k), (r-1, k), (r, k+1), (r, k-1)) if 0 <= a < 4 and 0 <= b < 5}
            t += 1
        return t
    out["bf-b4"] = [flood([(0, 0), (3, 4)]), flood([(0, 0)])]
    g = mc.graph(c["gB5"])
    want = {f"{a}-{b}" for a in range(1, 17) for b in range(a + 1, 17) if 6 not in (a, b)
            and (b - a == 4 or (b - a == 1 and a % 4))}
    assert set(c["gB5"].split()) == want                        # the drawing really is the grid without corner 6
    out["bf-b5"] = routes(g, "1", "16")

    ring, k, seen = {1}, 0, {1}
    while 90 not in ring:
        ring = {y for x in ring for y in (2 * x, x + 1) if y <= 200} - seen
        seen |= ring
        k += 1
    out["bf-c1"] = [k]
    truth, tried = [True] * 4, 0
    for _ in range(6000):                                       # graphs with an edge inside ring 3
        n = rng.randint(7, 9)
        es = rng.sample(list(combinations(range(n), 2)), rng.randint(7, 11))
        dd = {int(a): b for a, b in dists(n, es).items()}
        for e in es:
            if dd.get(e[0]) == dd.get(e[1]) == 3:
                tried += 1
                tri = any({(a, b), (a, k), (b, k)} <= set(es) for a, b, k in combinations(range(n), 3))
                odd = not any(all(x[a] != x[b] for a, b in es) for x in product((0, 1), repeat=n))
                less = {int(a): b for a, b in dists(n, [x for x in es if x != e]).items()}
                truth = [truth[0] & tri, truth[1] & odd, truth[2] & (less == dd), truth[3] & odd]
                break
    seven = dists(7, [(i, (i + 1) % 7) if i < 6 else (0, 6) for i in range(7)])
    assert tried > 100 and Counter(seven.values()) == {0: 1, 1: 2, 2: 2, 3: 2}
    truth[0] = False                                            # the ring of seven has no triangle
    out["bf-c2"] = mc.letters(*truth)
    line = {i: [j for j in (i - 10, i - 1, i + 1, i + 10) if 0 <= j <= 1000] for i in range(1001)}
    _, dd = bfs(line, 0)
    out["bf-c3"] = [dd[999], dd[995]]
    ring, total, k = 1, 1, 0
    size = [1]
    while total < 100:
        ring = ring * 3 if k == 0 else ring * 2                 # every cable not used to come from the ring before
        total += ring
        k += 1
        size.append(total)
    out["bf-c4"] = [size[5], k]
    return out
