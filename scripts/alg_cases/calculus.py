"""Answers for /learn/databases/tuple-calculus. The queries are read from the page and evaluated row by row (scripts/relational.py),
and compared with plain Python on random data."""
import importlib.util
import pathlib
from itertools import product

import sympy as sp

import math_cases as mc
import relational as rel

_s = importlib.util.spec_from_file_location("alg_algebra_shared", pathlib.Path(__file__).with_name("algebra.py"))
A = importlib.util.module_from_spec(_s)
_s.loader.exec_module(A)

N = sp.Integer
PAGE, SET = "src/app/learn/databases/tuple-calculus/page.tsx", "src/content/databases/calculus.tsx"
size = lambda q, t: N(len(rel.calculus(q, t)))


def compute():
    out = {}
    K = mc.kitchen()
    T = lambda k: mc.tables(SET, f'id: "tc-{k}"')
    E = lambda k: mc.algs(SET, f'id: "tc-{k}"')
    out["c-w1"] = [size(q, K) for q in mc.algs(PAGE, 'verify="3, 2"')[:2]]
    out["c-w2"] = [N(next(iter(rel.calculus(q, K)))[0]) for q in mc.algs(PAGE, 'verify="9, 4"')[:2]]
    t = mc.tables(PAGE, 'verify="1, 0"')
    people, films = [v[0] for v in t["Person"][1]], [v[0] for v in t["Film"][1]]
    likes = {tuple(v) for v in t["Likes"][1]}
    out["c-w3"] = [N(all(any((p, f) in likes for f in films) for p in people)), N(any(all((p, f) in likes for p in people) for f in films))]
    q = mc.algs(PAGE, 'verify="8, 4"')[0]
    out["c-w4"] = [size(q[:q.index(" ∧ ¬∃m")] + " }", K), size(q, K)]
    # examples in the text, and the table that pairs algebra with calculus
    page = mc.algs(PAGE, "Describe the rows you want", stop="zzzz")
    text = {q: rel.calculus(q, K) for q in page if q.startswith("{ c") and "Cook" in q}
    assert text["{ c.name | c ∈ Cook ∧ ∀d ∈ Dish (∃m ∈ Makes (m.cook = c.cook ∧ m.dish = d.dish)) }"] == set()
    W = [A.world((0, 6), R=["A", "B"], S=["A", "B"]) for _ in range(150)]
    pairs = [(a, b) for a, b in zip(page, page[1:]) if a[0] in "σπR" and b[0] == "{" and "∈ R" in b]
    assert len(pairs) == 5
    for a, b in pairs:
        rename = b.replace("t ∈ R ∨ t ∈ S", "t ∈ R")          # a union has no single table to run over, so it is taken apart
        for w in W:
            want = rel.algebra(a, w)[1]
            got = rel.calculus(b, w) if rename == b else rel.calculus("{ t | t ∈ R }", w) | rel.calculus("{ t | t ∈ S }", w)
            assert got == want, (a, b)

    out["tc-a1"] = [size(q, T("a1")) for q in E("a1")[:2]]
    KW = [A.kitchen_world() for _ in range(300)]
    cheap = lambda w: {(d[1],) for d in w["Dish"][1] if d[2] < 7}
    out["tc-a2"] = mc.letters(*[all(rel.calculus(q, w) == cheap(w) for w in KW) for q in E("a2")[:4]])
    out["tc-a3"] = mc.letters(*[(not p) or q for p, q in ((0, 0), (0, 1), (1, 0), (1, 1))])
    out["tc-a4"] = [size(E("a4")[0], T("a4"))]
    f = E("a5")[0]
    names = {w.split(".")[0] for w in rel.tokens(f) if "." in w} | {"c"}
    bound = {rel.tokens(f)[i + 1] for i, w in enumerate(rel.tokens(f)) if w in "∃∀"}
    free = names - bound
    out["tc-a5"] = mc.letters("c" in free, "m" in free, "d" in free, free == {"c"})

    out["tc-b1"] = [size(q, T("b1")) for q in E("b1")[:2]]
    good = lambda w: {(c[0],) for c in w["Cook"][1] if not any(m[0] == c[0] and m[2] < 3 for m in w["Makes"][1])}
    out["tc-b2"] = mc.letters(*[all(rel.calculus("{ c.cook | c ∈ Cook ∧ " + q + " }", w) == good(w) for w in KW) for q in E("b2")[:4]])
    out["tc-b3"] = [size(q, T("b3")) for q in E("b3")[:2]]
    # safe: a row from nowhere must never pass
    alien = {"A": 99, "B": 99}
    form = [lambda t, R, S: t not in R, lambda t, R, S: t in R and t not in S, lambda t, R, S: t in R or t["A"] > 5, lambda t, R, S: t in R or t in S]
    data = [[dict(zip(w[k][0], v)) for v in w[k][1]] for w in W for k in "RS"]
    out["tc-b4"] = mc.letters(*[not any(g(alien, data[i], data[i + 1]) for i in range(0, len(data), 2)) for g in form])
    out["tc-b5"] = [size(E("b5")[0], T("b5"))]
    q = E("b6")[0]
    out["tc-b6"] = [size(q, T("b6")), size(q.replace("u.points > ", "u.points ≥ "), T("b6"))]
    e = E("b7")
    out["tc-b7"] = mc.letters(*[all(rel.algebra(x, w)[1] == rel.calculus(e[0], w) for w in KW) for x in e[1:5]])
    assert [sorted(v for v, in rel.algebra(x, K)[1]) for x in e[1:5]] == [["Ana", "Cem"], ["Ana", "Cem"], ["Cem", "Dia"], ["Ana", "Ben", "Cem", "Dia"]]
    t = T("b8")
    out["tc-b8"] = [size(E("b8")[0], t), size(E("b8")[0], {**t, "Skill": (["skill"], [])})]

    out["tc-c1"] = [size(E("c1")[0], T("c1"))]
    ok = [True] * 4
    for bits in product((0, 1), repeat=9):                    # every condition on 3 by 3 values
        P = lambda x, y: bits[3 * x + y]
        ea, ae = any(all(P(x, y) for y in range(3)) for x in range(3)), all(any(P(x, y) for x in range(3)) for y in range(3))
        ok[0] &= not ea or ae
        ok[1] &= not ae or ea
        p, q = bits[:3], bits[3:6]
        ok[2] &= all(a and b for a, b in zip(p, q)) == (all(p) and all(q))
        ok[3] &= any(a and b for a, b in zip(p, q)) == (any(p) and any(q))
    out["tc-c2"] = mc.letters(*ok)
    t = T("c3")
    won = {v for v, in rel.calculus(E("c3")[0], t)}
    pts = {p for n, p in t["Score"][1] if n in won}
    assert len(pts) == 1
    out["tc-c3"] = [N(pts.pop()), N(len(won))]
    handed = {s: ([1, 0] if s < 15 else [1]) if s < 25 else [] for s in range(40)}                  # 1 on time, 0 late
    fine = sum(all(v) for v in handed.values())
    out["tc-c4"] = [N(fine), N(40 - fine)]
    return out
