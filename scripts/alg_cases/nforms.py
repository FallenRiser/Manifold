"""Answers for /learn/databases/normal-forms. The dependencies and rows are read out of the page. Keys come from trying every set of
columns, and a normal form from its definition, over every dependency that follows (scripts/depend.py). Claims about "always" are
tried on hundreds of random sets of rules, and claims about repeated facts on rows that obey the rules."""
import random
from itertools import product

import sympy as sp

import depend as d
import math_cases as mc

N = sp.Integer
PAGE, SET = "src/app/learn/databases/normal-forms/page.tsx", "src/content/databases/normalForms.tsx"


def prime(R, F):
    return frozenset().union(*d.keys(R, F))


def breaks(R, F, X, b):
    "the lowest normal form that X -> b breaks: 2, 3, 4 for Boyce-Codd, 0 for none"
    return next((n for n, level in ((2, 2), (3, 3), (4, "bc")) if (frozenset(X), b) in d.violations(R, F, level)), 0)


def repeats(R, F, X, b):
    "can two different rows that obey F agree on X and b? Tried on all pairs of rows with cells 0 and 1"
    R = sorted(R)
    for other in product((0, 1), repeat=len(R)):
        rows = [(0,) * len(R), other]
        if any(other) and all(d.holds(rows, [R.index(c) for c in S], [R.index(c) for c in T]) for S, T in F) and not any(other[R.index(c)] for c in {*X, b}):
            return True
    return False


def swapped(rows):
    "rows (x, y, z), filled up until x ->> y holds: two rows with one x may swap their y"
    rows = set(map(tuple, rows))
    while True:
        more = {(a[0], a[1], b[2]) for a in rows for b in rows if a[0] == b[0]} - rows
        if not more:
            return rows
        rows |= more


def some_rules(rnd, n):
    R = "ABCDE"[:n]
    F = []
    for _ in range(rnd.randint(0, 5)):
        b = rnd.choice(R)
        rest = [c for c in R if c != b]
        F.append((frozenset(rnd.sample(rest, min(len(rest), rnd.randint(1, 3)))), frozenset(b)))
    return R, F


