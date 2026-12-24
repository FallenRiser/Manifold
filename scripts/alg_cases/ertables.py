"""Answers for /learn/databases/from-diagram-to-tables. A diagram is entities plus relationships. The fewest tables are found by
starting with one table for everything and merging as long as two tables have the same key and no blank appears."""
import sympy as sp

import math_cases as mc

N = sp.Integer


class Diagram:
    """entities: name -> number of key attributes. links: (a, b, kind, a total, b total, attributes) with kind "1:1", "1:N", "M:N";
    in "1:N" the b side is the many side. multi: owners of a multivalued attribute."""

    def __init__(self, entities, links, multi=(), weak=()):
        self.keys, self.links, self.multi, self.weak = dict(entities), links, list(multi), dict(weak)

    def fewest(self, blanks):
        """(tables, foreign keys). Tables are groups of parts; a relationship joins the group of a side whose key it shares."""
        group = {e: {e} for e in self.keys}
        tables, fks = len(self.keys), len(self.weak)
        for a, b, kind, ta, tb, *_ in self.links:
            if kind == "M:N":
                tables, fks = tables + 1, fks + 2
            elif kind == "1:N":
                if tb or blanks:
                    fks += 1
                else:
                    tables, fks = tables + 1, fks + 2
            elif ta and tb or blanks and (ta or tb):
                group[a] |= group[b]
                tables -= 1
            elif ta or tb or blanks:
                fks += 1
            else:
                tables, fks = tables + 1, fks + 2
        return tables + len(self.multi), fks + len(self.multi)


def real(kind, ta, tb):
    """The same question answered from data, for one relationship between A and B: which merges of the tables A, B and R keep every
    fact once? Returns the fewest tables without and with blanks."""
    # a small world that uses every freedom the labels give
    if kind == "M:N":
        R = {(0, 0), (0, 1), (1, 0)}
    elif kind == "1:N":
        R = {(0, 0), (0, 1), (1, 2)}
    else:
        R = {(0, 0), (1, 1)}
    A = {a for a, _ in R} | (set() if ta else {8})
    B = {b for _, b in R} | (set() if tb else {9})
    best = {}
    for blanks in (False, True):
        ways = []
        for parts in ([["A"], ["B"], ["R"]], [["A", "R"], ["B"]], [["A"], ["B", "R"]], [["A", "B", "R"]]):
            ok = True
            for p in parts:
                if p == ["A", "R"]:
                    rows = [(a, [b for x, b in R if x == a]) for a in A]
                elif p == ["B", "R"]:
                    rows = [(b, [a for a, x in R if x == b]) for b in B]
                elif p == ["A", "B", "R"]:
                    rows = [(a, [b for x, b in R if x == a]) for a in A] + [(b, [a for a, x in R if x == b]) for b in B]
                    left, right = [r for r in rows[:len(A)] if not r[1]], [r for r in rows[len(A):] if not r[1]]
                    ok &= not (left and right)              # someone alone on both sides: no key is always filled
                else:
                    continue
                ok &= all(len(m) <= 1 for _, m in rows)     # more than one partner repeats the row
                ok &= blanks or all(m for _, m in rows)
            if ok:
                ways.append(len(parts))
        best[blanks] = min(ways)
    return best[False], best[True]


