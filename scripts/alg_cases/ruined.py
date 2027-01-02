"""Answers for diffusion/one-step-by-hand: single numbers ruined and repaired, played through."""
import math

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/generative/noise.tsx", "src/app/learn/diffusion/one-step-by-hand/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))
D = lambda s: R(s)                                          # "0.64" as an exact number
mix = lambda a, x, e: sp.sqrt(a) * x + sp.sqrt(1 - a) * e
behind = lambda a, z, e: (z - sp.sqrt(1 - a) * e) / sp.sqrt(a)


def left(betas):
    a = q(1)
    for b in betas:
        a *= 1 - b
    return a


def way_back(b, before, z, x0):
    "middle and variance of the exact way back, from the product of two bell curves"
    p1, p2 = 1 / (1 - before), (1 - b) / b                  # precisions
    m1, m2 = sp.sqrt(before) * x0, z / sp.sqrt(1 - b)
    return (p1 * m1 + p2 * m2) / (p1 + p2), 1 / (p1 + p2)


def compute():
    o = {}
    a = left([D("0.1"), D("0.5")]); o["gn-a1"] = [a, rnd(sp.sqrt(a), 2)]
    o["gn-a2"] = [mix(D("0.64"), q(-1), q(2))]
    x = behind(D("0.64"), D("0.4"), D("1.5")); o["gn-a3"] = [x, x + 1]
    push = lambda y, n, w: y + w * (y - n)
    o["gn-a4"] = [push(D("0.3"), D("0.1"), w) for w in (0, 2, 5)]
    o["gn-a5"] = mc.letters(False, True, True, False)
    t, a = 0, q(1)
    while a >= R(1, 100):
        a, t = a * D("0.98"), t + 1
    o["gn-b1"] = [q(t)]
    b, a = D("0.36"), D("0.36"); z, e = q(2), q(1)          # middle by the formula, and by the product of two bell curves
    m = (z - b / sp.sqrt(1 - a) * e) / sp.sqrt(1 - b)
    assert abs(float(way_back(b, a / (1 - b), z, behind(a, z, e))[0] - m)) < 1e-12
    o["gn-b2"] = [sp.nsimplify(m)]
    x = behind(D("0.36"), D("1.4"), q(1)); y = mix(D("0.64"), x, q(1)); o["gn-b3"] = [y, behind(D("0.64"), y, D("1.2"))]
    a = D("0.8") * D("0.75"); o["gn-b4"] = [a, sp.nsimplify(way_back(D("0.25"), D("0.8"), q(1), q(1))[1])]
    e, x, t = [q(2), q(-2)], [q(0), q(4)], R(3, 4)
    o["gn-b5"] = [(1 - t) * i + t * j for i, j in zip(e, x)] + [j - i for i, j in zip(e, x)]
    v = [sp.Matrix([3, 1]), sp.Matrix([-1, 1])]; m = (v[0] + v[1]) / 2; o["gn-c1"] = [*m, sum((w - m).dot(w - m) for w in v) / 2]
    s = math.sqrt(.5); w = [math.exp(-(1 - s * k) ** 2) for k in (1, -1)]; p = w[0] / sum(w); o["gn-c2"] = [rnd(p, 3), rnd(p - (1 - p), 3)]
    X = sp.Symbol("X"); f = -(X - D("0.8") * 3) ** 2 / 2 / D("0.36"); o["gn-c3"] = [sp.diff(f, X).subs(X, D("1.8")), (D("1.8") - D("2.4")) / D("0.6")]
    A = sp.Symbol("A", positive=True); o["gn-c4"] = [1 / sp.sqrt(64), sp.solve(sp.Eq(A / ((1 - A) / 64), 1), A)[0]]
    a = left([D("0.1"), D("0.1"), D("0.2")]); o["r-w1"] = [a, rnd(mix(a, 1, 1), 3)]
    o["r-w2"] = [behind(D("0.36"), D("1.1"), q(1))]
    m, v = way_back(D("0.2"), D("0.45"), D("1.1"), D("0.5")); o["r-w3"] = [rnd(m, 2), rnd(v, 3)]
    e = push(D("0.8"), D("0.6"), 1); o["r-w4"] = [mix(D("0.64"), behind(D("0.36"), D("1.1"), e), e)]
    return o