def compute():
    out = {}
    first = lambda path, start: d.fds(path, start)[0]
    both = lambda R, F: [N(len(d.keys(R, F))), N(d.form(R, F))]

    # ---- the page ------------------------------------------------------------------------------
    cols, rows = mc.tables(PAGE, "<h2>One fact")["Lesson"]
    F = first(PAGE, "<h2>One fact")
    for X, Y in F:
        assert d.holds(rows, [cols.index(c) for c in X], [cols.index(c) for c in Y])
    assert d.keys(cols, F) == [frozenset({"pupil", "instrument"})] and d.form(cols, F) == 1
    assert sum(r[2] == "Ruiz" for r in rows) == 3 and sum(r[2] == "Lind" for r in rows) == 1 and [r[0] for r in rows if r[2] == "Lind"] == ["Cem"]
    assert breaks(cols, F, {"instrument"}, "fee") == 2 and breaks(cols, F, {"teacher"}, "phone") == 3
    more = F + d.parse("teacher -> instrument")                                       # the callout
    assert frozenset({"pupil", "teacher"}) in d.keys(cols, more) and breaks(cols, more, {"teacher"}, "phone") == 2
    c3, r3 = mc.tables(PAGE, "<h2>Third, and still")["Teaches"]
    F3 = first(PAGE, "<h2>Third, and still")
    assert all(d.holds(r3, [c3.index(c) for c in X], [c3.index(c) for c in Y]) for X, Y in F3)
    assert {*d.keys(c3, F3)} == {frozenset({"pupil", "instrument"}), frozenset({"pupil", "teacher"})} and d.form(c3, F3) == 3
    assert sum(r[1:] == ["piano", "Ruiz"] for r in r3) == 2
    cs, rs = mc.tables(PAGE, "<h2>No rule broken")["Skill"]
    assert len(swapped(rs)) == len(rs) == 5 and not any(d.holds(rs, [i for i in range(3) if i != b], [b]) for b in range(3))
    assert all(sum((r[0], r[i]) == (q[0], q[i]) for q in rs) == 2 for r in rs if r[0] == "Okafor" for i in (1, 2))
    assert 5 * 4 == 20 and 5 + 4 == 9

    # the lab: what each setting gives, and that the story in "Try this" and in the insight is right
    names = {"P": "pupil", "I": "instrument", "T": "teacher", "H": "phone", "F": "fee"}
    rules = ["I -> F", "T -> H", "T -> I", "H -> T"]
    lab = {on: d.form("PITHF", d.parse(", ".join(["PI -> THF"] + [f for f, o in zip(rules, on) if o]))) for on in product((0, 1), repeat=4)}
    assert set(names.values()) == set(cols) and set(lab.values()) == {1, 2, 3, 4} and lab[1, 1, 0, 0] == 1
    assert (lab[0, 1, 1, 0], lab[0, 1, 1, 1]) == (1, 3)
    G = d.parse("PI -> THF, T -> H, T -> I, H -> T")
    assert frozenset("PH") in d.keys("PITHF", G) and breaks("PITHF", G, "T", "H") == 4 and repeats("PITHF", G, "T", "H")

    # the shortcuts, the ladder, the proof and the gap between third and Boyce-Codd, on random rules
    rnd = random.Random(11)
    seen = {k: 0 for k in ("single", "allprime", "onekey", "whole", "gap", "hidden", "bc")}
    ok = [True] * 4                                                                   # the options of nf-b3
    must = [True] * 4                                                                 # the options of nf-c3
    for _ in range(2500):
        R, F = some_rules(rnd, rnd.randint(2, 5))
        K, p, form = d.keys(R, F), prime(R, F), d.form(R, F)
        v2, v3, vb = (d.violations(R, F, level) for level in (2, 3, "bc"))
        assert {*v2} <= {*v3} <= {*vb}
        given = [(X, b) for X, Y in F for b in Y - X]
        assert bool(v3) == any(g in v3 for g in given) and bool(vb) == any(g in vb for g in given)
        seen["hidden"] += bool(v2) and not any(g in v2 for g in given)
        assert bool(v2) == any(d.closure(X, F) - X - p for k in K for X in d.subsets(k, 1) if X != k)
        if len(R) == 2:
            assert form == 4
        single = all(len(k) == 1 for k in K)
        ordinary = any(d.closure(X, F) - X - p for X in d.subsets(frozenset(R) - p, 1))
        ok[0] &= not single or form >= 2
        ok[1] &= p != frozenset(R) or form == 4
        ok[2] &= not (form >= 3 and len(K) == 1) or form == 4
        ok[3] &= ordinary or form >= 3
        assert p != frozenset(R) or form >= 3
        assert K != [frozenset(R)] or form == 4
        if form == 3:
            must[0] &= len(K) >= 2
            must[1] &= any(a & b for a in K for b in K if a != b)
            must[2] &= all(len(k) > 1 for k in K)
            must[3] &= p == frozenset(R)
            for X, b in vb:                                                           # the argument in the text: put X in the place of b
                assert all(frozenset(R) <= d.closure((k - {b}) | X, F) for k in K if b in k)
        if single and form < 4:
            assert form == 2
        if p == frozenset(R) and form < 4:
            assert form == 3
        assert all(repeats(R, F, X, b) for X, b in vb[:3])                            # what breaks Boyce-Codd can stand there twice ...
        assert all(not repeats(R, F, X, b) for X, b in given if (X, b) not in vb)     # ... and what doesn't, can't
        for k, t in (("single", single), ("allprime", p == frozenset(R)), ("onekey", len(K) == 1), ("whole", K == [frozenset(R)]), ("gap", form == 3), ("bc", form == 4)):
            seen[k] += t
    assert min(seen.values()) >= 5, seen

    # ---- worked examples -----------------------------------------------------------------------
    F = first(PAGE, 'verify="1, 2"')
    out["n-w1"] = both(["room", "day", "guest", "city"], F)
    assert breaks(["room", "day", "guest", "city"], F, {"guest"}, "city") == 3
    F = first(PAGE, 'verify="2, 1"')
    out["n-w2"] = both("ABCD", F)
    assert prime("ABCD", F) == frozenset("ABC") and not any((X, b) in d.violations("ABCD", F, 2) for X, Y in F for b in Y)
    assert breaks("ABCD", F, "C", "D") == 2 and all(d.holds([(1, 1, 1, 1), (2, 1, 1, 1)], ["ABCD".index(c) for c in X], ["ABCD".index(c) for c in Y]) for X, Y in F)
    F = first(PAGE, 'verify="0, 4, 2, 3"')
    out["n-w3"] = [N(breaks("ABCDE", F, X, b)) for X, Y in F for b in Y]
    assert d.form("ABCDE", F) == 1 and prime("ABCDE", F) == frozenset("ABC")
    offer = mc.tables(PAGE, 'verify="7, 10"')["Offer"][1]
    full = swapped(offer)
    out["n-w4"] = [N(len(full) - len(offer)), N(len({r[:2] for r in full}) + len({(r[0], r[2]) for r in full}))]
    assert len(offer) == 6 and sum(r[0] == "Okafor" for r in full) == 9 and len(full) == 13
    assert len(swapped(offer + [["Okafor", "cello", "Danish"]])) - len(full) == 3
    assert (len({r[1] for r in offer}), len({r[2] for r in offer})) == (5, 4)

    # ---- problems ------------------------------------------------------------------------------
    cols, rows = mc.tables(SET, 'id: "nf-a1"')["Stall"]
    assert cols == ["market", "trader", "town", "goods"] and d.holds(rows, [0], [2])
    keep = lambda rs: len({(r[0], r[1]) for r in rs}) == len(rs) and all(None not in r[:2] for r in rs) and d.holds(rs, [0], [2])
    out["nf-a1"] = mc.letters(not keep(rows + [["Neumarkt", None, "Wels", None]]),
                              not any(r[0] == "Altmarkt" for r in rows if r[1:2] != ["Mia"] or r[0] != "Altmarkt"),
                              sum(r[0] == "Kornplatz" for r in rows) > 1,
                              not keep(rows + [["Altmarkt", "Jan", "Graz", "cheese"]]))
    out["nf-a2"] = both("ABCD", first(SET, 'id: "nf-a2"'))
    F = first(SET, 'id: "nf-a3"')
    out["nf-a3"] = [N(len(prime("ABCD", F))), N(d.form("ABCD", F))]
    assert all(d.form(S, [(X, frozenset([b])) for X, Y in d.project(F, S) for b in Y]) == 4 for S in ("AB", "BCD"))
    four = d.fds(SET, 'id: "nf-a4"')[:4]
    F = sum(four, [])
    R = frozenset().union(*(X | Y for X, Y in F))
    assert d.keys(R, F) == [frozenset({"order", "item"})]
    out["nf-a4"] = mc.letters(*[breaks(R, F, X, min(Y)) == 2 for X, Y in F])
    assert breaks(R, F, {"date"}, "weekday") == 3
    three = d.fds(SET, 'id: "nf-a5"')[:3]
    out["nf-a5"] = mc.letters(*[d.form("ABC", F) == 4 for F in (*three, [])])
    assert all(d.holds([(1, 1, 1), (1, 2, 1)], ["ABC".index(c) for c in X], ["ABC".index(c) for c in Y]) for X, Y in three[1])

    F = first(SET, 'id: "nf-b1"')
    R = frozenset().union(*(X | Y for X, Y in F))
    out["nf-b1"] = [N(breaks(R, F, X, min(Y))) for X, Y in F[1:]]
    assert prime(R, F) == {"flight", "date", "gate"} and len(d.keys(R, F)) == 2
    boats = mc.tables(SET, 'id: "nf-b2"')["Boat"][1]
    flat = [(b, h, p) for b, h, who in boats for p in who.split(",_")]
    fits = [(X, b) for X in d.subsets(range(3)) for b in range(3) if b not in X and d.holds(flat, sorted(X), [b])]
    assert ({0}, 1) in [(set(X), b) for X, b in fits]
    F = d.parse("boat -> harbour")
    out["nf-b2"] = [N(len(flat)), N(len(d.keys(["boat", "harbour", "person"], F)[0])), N(d.form(["boat", "harbour", "person"], F))]
    assert not d.holds(flat, [2], [0]) and sum(r[0] == "Alba" for r in flat) == 3
    out["nf-b3"] = mc.letters(*ok)
    assert d.form("ABC", d.parse("AB -> C, C -> A")) == 3 and d.keys("ABC", d.parse("A -> C")) == [frozenset("AB")] and d.form("ABC", d.parse("A -> C")) == 1
    F = first(SET, 'id: "nf-b4"')
    out["nf-b4"] = both("ABCDE", F)
    assert {d.text(k) for k in d.keys("ABCDE", F)} == {"BE", "CE", "DE"} and breaks("ABCDE", F, "C", "A") == 2
    assert not any((X, b) in d.violations("ABCDE", F, 2) for X, Y in F for b in Y)
    club = lambda coaches, days: {("x", c, t) for c in range(coaches) for t in range(days)} | {("y", c, t) for c in (0, 9) for t in (0, 8)}
    some = club(3, 5)
    free = not any(d.holds(some, [i for i in range(3) if i != b], [b]) for b in range(3))
    out["nf-b5"] = mc.letters(free, not (swapped(some) == some and not d.holds(some, [0], [1, 2])), sum(r[0] == "x" for r in some) == 15, len(club(3, 6)) - len(some) == 1)
    base, *extra = d.fds(SET, 'id: "nf-b6"')[:5]
    assert d.form("ABCD", base) == 4
    after = [d.form("ABCD", base + e) for e in extra]
    out["nf-b6"] = mc.letters(*[f == 3 for f in after])
    assert after == [2, 3, 1, 3] and frozenset("AC") in d.keys("ABCD", base + extra[1]) and frozenset("BCD") in d.keys("ABCD", base + extra[3])
    F, R = d.parse("patient ward -> doctor, doctor -> ward"), ["patient", "ward", "doctor"]
    assert first(SET, 'id: "nf-b7"') == F and d.form(R, F) == 3
    K = d.keys(R, F)
    out["nf-b7"] = mc.letters(frozenset({"patient", "ward"}) in K, frozenset({"patient", "doctor"}) in K, d.form(R, F) == 4, repeats(R, F, ["doctor"], "ward"))
    sale = list(product(range(4), range(5), range(30)))
    out["nf-b8"] = [N(sum(s == 0 for s, _, _ in sale)), N(sum(p == 0 for _, p, _ in sale)), N(len({s for s, _, _ in sale}))]
    assert len(sale) == 600

    F = first(SET, 'id: "nf-c1"')
    out["nf-c1"] = both("ABCDEFG", F)
    walk, step = "A", {d.text(X): d.text(Y) for X, Y in F if len(X) == 1}
    while len(walk) < 8:
        walk += step[walk[-1]]
    assert walk == "AECFGBDA" and len(F) == 9
    # nf-c2: every random table of the two kinds that isn't in Boyce-Codd (asserted above to agree)
    rnd, got = random.Random(4), [set(), set()]
    for _ in range(1500):
        R, F = some_rules(rnd, rnd.randint(2, 5))
        form = d.form(R, F)
        if form < 4:
            if all(len(k) == 1 for k in d.keys(R, F)):
                got[0].add(form)
            if prime(R, F) == frozenset(R):
                got[1].add(form)
    out["nf-c2"] = [N(g.pop()) for g in got if len(g) == 1]
    assert d.form("ABC", d.parse("A -> B, B -> C")) == 2
    # a set that the random rules may miss, given in the solution
    for text, k in (("D -> ABC, AB -> D, C -> A", 2), ("AB -> CD, C -> B", 3)):
        F = d.parse(text)
        assert d.form("ABCD", F) == 3
        must[k] = False
    assert frozenset("D") in d.keys("ABCD", d.parse("D -> ABC, AB -> D, C -> A")) and breaks("ABCD", d.parse("D -> ABC, AB -> D, C -> A"), "C", "A") == 4
    assert "D" not in prime("ABCD", d.parse("AB -> CD, C -> B"))
    assert [d.text(x) for f in d.fds(SET, 'id: "nf-c3"') for x, _ in f] == ["D", "AB", "C", "AB", "C"]
    out["nf-c3"] = mc.letters(*must)
    base, *extra = d.fds(SET, 'id: "nf-c4"')[:5]
    assert d.form("ABCD", base) == 1
    after = [d.form("ABCD", base + e) for e in extra]
    out["nf-c4"] = mc.letters(*[f == 4 for f in after])
    assert after == [4, 2, 4, 2]
    return out
