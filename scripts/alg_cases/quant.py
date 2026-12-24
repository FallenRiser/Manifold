"""Answers for search-and-reasoning/quantifiers. Every formula is read from the page (scripts/logic.py) and tried in all small worlds.
What the page says about unification is checked by trying every way to fill the variables with small terms."""
import re
from itertools import product

import logic as L
import math_cases as mc

MOD, PAGE = "src/content/search/quantifiers.tsx", "src/app/learn/search-and-reasoning/quantifiers/page.tsx"
q = mc.q
VARS = set("xyz")


def grids(n):
    cells = list(product(range(n), repeat=2))
    for w in range(2 ** len(cells)):
        yield {c for i, c in enumerate(cells) if w >> i & 1}


def fill(t, env):
    return env.get(t, t) if isinstance(t, str) else (t[0], tuple(fill(a, env) for a in t[1]))


def variables(t):
    return ({t} & VARS) if isinstance(t, str) else set().union(set(), *map(variables, t[1]))


def ground(names, funcs, depth):
    out = set(names)
    for _ in range(depth):
        out |= {(f, (t,)) for f in funcs for t in out}
    return sorted(out, key=str)


def unifiable(a, b, names, funcs, depth=3):
    "all fillings of the variables by terms up to this depth that make both sides equal"
    vs = sorted(variables(a) | variables(b))
    return [env for w in product(ground(names, funcs, depth), repeat=len(vs)) if fill(a, env := dict(zip(vs, w))) == fill(b, env)]


