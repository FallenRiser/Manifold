"""depth-first-search. Searches are run on the graphs the pages draw; the general claims are tried on many
random graphs, with shuffled neighbour orders."""
import random
from collections import Counter
from itertools import combinations, permutations

import math_cases as mc

CONTENT = "src/content/algorithms/dfs.tsx"
PAGE = mc.ALG + "depth-first-search/page.tsx"


def dfs(g, starts, undirected=False):
    "order, start, finish, edge names, parents and deepest stack; neighbours in the order g lists them"
    S, F, kind, out, up, clock, deep = {}, {}, {}, [], {}, 0, 0
    stack = []
    for s in starts:
        if s in S:
            continue
        clock += 1
        S[s] = clock
        out.append(s)
        stack.append((s, iter(g[s])))
        while stack:
            deep = max(deep, len(stack))
            u, it = stack[-1]
            v = next(it, None)
            if v is None:
                clock += 1
                F[u] = clock
                stack.pop()
                continue
            e = frozenset((u, v)) if undirected else (u, v)
            if undirected and e in kind:
                continue
            if v not in S:
                kind[e], up[v] = "tree", u
                clock += 1
                S[v] = clock
                out.append(v)
                stack.append((v, iter(g[v])))
            else:
                kind[e] = "back" if v not in F else "forward" if S[v] > S[u] else "cross"
    return out, S, F, kind, up, deep


def small(g):
    return {u: sorted(g[u], key=int) for u in g}


def orders(g, s):
    "every order a depth-first search can produce"
    got = set()

    def step(stack, out):
        while stack and all(v in out for v in g[stack[-1]]):
            stack = stack[:-1]
        if not stack:
            got.add("".join(out))
            return
        for v in g[stack[-1]]:
            if v not in out:
                step(stack + [v], out + [v])
    step([s], [s])
    return got


def both(n, edges, rng=None):
    g = {i: [a + b - i for a, b in edges if i in (a, b)] for i in range(n)}
    if rng:
        for v in g.values():
            rng.shuffle(v)
    return g


def times(s):
    "'1:1-10 2:2-5' as {1: (1, 10), 2: (2, 5)}"
    return {int(n): tuple(map(int, t.split("-"))) for n, t in (x.split(":") for x in s.split())}


def tree_of(T):
    "the parent of each node: the tightest interval around it"
    around = {v: [u for u in T if T[u][0] < T[v][0] and T[v][1] < T[u][1]] for v in T}
    return {v: max(a, key=lambda u: T[u][0]) for v, a in around.items() if a}


