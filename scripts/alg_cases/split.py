"""Answers for /learn/databases/splitting-tables. Rows, dependencies and parts are read out of the page. Joins are done on the rows.
Whether a split is lossless comes from the table method and, against it, from real rows that obey the rules. Boyce-Codd splits are
found by following every possible order of cuts, third normal form from every minimal cover (scripts/depend.py)."""
import random
import re
import sqlite3
from itertools import combinations, product

import sympy as sp

import depend as d
import math_cases as mc

N = sp.Integer
PAGE, SET = "src/app/learn/databases/splitting-tables/page.tsx", "src/content/databases/splitting.tsx"
P = lambda *names: [frozenset(n) for n in names]


def section(path, start):
    t = (d.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(r"\n    id: |<Worked", part)
    return part[:end.start()] if end else part


def parts_in(text):
    "the parts named in a sentence: 'into <code>AB</code>, <code>BC</code> and <code>CD</code>'"
    return P(*re.findall(r"<code>([A-H]{2,})</code>", text))


def options(path, start):
    "the parts in each of the four options"
    text = section(path, start)
    text = text[text.index("options: opts("):text.index("verify:")]
    return [parts_in(line) for line in text.split("\n") if line.strip().startswith("<><code>")]


def back(rows, cols, parts):
    "project the rows on the parts, and join the parts again: a set of whole rows"
    cur = [{}]
    for p in parts:
        at = [i for i, c in enumerate(cols) if c in p]
        cur = [{**a, **{cols[i]: v for i, v in zip(at, piece)}} for a in cur for piece in {tuple(r[i] for i in at) for r in rows}
               if all(a.get(cols[i], v) == v for i, v in zip(at, piece))]
    return {tuple(a[c] for c in cols) for a in cur}


def obeys(rows, cols, F):
    return all(d.holds(rows, [cols.index(c) for c in X], [cols.index(c) for c in Y]) for X, Y in F)


def invents(R, F, parts):
    "rows that obey F, one for each part, agreeing with an all-0 row on what the part gives, or None if their join is honest"
    R = sorted(R)
    rows = [tuple(0 if c in d.closure(p, F) else i for c in R) for i, p in enumerate(parts, 1)]
    return rows if obeys(rows, R, F) and back(rows, R, parts) != set(rows) else None


def fill(R, F, parts):
    "the table method, with the rows as a list: how many a's each row has at the end"
    T = [{c: 0 if c in p else (i, c) for c in R} for i, p in enumerate(parts, 1)]
    while True:
        todo = [(c, r[c], s[c]) for X, Y in F for r in T for s in T if all(r[c] == s[c] for c in X) for c in Y if r[c] != s[c]]
        if not todo:
            return [sum(v == 0 for v in r.values()) for r in T]
        c, x, y = todo[0]
        for t in T:
            if t[c] in (x, y):
                t[c] = 0 if 0 in (x, y) else x


def inside(F, S):
    return [(X, Y) for X, Y in d.project(F, S)]


def in_bc(F, S):
    return all(d.closure(X, F) >= S for X, _ in inside(F, S))


def cut(F, S, X):
    C = d.closure(X, F) & S
    assert X < C < S, "not a violation"
    return C, X | (S - C)


def slim(parts):
    parts = set(parts)
    return {p for p in parts if not any(p < q for q in parts)}


def all_cuts(F, S, seen=None):
    "every set of Boyce-Codd tables that cutting can end in"
    seen = {} if seen is None else seen
    if S not in seen:
        bad = [X for X, _ in inside(F, S) if not d.closure(X, F) >= S]
        seen[S] = {a | b for X in bad for a in all_cuts(F, cut(F, S, X)[0], seen) for b in all_cuts(F, cut(F, S, X)[1], seen)} if bad else {frozenset([S])}
    return seen[S]


def build(R, F, cover):
    "third normal form from one minimal cover"
    by = {}
    for X, Y in cover:
        by.setdefault(X, set(X)).update(Y)
    parts = slim(map(frozenset, by.values()))
    K = d.keys(R, F)
    if not any(k <= p for k in K for p in parts):
        parts.add(K[0])
    return parts


def third(R, F):
    "the same for every minimal cover, or it isn't a fair question"
    every = {frozenset(build(R, F, G)) for G in d.minimal_covers(F)}
    assert len(every) == 1, every
    parts = every.pop()
    assert d.lossless(R, F, parts) and d.kept(F, parts) and all(d.form(p, inside(F, p)) >= 3 for p in parts)
    return parts


def keeps_in_bc(R, F):
    "is there any set of Boyce-Codd tables that keeps every rule? More and larger tables only help, so take all of the largest"
    return d.kept(F, slim(S for S in d.subsets(R, 1) if in_bc(F, S)))


def compute():
    out = {}
    spread = lambda F, parts: [f for f in F if not any(f[0] | f[1] <= p for p in parts)]

    # ---- the page ------------------------------------------------------------------------------
    t = mc.tables(PAGE, "<h2>More rows")
    cols, rows = t["Lesson"]
    F = d.fds(PAGE, "<h2>More rows")[0]
    assert obeys(rows, cols, F) and d.keys(cols, F) == [frozenset({"pupil", "instrument"})]
    cutty = [frozenset(t["Takes"][0]), frozenset(t["Gives"][0])]
    for name in ("Takes", "Gives"):
        c, piece = t[name]
        assert {tuple(r) for r in piece} == {tuple(r[cols.index(x)] for x in c) for r in rows} and len(piece) == len({tuple(r) for r in piece})
    j = t["Joined"][1]
    assert {tuple(r[1:]) for r in j} == back(rows, cols, cutty) and all((r[0] == "yes") == (r[1:] in rows) for r in j)
    assert len(j) == 6 and sum(r[0] == "no" for r in j) == 2 and not d.lossless(cols, F, cutty)
    assert d.lossless(cols, F, [{"pupil", "instrument", "teacher"}, {"teacher", "phone"}])
    lucky = [{"instrument", "teacher"}, {"pupil", "teacher", "phone"}]                # the prediction, and Dee's row
    more = rows + [["Dee", "viola", "Okafor", 8210]]
    assert back(rows, cols, lucky) == {tuple(r) for r in rows} and not d.lossless(cols, F, lucky)
    assert obeys(more, cols, F) and len(back(more, cols, lucky)) == 8
    assert len(back(more, cols, [{"pupil", "instrument", "teacher"}, {"teacher", "phone"}])) == 5
    # the table with a and b
    F3 = d.fds(PAGE, "<h2>Three parts")[0]
    t = mc.tables(PAGE, "<h2>Three parts")
    assert t["Start"][0] == ["part", *"PITHF"]
    for i, row in enumerate(t["Start"][1], 1):
        assert row[1:] == ["a" if c in row[0] else f"b{i}" for c in "PITHF"]
    three = P(*[row[0] for row in t["Start"][1]])
    assert [row.count("a") for row in t["End"][1]] == fill("PITHF", F3, three) == [5, 2, 2] and d.lossless("PITHF", F3, three)
    assert t["End"][1][1:] == t["Start"][1][1:]
    # the rules of a part
    follow = d.parse("A -> B, B -> C")
    assert inside(follow, frozenset("AC")) == [(frozenset("A"), frozenset("C"))]
    G = d.parse("A -> D, D -> C, C -> D")
    assert G in d.fds(PAGE, "<h2>Which rules survive") and spread(G, P("AC", "CD")) == [G[0]] and d.kept(G, P("AC", "CD"))
    one = d.parse("A -> B")
    assert not d.lossless("ABC", one, P("AB", "BC")) and d.kept(one, P("AB", "BC"))
    # pupil, instrument, teacher: every split into Boyce-Codd tables loses the first rule
    T = d.fds(PAGE, "<h2>Boyce-Codd: cut")[0]
    R = frozenset({"pupil", "instrument", "teacher"})
    assert all_cuts(T, R) == {frozenset([frozenset({"teacher", "instrument"}), frozenset({"pupil", "teacher"})])}
    assert d.lost(T, [{"teacher", "instrument"}, {"pupil", "teacher"}]) == [T[0]] and not keeps_in_bc(R, T)
    assert not in_bc(T, R)

    # the general claims, on random rules
    rnd = random.Random(6)
    n = dict.fromkeys(("safe", "lossy", "no key", "short", "lose", "beyond", "slip"), 0)
    ok = [True] * 4                                                                   # the options of sl-b5
    for _ in range(500):
        R = frozenset("ABCDE"[:rnd.randint(3, 5)])
        F = []
        for _ in range(rnd.randint(1, 4)):
            b = rnd.choice(sorted(R))
            F.append((frozenset(rnd.sample(sorted(R - {b}), rnd.randint(1, 2))), frozenset(b)))
        parts = [frozenset(rnd.sample(sorted(R), rnd.randint(1, len(R) - 1))) for _ in range(rnd.randint(2, 4))]
        if frozenset().union(*parts) == R:
            safe = d.lossless(R, F, parts)
            assert safe == (max(fill(R, F, parts)) == len(R))
            key = any(d.closure(p, F) >= R for p in parts)
            if len(parts) == 2:
                C = d.closure(parts[0] & parts[1], F)
                assert safe == (C >= parts[0] or C >= parts[1])
                if not safe:                                                          # two rows are enough, and give four
                    two = [tuple(0 for _ in R), tuple(0 if c in C else 1 for c in sorted(R))]
                    assert obeys(two, sorted(R), F) and len(back(two, sorted(R), parts)) == 4
            if not key:
                assert not safe and invents(R, F, parts)                              # the rows of the proof
                n["no key"] += 1
            if d.kept(F, parts):
                assert safe == key
                n["short"] += 1
            # walking the closure inside the parts, as the text says
            for X, Y in F:
                have, was = set(X), None
                while was != have:
                    was = set(have)
                    for p in parts:
                        have |= d.closure(have & p, F) & p
                assert (Y <= have) == ((X, Y) not in d.lost(F, parts))
            n["safe" if safe else "lossy"] += 1
        if len(R) < 5:
            for S in all_cuts(F, R):
                ok[0] &= d.lossless(R, F, S)
                ok[1] &= d.kept(F, S)
                n["lose"] += not d.kept(F, S)
                assert all(in_bc(F, s) for s in S)
        if len(F) < 4:
            for G in d.minimal_covers(F)[:4]:
                S = build(R, F, G)
                ok[3] &= d.lossless(R, F, S) and d.kept(F, S) and all(d.form(s, inside(F, s)) >= 3 for s in S)
                beyond = not all(in_bc(F, s) for s in S)
                ok[2] &= not beyond
                n["beyond"] += beyond
                n["slip"] += frozenset().union(*S) == R
                assert len(S) <= len({X for X, _ in G}) + 1
    assert min(n.values()) >= 5, n

    # ---- worked examples -----------------------------------------------------------------------
    cols, rows = mc.tables(PAGE, 'verify="9, 4"')["Delivery"]
    j = back(rows, cols, [{"customer", "city"}, {"city", "courier"}])
    out["s-w1"] = [N(len(j)), N(len(j) - len(rows))]
    assert ("Ana", "Linz", "Lou") in j and rows[0] == ["Ana", "Linz", "Kim"] and len({(r[1], r[2]) for r in rows}) == 5
    F = d.fds(PAGE, 'verify="2, 1"')[0]
    parts = parts_in(section(PAGE, 'verify="2, 1"').split("<Fds")[0])
    assert parts == P("AC", "BC", "ADE")
    out["s-w2"] = [N(len(spread(F, parts))), N(len(d.lost(F, parts)))]
    assert d.lost(F, parts) == d.parse("CD -> E") and set(spread(F, parts)) == set(d.parse("A -> B, CD -> E"))
    ac, bc, ade = [(1, 5), (2, 5)], [(7, 5)], [(1, 1, 1), (2, 1, 2)]
    assert obeys(ac, "AC", inside(F, frozenset("AC"))) and obeys(bc, "BC", inside(F, frozenset("BC"))) and obeys(ade, "ADE", inside(F, frozenset("ADE")))
    whole = [(a, b, c, x, e) for a, c in ac for b, q in bc if q == c for z, x, e in ade if z == a]
    assert len(whole) == 2 and not d.holds(whole, [2, 3], [4])
    given = section(PAGE, 'verify="5, 4"').split("read=")[0]
    F = d.fds(PAGE, 'verify="5, 4"')[0]
    six = parts_in(given)
    assert len(six) == 6 and six[:3] == P("BC", "ACD", "ABE") and six[3:] == P("BC", "ABD", "ABE")
    out["s-w3"] = [N(max(fill("ABCDE", F, six[:3]))), N(max(fill("ABCDE", F, six[3:])))]
    assert fill("ABCDE", F, six[:3])[0] == 5 and fill("ABCDE", F, six[3:])[1] == 4
    assert d.keys("ABCDE", F) == P("BC") and d.kept(F, six[:3]) and d.lost(F, six[3:]) == [F[0]]
    F, *cuts = d.fds(PAGE, 'verify="4, 1, 3"')[:4]
    tables = [frozenset("ABCDE")]
    for [(X, _)] in cuts:
        S = next(s for s in tables if X < d.closure(X, F) & s < s)
        tables = [s for s in tables if s != S] + [*cut(F, S, X)]
    assert set(tables) == set(P("BC", "AC", "DE", "AD")) and all(in_bc(F, s) for s in tables)
    built = third("ABCDE", F)
    out["s-w4"] = [N(len(slim(tables))), N(len(d.lost(F, tables))), N(len(built))]
    assert built == set(P("ABC", "AD", "DE")) and d.lost(F, tables) == [F[0]] and not in_bc(F, frozenset("ABC"))
    assert {frozenset(F)} == set(d.minimal_covers(F))

    # ---- problems ------------------------------------------------------------------------------
    cols, rows = mc.tables(SET, 'id: "sl-a1"')["Old"]
    j = back(rows, cols, parts_in(section(SET, 'id: "sl-a1"').split("<RowTable")[0]))
    out["sl-a1"] = [N(len(j)), N(len(j) - len(rows))]
    assert j - {tuple(r) for r in rows} == {(1, "x", 6), (2, "x", 5)}
    F, S = d.fds(SET, 'id: "sl-a2"')[0], options(SET, 'id: "sl-a2"')
    out["sl-a2"] = mc.letters(*[d.lossless("ABCDE", F, p) for p in S])
    two = [(1, 1, 1, 1, 1), (2, 2, 2, 1, 2)]
    assert len(S) == 4 and obeys(two, "ABCDE", F) and all(len(back(two, "ABCDE", p)) == 4 for p in S[2:]) and d.keys("ABCDE", F) == P("AC")
    F, *opt = d.fds(SET, 'id: "sl-a3"')[:5]
    out["sl-a3"] = mc.letters(*[d.implies(inside(F, frozenset("ACDE")), f) for [f] in opt])
    assert [f for f in F if f[0] | f[1] <= frozenset("ACDE")] == d.parse("CD -> E")
    built = third("ABCD", d.fds(SET, 'id: "sl-a4"')[0])
    out["sl-a4"] = [N(len(built)), N(sum(map(len, built)))]
    F, *opt = d.fds(SET, 'id: "sl-a5"')[:5]
    parts = P("AB", "BC", "BD")
    assert parts_in(section(SET, 'id: "sl-a5"').split("options")[0]) == parts
    G = [f for p in parts for f in inside(F, p)]
    out["sl-a5"] = mc.letters(*[d.implies(G, f) for [f] in opt])
    bc, bd = [(1, 5), (2, 5)], [(1, 7), (2, 8)]
    assert obeys(bc, "BC", inside(F, frozenset("BC"))) and obeys(bd, "BD", inside(F, frozenset("BD")))

    nine = set(random.Random(2).sample(list(product(range(4), range(5))), 9))
    while len({a for a, _ in nine}) < 4 or len({b for _, b in nine}) < 5:
        nine = set(random.Random(len(nine) + rnd.randint(0, 999)).sample(list(product(range(4), range(5))), 9))
    j = back(sorted(nine), "AB", P("A", "B"))
    out["sl-b1"] = [N(len(j)), N(len(j - nine))]
    F, parts = d.fds(SET, 'id: "sl-b2"')[0], parts_in(section(SET, 'id: "sl-b2"').split("answer:")[0])
    assert parts == P("BDE", "CE", "ACD") and [len(d.closure(p, F)) for p in parts] == fill("ABCDE", F, parts)
    out["sl-b2"] = [N(v) for v in fill("ABCDE", F, parts)]
    F, parts = d.fds(SET, 'id: "sl-b3"')[0], parts_in(section(SET, 'id: "sl-b3"').split("answer:")[0])
    assert parts == P("AE", "AC", "BDE") and len(F) == 4
    out["sl-b3"] = [N(len(spread(F, parts))), N(len(d.lost(F, parts)))]
    F, [(X, _)] = d.fds(SET, 'id: "sl-b4"')[:2]
    R = frozenset("ABCD")
    S = set(cut(F, R, X))
    assert S == set(P("BD", "ABC")) and all(in_bc(F, s) for s in S) and all(d.lost(F, s) for s in all_cuts(F, R))
    built = third(R, F)
    out["sl-b4"] = [N(len(S)), N(len(d.lost(F, S))), N(len(built)), N(len(d.lost(F, built)))]
    assert built == set(P("ABC", "BD", "CD")) and all(in_bc(F, s) for s in built)
    out["sl-b5"] = mc.letters(*ok)
    F = d.parse("AB -> C, C -> A")
    assert all_cuts(F, frozenset("ABC")) == {frozenset(P("AC", "BC"))} and d.lost(F, P("AC", "BC")) == [F[0]] and third("ABC", F) == {frozenset("ABC")} and not in_bc(F, frozenset("ABC"))
    F, *_, slimmed = d.fds(SET, 'id: "sl-b6"')
    built = third("ABCDE", F)
    out["sl-b6"] = [N(len(built)), N(sum("A" in p for p in built))]
    assert built == set(P("ABD", "BC", "DE", "AE")) and [frozenset(slimmed)] == d.minimal_covers(F)
    assert not d.lossless("ABCDE", F, P("ABD", "BC", "DE"))
    F, S = d.fds(SET, 'id: "sl-b7"')[0], options(SET, 'id: "sl-b7"')
    cols, rows = mc.tables(SET, 'id: "sl-b7"')["Now"]
    same = lambda rs, p: back(rs, cols, p) == {tuple(r) for r in rs}
    out["sl-b7"] = mc.letters(*[same(rows, p) and not d.lossless(cols, F, p) for p in S])
    more = rows + [[3, "x", "p", 8]]
    assert obeys(rows, cols, F) and obeys(more, cols, F) and same(rows, S[0]) and not same(rows, S[3]) and (1, "y", "p", 5) in back(rows, cols, S[3])
    assert same(more, S[0]) and not same(more, S[1]) and not same(more, S[2])
    t = mc.tables(SET, 'id: "sl-b8"')
    db = sqlite3.connect(":memory:")
    db.executescript("""PRAGMA foreign_keys = ON; CREATE TABLE Teacher (teacher TEXT PRIMARY KEY, instrument TEXT);
        CREATE TABLE Pupil (pupil TEXT, teacher TEXT REFERENCES Teacher(teacher), PRIMARY KEY (pupil, teacher));""")
    db.executemany("INSERT INTO Teacher VALUES (?, ?)", t["Teacher"][1])
    db.executemany("INSERT INTO Pupil VALUES (?, ?)", t["Pupil"][1])
    db.commit()
    tries, got = re.findall(r"\((\w+),\s+(\w+)\)", section(SET, 'id: "sl-b8"').split("<Tables>")[0]), 0
    assert len(tries) == 5
    for row in tries:
        try:
            db.execute("INSERT INTO Pupil VALUES (?, ?)", row)
            got += 1
        except sqlite3.IntegrityError:
            pass
    both = db.execute("SELECT COUNT(DISTINCT pupil) FROM (SELECT pupil, instrument FROM Pupil JOIN Teacher USING (teacher) GROUP BY 1, 2 HAVING COUNT(*) > 1)").fetchone()[0]
    out["sl-b8"] = [N(got), N(both)]

    four = d.fds(SET, 'id: "sl-c1"')[:4]
    assert all(frozenset().union(*(X | Y for X, Y in F)) == frozenset("ABCD") for F in four)
    out["sl-c1"] = mc.letters(*[not keeps_in_bc("ABCD", F) for F in four])
    for F, S in ((four[1], P("ABC", "BCD")), (four[2], P("ABD", "CD"))):
        assert all(in_bc(F, s) for s in S) and d.kept(F, S) and d.lossless("ABCD", F, S)
    F = d.fds(SET, 'id: "sl-c2"')[0]
    every = {frozenset([a, b]) for a in d.subsets("ABCDE", 2) for b in d.subsets("ABCDE", 2) if a | b == frozenset("ABCDE") and len(a & b) == 1}
    good = [s for s in every if d.lossless("ABCDE", F, s)]
    out["sl-c2"] = [N(len(good))]
    shared = [d.text(frozenset.intersection(*s)) for s in good]
    assert len(every) == 35 and shared.count("A") == 7 and shared.count("B") == 1
    # sl-c3: over all small splits and rules, the fewest rows whose join invents something, and how many rows it has then
    sizes, joins = set(), set()
    cells = list(product((0, 1), repeat=3))
    for F in ([], one, d.parse("AB -> C"), d.parse("C -> A")):
        for a, b in combinations(d.subsets("ABC", 1), 2):
            if a | b == frozenset("ABC") and not d.lossless("ABC", F, [a, b]):
                for k in (1, 2, 3):
                    hits = [len(back(w, "ABC", [a, b])) for w in combinations(cells, k) if obeys(w, "ABC", F) and back(w, "ABC", [a, b]) != set(w)]
                    if hits:
                        sizes.add(k)
                        joins |= set(hits)
                        break
    out["sl-c3"] = [N(*sizes), N(*joins)]
    assert back([(1, 0, 1), (2, 0, 2)], "ABC", P("AB", "BC")) == {(1, 0, 1), (2, 0, 2), (1, 0, 2), (2, 0, 1)}
    F, S = d.fds(SET, 'id: "sl-c4"')[0], options(SET, 'id: "sl-c4"')
    out["sl-c4"] = mc.letters(*[d.lossless("ABCD", F, p) for p in S])
    assert len(S) == 4 and all(not spread(F, p) for p in S) and d.keys("ABCD", F) == P("AC")
    pair = lambda a, b: d.closure(a & b, F) >= a or d.closure(a & b, F) >= b
    assert not any(pair(a, b) for a, b in combinations(S[0], 2)) and fill("ABCD", F, S[0])[0] == 4
    return out