def steps(cs):
    "the smallest number of resolution steps to the empty clause, by breadth-first search over sets of clauses"
    level, n = {frozenset(map(frozenset, cs))}, 0
    while True:
        if any(frozenset() in s for s in level):
            return n
        level = {s | {r} for s in level for a in s for b in s for r in L.resolve(a, b) if r not in s}
        n += 1


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    agree = lambda a, b, **k: L.agree(a, b, **k)
    # --- the text ---
    for f in re.findall(r'<Fo block>\{"([^"]+)"\}', page):
        a, b = f.split(" == ")
        assert agree(a, b), f
    assert agree("all x ~P(x)", "~some x P(x)")
    for a, s, b, _ in re.findall(r'\["([^"]+)", "(==|\|=)", "([^"]+)", "([^"]+)"\]', page):
        assert L.counterexample([a], b) is None and (L.counterexample([b], a) is None) == (s == "=="), (a, b)
    assert agree("all x some y L(x, y)", "all z some y L(z, y)") and not agree("all x some y L(x, y)", "all y some y L(y, y)")
    assert L.counterexample(["some y all x L(x, y)"], "all x some y L(x, y)") is None
    assert not L.holds(L.parse("some y all x x = y"), range(2), {}) and L.holds(L.parse("all x some y x = y"), range(2), {})
    # what the lab's texts promise: one tap breaks "everybody likes somebody", and the fewest taps to a full column
    lab = (mc.ROOT / "src/components/labs/WhoLikesWhomLab.tsx").read_text(encoding="utf-8")
    start = re.findall(r'"([01]{4})"', re.search(r"START = \[(.*?)\]", lab)[1])
    S = [f for _, f in re.findall(r'\["([^"]+)", "([^"]+)"\]', re.search(r"SENTENCES[^=]*= \[([\s\S]*?)\n\];", lab)[1])]
    g = {(i, j) for i in range(4) for j in range(4) if start[i][j] == "1"}
    true = lambda g: [L.holds(L.parse(f), range(4), {"L": g}) for f in S]
    assert true(g) == [False, False, False, True, True, True] and any(not true(g - {c})[3] for c in g)
    assert true({(0, 1)}) == [False] * 5 + [True]
    count = lambda f, n: sum(L.holds(L.parse(f), range(n), {"L": g}) for g in grids(n))

    # --- worked examples ---
    F = L.fos(PAGE, "n={1}")
    D = {(a, b) for a in range(1, 5) for b in range(1, 5) if b % a == 0}
    out["q-w1"] = [q(int(L.holds(L.parse(f), range(1, 5), {"D": D}))) for f in F[1:5]]
    _, rows = mc.tables(PAGE, "n={2}")[None]
    read = {tuple(r) for r in rows}
    who, books = ("Ana", "Ben", "Cem", "Dia"), sorted({b for _, b in read})
    facts = {"Student": {(x,) for x in who[:3]}, "Teacher": {("Dia",)}, "Read": read}
    s = "Student(x) -> some y (Read(x, y) & all z (Teacher(z) -> ~Read(z, y)))"
    n = "Student(x) & all y (Read(x, y) -> some z (Teacher(z) & Read(z, y)))"
    assert agree(f"~all x ({s})", f"some x ({n})", sizes=(1, 2), cap=3000)
    w2 = [x for x in who if L.holds(L.parse(n), (*who, *books), facts, {"x": x})]
    assert w2 == ["Ben", "Cem"] and all(L.holds(L.parse(s), (*who, *books), facts, {"x": x}) != (x in w2) for x in who)
    out["q-w2"] = [q(len(w2))]
    a, b = L.fos(PAGE, "n={3}")[:2]
    out["q-w3"] = [q(count(a, 2)), q(count(b, 2)), q(sum(L.holds(L.parse(a), range(2), {"L": g}) != L.holds(L.parse(b), range(2), {"L": g}) for g in grids(2)))]
    a, b, goal = L.fos(PAGE, "n={4}")[:3]
    assert L.counterexample([a, b], goal) is None
    cs = [{"~Dog", "Barks"}, {"Dog"}, {"Old"}, {"~Old", "~Barks"}]                    # with c for every variable
    assert all(not L.refute([d for d in cs if d is not c]) for c in cs)
    out["q-w4"] = [q(len(cs)), q(steps(cs))]

    # --- band 1 ---
    Fo = lambda i: L.fos(MOD, f'id: "qn-{i}"')
    _, rows = mc.tables(MOD, 'id: "qn-a1"')[None]
    T = {tuple(r) for r in rows}
    out["qn-a1"] = [q(int(L.holds(L.parse(f), ("ana", "ben", "cem"), {"T": T}))) for f in Fo("a1")[:4]]
    f, *os = Fo("a2")[:5]
    out["qn-a2"] = mc.letters(*(agree(f"~{f}", o) for o in os))
    fs = Fo("a3")[:8]
    out["qn-a3"] = mc.letters(*(agree(fs[2 * i], fs[2 * i + 1]) for i in range(4)))

    def dep(f, outer=0):
        "how many 'all' stand in front of the first 'some'"
        return outer if f[0] == "some" else dep(f[2], outer + 1)
    out["qn-a4"] = [q(dep(L.parse(f))) for f in Fo("a4")[:2]]
    fs = [L.parse(f) for f in Fo("a5") if f[:2] == "P("]
    out["qn-a5"] = mc.letters(*(bool(unifiable(fs[2 * i], fs[2 * i + 1], ("ana", "ben"), ("f",))) for i in range(4)))
    assert fill(fs[4], unifiable(fs[4], fs[5], ("ana", "ben"), ("f",))[0]) == L.parse("P(f(ana), f(ana))")

    # --- band 2 ---
    out["qn-b1"] = [q(count(f, 3)) for f in (Fo("b1")[1], Fo("b1")[2])]
    fs = Fo("b2")[:8]
    out["qn-b2"] = mc.letters(*(L.counterexample([fs[2 * i]], fs[2 * i + 1]) is None for i in range(4)))
    # whole numbers without end: at every step, one more number than chosen so far is enough to decide a formula about <
    less = lambda n: {"Less": {(a, b) for a in range(n) for b in range(n) if a < b}}

    def nat(f, env=(), top=0):
        if f[0] in ("all", "some"):
            vals = range(top + 2)                                      # everything beyond top + 1 behaves like top + 1
            return (all if f[0] == "all" else any)(nat(f[2], (*env, (f[1], v)), max(top, v)) for v in vals)
        return L.holds(f, (), less(12), dict(env))
    out["qn-b3"] = [q(int(nat(L.parse(f)))) for f in Fo("b3")[1:5]]
    fs = Fo("b4")[:8]
    out["qn-b4"] = mc.letters(*(agree(fs[2 * i], fs[2 * i + 1]) for i in range(4)))
    three = (1, 2, 3), {"P": {(1,), (2,), (3,)}, "Q": {(2,)}}
    fs = [f for f in Fo("b5") if f.startswith("all x")]
    f = L.parse(fs[0])
    assert f[0] == "&"
    out["qn-b5"] = [q(sum(L.holds(f, *three, {"x": v}) for v in three[0])), q(int(L.holds(L.parse(fs[1]), *three)))]
    a, b, *os = Fo("b6")[:6]
    sols = unifiable(L.parse(a), L.parse(b), ("ana", "ben"), ("father",))
    assert sols
    out["qn-b6"] = mc.letters(*(all(fill(e[1], s) == fill(e[2], s) for s in sols) for e in map(L.parse, os)))
    fs = Fo("b7")[:4]

    def key(t, F, n=None):
        return any((x,) in F["Key"] and all((x, y) in F["Opens"] for y in t if (y,) in F["Door"]) for x in t)
    ok = [True] * 4
    for t, F, _ in L.worlds({"Key": 1, "Door": 1, "Opens": 2}, sizes=(1, 2, 3), cap=6000, rnd=__import__("random").Random(3)):
        if F["Key"] and F["Door"]:
            for i, f in enumerate(fs):
                ok[i] &= L.holds(L.parse(f), t, F) == key(t, F)
    out["qn-b7"] = mc.letters(*ok)
    # two doors, two keys: the example in the check
    F = {"Key": {(0,), (1,)}, "Door": {(2,), (3,)}, "Opens": {(0, 2), (1, 3)}}
    assert [L.holds(L.parse(f), range(4), F) for f in fs] == [False, True, False, True]
    P1, P2 = [L.parse(f"all x some y L(x, y) & all y some x L(x, y)"), L.parse("some x all y L(x, y) & some y all x L(x, y)")]
    best = [min(len(g) for g in grids(4) if len(g) <= 7 and quick(g, k)) for k in (0, 1)]
    for g in grids(2):                                                 # the quick test says the same as the formulas
        assert all(quick(g, k, 2) == L.holds(p, range(2), {"L": g}) for k, p in enumerate((P1, P2)))
    out["qn-b8"] = [q(v) for v in best]

    # --- band 3 ---
    a, b = map(L.parse, Fo("c1")[:2])
    ks = [len(g) for g in grids(3) if L.holds(a, range(3), {"L": g}) and not L.holds(b, range(3), {"L": g})]
    out["qn-c1"] = [q(min(ks)), q(max(ks))]
    out["qn-c2"] = [q(sum(L.holds(L.parse(f), range(5), {"D": {(i,) for i in range(5) if w >> i & 1}}) for w in range(32))) for f in Fo("c2")[:2]]
    f, *os = Fo("c3")[:5]
    out["qn-c3"] = mc.letters(*(L.counterexample([f], o) is None for o in os))
    _, rows = mc.tables(MOD, 'id: "qn-c4"')[None]
    T = {tuple(r) for r in rows}
    cs, ts = sorted({c for c, _ in T}), sorted({t for _, t in T})
    out["qn-c4"] = [q(sum(all((c, w[i]) in T for i, c in enumerate(cs)) for w in product(ts, repeat=len(cs)))), q(sum(all((c, t) in T for c in cs) for t in ts))]
    return out


def quick(g, k, n=4):
    row, col = [sum((x, y) in g for y in range(n)) for x in range(n)], [sum((x, y) in g for x in range(n)) for y in range(n)]
    return max(row) == n and max(col) == n if k else min(row) > 0 and min(col) > 0
