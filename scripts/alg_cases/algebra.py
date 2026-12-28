"""Answers for /learn/databases/relational-algebra. Tables and expressions are read from the page and evaluated (scripts/relational.py).
An equation "for any data" is tried on hundreds of random small tables."""
import random
import re
from itertools import product

import sympy as sp

import math_cases as mc
import relational as rel

N = sp.Integer
PAGE, SET = "src/app/learn/databases/relational-algebra/page.tsx", "src/content/databases/algebra.tsx"
rnd = random.Random(4)


def rows(text, tabs):
    return N(len(rel.algebra(text, tabs)[1]))


def named(e):
    "a relation as a set of {column: value}, so that the order of the columns doesn't count"
    return {frozenset((c, v) for (_, c), v in zip(e[0], row)) for row in e[1]}


def equal(text, worlds):
    "does 'left = right' hold in every world? An = inside [ ] belongs to a condition."
    sides = re.split(r" = (?![^\[]*\])", text)
    ok = True
    for w in worlds:
        try:
            got = [named(rel.algebra(s, w)) for s in sides]
        except NameError:
            return False
        ok &= all(g == got[0] for g in got)
    return ok


def world(sizes, **cols):
    return {t: (c, [list(v) for v in {tuple(rnd.randint(1, 3) for _ in c) for _ in range(rnd.randint(*sizes))}]) for t, c in cols.items()}


def kitchen_world():
    "random kitchens with keys and foreign keys intact"
    cooks = [[i, rnd.choice("abc"), rnd.choice(("Pune", "Goa"))] for i in range(1, rnd.randint(2, 5))]
    dishes = [[d, "t" + d, rnd.randint(4, 9)] for d in "spc"[:rnd.randint(1, 3)]]
    makes = [[c[0], d[0], rnd.randint(1, 5)] for c in cooks for d in dishes if rnd.random() < 0.5]
    return {"Cook": (["cook", "name", "town"], cooks), "Dish": (["dish", "title", "price"], dishes), "Makes": (["cook", "dish", "stars"], makes)}


