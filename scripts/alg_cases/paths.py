"""shortest-paths-with-weights. Graphs are read from the page. Distances come from listing every simple
route, not from Dijkstra, so the method on the page is checked by something that isn't the method."""
import random

import math_cases as mc

CONTENT = "src/content/algorithms/shortestPaths.tsx"
PAGE = mc.ALG + "shortest-paths-with-weights/page.tsx"
FAR = float("inf")


def routes(g, a, b, seen=()):
    "every route from a to b that visits no place twice"
    if a == b:
        yield (a,)
        return
    for v in g[a]:
        if v not in seen and v != a:
            for r in routes(g, v, b, seen + (a,)):
                yield (a,) + r


def price(g, r):
    return sum(g[u][v] for u, v in zip(r, r[1:]))


def dist(g, a, b):
    return min((price(g, r) for r in routes(g, a, b)), default=FAR)


def settle(g, s):
    "the method on the page: order settled, and the numbers it ends with"
    d, done = {v: FAR for v in g}, []
    d[s] = 0
    while len(done) < len(g):
        u = min((v for v in g if v not in done), key=lambda v: (d[v], v))
        done.append(u)
        for v, w in g[u].items():
            if v not in done:
                d[v] = min(d[v], d[u] + w)
    return done, d


def rounds(g, s):
    d = {v: FAR for v in g}
    d[s] = 0
    for _ in range(len(g) - 1):
        for u in g:
            for v, w in g[u].items():
                d[v] = min(d[v], d[u] + w)
    return d


def dag_pass(g, s):
    "dots are numbered along a topological order"
    d = {v: FAR for v in g}
    d[s] = 0
    for u in sorted(g):
        for v, w in g[u].items():
            d[v] = min(d[v], d[u] + w)
    return d


def breadth(g, s):
    "costs added up along the breadth-first tree"
    d, line = {s: 0}, [s]
    for u in line:
        for v in g[u]:
            if v not in d:
                d[v] = d[u] + g[u][v]
                line.append(v)
    return {v: d.get(v, FAR) for v in g}


def some(rng, cost, loops):
    g = {v: {} for v in range(6)}
    for u in g:
        for v in g:
            if u != v and (loops or u < v) and rng.random() < 0.5:
                g[u][v] = cost()
    return g


