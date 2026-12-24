"""topological-order. Every graph is read from the page and every order is listed by brute force."""
from functools import lru_cache
from itertools import combinations, permutations, product

import math_cases as mc

CONTENT = "src/content/algorithms/topological.tsx"
PAGE = mc.ALG + "topological-order/page.tsx"


def orders(g):
    "every line-up of the dots in which every arrow points forward"
    return [p for p in permutations(sorted(g)) if all(p.index(u) < p.index(v) for u in g for v in g[u])]


def ready(g, done):
    return sorted(v for v in g if v not in done and all(u in done for u in g if v in g[u]))


def greedy(g, choose):
    done = []
    while ready(g, done):
        done.append(choose(ready(g, done)))
    return [int(v) for v in done]


def plus(g, u, v):
    h = {a: dict(b) for a, b in g.items()}
    h[u][v] = 1
    return h


def reach(g, u, seen=None):
    seen = seen if seen is not None else set()
    for v in g[u]:
        if v not in seen:
            seen.add(v)
            reach(g, v, seen)
    return seen


def schedule(g, days, late=None):
    "earliest finish of everything, with any number at once, found by trying one more day until it settles"
    end = {v: 0 for v in g}
    for _ in g:
        for v in g:
            end[v] = max([end[u] for u in g if v in g[u]], default=0) + days[v] + (late or {}).get(v, 0)
    return max(end.values())


def dfs_times(g, roots):
    t, start, end = 0, {}, {}

    def visit(u):
        nonlocal t
        t += 1
        start[u] = t
        for v in g[u]:
            if v not in start:
                visit(v)
        t += 1
        end[u] = t
    for u in roots:
        if u not in start:
            visit(u)
    return start, end


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    G = lambda k: mc.graph((c if k in c else w)[k])
    out = {}
    out["t-w1"] = greedy(G("gW1"), min)
    assert tuple(map(str, out["t-w1"])) in orders(G("gW1"))
    out["t-w2"] = [len(orders(G("gW2")))]
    out["t-w3"] = mc.ints(mc.run(w["w3"]))
    g, days = G("gW4"), dict(zip("123456", (3, 5, 4, 2, 3, 4)))
    end = schedule(g, days)
    out["t-w4"] = [end, max(k for k in range(20) if schedule(g, days, {"3": k}) == end)]

    out["to-a1"] = greedy(G("gA1"), max)
    ok = orders(G("gA2"))
    out["to-a2"] = mc.letters(*[tuple(s) in ok for s in ("123546", "351264", "143562", "315426")])
    g = G("gA3")
    out["to-a3"] = [len(ready(g, [])), len(ready(g, ["1", "2"]))]
    out["to-a4"] = mc.letters(*[not orders(plus(G("gA4"), *e)) for e in ("43", "51", "41", "25")])
    for k in ("a5", "b4", "c1"):
        out[f"to-{k}"] = mc.ints(mc.run(c[f"to-{k}"]))
    g = G("gB1")
    out["to-b1"] = [len(orders(g)), len(orders(plus(g, "1", "4")))]
    g = G("gB2")
    one = {v: 1 for v in g}
    slack = [int(v) for v in g if schedule(g, one, {v: 1}) == schedule(g, one)]
    assert len(slack) == 1
    out["to-b2"] = [schedule(g, one), slack[0]]

    # every directed graph on up to 4 dots, keeping those without loops
    dags = {}
    for n in (2, 3, 4):
        pairs = [(a, b) for a in range(n) for b in range(n) if a != b]
        for bits in product((0, 1), repeat=len(pairs)):
            g = {a: {} for a in range(n)}
            for (a, b), on in zip(pairs, bits):
                if on:
                    g[a][b] = 1
            o = orders(g)
            if o:
                dags.setdefault(n, []).append((g, o, sum(bits)))
    every = [d for n in dags for d in dags[n]]
    out["to-b3"] = mc.letters(
        all(any(not any(v in g[u] for u in g) for v in g) for g, _, _ in every),
        all(any(not g[u] for u in g) for g, _, _ in every),
        all(len(o) == 1 for _, o, _ in every),
        all(v in reach(g, u) for g, o, _ in every for u in g for v in g if u != v and all(p.index(u) < p.index(v) for p in o)))

    # could the arrow be there? put it at every place in the list and see whether the times survive
    base = {1: [2, 4], 2: [3], 3: [], 4: [], 5: [6], 6: []}
    want = dfs_times(base, range(1, 7))
    assert want == ({1: 1, 2: 2, 3: 3, 4: 6, 5: 9, 6: 10}, {1: 8, 2: 5, 3: 4, 4: 7, 5: 12, 6: 11})
    could = lambda u, v: any(dfs_times({**base, u: base[u][:i] + [v] + base[u][i:]}, range(1, 7)) == want
                             for i in range(len(base[u]) + 1))
    out["to-b5"] = mc.letters(could(5, 3), could(3, 4), could(1, 5), could(6, 2))

    for n in dags:                                          # the rule is confirmed on small graphs, then used for 8
        assert max(k for _, _, k in dags[n]) == n * (n - 1) // 2
        assert min(k for _, o, k in dags[n] if len(o) == 1) == n - 1
    out["to-c2"] = [len(list(combinations(range(8), 2))), 8 - 1]

    g = {**G("gC3"), "8": {}}
    assert len(g) == 8

    @lru_cache(None)
    def finish(done, best):
        if len(done) == 8:
            return 0
        now = ready(g, done)
        return 1 + best(finish(done | frozenset(p), best) for p in combinations(now, min(2, len(now))))
    out["to-c3"] = [finish(frozenset(), min), finish(frozenset(), max)]
    out["to-c4"] = [len(orders(G("gC4")))]
    return out