def compute():
    out = {}
    K = mc.kitchen()
    e = mc.algs(PAGE, 'verify="4, 3"')
    out["a-w1"] = [rows(e[0], K), rows(e[1], K)]
    other = [x for x in e if x.startswith("Cook ⋈ σ")]                      # the check: select first
    assert len(other) == 1 and rel.algebra(other[0], K)[1] and rows(other[0], K) == out["a-w1"][0] and "Cook ⋈ Makes" in e
    fk = {"R": (["r", "s"], [[i, i % 20 if i < 85 else None] for i in range(100)]), "S": (["s", "c"], [[i, 0] for i in range(20)])}
    out["a-w2"] = [rows("R × S", fk), rows("R ⋈ S", fk), rows("R ⟕ S", fk)]
    pat = lambda n, m, f, g: rows("R ⋈ S", {"R": (["A", "B"], [[i, f(i)] for i in range(n)]), "S": (["B", "C"], [[g(j), j] for j in range(m)])})
    out["a-w3"] = [pat(10, 5, lambda i: 0, lambda j: 1), pat(10, 5, lambda i: 0, lambda j: 0), pat(10, 5, lambda i: 0, lambda j: j)]
    e = mc.algs(PAGE, 'verify="6, 2, 1"')[0]
    out["a-w4"] = [rows(e, K), rows(e.replace("B.town]", "B.town and A.cook ≠ B.cook]"), K), rows(e.replace("B.town]", "B.town and A.cook < B.cook]"), K)]
    # what the page says in passing
    assert rows("σ[town = 'Pune'](Cook)", K) == 2 and rows("π[town](Cook)", K) == 3 and rows("Cook ⋈ Makes", K) == 6
    assert (rows("Cook ⟕ σ[stars > 4](Makes)", K), rows("σ[stars > 4](Cook ⟕ Makes)", K)) == (4, 2)
    lab = {"Cook": (["cook", "name"], [[1, "Ana"], [2, "Ben"], [4, "Dia"]]), "Makes": (["cook", "dish"], [[1, "soup"], [1, "pasta"], [2, "soup"], [5, "curry"]])}
    assert [rows(f"Cook {s} Makes", lab) for s in "×⋈⟕⟖⟗"] == [12, 3, 4, 4, 5]
    W = [world((0, 5), R=["A", "B"], S=["B", "C"]) for _ in range(200)]
    KW = [kitchen_world() for _ in range(300)]
    assert equal("σ[price > 6](Makes ⋈ Dish) = Makes ⋈ σ[price > 6](Dish)", KW) and equal("π[A](π[A, B](R)) = π[A](R)", W)

    T = lambda k: mc.tables(SET, f'id: "ra-{k}"')
    E = lambda k: mc.algs(SET, f'id: "ra-{k}"', r"\n    solution: ")          # the question, not its solution
    out["ra-a1"] = [rows(x, T("a1")) for x in E("a1")]
    big = {"R": (["a", "b", "k"], [[i, 0, i] for i in range(6)]), "S": (["k", "x", "y", "z"], [[i, 0, 0, 0] for i in range(7)])}
    wide = lambda x: N(len(rel.algebra(x, big)[0]))
    out["ra-a2"] = [rows("R × S", big), wide("R × S"), wide("R ⋈ S")]

    def right(x, worlds, want):
        "the wanted answer in every world?"
        for w in worlds:
            try:
                got = rel.algebra(x, w)[1]
            except NameError:
                return False
            if got != want({k: v[1] for k, v in w.items()}):
                return False
        return True
    out["ra-a3"] = mc.letters(*[right(x, KW, lambda w: {(c[1],) for c in w["Cook"] if c[2] == "Pune"}) for x in E("a3")])
    out["ra-a4"] = mc.letters(*[equal(x, W) for x in E("a4")])
    out["ra-a5"] = [rows(x, T("a5")) for x in E("a5")]

    out["ra-b1"] = [rows(f"R {s} S", T("b1")) for s in "⋈⟕⟗"]
    out["ra-b2"] = [rows(x, T("b2")) for x in E("b2")]
    assert rows("R ⋈[A > B] S", T("b2")) == 3
    shop = {"Customer": (["c"], [[i] for i in range(80)]), "Orders": (["o", "c"], [[i, i % 68] for i in range(500)]), "Line": (["l", "o"], [[i, i % 500] for i in range(2000)])}
    # joined through indexes, since a million pairs would take too long
    order = dict(shop["Orders"][1])
    chain = sum(order[o] in range(80) for _, o in shop["Line"][1])
    out["ra-b3"] = [N(chain), rows("Customer ⟕ Orders", shop)]
    t = T("b4")
    out["ra-b4"] = [rows("Staff ⋈ Dept", t)]
    t["Dept"] = (["dept", "head", "floor"], t["Dept"][1])
    out["ra-b4"].append(rows("Staff ⋈ Dept", t))
    size = [pat(8, 3, f, g) for f, g in ((lambda i: 9, lambda j: 0), (lambda i: 0, lambda j: 0))]
    keyed = [pat(8, 3, lambda i, p=p: p[i], lambda j: j) for p in ([0] * 8, [0, 1, 2, 0, 1, 2, 0, 1], [5] * 8, [0, 5] * 4)]
    whole = [pat(8, 3, lambda i, p=p: p[i], lambda j: j) for p in ([rnd.randint(0, 2) for _ in range(8)] for _ in range(40))]
    out["ra-b5"] = mc.letters(size[0] == 0, size[1] == 24, max(keyed) <= 3, all(v == 8 for v in whole))
    x = E("b6")[0]
    out["ra-b6"] = [rows(x, T("b6")), rows(x.replace("G.from]", "G.from and F.from ≠ G.to]"), T("b6"))]

    def pune(w):
        t = {d[0]: d[1] for d in w["Dish"]}
        home = {c[0]: c[2] for c in w["Cook"]}
        return {(t[d],) for c, d, s in w["Makes"] if home[c] == "Pune" and s == 5}
    out["ra-b7"] = mc.letters(*[right(x, KW, pune) for x in E("b7")])
    out["ra-b8"] = mc.letters(*[equal(x, KW) for x in E("b8")])

    parts = [p for p in product(range(1, 7), repeat=3) if sum(p) == 6]
    sizes = {sum(a * b for a, b in zip(p, q)) for p in parts for q in parts}
    out["ra-c1"] = [N(max(sizes)), N(min(sizes))]
    t = T("c2")
    t["R"] = (["A", "B"], [[i, "x"] for i in range(3)] + [[i, "y"] for i in range(2)])
    t["T"] = (["C", "D"], [["p", i] for i in range(4)] + [["q", 0]])
    out["ra-c2"] = [rows(E("c2")[0], t)]
    both = {"R": (["A", "B"], [[i, i] for i in range(12)]), "S": (["A", "B"], [[i, i] for i in range(7, 16)])}
    assert rows("R ⋈ S", both) == 5
    out["ra-c3"] = [rows("R ⟗ S", both)]
    twenty = {"Dish": (["dish", "price"], [[i, 3 * i] for i in range(20)])}
    x = E("c4")[0]
    out["ra-c4"] = [rows(x, twenty), rows(f"π[A.dish]({x})", twenty)]
    return out
