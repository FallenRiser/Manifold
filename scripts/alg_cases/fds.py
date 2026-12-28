"""Answers for /learn/databases/functional-dependencies. The rows and the dependencies are read out of the page. Whether something
follows from a set of rules is decided on tables: a brute force over every table of two rows (all that a dependency can see), so
the closure that the page teaches is itself checked here and not trusted."""
import random
import re
from itertools import combinations, permutations, product

import sympy as sp

import depend as D
import math_cases as mc

N = sp.Integer
PAGE, SET, LAB = "src/app/learn/databases/functional-dependencies/page.tsx", "src/content/databases/dependencies.tsx", "src/components/labs/ClosureLab.tsx"
E = frozenset()
S = frozenset


def fd(s):
    return D.parse(s)[0]


def follows(R, F, X, Y):
    """X -> Y holds in every table that obeys F. A dependency looks at two rows at a time, so two rows are enough: try every set of
    columns on which they can agree."""
    return all(Y <= A for A in D.subsets(R) if X <= A and all(b <= A for a, b in F if a <= A))


def reach(R, F, X):
    return S(c for c in R if follows(R, F, S(X), S([c])))


def rows_of(path, start):
    return mc.tables(path, start)[None]


def ok(table, dep):
    names, rows = table
    at = lambda T: [names.index(c) for c in T if c != "∅"]
    return D.holds(rows, at(dep[0]), at(dep[1]))


def equal(F, G, R):
    return all(follows(R, F, *g) for g in G), all(follows(R, G, *f) for f in F)


def count(R, F, least):
    sets = D.subsets(R, least)
    yes = [(X, Y) for X in sets for Y in sets if follows(R, F, X, Y)]
    return len(yes), sum(not Y <= X for X, Y in yes)


def covers(F):
    C = D.minimal_covers(F)
    return {N(len(c)) for c in C}, {N(sum(len(a) for a, _ in c)) for c in C}, C


def only(x):
    assert len(x) == 1, x
    return next(iter(x))


def routine(F, order=("trim", "drop")):
    "the passes of the page, in either order"
    F = [(a, S(c)) for a, b in F for c in sorted(b)]
    for step in order:
        if step == "trim":
            for i in range(len(F)):
                for x in sorted(F[i][0]):
                    if F[i][1] <= D.closure(F[i][0] - {x}, F):
                        F[i] = (F[i][0] - {x}, F[i][1])
        else:
            for d in list(F):
                rest = [e for e in F if e is not d]
                if d[1] <= D.closure(d[0], rest):
                    F = rest
    return F


def random_rows(rnd, k):
    return [[rnd.randint(0, 2) for _ in range(k)] for _ in range(rnd.randint(2, 4))]


def rule_holds(have, get, trials=4000):
    """does 'from these dependencies you get those' survive random tables, with sets of columns (possibly overlapping, possibly empty)
    in place of the letters? `get` is a list of lists: one of them must hold completely"""
    rnd, letters, seen = random.Random(5), sorted({c for g in [have] + get for a, b in g for c in a | b}), 0
    for _ in range(trials):
        rows = random_rows(rnd, 4)
        means = {c: rnd.sample(range(4), rnd.randint(0, 2)) for c in letters}
        cols = lambda T: sorted({i for c in T for i in means[c]})
        h = lambda dep: D.holds(rows, cols(dep[0]), cols(dep[1]))
        if all(map(h, have)):
            seen += 1
            if not any(all(map(h, g)) for g in get):
                return False
    assert seen > 200, seen
    return True