def right(method, graphs):
    return all(method(g, 0) == {v: dist(g, 0, v) for v in g} for g in graphs)


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    G = lambda k: mc.graph((c if k in c else w)[k])
    num = lambda vs: [int(v) for v in vs]
    rng = random.Random(4)
    out = {}

    g = G("gNeg")                                           # the three-place picture in the text
    assert settle(g, "1")[1]["2"] == 2 and dist(g, "1", "2") == 1
    g = G("gW1")
    order, d = settle(g, "1")
    assert d == {v: dist(g, "1", v) for v in g}
    out["p-w1"] = [dist(g, "1", "6")] + num(order)
    g = G("gW2")
    up = {u: {v: x + 2 for v, x in g[u].items()} for u in g}
    best = min(price(up, r) for r in routes(up, "1", "5"))
    picked = [r for r in routes(up, "1", "5") if price(up, r) == best]
    assert len(picked) == 1
    out["p-w2"] = [price(g, picked[0]), dist(g, "1", "5")]
    out["p-w3"] = mc.ints(mc.run(w["w3"]))
    g = G("gW4")
    out["p-w4"] = [dist(g, "1", "6"), min(price(g, r) - max(g[u][v] for u, v in zip(r, r[1:])) for r in routes(g, "1", "6"))]

    g = G("gA1")
    out["sp-a1"] = [dist(g, "1", "4"), dist(g, "1", "5")]
    g = G("gA2")
    out["sp-a2"] = num(sorted(g, key=lambda v: dist(g, "1", v)))
    assert out["sp-a2"] == num(settle(g, "1")[0])
    many = lambda cost, loops: [some(rng, cost, loops) for _ in range(150)]

    def one_minus():
        g = some(rng, lambda: rng.randint(1, 20) / 4, False)
        u, v = rng.choice([(u, v) for u in g for v in g[u]] or [(0, 1)])
        g[u][v] = -1
        return g
    how = lambda g, s: settle(g, s)[1]
    out["sp-a3"] = mc.letters(right(how, many(lambda: 1, True)), right(how, many(lambda: rng.choice((0, 0, 1, 3)), True)),
                              right(how, [one_minus() for _ in range(150)]), right(how, many(lambda: rng.randint(1, 63) / 64, True)))
    plain = many(lambda: rng.randint(1, 9), False)
    out["sp-a4"] = mc.letters(*[right(m, plain) for m in (breadth, how, dag_pass, rounds)])
    out["sp-a5"] = mc.ints(mc.run(c["sp-a5"]))

    g = G("gB1")
    d = dist(g, "1", "6")
    out["sp-b1"] = [d, sum(price(g, r) == d for r in routes(g, "1", "6"))]
    # is there a network with these distances that contains the road? direct roads to 1 plus that one road
    want = {1: 0, 2: 4, 3: 7, 4: 9}

    def could(u, v, x):
        g = {a: {} for a in want}
        for a in (2, 3, 4):
            g[1][a] = g[a][1] = want[a]
        g[u][v] = g[v][u] = x
        return all(dist(g, 1, a) == want[a] for a in want)
    out["sp-b2"] = mc.letters(could(2, 4, 4), could(2, 3, 3), could(3, 4, 1), could(3, 4, 5))
    g = G("gB3")
    out["sp-b3"] = [min(price(g, r) for r in routes(g, "1", "5") if len(r) <= 3), dist(g, "1", "5")]
    ns = {}
    exec(c["sp-b4"].split("\n")[0], ns)
    out["sp-b4"] = mc.ints(mc.run(c["sp-b4"])) + [dist(ns["roads"], 1, 4)]
    best = lambda g: {r for r in routes(g, 0, 5) if price(g, r) == dist(g, 0, 5)}
    some_g = many(lambda: rng.randint(1, 9), True)
    keeps = lambda f: all(best(g) == best({u: {v: f(x) for v, x in g[u].items()} for u in g}) for g in some_g)
    out["sp-b5"] = mc.letters(keeps(lambda x: 3 * x), keeps(lambda x: x + 5), keeps(lambda x: x * x), keeps(lambda x: x / 2))

    def needs(x):
        g = mc.graph(c["gC1"].replace(":x", f":{x}"))
        d = dist(g, "1", "6")
        return all({"3", "4"} in [set(p) for p in zip(r, r[1:])] for r in routes(g, "1", "6") if price(g, r) == d), d
    out["sp-c1"] = [sum(needs(x)[0] for x in range(1, 60)), needs(2)[1]]
    g = G("gC2")
    out["sp-c2"] = [max(min(g[u][v] for u, v in zip(r, r[1:])) for r in routes(g, "1", "6"))]
    coins = {1: 0}
    for n in range(2, 46):
        coins[n] = min(coins[n - 1] + 1, coins[n // 2] + 2 if n % 2 == 0 else FAR)
    assert (coins[5], coins[11], coins[22]) == (4, 7, 9)
    out["sp-c3"] = [coins[45]]
    # random graphs, random h with the two values given: how much do the best route and the loop change?
    shift, turn = set(), set()
    for g in some_g:
        g = {u + 1: {v + 1: x for v, x in g[u].items()} for u in g}
        h = {v: rng.randint(-9, 9) for v in g} | {1: 3, 5: 8}
        new = {u: {v: x + h[u] - h[v] for v, x in g[u].items()} for u in g}
        if dist(g, 1, 5) < FAR:
            shift.add(dist(new, 1, 5) - dist(g, 1, 5))
        if 3 in g[2] and 4 in g[3] and 2 in g[4]:
            turn.add(price(new, (2, 3, 4, 2)) - price(g, (2, 3, 4, 2)))
    assert len(shift) == len(turn) == 1
    out["sp-c4"] = [12 + shift.pop(), 9 + turn.pop()]
    return out
