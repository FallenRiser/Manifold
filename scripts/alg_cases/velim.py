"""Answers for search-and-reasoning/variable-elimination. Tables are read from the page as drawn. Every table that a problem asks about is
built (scripts/bayesnet.py), rows are counted, and every chance is compared with the sum over all worlds."""
import re
from fractions import Fraction as F
from itertools import permutations, product

import sympy as sp

import bayesnet as B
import math_cases as mc

MOD, PAGE = "src/content/search/summingOut.tsx", "src/app/learn/search-and-reasoning/variable-elimination/page.tsx"
q, P, on = mc.q, B.P, B.on
rows = lambda f: [q(f.table[w]) for w in product((1, 0), repeat=len(f.names))]


def order_as(f, names):
    i = [f.names.index(n) for n in names]
    return B.Factor(names, {tuple(w[j] for j in i): p for w, p in f.table.items()})


def answer(net, want, seen, order):
    "by elimination, checked against the sum over all worlds"
    f, log = B.eliminate(B.factors(net, seen), order)
    f = order_as(f, [want])
    p = f.table[(1,)] / sum(f.table.values())
    assert p == P(net, {want: 1}, seen) and sum(f.table.values()) == P(net, seen)
    return p, log


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    chain = B.nets(PAGE, "Add up as early as you can")[1]
    assert answer(chain, "C", {}, "AB")[0] == F(".26") and P(chain, on("B")) == F(".4")
    t = B.tables(PAGE, "Two things you can do with tables")
    assert (t["f"] * t["g"]).table == t["h"].table and rows(t["h"].drop("B")) == [20, 55]
    road = B.nets(PAGE, "The recipe")[0]
    small = {v: road[v] for v in "RWJL"}
    fs = B.factors(small, on("L"))
    g, _ = B.eliminate(fs, "W")
    assert P(small, on("J"), on("R")) == F(".66") and P(small, on("J"), on("~R")) == F(".14")
    one = [f for f in fs if f.names != ("R",)]
    assert rows(order_as(B.eliminate(one, "WJ")[0], ["R"])) == [q(F(".562")), q(F(".198"))]
    p, _ = answer(small, "R", on("L"), "WJ")
    assert p == P(road, on("R"), on("L")) and round(float(p), 3) == .549 and F(".3") * F(".562") == F(".1686") and F(".7") * F(".198") == F(".1386")
    lab = (mc.ROOT / "src/components/labs/SumOutLab.tsx").read_text(encoding="utf-8")
    nets = {k: (B.parse(n), a) for k, n, a in re.findall(r'"([a-z ]+)": \{ net: "([^"]+)", rows: "[^"]+", ask: "(\w)"', lab)}
    assert len(nets) == 3
    big = {k: {o: max(B.sizes(B.scopes(n), o)) for o in permutations([v for v in n if v != a])} for k, (n, a) in nets.items()}
    flu = big["four patients"]
    assert min(flu.values()) == 4 and all(v == 32 for o, v in flu.items() if o[0] == "F") and all(v == 4 for o, v in flu.items() if o[-1] == "F")
    assert min(big["two rows"].values()) == 8 and max(big["two rows"].values()) >= 16 and min(big["a chain"].values()) == 4
    assert 2 ** 29 > 500e6 and 29 * 4 == 116                         # the introduction: 30 things in a row

    # --- worked examples ---
    t = B.tables(PAGE, "n={1}")
    h = (t["f"] * t["g"]).drop("B")
    out["v-w1"] = rows(order_as(h, "AC"))
    seen = on("L ~U")
    fs = [f for f in B.factors(road, seen) if f.names != ("W",)]
    w = order_as(B.eliminate(fs, "RJ")[0], ["W"])
    out["v-w2"] = rows(w) + [q(P(road, on("W"), seen))]
    assert F(".2") * w.table[(1,)] == F(".05478") and P(road, seen) == F(".12774")
    n = B.nets(PAGE, "n={3}")[0]
    s = B.scopes(n)
    out["v-w3"] = [q(B.sizes(s, "A")[0]), q(B.sizes(s, "B")[0]), q(sum(B.sizes(s, "ABC")))]
    k, m = 50, 100
    letters = [chr(200 + i) for i in range(m)]
    s = [{letters[0]}] + [{a, b} for a, b in zip(letters, letters[1:])]
    size = B.sizes(s, letters[:-1], k)
    assert len(set(size)) == 1
    out["v-w4"] = [q(size[0]), q(sum(size)), q(B.sizes(s, [letters[50]], k)[0])]
    assert len(str(50 ** 99)) == 169

    # --- band 1 ---
    T, N = (lambda i: B.tables(MOD, f'id: "ve-{i}"')), (lambda i: B.nets(MOD, f'id: "ve-{i}"'))
    t = T("a1")
    out["ve-a1"] = rows((t["f"] * t["g"]).drop("B"))
    s = B.sizes(["AB", "BCD", "DE", "BF"], "B")[0]
    out["ve-a2"] = [q(s), q(s // 2)]
    import random
    rnd = random.Random(3)
    n = N("a3")[0]
    full = B.fill(n, rnd)

    def matters(v, want, seen):                                      # does the answer change if v's table does?
        return P(full, want, seen) != P({**full, v: B.fill(n, rnd)[v]}, want, seen)
    out["ve-a3"] = mc.letters(*(not matters(v, on("B"), on("E")) for v in "ADFG"))
    n = N("a4")[0]
    out["ve-a4"] = [q(P(n, on("B"))), q(answer(n, "C", {}, "AB")[0])]
    flu_net = nets["four patients"][0]
    many = {answer(B.fill(flu_net, random.Random(1)), "A", {}, o)[0] for o in permutations("FBCD")}
    out["ve-a5"] = mc.letters(True, len(many) > 1, sum(t["f"].table.values()) != 1, len(set(flu.values())) > 1)

    # --- band 2 ---
    n = N("b1")[0]
    f, _ = B.eliminate([f for f in B.factors(n, on("C")) if f.names != ("A",)], "B")
    out["ve-b1"] = rows(f) + [q(answer(n, "A", on("C"), "B")[0])]
    six = ["F"] + [{"F", x} for x in "ABCDEG"] + list("ABCDEG")
    out["ve-b2"] = [q(B.sizes(six, "FBCDEG")[0]), q(sum(B.sizes(six, "BCDEGF")))]
    ring = B.sizes(["AB", "BC", "CD", "DA"], "ABC", 3)
    out["ve-b3"] = [q(ring[0]), q(sum(ring))]
    n = N("b4")[0]
    t = (mc.ROOT / MOD).read_text(encoding="utf-8")
    part = t[t.index('id: "ve-b4"'):t.index('id: "ve-b5"')]
    says = [re.findall(r"<M>(\w)</M>", o) for o in re.findall(r"<>((?:<M>\w</M>(?:, )?){4})</>", part)]
    assert len(says) == 4
    out["ve-b4"] = mc.letters(*(max(B.sizes(B.scopes(n), o)) <= 4 for o in says))
    out["ve-b5"] = [q(len(list(product((0, 1), repeat=5))) * 5), q(sum(2 * 2 for _ in range(4)) + 2)]
    n = N("b6")[0]
    f, _ = B.eliminate([f for f in B.factors(n, on("T")) if f.names != ("X",)], "YZ")
    out["ve-b6"] = rows(f) + [q(answer(n, "X", on("T"), "YZ")[0])]
    assert round(float(P(n, on("X"), on("Z"))), 2) == .78
    n = N("b7")[0]
    out["ve-b7"] = [q(B.sizes(B.scopes(n), v)[0]) for v in "ACD"]
    n = B.fill(N("b7")[0], rnd)
    fs, fixed = B.factors(n), B.factors(n, on("E"))
    leaf = next(f for f in fs if f.names[0] == "F")
    last = B.eliminate(B.factors(n, on("E ~B")), "ACDF")[0]
    out["ve-b8"] = mc.letters(all(len(a.table) <= len(b.table) for a, b in zip(fixed, fs)), False, set(leaf.drop("F").table.values()) == {1}, sum(last.table.values()) == P(n, on("E ~B")))

    # --- band 3 ---
    x = [chr(300 + i) for i in range(20)]
    out["ve-c1"] = [q(max(B.sizes([{"F"}, {"F", x[0]}], "F"))), q(max(B.sizes([{"F"}] + [{"F", x[0]}] + [{"F"}] * 19, "F")))]
    assert B.sizes([{"F"}] + [{"F", v} for v in x], "F")[0] == 2 ** 21
    p, r = [chr(400 + i) for i in range(10)], [chr(500 + i) for i in range(10)]
    s = [{p[0]}] + [{a, b} for a, b in zip(p, p[1:])] + [{p[0], r[0]}] + [{r[i], r[i - 1], p[i]} for i in range(1, 10)]
    order = [v for i in range(10) for v in (p[i], r[i])][:-1]
    size = B.sizes(s, order)
    out["ve-c2"] = [q(max(size)), q(sum(size))]
    M = sp.Matrix([[sp.Rational(9, 10), sp.Rational(1, 10)], [sp.Rational(3, 10), sp.Rational(7, 10)]])
    v = sp.Matrix([[sp.Rational(1, 4), sp.Rational(3, 4)]])
    assert set(M.eigenvals()) == {1, sp.Rational(3, 5)}
    long = (v * M ** 400)[0]
    out["ve-c3"] = [(v * M ** 4)[0], sp.Rational(3, 4)]
    assert abs(long - sp.Rational(3, 4)) < sp.Rational(1, 10 ** 50)
    c = "ABCDEFGHIJ"
    fam = [set(c) | {"Z"}] + [{a} for a in c]
    first = {B.sizes([f - {"Z"} for f in fam], a)[0] for a in c[1:]}
    assert len(first) == 1
    out["ve-c4"] = [q(2 ** len(fam[0])), q(first.pop())]
    return out
