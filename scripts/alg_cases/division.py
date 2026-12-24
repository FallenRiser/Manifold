"""Answers for /learn/databases/sets-and-division. Tables and expressions are read from the page and evaluated (scripts/relational.py).
"Every" is checked against its definition on random data, not against the four-step formula."""
import importlib.util
import pathlib

import sympy as sp

import math_cases as mc
import relational as rel

_s = importlib.util.spec_from_file_location("alg_algebra_shared", pathlib.Path(__file__).with_name("algebra.py"))
A = importlib.util.module_from_spec(_s)
_s.loader.exec_module(A)

N = sp.Integer
PAGE, SET = "src/app/learn/databases/sets-and-division/page.tsx", "src/content/databases/division.tsx"
rows, equal = A.rows, A.equal


def right(x, worlds, want):
    for w in worlds:
        try:
            got = rel.algebra(x, w)[1]
        except (NameError, TypeError):
            return False
        if got != want({k: v[1] for k, v in w.items()}):
            return False
    return True


def every(w, test=lambda d: True):
    "cooks in Makes who make every dish that passes the test"
    need = {d[0] for d in w["Dish"] if test(d)}
    return {(c,) for c in {m[0] for m in w["Makes"]} if need <= {m[1] for m in w["Makes"] if m[0] == c}}


def compute():
    out = {}
    K = mc.kitchen()
    T = lambda k: mc.tables(SET, f'id: "rd-{k}"')
    E = lambda k: mc.algs(SET, f'id: "rd-{k}"')
    out["d-w1"] = [rows(x, K) for x in mc.algs(PAGE, 'verify="2, 3"')[:2]]
    t = mc.tables(PAGE, 'verify="6, 1, 2"')
    out["d-w2"] = [rows("π[X](R) × S", t), rows("(π[X](R) × S) − R", t), rows("R ÷ S", t)]
    assert rel.algebra("R ÷ S", t)[1] == rel.algebra("π[X](R) − π[X]((π[X](R) × S) − R)", t)[1]
    x = mc.algs(PAGE, 'verify="3, 9"')[0]
    left, lost = x.split(" − ")
    out["d-w3"] = [rows(lost, K), N(next(iter(rel.algebra(x, K)[1]))[0])]
    two = "π[A.cook](ρ[A](Makes) ⋈[A.cook = B.cook and A.dish ≠ B.dish] ρ[B](Makes))"
    assert two in (mc.ROOT / PAGE).read_text(encoding="utf-8")
    out["d-w4"] = [rows(two, K), rows(f"π[cook](Cook) − {two}", K), rows(f"π[cook](Makes) − {two}", K)]
    # the formula against the definition, and what the proof says about it
    W = [A.world((0, 7), R=["X", "Y"], S=["Y"]) for _ in range(300)]
    KW = [A.kitchen_world() for _ in range(300)]
    assert equal("R ÷ S = π[X](R) − π[X]((π[X](R) × S) − R)", W) and equal("R ∩ R = R − (R − R)", W)

    both = {"R": (["a"], [[i] for i in range(7)]), "S": (["a"], [[i] for i in range(4, 9)])}
    assert rows("R ∩ S", both) == 3
    out["rd-a1"] = [rows(f"R {s} S", both) for s in "∪∩−"]

    def fine(x):
        try:
            return rel.algebra(x, K) is not None
        except TypeError:
            return False
    out["rd-a2"] = mc.letters(*[fine(x) for x in E("a2")])
    out["rd-a3"] = [rows(E("a3")[0], T("a3"))]
    out["rd-a4"] = mc.letters(*[right(x, KW, lambda w: {(d[0],) for d in w["Dish"]} - {(m[1],) for m in w["Makes"]}) for x in E("a4")[:4]])
    g = rel.algebra(E("a5")[0], T("a5"))[1]
    out["rd-a5"] = [N(len(g)), N(max(v for _, v in g))]

    t = T("b1")
    out["rd-b1"] = [rows("π[name](Plays) − π[name](σ[game = 'chess'](Plays))", t), rows(E("b1")[0], t)]
    same = [A.world((0, 6), R=["a", "b"], S=["a", "b"]) for _ in range(200)]
    out["rd-b2"] = mc.letters(*[equal(f"{x} = R ∩ S", same) for x in E("b2")[1:5]])
    t = T("b3")
    out["rd-b3"] = [rows("R ÷ S", {**t, "S": (["Y"], [[i] for i in range(1, n + 1)])}) for n in (2, 3)]
    W1 = [w for w in W if w["S"][1]]
    div = lambda w: rel.algebra("R ÷ S", w)[1]
    grown = lambda w: {**w, "S": (["Y"], w["S"][1] + [[4]])}
    part = lambda w: rel.algebra("(R ÷ S) × S", w)[1] <= rel.algebra("R", w)[1]
    more = any(len([1 for x, _ in w["R"][1] if x == v]) > len(w["S"][1]) for w in W1 for (v,) in div(w))
    TW = [A.world((1, 4), T=["X"], S=["Y"]) for _ in range(100)]
    out["rd-b4"] = mc.letters(all(div(grown(w)) <= div(w) for w in W1), all(part(w) for w in W1), not more, equal(E("b4")[2], TW))
    t = T("b5")
    x = E("b5")[0]
    out["rd-b5"] = [rows(x, t), rows(f"π[person](Phone) − {x}", t)]
    t = T("b6")
    x = E("b6")[0]
    out["rd-b6"] = [rows(x, t), rows(f"π[team](Score) − {x}", t)]
    size = lambda f: rows("R ÷ S", {"R": (["student", "course"], [f(i) for i in range(40)]), "S": (["course"], [[0], [1], [2]])})
    out["rd-b7"] = [size(lambda i: [i // 3, i % 3]), size(lambda i: [i, 0])]
    cheap = [w for w in KW if any(d[2] < 7 for d in w["Dish"][1])]
    out["rd-b8"] = mc.letters(*[right(x, cheap, lambda w: every(w, lambda d: d[2] < 7)) for x in E("b8")[:4]])

    t = T("c1")
    kinds = "π[kind](Reads)"
    out["rd-c1"] = [rows("π[name](Reads) − π[name](σ[kind ≠ 'crime'](Reads))", t), rows("π[name](σ[kind = 'crime'](Reads))", t), rows(f"Reads ÷ {kinds}", t)]
    best = 0
    for miss in ([0] * 6, [0, 1, 2, 3, 4, 0], [0, 0, 1, 1, 2, 2]):
        w = {"M": (["c", "d"], [[c, d] for c in range(6) for d in range(5) if d != miss[c]])}
        w["All"] = (["d"], [[d] for d in range(5)])
        lost, full = rows("(π[c](M) × All) − M", w), rows("M ÷ All", w)
        assert (lost, full) == (6, 0)
        best = max([best] + [rows("M ÷ Some", {**w, "Some": (["d"], [[d] for d in range(5) if d != skip])}) for skip in range(5)])
    out["rd-c2"] = [lost, full, best]
    both = {"R": (["a"], [[i] for i in range(15)]), "S": (["a"], [[i] for i in range(8, 20)])}
    assert rows("R ∪ S", both) == 20
    out["rd-c3"] = [rows("R ∩ S", both), rows(E("c3")[2], both)]
    three = [w for w in KW if len(w["Dish"][1]) == 3]
    assert len(three) > 50
    out["rd-c4"] = mc.letters(*[right(x, three, every) for x in E("c4")[:4]])
    return out