def page():
    out = {}
    T = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # the routine itself, on random rules: the closure and the two rows of the proof say the same
    rnd = random.Random(1)
    for _ in range(150):
        R = "ABCDE"[:rnd.randint(2, 5)]
        F = [(S(rnd.sample(R, rnd.randint(0, 2))), S(rnd.sample(R, rnd.randint(1, 2)))) for _ in range(rnd.randint(1, 5))]
        for X in D.subsets(R):
            C = D.closure(X, F)
            assert C == reach(R, F, X)
            two = [[0] * len(R), [0 if c in C else 1 for c in R]]
            assert all(D.holds(two, [R.index(c) for c in a], [R.index(c) for c in b]) for a, b in F)
        got, C = routine(F), D.minimal_covers(F) if len(F) < 5 else None
        assert D.same(F, got) and (C is None or S(got) in C), (F, got)         # split, trim, drop always ends at a minimal cover

    # the orders
    orders = mc.tables(PAGE, "Agree on the left, agree on the right")["Orders"]
    F = D.fds(PAGE, "What else must hold? Let the set grow")[0]
    R = orders[0]
    assert all(ok(orders, f) for f in F) and ok(orders, fd("driver -> town")) and not ok(orders, fd("town -> customer"))
    assert not ok((R, orders[1] + [[5, "Cem", "Hull", "Lou"]]), fd("driver -> town"))
    assert reach(R, F, ["customer"]) == {"customer", "town", "driver"} and follows(R, F, *fd("customer -> driver"))
    assert not follows(R, F, *fd("driver -> town"))
    # a different value in every row, the trivial kind, and the constant column
    rnd = random.Random(2)
    for _ in range(300):
        rows = random_rows(rnd, 3)
        assert D.holds([[i] + r for i, r in enumerate(rows)], [0], [1, 2, 3]) and D.holds(rows, [0, 1], [0])
        assert D.holds(rows, [], [0]) == (len({r[0] for r in rows}) == 1)

    # the table of six, and the three that only look right
    rules = re.findall(r'^  \["([^"]+)", "([^"]+)", "([^"]*)", "([^"]+)"\],$', T, re.M)
    assert len(rules) == 6
    for _, _, have, get in rules:
        assert rule_holds(D.parse(have), [D.parse(get)]) if have else D.parse(get)[0][1] <= D.parse(get)[0][0]
    wrong = D.fds(PAGE, "These three are wrong", stop="<Callout")
    assert len(wrong) == 6
    t = mc.tables(PAGE, "These three are wrong", stop="<Callout")
    for k, name in enumerate(("first", "second", "third")):
        have, get = wrong[2 * k], wrong[2 * k + 1]
        assert not rule_holds(have, [get]) and ok(t[name], have[0]) and not ok(t[name], get[0]) and len(t[name][1]) == 2
    call = D.fds(PAGE, "The shorter left side makes", stop="</Callout>")
    assert rule_holds(call[0], [call[1]]) and not rule_holds(call[1], [call[0]]) and rule_holds(call[2], [call[3]]) and not rule_holds(call[3], [call[2]])

    # why trim before you drop
    F = D.fds(PAGE, "Why trim first?")[0]
    assert len(F) == 3 and not any(follows("ABC", [g for g in F if g is not f], *f) for f in F)
    assert S(routine(F)) == S(D.parse("A -> C, C -> B")) and len(routine(F, ("drop", "trim"))) == 3 and len(covers(F)[2]) == 1

    # the lab: its prediction and its insight
    lab = (mc.ROOT / LAB).read_text(encoding="utf-8")
    sets = re.findall(r'name: "([^"]+)", all: "(\w+)", start: "(\w+)", rules: "([^"]+)"', lab)
    assert len(sets) == 4
    first = D.parse(sets[0][3])
    assert first == D.fds(PAGE, "Four columns, and the rules")[0] and sets[0][2] == "A" and reach("ABCD", first, "A") == S("A")
    assert reach("ABCD", first, "AD") == S("ABCD")
    assert [D.text(k) for k in D.keys("ABCD", first)] == ["AB", "AC", "AD"] and not any("A" in b for _, b in first)
    for _, all_, _, r in sets:
        assert S(all_) == S().union(*(a | b for a, b in D.parse(r)))

    # worked examples
    t = rows_of(PAGE, 'verify="1, 2"')
    single = [(a, b) for a, b in permutations("ABC", 2) if ok(t, (S(a), S(b)))]
    pairs = [c for c in "ABC" if ok(t, (S("ABC") - {c}, S(c)))]
    assert single == [("A", "B")] and sorted(pairs) == ["A", "B"]
    keys = [k for k in combinations(range(3), 2) if len({tuple(r[i] for i in k) for r in t[1]}) == len(t[1])]
    assert keys == [(0, 2), (1, 2)]
    out["f-w1"] = [N(len(single)), N(len(pairs))]
    F, G = D.fds(PAGE, 'verify="3, 2"')[:2]
    out["f-w2"] = [N(sum(follows("ABCD", F, *g) for g in G)), N(sum(follows("ABCD", G, *f) for f in F))]
    assert (len(F), len(G)) == (3, 3) and reach("ABCD", G, "BC") == S("BC") and reach("ABCD", F, "A") == S("AB")
    two = (list("ABCD"), [[0, 0, 0, 0], [1, 0, 0, 1]])
    assert all(ok(two, g) for g in G) and not ok(two, fd("BC -> D")) and all(a & S("AD") for a, _ in G)
    f = D.fds(PAGE, 'verify="4, 5"')
    n, letters, C = covers(f[0])
    out["f-w3"] = [only(n), only(letters)]
    assert C == [S(f[-1])] and S(routine(f[0])) == S(f[-1]) and len(f[1]) == sum(len(b) for _, b in f[0]) == 6 and covers(f[1])[2] == C and reach("ABCDE", f[-1], "A") == S("ABCDE")
    F = D.fds(PAGE, 'verify="35, 16"')[0]
    out["f-w4"] = list(map(N, count("ABC", F, 1)))
    miss = {X: sum(not follows("ABC", F, X, Y) for Y in D.subsets("ABC", 1)) for X in D.subsets("ABC", 1)}
    assert {D.text(X): v for X, v in miss.items() if v} == {"B": 4, "BC": 4, "C": 6} and len(miss) ** 2 == 49
    assert 35 - 16 == sum(Y <= X for X in miss for Y in miss) == 19
    return out