def compute():
    out = {}
    lib = Diagram({"Book": 1, "Author": 1, "Member": 1}, [("Book", "Author", "M:N", 0, 0), ("Member", "Book", "1:N", 0, 0)], multi=["Member"])
    out["e-w1"] = [N(v) for v in lib.fewest(True)]
    emp, cars = range(100), {c: c for c in range(20)}
    out["e-w2"] = [N(sum(e not in cars.values() for e in emp)), N(sum(c not in cars for c in range(20)))]
    out["e-w3"] = [N(real("1:1", 1, 1)[0]), N(real("1:1", 1, 0)[0]), N(real("1:1", 0, 0)[0])]
    # the summary table on the page, both columns, from data and from the diagram rule
    page = {("M:N", 0, 0): (3, 3), ("1:N", 0, 1): (2, 2), ("1:N", 0, 0): (3, 2), ("1:1", 1, 1): (1, 1), ("1:1", 1, 0): (2, 1), ("1:1", 0, 0): (3, 2)}
    for (kind, ta, tb), want in page.items():
        assert real(kind, ta, tb) == want, (kind, ta, tb, real(kind, ta, tb))
        assert tuple(Diagram({"A": 1, "B": 1}, [("A", "B", kind, ta, tb)]).fewest(b)[0] for b in (False, True)) == want
    boxes = {"Person": ["id", "name"], "Student": ["course"], "Teacher": ["salary"]}
    out["e-w4"] = [N(len(boxes)), N(len(boxes) - 1), N(1)]

    two = Diagram({"S": 1, "C": 1}, [("S", "C", "M:N", 0, 0)])
    out["tb-a1"] = [N(two.fewest(True)[0]), N(2)]
    R = {("e1", "d1"), ("e2", "d1"), ("e3", "d2")}          # works in
    once = lambda i: len({r[i] for r in R}) == len(R)
    out["tb-a2"] = mc.letters(once(0), once(1), once(0) and once(1), False)
    kinds = {"id": "key", "first": "part", "last": "part", "name": "whole", "age": "derived", "phone": "multi"}
    out["tb-a3"] = [N(sum(k in ("key", "part") for k in kinds.values())), N(1 + sum(k == "multi" for k in kinds.values()))]
    out["tb-a4"] = [N(len(["building", "number", "size"])), N(1 + 1)]
    out["tb-a5"] = mc.letters(real("M:N", 0, 0) == (3, 3), True, False, True)

    shop = Diagram({"Customer": 1, "Order": 1, "Product": 1}, [("Customer", "Order", "1:N", 0, 1), ("Order", "Product", "M:N", 0, 0)])
    out["tb-b1"] = [N(v) for v in shop.fewest(False)]
    # one set with itself: the relationship is priced the same, and both ends are one table
    out["tb-b2"] = [N(Diagram({"P": 1, "P2": 1}, [("P", "P2", k, 0, 0)]).fewest(True)[0] - 1) for k in ("1:N", "M:N")]
    attrs = ["grade", "year"]
    out["tb-b3"] = [N(2 + len(attrs)), N(1 + len(attrs))]
    persons, passports = ["a", "b", "c"], {"P1": "a"}
    out["tb-b4"] = mc.letters(all(passports.values()), all(p in passports.values() for p in persons), all(p in passports.values() for p in persons), True)
    out["tb-b5"] = [N(sum((0 if car else 2) + (3 if car else 0) for car in [1] * 60 + [0] * 40))]
    S, T = {1: ("Ana", "maths"), 2: ("Ben", "art")}, {2: ("Ben", 900)}      # person 3, Cem, is neither
    out["tb-b6"] = mc.letters(3 not in S and 3 not in T, bool(set(S) & set(T)), set(S) != {1, 2} | set(T) or not set(T) >= set(S), any(None in v for v in S.values()))
    free = [(s, p, j) for s in range(2) for p in range(2) for j in range(2)]
    one = [((p + j) % 2, p, j) for p in range(2) for j in range(2)]
    from itertools import combinations
    key = lambda rows: next(k for k in (1, 2, 3) if any(len({tuple(r[i] for i in c) for r in rows}) == len(rows) for c in combinations(range(3), k)))
    many = one + [(s, p, 2) for s, p in ((0, 0), (0, 1))] + [(1, 2, 0), (1, 2, 1), (1, 2, 2), (0, 3, 0), (0, 3, 1), (0, 3, 2)]
    many = sorted(set(many))
    assert len({r[1:] for r in many}) == len(many)
    out["tb-b7"] = [N(key(free)), N(key(many))]
    dept = {e: e % 50 for e in range(900)}
    out["tb-b8"] = [N(sum(e not in dept for e in range(1000))), N(len(dept))]

    c1 = Diagram(dict.fromkeys("ABCD", 1), [("A", "B", "1:1", 1, 1), ("B", "C", "1:N", 0, 1), ("C", "D", "M:N", 0, 0)])
    out["tb-c1"] = [N(c1.fewest(False)[0])]
    E = [f"E{i}" for i in range(10)]
    c2 = Diagram(dict.fromkeys(E, 1), [(E[i], E[i + 1], "M:N" if i < 4 else "1:N", 0, 1) for i in range(9)])
    out["tb-c2"] = [N(v) for v in c2.fewest(False)]
    # a state of the four tables that obeys every rule stated, and has a project nobody works on
    empl, proj, works = {1: "x", 2: "x"}, {"p": 1, "q": 2}, {(1, "p"), (2, "p")}
    legal = all(empl.values()) and len(set(proj.values())) == len(proj) and all(e in empl and p in proj for e, p in works)
    out["tb-c3"] = mc.letters(legal, legal, legal, not legal or {p for _, p in works} == set(proj))
    sizes = [1]
    for _ in range(3):
        sizes.append(sizes[-1] + 1)
    out["tb-c4"] = [N(sizes[-1]), N(sum(sizes))]
    return out
