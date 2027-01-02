"""Answers for attention-and-transformers/attention-by-hand. Every attention is worked out whole, with exact numbers."""
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/attention.tsx", "src/app/learn/attention-and-transformers/attention-by-hand/page.tsx"
q, R, ln = mc.q, sp.Rational, sp.log


def soft(z):
    e = [sp.exp(x) for x in z]
    return [sp.simplify(x / sum(e)) for x in e]


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def attend(query, keys, values, scale=True):
    s = [dot(query, k) / (sp.sqrt(len(query)) if scale else 1) for k in keys]
    w = soft(s)
    return s, w, [sp.simplify(dot(w, c)) for c in zip(*values)]


def need(a, m):
    "how much higher one score must be than m others for the weight a"
    x = sp.Symbol("x", positive=True)
    return sp.solve(sp.Eq(x / (x + m), a), x)[0]


def compute():
    out = {}
    s, w, o = attend([1, 0], [[ln(2), 7], [0, 1], [0, 0]], [[4], [8], [0]], scale=False)
    out["a-w1"] = [*w, *o]
    s, w, o = attend([2, 1, 0, 1], [[1, 1, 3, 1], [0, 2, 1, 0], [1, 0, 0, 0]], [[1], [1], [1]])
    out["a-w2"] = s
    s, w, o = attend([1, 1, 1, 1], [[ln(3)] * 4, [0] * 4], [[2, 0], [10, 4]])
    out["a-w3"] = [w[0], w[1], *o]
    out["a-w4"] = [sp.sqrt(256), sp.exp(16) / (sp.exp(16) + 1), sp.exp(1) / (sp.exp(1) + 1)]

    w = soft([0, ln(3), ln(4)])
    out["at-a1"] = [*w, dot(w, [8, 16, 0])]
    out["at-a2"] = [q(dot([1, 2], k)) for k in ([2, 0], [0, 1], [1, 1])]
    t = soft([R(1, 3), 0, -2, 1])
    v = [3, -1, 7, 2]
    out["at-a3"] = mc.letters(sp.simplify(sum(t)) == 1, soft([5, 5, 5]) == [R(1, 3)] * 3, float(soft([0, -5])[0]) < .01, min(v) <= float(dot(t, v)) <= max(v))
    out["at-a4"] = [q(12) / sp.sqrt(16), sp.sqrt(64 * 1)]
    out["at-a5"] = [q(7 * 9), q(7 * 64)]
    s, w, o = attend([2, 0, 0, 0], [[ln(3), 5, 1, 0], [0, 1, 1, 1]], [[4, 0], [0, 8]])
    out["at-b1"] = [*w, *o]
    out["at-b2"] = [soft([0, ln(4)])[1], soft([0, 2 * ln(4)])[1], soft([0, ln(4) / 2])[1]]
    out["at-b3"] = [ln(need(R(99, 100), 1)), ln(need(R(99, 100), 9))]
    slope = lambda a: a * (1 - a)
    out["at-b4"] = mc.letters(sp.simplify(sum(soft([40, 3, -7]))) != 1, sp.sqrt(1024) > sp.sqrt(16), slope(.9999) < .001, False)
    out["at-b5"] = [slope(R(1, 2)), slope(R(99, 100)), slope(R(1, 2)) / slope(R(99, 100))]
    out["at-c1"] = [sp.sqrt(2 - 2 * R(8, 10)), sp.exp((R(8, 10) - R(5, 10)) / R(1, 10))]
    out["at-c2"] = [sp.sqrt(100 * 4 * 1), sp.sqrt(100 * 4) / sp.sqrt(100)]
    out["at-c3"] = [soft([0] * 16)[0], soft([ln(15)] + [0] * 15)[0], ln(need(R(9, 10), 15))]
    out["at-c4"] = [soft([5] + [0] * 7)[0], soft([5] + [0] * 100)[0]]
    return out
