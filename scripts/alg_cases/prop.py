"""Answers for search-and-reasoning/propositional-logic. Every formula is read from the page as written (scripts/logic.py) and tried in all
rows of its truth table."""
import random
import re
from itertools import product

import logic as L
import math_cases as mc

MOD, PAGE = "src/content/search/propositions.tsx", "src/app/learn/search-and-reasoning/propositional-logic/page.tsx"
q = mc.q
rnd = random.Random(3)


def rand_formula(names, depth=3):
    if depth == 0 or rnd.random() < .2:
        return (rnd.choice(names), ())
    op = rnd.choice(["~", "&", "|", "->", "<->"])
    return (op, rand_formula(names, depth - 1)) if op == "~" else (op, rand_formula(names, depth - 1), rand_formula(names, depth - 1))


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text: every law, every phrase, the order of strength ---
    laws = re.findall(r'\["[^"]*", "([^"]+ == [^"]+)"\]', page)
    assert len(laws) == 10
    for law in laws:
        a, b = law.split(" == ")
        assert L.same(a, b), law
    assert L.parse("~P | Q -> R") == L.parse("((~P) | Q) -> R") and L.same("(P | Q)", "~(~P & ~Q)")
    words = dict((w, f) for w, f in re.findall(r'\["([^"]+)", "([^"]+)", "[^"]*"\]', re.search(r"const WORDS[\s\S]*?\];", page)[0]))
    ruled_out = {"Q if P": [{"P"}], "P only if Q": [{"P"}], "P is sufficient for Q": [{"P"}], "P is necessary for Q": [{"Q"}], "P unless Q": [set()], "neither P nor Q": [{"P", "Q"}, {"P"}, {"Q"}],
                 "not both": [{"P", "Q"}], "either P or Q, but not both": [{"P", "Q"}, set()], "P, but Q": [{"P"}, {"Q"}, set()]}
    assert set(words) == set(ruled_out)
    for w, f in words.items():
        assert [on for on in L.rows(["P", "Q"]) if not L.true(L.parse(f), on)] == ruled_out[w], w
    assert L.same("~Q -> ~P", "P -> Q") and L.same("Q -> P", "~P -> ~Q") and not L.same("P -> Q", "Q -> P")
    pages_choices = re.findall(r'"([^"]+)"', re.search(r"CHOICES = \[(.*?)\]", (mc.ROOT / "src/components/labs/TwoColumnsLab.tsx").read_text(encoding="utf-8"))[1])
    col = lambda f: [L.true(L.parse(f), on) for on in L.rows(["P", "Q"])]
    assert [f for f in pages_choices if col(f) == col("P -> Q")] == ["P -> Q", "~Q -> ~P", "~P | Q"] and [f for f in pages_choices if col(f) == [not v for v in col("P -> Q")]] == ["P & ~Q"]
    nand = lambda a, b: not (a and b)                                                                                # the proof
    assert all(nand(a, a) == (not a) and nand(nand(a, b), nand(a, b)) == (a and b) for a, b in product((True, False), repeat=2))
    for _ in range(300):
        f = rand_formula(["P", "Q", "R"])
        s = str(f)
        if "~" not in s:
            assert L.true(f, {"P", "Q", "R"})

    # --- worked examples ---
    broken = lambda f, *on: int(not L.true(L.parse(f), set(on)))
    out["p-w1"] = [q(v) for v in (broken("P -> W", "W"), broken("P -> W", "P"), broken("~R -> C"), broken("~R -> C", "R", "C"))]
    out["p-w2"] = [q(4 - len(L.models(f))) for f in L.fos(PAGE, "n={2}")[:2]]
    f = L.fos(PAGE, "n={3}")[0]
    out["p-w3"] = [q(len(L.models(f))), q(len(L.models(f, ["P", "Q", "R", "S"])))]
    assert L.follows([f], "P -> R")
    m = L.models("A <-> (~A | ~B)")
    assert len(m) == 1
    out["p-w4"] = [q(int("A" in m[0])), q(int("B" in m[0]))]

    # --- band 1 ---
    F = lambda i: L.fos(MOD, f'id: "pl-{i}"')
    out["pl-a1"] = [q(int(L.true(L.parse(f), {"P", "R"}))) for f in F("a1")[:3]]
    out["pl-a2"] = mc.letters(*(col2 == [{"R"}] for col2 in ([on for on in L.rows(["D", "R"]) if not L.true(L.parse(f), on)] for f in F("a2")[:4])))
    out["pl-a3"] = mc.letters(*map(L.valid, F("a3")[:4]))
    out["pl-a4"] = [q(len(L.models(f, ["P", "Q", "R"]))) for f in F("a4")[:2]]
    out["pl-a5"] = mc.letters(*(L.same(f, "~(P -> L)") for f in F("a5")[:4]))

    # --- band 2 ---
    rule = [on for on in L.rows(["M", "R"]) if on != set()]                                                          # ruled out: not running and not missing it
    out["pl-b1"] = mc.letters(*(L.models(f, ["M", "R"]) == rule for f in F("b1")[:4]))
    out["pl-b2"] = [q(len(L.models(f))) for f in F("b2")[:2]]
    f, *g = F("b3")[:5]
    out["pl-b3"] = mc.letters(*(L.same(f, h) for h in g))
    tables = list(product((0, 1), repeat=8))
    out["pl-b4"] = [q(len(tables)), q(sum(sum(t) == 2 for t in tables))]
    fit = [(b, p, k, n) for b in range(31) for p in [30 - b] for k in [45 - b] for n in [100 - b - p - k] if p == 0]
    assert len(fit) == 1
    out["pl-b5"] = [q(fit[0][0]), q(fit[0][2]), q(fit[0][3])]
    ok = [True] * 4
    for _ in range(3000):
        f, g = rand_formula(["P", "Q"], 2), rand_formula(["P", "Q"], 2)
        n = ["P", "Q"]
        M = lambda h: L.models(h, n)
        ok[0] &= (len(M(f)) == 4) == (not M(("~", f)))
        ok[1] &= not M(f) or not M(("~", f))
        ok[2] &= not (M(f) and M(g)) or bool(M(("&", f, g)))
        ok[3] &= not (len(M(("->", f, g))) == len(M(("->", g, f))) == 4) or M(f) == M(g)
    out["pl-b6"] = mc.letters(*ok)
    m = L.every(F("b7")[:3])
    assert len(m) == 1
    out["pl-b7"] = [q(int(c in m[0])) for c in "ABC"]
    out["pl-b8"] = [q(len(L.models(F("b8")[0]))), q(sum(len(on) == 1 for on in L.rows(["P", "Q", "R"])))]
    assert all(len(on) in (1, 3) for on in L.models(F("b8")[0]))

    # --- band 3 ---
    names = [f"P{i}" for i in range(1, 11)]
    chain = [f"P{i} -> P{i + 1}" for i in range(1, 10)]
    out["pl-c1"] = [q(len(L.every(chain, names))), q(len(L.every(chain + ["P10 -> P1"], names)))]
    table = {"red": 30, "blue": 25, "even": 20, "odd": 25}
    hidden = {"red": ("even", "odd"), "blue": ("even", "odd"), "even": ("red", "blue"), "odd": ("red", "blue")}
    out["pl-c2"] = [q(sum(n for side, n in table.items() if any({side, h} == {"red", "odd"} for h in hidden[side])))]
    out["pl-c3"] = mc.letters(*([on for on in L.rows(["P", "Q", "R"]) if not L.true(L.parse(f), on)] == [{"P", "R"}] for f in F("c3")[:4]))
    f, g = set(range(5)), {0, 1, 2} | set(range(5, 11))
    assert (len(f), len(g), len(f & g)) == (5, 9, 3)
    out["pl-c4"] = [q(sum(i not in f or i in g for i in range(16))), q(sum((i in f) == (i in g) for i in range(16)))]
    return out
