"""Answers for search-and-reasoning/normal-forms-and-resolution. Formulas are read from the page (scripts/logic.py). Normal forms are compared
with truth tables, shortest refutations are found by trying every sequence of steps, and chaining is played through."""
import random
import re
from itertools import combinations, product

import logic as L
import math_cases as mc

MOD, PAGE = "src/content/search/resolution.tsx", "src/app/learn/search-and-reasoning/normal-forms-and-resolution/page.tsx"
q = mc.q
rnd = random.Random(21)
neg = L.neg
useful = lambda c: not any(neg(l) in c for l in c)
rows = lambda names: L.rows(sorted(names))
ctrue = lambda c, on: any((l[0] == "~") != (l.lstrip("~") in on) for l in c)
names_of = lambda cs: sorted({l.lstrip("~") for c in cs for l in c})
cmodels = lambda cs, names=None: [on for on in rows(names or names_of(cs)) if all(ctrue(c, on) for c in cs)]
clause = lambda s: next(iter(L.clauses(s)))


def layers(f, order=("&", "|", "~")):
    "is this formula an and of ors of literals, as it stands?"
    op = f[0]
    if op == "&":
        return order[0] == "&" and layers(f[1], order) and layers(f[2], order)
    if op == "|":
        return layers(f[1], ("|", "~")) and layers(f[2], ("|", "~")) if "|" in order else False
    if op == "~":
        return f[1][0] not in (*L.OPS, "~")
    return op not in L.OPS


def shortest(cs, cap=8):
    "fewest resolution steps to the empty clause: breadth first over sets of clauses"
    level, seen = {frozenset(cs)}, set()
    for n in range(cap + 1):
        if any(frozenset() in S for S in level):
            return n
        nxt = set()
        for S in level:
            for a, b in combinations(S, 2):
                for r in L.resolve(a, b):
                    if useful(r) and r not in S:
                        nxt.add(S | {r})
        seen |= level
        level = nxt - seen
        if not level:
            return None


def forward(facts, rules):
    known, new = set(facts), []
    while True:
        add = [c for cond, c in rules if set(cond) <= known and c not in known]
        if not add:
            return known, new
        known.add(add[0])
        new.append(add[0])


