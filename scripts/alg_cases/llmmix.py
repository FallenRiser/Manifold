"""Answers for large-language-models/mixed-set: chances multiplied out, bytes counted, budgets solved."""
import math

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/llm.tsx", "src/app/learn/large-language-models/mixed-set/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))


def compute():
    o = {}
    b = [-math.log2(p) for p in (.5, .25, .125, .5)]
    o["lx-1"] = [q(sum(b) / 4), rnd(2 ** (sum(b) / 4), 2)]
    o["lx-2"] = [R(13 * n, 8) for n in (16, 8, 4)]
    n = 16 * (4096 + 4096)
    o["lx-3"] = [q(n), rnd(100 * n / 4096 ** 2, 2)]
    o["lx-4"] = mc.letters(True, False, True, False)
    o["lx-5"] = [rnd(.9 ** 6, 3), rnd(.9 ** (1 / 6), 3)]
    word = 32 * 2 * 4096 * 2
    o["lx-6"] = [rnd(word * 1000 / 1e6, 0), q(math.floor(20e9 / (word * 4000))), q(math.floor(20e9 / (word * 1000)))]
    N = sp.Symbol("N", positive=True)
    s = sp.solve(6 * N * 20 * N - 3 * sp.Integer(10) ** 21, N)[0]
    o["lx-7"] = [s, 20 * s]
    rag = lambda f, a, l=R(1, 10): f * a + (1 - f) * l
    o["lx-8"] = [rag(R(7, 10), R(9, 10)), rag(R(85, 100), R(9, 10)), rag(R(7, 10), R(98, 100))]
    step = R(127, 100) / 127; k = round(float(R(334, 1000) / step))
    o["lx-9"] = [step, q(k), k * step, step / 2]
    p = 1 / (1 + sp.exp(-sp.log(3)))
    o["lx-10"] = [sp.nsimplify(p), rnd(-math.log(1 - float(p)), 2), rnd(-math.log(float(p)), 2)]
    a, c = R(150, 200), R(120, 200) * R(110, 200) + R(80, 200) * R(90, 200)
    o["lx-11"] = [a, c, rnd((a - c) / (1 - c), 3)]
    o["lx-12"] = mc.letters(True, True, False, True)
    m = sp.Symbol("m", positive=True)
    m = sp.solve(m / (1 + m) - R(8, 10), m)[0]
    o["lx-13"] = [m, 40 * (R(1, 2) - R(1, 2) * m)]
    best = lambda beta: (lambda f: R(2, 10) * f / (R(2, 10) * f + R(8, 10)))(sp.Integer(4) ** (1 / sp.nsimplify(beta)))
    o["lx-14"] = [best(1), best(R(1, 2)), sp.nsimplify(round(float(R(2, 10) * 4 ** 1e-9 / (R(2, 10) * 4 ** 1e-9 + R(8, 10))), 6))]
    assert all(abs(math.exp(math.log(n)) / (math.exp(math.log(n)) + n) - .5) < 1e-12 for n in (1000, 10 ** 6))
    o["lx-15"] = [rnd(math.log(1000), 1), rnd(math.log(10 ** 6), 1)]
    o["lx-16"] = [R(5, 100) + R(2, 10), rnd(100 * (R(8, 10) * R(97, 100) + R(2, 10) * R(95, 100)), 1)]
    return o