def compute():
    out = page()
    f = lambda i: D.fds(SET, f'id: "fd-{i}"')
    t = lambda i: rows_of(SET, f'id: "fd-{i}"')

    out["fd-a1"] = mc.letters(*[ok(t("a1"), d[0]) for d in f("a1")[:4]])
    F = f("a2")[0]
    out["fd-a2"] = [N(len(reach("ABCDE", F, X))) for X in ("A", "AD", "BC")]
    # in every table of up to 3 rows with the values 0 and 1, repeated rows included
    worlds = [list(w) for n in (1, 2, 3) for w in product(list(product((0, 1), repeat=3)), repeat=n)]
    out["fd-a3"] = mc.letters(*[all(ok((list("ABC"), w), d[0]) for w in worlds) for d in f("a3")[:4]])
    assert not ok((list("ABC"), [[1, 5, 0], [1, 6, 0]]), fd("A -> AB"))
    school = D.parse("course -> teacher, room hour -> course")
    out["fd-a4"] = mc.letters(*[follows(["course", "teacher", "room", "hour"], school, *d[0]) for d in f("a4")[:4]])
    names, rows = t("a5")
    fill = [(x, y) for x, y in product(range(1, 10), repeat=2) if all(ok((names, [[{"x": x, "y": y}.get(v, v) for v in r] for r in rows]), d) for d in f("a5")[0])]
    out["fd-a5"] = list(map(N, only(set(fill))))

    b1 = t("b1")
    one = [(a, b) for a, b in permutations("ABCD", 2) if ok(b1, (S(a), S(b)))]
    const = [c for c in "ABCD" if ok(b1, (E, S(c)))]
    assert const == ["D"] and set(one) == {("A", "B"), ("C", "B"), ("A", "D"), ("B", "D"), ("C", "D")}
    out["fd-b1"] = [N(len(one)), N(len(const))]
    b2 = f("b2")
    out["fd-b2"] = mc.letters(*[all(equal(b2[0], G, "ABC")) for G in b2[1:5]])
    assert all(follows("ABC", b2[0], X, S("ABC")) for X in D.subsets("ABC", 1))
    b3 = f("b3")
    n, letters, C = covers(b3[0])
    out["fd-b3"] = [only(n), only(letters)]
    assert C == [S(routine(b3[0]))] and C[0] in [S(g) for g in b3[1:]] and len(routine(b3[0], ("drop", "trim"))) == 5
    b4 = f("b4")
    out["fd-b4"] = mc.letters(rule_holds(b4[0] + b4[1], [b4[2]]), rule_holds(b4[3], [b4[4], b4[5]]), rule_holds(b4[6] + b4[7], [b4[8]]), rule_holds(b4[9] + b4[10], [b4[11], b4[12]]))
    w = (list("XYZ"), [[1, 1, 5], [1, 2, 5], [2, 1, 5]])
    assert ok(w, fd("X -> Z")) and ok(w, fd("Y -> Z")) and not ok(w, fd("X -> Y")) and not ok(w, fd("Y -> X"))
    F = f("b5")[0]
    grown = [[X for X in D.subsets("ABCD") if a <= X and not b <= X] for a, b in F]
    closed = [X for X in D.subsets("ABCD") if reach("ABCD", F, X) == X]
    assert list(map(len, grown)) == [4, 2] and not set(grown[0]) & set(grown[1]) and E in closed and S("ABCD") in closed
    out["fd-b5"] = [N(len(closed))]
    F = f("b6")[0]
    alone = lambda gone: equal(F, [(S("ABCD") - S(gone), S("E"))] + F[1:], "ABCDE") == (True, True)
    out["fd-b6"] = mc.letters(*map(alone, "ABCD"))
    assert not alone("AB") and reach("ABCDE", F, "ABD") == S("ABD") and reach("ABCDE", F, "CD") == S("CD") and alone("BD") and alone("AD")
    names, rows = t("b7")
    breaks = [p for p in combinations(rows, 2) if p[0][1] == p[1][1] and p[0][2] != p[1][2]]
    towns, best = sorted({r[2] for r in rows}), 99
    for new in product(towns, repeat=len(rows)):                                 # every way to fill the column
        if D.holds([[r[1], v] for r, v in zip(rows, new)], [0], [1]):
            best = min(best, sum(r[2] != v for r, v in zip(rows, new)))
    assert sum(p[0][1] == "Ana" for p in breaks) == 5
    out["fd-b7"] = [N(len(breaks)), N(best)]
    # tables with the columns email, name, day
    rnd, real = random.Random(4), []
    while len(real) < 1500:
        w = [[rnd.randint(0, 2), rnd.randint(0, 2), rnd.randint(0, 3)] for _ in range(rnd.randint(1, 5))]
        if D.holds(w, [0], [1]):
            real.append(w)
    out["fd-b8"] = mc.letters(all(D.holds(list(p), [0], [1]) for w in real for n in range(len(w)) for p in combinations(w, n)),
                              all(D.holds(w + [[e, m, 9]], [0], [1]) for w in real for e in range(4) if e not in {r[0] for r in w} for m in range(3)),
                              all(len({r[0] for r in w}) == len(w) for w in real), all(D.holds(w, [1], [0]) for w in real))

    c1 = f("c1")
    out["fd-c1"] = [N(count("AB", c1[0], 0)[0]), N(count("ABCD", c1[1], 0)[0])]
    assert count("AB", [], 0)[0] == 9 and [len(reach("AB", c1[0], X)) for X in ("", "A", "B", "AB")] == [0, 2, 1, 2]
    c2 = f("c2")
    sizes, _, C = covers(c2[0])
    out["fd-c2"] = mc.letters(*[n in sizes for n in (2, 3, 4, 5)])
    assert S(c2[1]) in C and S(c2[2]) in C and all(len(a) == 1 for c in C for a, _ in c)
    c3 = f("c3")
    three = mc.tables(SET, 'id: "fd-c3"')[None]
    assert all(ok(three, d) for d in c3[0]) and not ok(three, c3[1][0]) and not ok(three, c3[3][0])
    assert all(ok(three, (X, S(c))) == follows("ABC", c3[0], X, S(c)) for X in D.subsets("ABC", 1) for c in "ABC")

    def fewest(broken):
        cells = list(product(range(3), repeat=3))
        return next(n for n in range(2, 5) if any(all(ok((list("ABC"), list(w)), d) for d in c3[0]) and not any(ok((list("ABC"), list(w)), d) for d in broken) for w in combinations(cells, n)))
    assert c3[1:3] == [D.parse("B -> A")] * 2 and c3[3] == D.parse("C -> B")
    out["fd-c3"] = [N(fewest([c3[1][0]])), N(fewest([c3[1][0], c3[3][0]]))]
    F = [(S([n]), S([2 * n])) for n in range(1, 21) if 2 * n <= 20] + [(S([n, n + 1]), S([n + 2])) for n in range(1, 21) if n + 2 <= 20]
    assert len(F) == 28 and D.closure({3}, F) == {3, 6, 12} and D.closure({2, 3}, F) == set(range(2, 21))
    out["fd-c4"] = [N(len(D.closure(X, F))) for X in ({1}, {3}, {2, 3})]
    return out