def with_times(T, extra):
    "search a graph made of the tree in these times plus extra arrows; do the same times come out?"
    up = tree_of(T)
    g = {u: sorted({v for v in T if up.get(v) == u} | {v for a, v in extra if a == u}, key=lambda v: T[v][0]) for u in T}
    _, S, F, kind, _, _ = dfs(g, sorted(T, key=lambda u: T[u][0]))
    return {u: (S[u], F[u]) for u in T} == T, kind


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    rng, out = random.Random(5), {}
    _, S, F, *_ = dfs(small(mc.graph(w["g1"])), ["1"], True)
    out["d-w1"] = [S["3"], F["3"], S["2"], F["2"]]
    six = set()
    for _ in range(50):
        *_, kind, _, deep = dfs(both(6, list(combinations(range(6), 2)), rng), [rng.randrange(6)], True)
        six.add((deep, Counter(kind.values())["back"]))
    assert len(six) == 1
    out["d-w2"] = list(six.pop())
    out["d-w3"] = mc.ints(mc.run(w["w3"]))
    T, arrows = times(w["tW4"]), [tuple(map(int, e.split(">"))) for e in w["eW4"].split()]
    same, kind = with_times(T, arrows)
    up = tree_of(T)
    # an arrow that doubles a tree edge can't be in the list
    assert same and not any(up.get(v) == u for u, v in arrows)
    n = Counter(kind[e] for e in arrows)
    out["d-w4"] = [n["back"], n["forward"], n["cross"]]

    o, *_, deep = dfs(small(mc.graph(c["gA1"])), ["1"], True)
    out["df-a1"] = [int(o[4]), deep]
    ends, leaf = set(), set()
    for _ in range(400):
        es = [(rng.randrange(i), i) for i in range(1, 9)]
        es += [e for e in rng.sample(list(combinations(range(9), 2)), 3) if e not in es]
        _, S, F, *_ = dfs(both(9, es, rng), [0], True)
        ends.add(F[0])
        leaf |= {F[v] for v in S if S[v] == 6 and not any(S[u] == 7 for u in S)}
    assert len(ends) == len(leaf) == 1
    out["df-a2"] = [*ends, *leaf]
    names = Counter()
    pairs = {k: False for k in ((2, 9, 4, 5), (2, 7, 4, 9), (1, 4, 7, 8), (3, 8, 8, 9))}
    truth_b4, cyc = [True] * 4, 0
    for _ in range(4000):                                       # random directed graphs, everything searched
        k = rng.randint(3, 7)
        es = rng.sample(list(permutations(range(k), 2)), rng.randint(2, min(9, k * (k - 1))))
        g = {i: [b for a, b in es if a == i] for i in range(k)}
        for v in g.values():
            rng.shuffle(v)
        first = list(range(k))
        rng.shuffle(first)
        o, S, F, kind, up, _ = dfs(g, first)
        for (u, v), name in kind.items():                       # was v open while u looked at it?
            if S[v] < S[u] and F[v] > F[u]:
                names[name] += 1
        iv = {(S[u], F[u]) for u in S}
        for p in pairs:
            pairs[p] |= {p[:2], p[2:]} <= iv
        reach = {u: {u} for u in range(k)}
        for _ in range(k):
            for a, b in es:
                for u in reach:
                    if a in reach[u]:
                        reach[u].add(b)
        loop = any(a in reach[b] for a, b in es)
        cyc += loop
        truth_b4[0] &= all(S[u] <= S[v] and F[v] <= F[u] for u in reach for v in reach[u])
        truth_b4[1] &= loop == ("back" in kind.values())
        truth_b4[3] &= all((F[u] - S[u]) % 2 == 1 for u in S)
        und = sorted({(min(e), max(e)) for e in es})
        truth_b4[2] &= not {"cross", "forward"} & set(dfs(both(k, und, rng), first, True)[3].values())
    assert set(names) == {"back"} and 500 < cyc < 3900
    out["df-a3"] = mc.letters(*[x in names for x in ("tree", "forward", "back", "cross")])
    out["df-a4"] = mc.ints(mc.run(c["df-a4"]))
    out["df-a5"] = mc.letters(*pairs.values())
    can = orders(mc.graph(c["gB1"]), "1")
    out["df-b1"] = mc.letters(*[x in can for x in ("124356", "124536", "136425", "123465")])
    n = Counter(dfs(small(mc.graph(c["gB2"])), ["1"])[3].values())
    out["df-b2"] = [n["back"], n["forward"], n["cross"]]
    got = set()
    for _ in range(300):                                        # 10 nodes, 14 edges, two connected pieces
        cut = rng.randint(2, 4)
        es = [(rng.randrange(i), i) for i in range(1, cut)] + [(rng.randrange(cut, i), i) for i in range(cut + 1, 10)]
        rest = [e for e in combinations(range(10), 2) if (e[0] < cut) == (e[1] < cut) and e not in es]
        es += rng.sample(rest, 14 - len(es))
        n = Counter(dfs(both(10, es, rng), rng.sample(range(10), 10), True)[3].values())
        got.add((n["tree"], n["back"]))
    assert len(got) == 1
    out["df-b3"] = list(got.pop())
    out["df-b4"] = mc.letters(*truth_b4)
    out["df-b5"] = mc.ints(mc.run(c["df-b5"]))
    assert dfs({1: [2, 3, 4], 2: [1, 5], 3: [1, 5], 4: [1, 5, 6], 5: [2, 3, 4], 6: [4]}, [1], True)[0] == [1, 2, 5, 3, 4, 6]

    wheel = [(0, i) for i in range(1, 21)] + [(i, i % 20 + 1) for i in range(1, 21)]
    got = set()
    for _ in range(300):
        *_, kind, _, deep = dfs(both(21, wheel, rng), [0], True)
        got.add((deep, Counter(kind.values())["back"]))
    assert len(got) == 1
    out["df-c1"] = list(got.pop())
    _, S, F, *_ = dfs({i: [j for j in (2 * i, 2 * i + 1) if j <= 100] for i in range(1, 101)}, [1])
    assert F[1] == 200
    out["df-c2"] = [S[3], F[3]]
    truth, tried = [True] * 4, 0
    for _ in range(3000):                                       # leaves of the tree a search leaves
        k = rng.randint(4, 8)
        es = {(rng.randrange(i), i) for i in range(1, k)} | set(rng.sample(list(combinations(range(k), 2)), rng.randint(0, 4)))
        s = rng.randrange(k)
        g = both(k, sorted(es), rng)
        _, S, F, kind, up, _ = dfs(g, [s], True)
        leaves = [v for v in range(k) if v != s and v not in up.values()]
        for u, v in permutations(leaves, 2):
            tried += 1
            truth[0] &= v not in g[u]
            truth[1] &= len(g[u]) == 1
            left = [x for x in range(k) if x != u]
            truth[2] &= len(dfs({x: [y for y in g[x] if y != u] for x in left}, [left[0]], True)[0]) == k - 1
            line, x = set(), u
            while x != s:
                x = up[x]
                line.add(x)
            truth[3] &= set(g[u]) <= line
    assert tried > 1000
    out["df-c3"] = mc.letters(*truth)
    T = times(c["tC4"])
    up = tree_of(T)
    ok = [(u, v) for u, v in permutations(T, 2) if with_times(T, [(u, v)])[0]]
    assert with_times(T, ok)[0]                                 # and all of them at once still give these times
    # a neighbour order other than "oldest first" can't rescue a banned arrow: try every order
    for u, v in set(permutations(T, 2)) - set(ok):
        kids = [x for x in T if up.get(x) == u] + [v]
        base = {a: sorted((x for x in T if up.get(x) == a), key=lambda x: T[x][0]) for a in T}
        for p in permutations(kids):
            _, S, F, *_ = dfs({**base, u: list(p)}, [1])
            assert {x: (S[x], F[x]) for x in S} != T
    out["df-c4"] = [20 - len(ok), len(ok)]
    # the callout: marking on the way in can give an order no depth-first search has
    odd = False
    for _ in range(3000):
        es = rng.sample(list(combinations(range(6), 2)), rng.randint(6, 9))
        g = {str(i): list(map(str, v)) for i, v in both(6, es, rng).items()}
        stack, seen, o = ["0"], {"0"}, ""
        while stack:
            u = stack.pop()
            o += u
            for v in g[u]:
                if v not in seen:
                    seen.add(v)
                    stack.append(v)
        odd |= o not in orders(g, "0")
        if odd:
            break
    assert odd
    return out