def rule(f):
    "(conditions, conclusion) of a fact or a rule"
    f = L.parse(f)
    if f[0] != "->":
        return (), f[0]
    return tuple(sorted(L.atoms(f[1]))), f[2][0]


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    assert L.same("~(P -> (Q & R))", "P & (~Q | ~R)") and L.same("X | (Y & Z)", "(X | Y) & (X | Z)")
    for _ in range(400):                                                                                             # sound, and complete for contradictions
        cs = {frozenset(rnd.choice(("", "~")) + v for v in rnd.sample("PQRS", rnd.randint(1, 3))) for _ in range(rnd.randint(3, 8))}
        assert L.refute(cs) == (not cmodels(cs, "PQRS"))
        a, b = rnd.choice(list(cs)), rnd.choice(list(cs))
        for r in L.resolve(a, b):
            assert all(ctrue(r, on) or not (ctrue(a, on) and ctrue(b, on)) for on in rows("PQRS"))
    lab = (mc.ROOT / "src/components/labs/ResolveLab.tsx").read_text(encoding="utf-8")
    sets = [[frozenset(re.findall(r'"([^"]+)"', c)) for c in re.findall(r"\[([^\[\]]+)\]", s)] for s in re.findall(r"clauses: (\[\[.*?\]\])", lab)]
    assert [bool(cmodels(s)) for s in sets] == [False, True, False] and shortest(sets[0]) == 3
    assert not L.refute({frozenset(["P", "Q"]), frozenset(["~P", "~Q"])}) and L.resolve(frozenset(["P", "Q"]), frozenset(["~P", "~Q"])) == {frozenset(["Q", "~Q"]), frozenset(["P", "~P"])}

    # --- worked examples ---
    f = L.fos(PAGE, "n={1}")
    c = L.clauses(f[0])
    assert L.same(f[0], "(P | R) & (~Q | R)")
    out["r-w1"] = [q(len(c)), q(sum(map(len, c))), q(len(L.clauses(f[1])))]
    f = L.fos(PAGE, "n={2}")
    cs = set().union(*(L.clauses(x) for x in f[:3])) | L.clauses("~" + f[3])
    out["r-w2"] = [q(len(cs)), q(shortest(cs))]
    f = L.fos(PAGE, "n={3}")[:6]
    known, new = forward([rule(x)[1] for x in f[:2]], [rule(x) for x in f[2:]])
    assert all(L.follows(f, l) == (l in known) for l in "ABCDEFG")
    out["r-w3"] = [q(len(new)), q(int("E" in known)), q(int("G" in known))]
    one = [on for on in rows("PQR") if len(on) == 1]
    full = {frozenset(("~" if v in on else "") + v for v in "PQR") for on in rows("PQR") if on not in one}
    assert cmodels(full, "PQR") == one
    allc = [frozenset(l for l in w if l) for w in product(*[("", v, "~" + v) for v in "PQR"])]
    ok = [c for c in allc if c and all(ctrue(c, on) for on in one)]
    fewest = next(k for k in range(1, 6) if any(cmodels(s, "PQR") == one for s in combinations(ok, k)))
    out["r-w4"] = [q(len(one)), q(len(full)), q(fewest)]

    # --- band 1 ---
    F = lambda i: L.fos(MOD, f'id: "rs-{i}"')
    out["rs-a1"] = mc.letters(*(layers(L.parse(x)) for x in F("a1")[:4]))
    f = F("a2")
    lits = lambda s: frozenset(re.findall(r"~?[A-Z]", s))
    got = L.resolve(lits(f[0]), lits(f[1]))
    out["rs-a2"] = mc.letters(*(lits(x) in got for x in f[2:6]))
    assert not L.follows(f[:2], "P")
    c = L.clauses(F("a3")[0])
    out["rs-a3"] = [q(len(c)), q(sum(map(len, c)))]
    out["rs-a4"] = mc.letters(*(sum(l[0] != "~" for l in lits(x)) <= 1 for x in F("a4")[:4]))
    f = F("a5")[:5]
    known, new = forward([rule(f[0])[1]], [rule(x) for x in f[1:]])
    assert all(L.follows(f, l) == (l in known) for l in "PQRSTU")
    out["rs-a5"] = [q(len(new)), q(int("U" in known))]

    # --- band 2 ---
    f = F("b1")
    out["rs-b1"] = [q(len(L.clauses(f[0]))), q(len(L.clauses(next(x for x in f if "D & E" in x))))]
    f = F("b2")
    need = L.clauses("~(" + f[0] + ")")
    out["rs-b2"] = mc.letters(*(frozenset([x]) in need for x in f[1:5]))
    cs = [clause(x) for x in F("b3")[:4]]
    out["rs-b3"] = [q(shortest(cs)), q(max(k for k in range(4) if any(not cmodels(s, "PQ") for s in combinations(cs, 4 - k))))]
    back = all(ctrue(b, on) or not ctrue(frozenset(["Q"]), on) for b in (frozenset(["P"]), frozenset(["~P", "Q"])) for on in rows("PQ"))
    out["rs-b4"] = mc.letters(True, back, True, L.refute({clause(x) for x in F("b4")[:2]}))                          # A and C were tried on random sets above
    out["rs-b5"] = [q(len(set(allc))), q(sum(len(c) == 3 for c in allc))]
    f = F("b6")[:6]
    rules, facts, asked = [rule(x) for x in f[:4]], {rule(x)[1] for x in f[4:]}, []

    def ask(g):
        asked.append(g)
        if g in facts:
            return []
        for r in rules:
            if r[1] == g:
                used = [r]
                for c in r[0]:
                    sub = ask(c)
                    if sub is None:
                        break
                    used += sub
                else:
                    return used
        return None
    used = ask("G")
    out["rs-b6"] = [q(len(asked)), q(len(used))]
    okA = okB = True
    for _ in range(400):
        cs = [frozenset(rnd.choice(("", "~")) + v for v in rnd.choices("PQR", k=rnd.randint(1, 4))) for _ in range(rnd.randint(1, 3))]
        always = len(cmodels(cs, "PQR")) == 8
        okA &= always == all(not useful(c) for c in cs)
        term = lambda c, on: all((l[0] == "~") != (l.lstrip("~") in on) for l in c)
        okB &= any(any(term(c, on) for c in cs) for on in rows("PQR")) == any(useful(c) for c in cs)
    longer = L.clauses("(A & B) | (C & D)")
    out["rs-b7"] = mc.letters(okA, okB, True, sum(map(len, longer)) <= 4)
    assert sum(map(len, longer)) == 8
    out["rs-b8"] = [q(sum(ctrue({"P", "~Q", "R"}, on) for on in rows("PQRST"))), q(len(cmodels([clause(x) for x in F("b8")[:2]], "PQR")))]

    # --- band 3 ---
    road = lambda pairs: [c for x, y in pairs for c in (frozenset([x, y]), frozenset(["~" + x, "~" + y]))]
    tri, ring = road([("A", "B"), ("B", "C"), ("A", "C")]), road([("A", "B"), ("B", "C"), ("C", "D"), ("A", "D")])
    out["rs-c1"] = [q(len(cmodels(tri))), q(len(cmodels(ring)))]
    assert L.refute(tri) and not L.refute(ring)
    ten = [f"X{i}" for i in range(10)]
    cs = [frozenset(ten)] + [frozenset(["~" + a, "~" + b]) for a, b in combinations(ten, 2)]
    good = cmodels(cs, ten)
    assert all(len(on) == 1 for on in good) and 2 ** 10 - 10 == 1014
    out["rs-c2"] = [q(len(cs)), q(len(good))]
    ok = [True] * 4
    seen_neg = False
    for _ in range(500):
        rules = [(tuple(rnd.sample("PQRS", rnd.randint(0, 3))), rnd.choice("PQRS")) for _ in range(rnd.randint(1, 6))]
        cs = [frozenset(["~" + c for c in cond] + [h]) for cond, h in rules]
        m = cmodels(cs, "PQRS")
        ok[0] &= bool(m)
        low = {l for l in "PQRS" if all(l in on for on in m)}
        ok[1] &= low in m and low == forward([], rules)[0]
        for a, b in combinations("PQRS", 2):
            if all(a in on or b in on for on in m):
                ok[2] &= a in low or b in low
        seen_neg |= any(all(l not in on for on in m) for l in "PQRS")
    ok[3] = seen_neg
    out["rs-c3"] = mc.letters(*ok)
    choose = {frozenset(w) for w in product(*[(f"A{i}", f"B{i}") for i in range(10)])}
    small = L.clauses("~((A & B) | (C & D) | (E & F))")
    assert len(small) == 3
    out["rs-c4"] = [q(len(choose)), q(10)]
    return out
