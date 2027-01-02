"""Answers for recurrent-networks/recurrent-by-hand. Sequences are run, counts are counted, slopes come from sympy."""
from collections import Counter, defaultdict

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/recurrent.tsx", "src/app/learn/recurrent-networks/recurrent-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def run(xs, w, u, b=0, f=lambda v: v, h=0):
    out = []
    for x in xs:
        h = f(w * x + u * h + b)
        out.append(h)
    return out


def slopes(xs, w0, u0, want):
    w, u = sp.symbols("w u")
    L = (run(xs, w, u)[-1] - want) ** 2 / 2
    at = {w: w0, u: u0}
    return sp.diff(L, u).subs(at), sp.diff(L, w).subs(at)


def size(i, d, o, k=1):
    return k * (i * d + d * d + d) + d * o + o


def first(f):
    return next(n for n in range(1, 10_000) if f(n))


def bits(ps):
    m = sum(sp.log(1 / R(p), 2) for p in ps) / len(ps)
    return sp.simplify(m), sp.simplify(2 ** m)


def follow(text, n):
    t = defaultdict(Counter)
    for i in range(n, len(text)):
        t[text[i - n:i]][text[i]] += 1
    return t


def compute():
    out = {}
    relu = lambda v: sp.Max(v, 0)
    out["r-w1"] = run([1, 0, 2], 2, R(1, 2), -1, relu)
    out["r-w2"] = [q(size(10, 20, 5)), q(5 * 10 * 20 + 20 + 20 * 5 + 5)]
    out["r-w3"] = list(slopes([2, 1, 0], 1, R(1, 2), 3))
    f = R(5, 2) * (1 - R(4, 5) ** 2)
    out["r-w4"] = [f, first(lambda n: f ** n < R(1, 100))]

    out["rn-a1"] = run([2, -1, 3], 1, 2)
    out["rn-a2"] = [q(size(8, 16, 4)), q(0)]
    # the state after word 5 with another word 6; a text of another length runs with the same two weights
    out["rn-a3"] = mc.letters(True, False, run([1, 2, 3, 4, 5, 6], 1, 2)[4] == run([1, 2, 3, 4, 5, 9], 1, 2)[4], False)
    h = run([1, 0], sp.log(2), R(5, 3) * sp.log(3), 0, lambda v: sp.nsimplify(sp.simplify(sp.tanh(v).rewrite(sp.exp))))
    out["rn-a4"] = h
    out["rn-a5"] = list(bits(["1/2", "1/8", "1/4", "1/4"]))
    t = follow("abbababbaaba", 2)
    out["rn-b1"] = [R(t["ba"]["a"], sum(t["ba"].values())), R(t["ab"]["a"], sum(t["ab"].values()))]
    assert sum(sum(c.values()) for c in t.values()) == 10 and sum(t["bb"].values()) == 2 and sum(t["aa"].values()) == 1
    out["rn-b2"] = list(slopes([1, 0, 1], 1, 2, 4))
    out["rn-b3"] = [first(lambda n: 0.9 ** n < 0.01), first(lambda n: 1.1 ** n > 100)]
    import itertools
    holds = lambda u: all(run(xs, 3, u, 0, sp.sign)[-1] == next((x for x in xs if x), 0) for xs in itertools.product([-1, 0, 1], repeat=4))
    u = first(holds)
    out["rn-b4"] = [u, run([0, -1, 1, 1, 0], 3, u, 0, sp.sign)[-1]]
    out["rn-b5"] = [q(32 * 20 * 64), q(32 * 64), q(50 * 64 + 64 * 64)]
    s = sp.zeros(3, 1)
    A, B = sp.Matrix([1, 0, 0]), sp.Matrix([[0, 0, 0], [1, 0, 0], [0, 1, 0]])
    for x in (5, 2, 7, 4):
        s = A * x + B * s
    out["rn-c1"] = [*s, sum(s)]
    Q = sp.Matrix([[R(3, 5), -R(4, 5)], [R(4, 5), R(3, 5)]])
    v = sp.Matrix([3, 4])
    out["rn-c2"] = [(Q ** 100 * v).norm(), ((R(9, 10) * Q) ** 2 * v).norm()]
    seen, less = {"run": 3, "sleep": 1}, {"run": R(1, 5), "wait": R(1, 10)}
    N, k = sum(seen.values()), len(seen)
    p = lambda w: (seen.get(w, 0) + k * less[w]) / (N + k)
    out["rn-c3"] = [p("run"), p("wait")]
    out["rn-c4"] = [3 * (1 - R(99, 100) ** 2), sp.sqrt(R(2, 3))]
    return out
