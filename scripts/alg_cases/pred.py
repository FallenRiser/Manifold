"""Answers for search-and-reasoning/predicate-logic. Every formula is read from the page (scripts/logic.py) and tried in all small worlds.
A translation is right if it's true in exactly the worlds in which the sentence is, and the sentence is written here in Python."""
import re
from itertools import product

import logic as L
import math_cases as mc

MOD, PAGE = "src/content/search/predicates.tsx", "src/app/learn/search-and-reasoning/predicate-logic/page.tsx"
q = mc.q


def says(formula, meaning, preds, names=(), sizes=(1, 2, 3)):
    "is the formula true in exactly the worlds in which meaning(things, facts, names) holds?"
    f = L.parse(formula)
    return all(L.holds(f, t, F, None, n) == bool(meaning(t, F, n)) for t, F, n in L.worlds(preds, names, sizes))


count = lambda f, n, name="P": sum(L.holds(L.parse(f), range(n), {name: {(i,) for i in range(n) if w >> i & 1}}) for w in range(2 ** n))


def table_world(rows, cols):
    return [r[0] for r in rows], {c: {(r[0],) for r in rows if r[i + 1] == "yes"} for i, c in enumerate(cols[1:])}


def sort_of(f):
    "is the text a correctly built sentence? Names that begin with a capital are predicates, the others things and functions"
    try:
        g = L.parse(f)
    except (AssertionError, IndexError):
        return False
    thing = lambda t: t[0].islower() if isinstance(t, str) else t[0][0].islower() and all(map(thing, t[1]))

    def ok(g):
        op = g[0]
        if op == "~":
            return ok(g[1])
        if op in L.OPS:
            return ok(g[1]) and ok(g[2])
        if op in ("all", "some"):
            return ok(g[2])
        if op == "=":
            return thing(g[1]) and thing(g[2])
        return op[0].isupper() and all(map(thing, g[1]))
    return ok(g)


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text: the tables of patterns and of counts ---
    A = lambda t, F, p: {x for x in t if (x,) in F[p]}
    mean = {
        "All A are B.": lambda t, F, n: A(t, F, "A") <= A(t, F, "B"), "Some A are B.": lambda t, F, n: A(t, F, "A") & A(t, F, "B"), "No A is B.": lambda t, F, n: not A(t, F, "A") & A(t, F, "B"),
        "Not all A are B.": lambda t, F, n: not A(t, F, "A") <= A(t, F, "B"), "Only A are B.": lambda t, F, n: A(t, F, "B") <= A(t, F, "A"),
        "All A except Kim are B.": lambda t, F, n: A(t, F, "A") - {n["kim"]} <= A(t, F, "B") and not (n["kim"] in A(t, F, "A") and n["kim"] in A(t, F, "B"))}
    pats = dict(re.findall(r'\["([^"]+)", "([^"]+)"\]', re.search(r"const PATTERNS[\s\S]*?\];", page)[0]))
    assert set(pats) == set(mean) and all(says(f, mean[s], {"A": 1, "B": 1}, ("kim",) if "Kim" in s else ()) for s, f in pats.items())
    assert L.agree("~some x (A(x) & B(x))", "all x (A(x) -> ~B(x))")
    want = {"at least one": lambda k: k >= 1, "at least two": lambda k: k >= 2, "at most one": lambda k: k <= 1, "exactly one": lambda k: k == 1}
    for s, f in re.findall(r'\["([^"]+)", "([^"]+)"\]', re.search(r"const COUNTS[\s\S]*?\];", page)[0]):
        assert says(f, lambda t, F, n: want[s](len(F["P"])), {"P": 1}, sizes=(1, 2, 3, 4))
    assert L.counterexample(["all x (Cat(x) -> Whiskers(x))", "Cat(minka)"], "Whiskers(minka)") is None
    lab = (mc.ROOT / "src/components/labs/AllSomeLab.tsx").read_text(encoding="utf-8")
    S = [f for _, f in re.findall(r'\["([^"]+)", "([^"]+)"\]', re.search(r"SENTENCES[^=]*= \[([\s\S]*?)\n\];", lab)[1])]
    cats = dict(things=range(5), facts={"Dog": set(), "Barks": {(1,), (2,)}})
    assert [L.holds(L.parse(f), **cats) for f in S] == [True, False, False, True, True, False]
    assert L.agree("some x some y (P(x) & P(y) & x != y)", "~all x all y ((P(x) & P(y)) -> x = y)")

    # --- worked examples ---
    cols, rows = mc.tables(PAGE, "n={1}")[None]
    things, facts = table_world(rows, cols)
    out["p-w1"] = [q(int(L.holds(L.parse(f), things, facts))) for f in L.fos(PAGE, "n={1}")[:4]]
    people, F = range(13), {"Member": {(i,) for i in range(10)}}
    fit = set()
    for w in range(2 ** 13):
        V = {(i,) for i in range(13) if w >> i & 1}
        G = {**F, "Voted": V}
        if all(L.holds(L.parse(f), people, G, None, {"kim": 0}) for f in ("all x (Voted(x) -> Member(x))",)) and L.holds(L.parse("all x (Member(x) -> (Voted(x) <-> x != kim))"), people, G, None, {"kim": 0}):
            fit.add((len(V & F["Member"]), len(V - F["Member"])))
    assert len(fit) == 1
    out["p-w2"] = [q(v) for v in fit.pop()]
    out["p-w3"] = [q(count(f, 5)) for f in L.fos(PAGE, "n={3}")[:3]]
    _, rows = mc.tables(PAGE, "n={4}")[None]
    par = {tuple(r) for r in rows}
    who = sorted({x for r in par for x in r})
    grand = [(x, y) for x in who for y in who if L.holds(L.parse("some z (Parent(x, z) & Parent(z, y))"), who, {"Parent": par}, {"x": x, "y": y})]
    out["p-w4"] = [q(len(grand)), q(sum(all(p != x for p, _ in par) and any(g != "Ana" for g, c in grand if c == x) for x in who))]

    # --- band 1 ---
    Fo = lambda i: L.fos(MOD, f'id: "pr-{i}"')
    two = lambda a, b: {a: 1, b: 1}
    out["pr-a1"] = mc.letters(*(says(f, lambda t, F, n: not F["Fish"] & F["Sings"], two("Fish", "Sings")) for f in Fo("a1")[:4]))
    out["pr-a2"] = mc.letters(*(says(f, lambda t, F, n: F["Lamp"] & F["Broken"], two("Lamp", "Broken")) for f in Fo("a2")[:4]))
    room = ([0, 1], {"Lamp": {(1,)}, "Broken": set()})
    assert [L.holds(L.parse(f), *room) for f in Fo("a2")[:4]] == [False, True, False, False]
    cols, rows = mc.tables(MOD, 'id: "pr-a3"')[None]
    things, facts = table_world(rows, cols)
    out["pr-a3"] = [q(int(L.holds(L.parse(f), things, facts))) for f in Fo("a3")[:4]]
    out["pr-a4"] = mc.letters(*map(sort_of, Fo("a4")[2:6]))
    out["pr-a5"] = [q(int(L.holds(L.parse(f), range(3), {"Dragon": set(), "Green": {(0,)}}))) for f in Fo("a5")[:3]]

    # --- band 2 ---
    out["pr-b1"] = mc.letters(*(says(f, lambda t, F, n: F["Enters"] <= F["Adult"], two("Enters", "Adult")) for f in Fo("b1")[1:5]))
    out["pr-b2"] = [q(count(Fo("b2")[0], 4)), q(sum(bin(w).count("1") == 2 for w in range(16)))]
    fs = Fo("b3")[:4]
    cat = lambda t, F, n: all(all((x, z) in F["Likes"] for z, in F["Cat"]) for x in t if any((x, y) in F["Owns"] for y, in F["Cat"]))
    sig = {"Cat": 1, "Owns": 2, "Likes": 2}
    out["pr-b3"] = mc.letters(*(says(f, cat, sig, sizes=(1, 2)) for f in fs))
    kids = {("ana", "ben"), ("ana", "cleo"), ("ana", "dan"), ("eli", "fay"), ("eli", "gus")}
    who = sorted({x for p in kids for x in p})
    sib = L.parse(Fo("b4")[0])
    pairs = lambda f: sum(L.holds(f, who, {"Parent": kids}, {"x": x, "y": y}) for x in who for y in who)
    out["pr-b4"] = [q(pairs(sib)), q(pairs(sib[2]))]
    assert sib[0] == "&" and sib[1][0] == "~"
    out["pr-b5"] = mc.letters(*(says(f, lambda t, F, n: len(F["P"]) == 1, {"P": 1}, sizes=(1, 2, 3, 4)) for f in Fo("b5")[:4]))
    out["pr-b6"] = [q(sum(1 for _ in product(range(3), repeat=3))), q(sum(1 for _ in product((0, 1), repeat=9)))]
    out["pr-b7"] = mc.letters(*(says(f, lambda t, F, n: not F["Glitters"] <= F["Gold"], two("Glitters", "Gold")) for f in Fo("b7")[:4]))
    shops = {(i,) for i in range(12)}
    f, g = map(L.parse, Fo("b8")[:2])
    # a shop's state only depends on itself, so test each shop alone, open and closed
    fine = lambda h, i, c: L.holds(h[2], range(12), {"Shop": shops, "Closed": {(i,)} if c else set()}, {"x": i}, {"rosa": 0})
    must = [[c for c in (0, 1) if fine(f, i, c)] for i in range(12)]
    free = [[c for c in (0, 1) if fine(g, i, c)] for i in range(12)]
    assert all(len(m) == 1 for m in must)
    ways = 1
    for m in free:
        ways *= len(m)
    out["pr-b8"] = [q(sum(m[0] for m in must)), q(ways)]

    # --- band 3 ---
    f = Fo("c1")[0]
    out["pr-c1"] = [q(count(f, 5)), q(max(k for k in range(6) if L.holds(L.parse(f), range(5), {"P": {(i,) for i in range(k)}})))]
    cells = list(product((0, 1), repeat=2))
    rel = [{c for c, b in zip(cells, w) if b} for w in product((0, 1), repeat=4)]
    c2 = [h for h in Fo("c2") if h.startswith("all")]
    out["pr-c2"] = [q(sum(L.holds(L.parse(h), (0, 1), {"Shaves": R}, None, {"barber": 0}) for R in rel)) for h in c2[:2]]
    f, g = [L.parse(h) for h in Fo("c3") if h in ("some x (Student(x) -> Passed(x))", "all x Student(x) -> some x Passed(x)")][:2]
    ok = [True] * 4
    for t, F, _ in L.worlds({"Student": 1, "Passed": 1}, sizes=(1, 2, 3)):
        v = L.holds(f, t, F)
        ok[0] &= v or len(F["Student"]) == len(t)
        ok[1] &= v or not F["Passed"]
        ok[2] &= v or not (len(F["Student"]) == len(t) and not F["Passed"])
        ok[3] &= v == L.holds(g, t, F)
    out["pr-c3"] = mc.letters(*ok)
    funcs = [dict(zip([(0,), (1,), (2,)], w)) for w in product(range(3), repeat=3)]
    c4 = [L.parse(h) for h in Fo("c4")[:2]]
    out["pr-c4"] = [q(sum(L.holds(h, range(3), {}, None, None, {"f": fn}) for fn in funcs)) for h in c4]
    return out
