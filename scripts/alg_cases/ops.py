"""Answers for programming-and-algorithms/operators-and-truth: every expression is run, and "always" is tried
on many numbers."""
from itertools import product

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/operators.tsx", mc.ALG + "operators-and-truth/page.tsx"


def fails(src, **names):
    try:
        eval(src, {}, names)
        return False
    except ZeroDivisionError:
        return True


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {"o-w1": [eval(w["w1"])], "o-w2": [-17 // 5, -17 % 5], "o-w3": mc.ints(mc.run(w["w3"])), "o-w4": mc.ints(mc.run(w["w4"]))}
    for k in ("a1", "a3", "a5", "b1", "b2", "b4", "c1", "c2", "c3"):
        out[f"op-{k}"] = mc.ints(mc.run(c[f"op-{k}"]))
    out["op-a2"] = mc.letters(14 // 5 == 2, -5 // 2 == 2, 17 % 5 == 2, int(-2.9) == 2)
    out["op-a4"] = mc.letters(bool([] or 0), bool("0"), bool(not (3 and 0)), bool(0.0 or ""))
    ab = [(a, b) for a in range(-60, 61) for b in range(1, 15)]
    out["op-b3"] = mc.letters(all(a == (a // b) * b + a % b for a, b in ab), all(0 <= a % b < b for a, b in ab),
                              all(a // b == int(a / b) for a, b in ab), all((-a) // b == -(a // b) for a, b in ab))
    out["op-b5"] = mc.letters(*[fails(s, x=0) for s in ("x and 1 / x", "1 / x and x", "x == 0 or 1 / x > 2", "x != 0 or 1 / x > 2")])
    tests = ("(a or b) and c", "(a or b) and (a or c)", "a or (b and c)", "not (not a and (not b or not c))")
    names = lambda v: dict(zip("abc", v))
    out["op-c4"] = mc.letters(*[all(eval(s, {}, names(v)) == eval("a or b and c", {}, names(v)) for v in product((True, False), repeat=3))
                                for s in tests])
    return out
