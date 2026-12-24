"""Answers for search-and-reasoning/independence-from-a-graph. Graphs are read from the page as drawn. A promise is checked three ways
that must agree (scripts/bayesnet.py): by ways, by the joined graph of the ancestors, and on random tables in exact fractions."""
import re
from fractions import Fraction as F
from itertools import combinations, product

import bayesnet as B
import math_cases as mc

MOD, PAGE = "src/content/search/blockedWays.tsx", "src/app/learn/search-and-reasoning/independence-from-a-graph/page.tsx"
q, on = mc.q, B.on


def promises(net):
    "everything a graph promises: {(pair, seen)}"
    vs = sorted(net)
    return {(frozenset(p), z) for p in combinations(vs, 2) for n in range(len(vs) - 1) for z in combinations([v for v in vs if v not in p], n) if B.separated(net, *p, z)}


def directed(lines, ways):
    "a network from undirected lines and a direction for each. The parents may come in any order"
    pa = {}
    for (a, b), d in zip(lines, ways):
        pa.setdefault(a, []), pa.setdefault(b, [])
        pa[b if d else a].append(a if d else b)
    return {v: (tuple(p), None) for v, p in pa.items()}


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    loud = B.nets(PAGE, "A second method, without listing ways")[0]
    assert loud == B.parse(re.search(r'LOUD = "([^"]+)"', (mc.ROOT / "src/lib/roadNet.ts").read_text(encoding="utf-8"))[1])
    # --- the text ---
    for name, net, free, seen in re.findall(r'name: "([^"]+)", net: "([^"]+)".*?free: "(\w+)", seen: "(\w+)"', page):
        n = B.parse(net)
        ends = {"a chain": "RL", "a fork": "UJ", "a collider": "RW"}[name]
        mid = next(v for v in n if v not in ends)
        assert (free, seen) == tuple("independent" if B.promised(n, *ends, z) else "connected" for z in ((), (mid,))), name
    assert not B.promised(loud, "U", "N", "L") and B.promised(loud, "U", "N") and B.promised(loud, "U", "N", "LR") and B.promised(loud, "U", "N", "LW")
    assert B.P(loud, on("N"), on("L U")) < B.P(loud, on("N"), on("L"))
    for a, b in combinations(loud, 2):                               # the lab: the arrows and the numbers agree on this network's own tables
        rest = [v for v in loud if v not in (a, b)]
        for n in range(5):
            for z in combinations(rest, n):
                k = {v: 1 for v in z}
                assert B.separated(loud, a, b, z) == (B.P(loud, {a: 1}, k) == B.P(loud, {a: 1}, {**k, b: 1})), (a, b, z)
    n = B.parse(re.search(r'net="(A; B; X\|AB[^"]+)"', page)[1])
    assert B.blanket(n, "X") == set("ABCDE")
    for net in (loud, n):                                            # the two short rules
        for v in net:
            pa, under = net[v][0], B.below(net, v)
            assert all(B.separated(net, v, x, pa) for x in net if x != v and x not in under and x not in pa)
    chain = [B.parse(s) for s in ("A; B|A; C|B", "C; B|C; A|B", "B; A|B; C|B", "A; C; B|AC")]
    p = [promises(c) for c in chain]
    assert p[0] == p[1] == p[2] != p[3] and p[0] == {(frozenset("AC"), ("B",))}

    def signature(net):                                              # the rule: same lines, same colliders with unjoined parents
        lines = {frozenset((v, u)) for v, (pa, _) in net.items() for u in pa}
        return frozenset(lines), frozenset((v, frozenset(two)) for v, (pa, _) in net.items() for two in combinations(pa, 2) if frozenset(two) not in lines)
    pairs = list(combinations("ABCD", 2))
    seen = {}
    for kind in product((0, 1, 2), repeat=6):                        # every graph on four variables
        lines = [(a, b) for (a, b), k in zip(pairs, kind) if k]
        net = {v: ((), None) for v in "ABCD"} | directed(lines, [k == 1 for k in kind if k])
        try:
            for v in net:
                assert v not in B.below(net, v)
        except (AssertionError, RecursionError):
            continue
        seen.setdefault(signature(net), set()).add(frozenset(promises(net)))
    assert all(len(s) == 1 for s in seen.values()) and len({next(iter(s)) for s in seen.values()}) == len(seen)

    # --- worked examples ---
    bit = lambda net, a, b, z="": q(int(B.promised(net, a, b, tuple(z))))
    out["d-w1"] = [bit(loud, "U", "L"), bit(loud, "U", "L", "R"), bit(loud, "U", "L", "J"), bit(loud, "U", "W", "L")]
    assert round(float(B.P(loud, on("W"), on("L"))), 3) == .348 and round(float(B.P(loud, on("W"), on("L U"))), 3) == .290
    n = B.nets(PAGE, "n={2}")[0]
    out["d-w2"] = [bit(n, "T", "V", "S"), bit(n, "T", "V", "SY"), bit(n, "S", "X", "T")]
    n = B.nets(PAGE, "n={3}")[0]
    assert B.blanket(n, "T") == set("ABCF")
    out["d-w3"] = [q(len(B.blanket(n, "T"))), q(int(not B.promised(n, "T", "B")))]
    lines = ["AB", "BC", "CD"]
    all8 = {w: promises(directed(lines, w)) for w in product((1, 0), repeat=3)}
    out["d-w4"] = [q(sum(p == all8[1, 1, 1] for p in all8.values())), q(sum(p == all8[1, 0, 1] for p in all8.values()))]

    # --- band 1 ---
    N, I = (lambda i: B.nets(MOD, f'id: "ds-{i}"')), (lambda i: B.inds(MOD, f'id: "ds-{i}"'))
    out["ds-a1"] = mc.letters(*(B.promised(n, "A", "C") for n in N("a1")))
    out["ds-a2"] = mc.letters(*(B.promised(n, "A", "C", ("B",)) for n in N("a2")))
    n = N("a3")[0]
    out["ds-a3"] = mc.letters(*(B.promised(n, a, b, tuple(z)) for a, b, z in I("a3")))
    n = N("a4")[0]
    b = B.blanket(n, "X")
    out["ds-a4"] = [q(len(b)), q(len(n) - 1 - len(b))]

    def ties(space, x, y, look):                                     # equally likely cases: independent before, and not any more after looking?
        def free(cs):
            return all(F(sum(x(c) == i and y(c) == j for c in cs), len(cs)) == F(sum(x(c) == i for c in cs), len(cs)) * F(sum(y(c) == j for c in cs), len(cs)) for i in {x(c) for c in cs} for j in {y(c) for c in cs})
        return free(space) and any(not free([c for c in space if look(c) == v]) for v in {look(c) for c in space})
    one, two = (lambda c: c[0]), (lambda c: c[1])
    bits = list(product((0, 1), repeat=3))
    out["ds-a5"] = mc.letters(ties(list(product(range(1, 7), repeat=2)), one, two, sum), ties(bits, one, two, lambda c: c[0] or c[1]), ties(bits, one, two, lambda c: c[2]), ties(bits, one, two, lambda c: c[0] or c[1]))

    # --- band 2 ---
    n = N("b1")[0]
    assert len(B.paths(n, "A", "E")) == 1
    out["ds-b1"] = mc.letters(*(B.promised(n, a, b, tuple(z)) for a, b, z in I("b1")))
    n = N("b2")[0]
    out["ds-b2"] = [q(len(B.closed(n))), q(len(B.closed(n, "D")))]
    assert not B.closed(n) & B.closed(n, "D")
    n = N("b3")[0]
    assert len(B.paths(n, "X", "Y")) == 3
    out["ds-b3"] = mc.letters(*(B.promised(n, "X", "Y", tuple(z)) for z in ("MZ", "MZK", "Z", "MZT")))
    n = N("b4")[0]

    def turned(u, v):
        pa = {x: list(p) for x, (p, _) in n.items()}
        pa[v].remove(u)
        pa[u].append(v)
        return {x: (tuple(p), None) for x, p in pa.items()}
    t = (mc.ROOT / MOD).read_text(encoding="utf-8")
    part = t[t.index('id: "ds-b4"'):t.index('id: "ds-b5"')]
    arrows = re.findall(r"<M>\{r`(\w) \\to (\w)`\}</M>", part)[:4]
    base = promises(n)
    out["ds-b4"] = mc.letters(*(promises(turned(u, v)) == base for u, v in arrows))
    assert B.separated(n, "E", "D", "C")
    part = t[t.index('id: "ds-b5"'):t.index('id: "ds-b6"')]
    rows = re.findall(r"(\\neg )?B & (\\neg )?A & (\d+) & (\d+)", part)
    count = {(int(not a), int(not b), c): int(v) for b, a, x, y in rows for c, v in ((1, x), (0, y))}      # keys are (A, B, C)
    assert len(count) == 8 and sum(count.values()) == 100
    S = lambda **k: sum(v for w, v in count.items() if all(w["ABC".index(x)] == b for x, b in k.items()))
    given_b = all(S(A=a, B=b, C=c) * S(B=b) == S(A=a, B=b) * S(B=b, C=c) for a, b, c in product((0, 1), repeat=3))
    plain = all(S(A=a, C=c) * 100 == S(A=a) * S(C=c) for a, c in product((0, 1), repeat=2))
    fits = lambda net: all(given_b if z else plain for pair, z in promises(net))
    shapes = ["A; B|A; C|B", "B; A|B; C|B", "A; C; B|AC", "C; B|C; A|B"]
    says = re.findall(r"<M>\{r`(A \\\w+ B \\\w+ C)`\}</M>", part)[:4]
    assert says == [r"A \to B \to C", r"A \leftarrow B \to C", r"A \to B \leftarrow C", r"A \leftarrow B \leftarrow C"]
    out["ds-b5"] = mc.letters(*(fits(B.parse(s)) for s in shapes))
    nets = [loud, *(m for i in ("a3", "a4", "b1", "b2", "b3", "b4", "b7", "b8", "c4") for m in N(i))]
    kids = lambda net, v: B.children(net, v)
    ok = [True] * 4
    for net in nets:
        for v in net:
            pa, ch = net[v][0], kids(net, v)
            bl = set(pa) | set(ch) | {x for c in ch for x in net[c][0]} - {v}
            for x in net:
                if x == v:
                    continue
                ok[0] &= x in pa or x in B.below(net, v) or B.separated(net, v, x, pa)
                ok[1] &= x in ch or B.separated(net, v, x, ch)
                ok[2] &= x in bl or B.separated(net, v, x, bl)
                ok[3] &= x in pa or x in ch or B.separated(net, v, x)
    out["ds-b6"] = mc.letters(*ok)
    n = N("b7")[0]
    out["ds-b7"] = [q(len(B.paths(n, "A", "F"))), q(sum(o for _, o in B.paths(n, "A", "F", "E")))]
    assert B.separated(n, "A", "F", "CE")
    n = N("b8")[0]
    out["ds-b8"] = mc.letters(*(B.promised(n, a, b, tuple(z)) for a, b, z in I("b8")))

    # --- band 3 ---
    x = "ABCDEFGHIJ"
    chain = {v: ((x[i - 1],) if i else (), None) for i, v in enumerate(x)}
    out["ds-c1"] = [q(len(B.closed(chain, x[3]))), q(len(B.closed(chain, x[3] + x[6])))]
    c = "ABCDEFGHIJKL"
    star = {**{v: ((), None) for v in c}, "Z": (tuple(c), None)}
    top = {"T": ((), None), **{v: (("T",), None) for v in c}, "Z": (tuple(c), None)}
    pairs = list(combinations(c, 2))

    def apart(net, z):                                               # by the joined graph: listing all ways would take too long here
        keep = B.above(net, set(c) | set(z))
        near = {v: set() for v in keep}
        for v in keep:
            fam = [v, *net[v][0]]
            for u in fam:
                near[u] |= set(fam) - {u}
        n = 0
        for a, b in pairs:
            k = B.above(net, {a, b} | set(z))
            todo, done = [a], {a}
            while todo:
                for y in (near[todo.pop()] & k) - done - set(z):
                    if y in k:
                        done.add(y)
                        todo.append(y)
            n += b not in done
        return n
    # the family of the result only counts if the result is kept, so take the two cases apart
    below_kept = apart(star, "Z")
    plain_top = {v: p for v, p in top.items() if v != "Z"}
    out["ds-c2"] = [q(below_kept), q(apart(plain_top, "T"))]
    small = {**{v: ((), None) for v in "ABCD"}, "Z": (tuple("ABCD"), None)}
    small_top = {"T": ((), None), **{v: (("T",), None) for v in "ABCD"}, "Z": (tuple("ABCD"), None)}
    assert all(not B.separated(small, *p, "Z") and B.separated(small_top, *p, "T") and not B.separated(small_top, *p, "TZ") for p in combinations("ABCD", 2))
    outer = "ABCDEF"
    good = 0
    for w in product((1, 0), repeat=6):
        net = directed([(o, "M") for o in outer], w)
        good += all(B.separated(net, a, b, "M") for a, b in combinations(outer, 2))
    out["ds-c3"] = [q(2 ** 6), q(good)]
    n = N("c4")[0]
    out["ds-c4"] = mc.letters(*(B.promised(n, "A", "B", tuple(z)) for z in ("", "Z", "ZU", "ZV")))
    return out
