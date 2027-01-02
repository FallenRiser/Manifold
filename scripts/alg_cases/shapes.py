"""Answers for deep-learning-in-practice/by-hand: shapes stretched, bytes counted, roundings and queues played through."""
import math

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/practice/shapes.tsx", "src/app/learn/deep-learning-in-practice/by-hand/page.tsx"
q, R = mc.q, sp.Rational
fits = lambda a, b: _try(lambda: np.broadcast_shapes(a, b))


def _try(f):
    try:
        return f()
    except ValueError:
        return None


def compute():
    o = {}
    w = fits((3, 1, 5), (4, 1))
    o["s-w1"] = [*map(q, w), q(math.prod(w))]
    a, b = R(125 * 16, 1000), R(24 * 4 * 16, 1000)
    o["s-w2"] = [q(a), q(round(float(b), 1)), q(round(float(a + b), 1))]
    n = len(range(0, 100_000, 64))
    o["s-w3"] = [q(n), q(10 * n), R(10 * n, 5 * 60)]
    o["s-w4"] = [q(2) ** -7 * 512, q(2) ** -8]
    s = fits((5, 1, 4), (3, 4))
    o["sh-a1"] = [*map(q, s), q(math.prod(s))]
    o["sh-a2"] = mc.letters(*(fits(a, b) is not None for a, b in (((8, 3), (3,)), ((8, 3), (8,)), ((8, 3), (8, 1)), ((6, 1), (1, 7)))))
    L = [784, 256, 64, 10]
    o["sh-a3"] = [q(sum((a + 1) * b for a, b in zip(L, L[1:])))]
    sizes = [min(128, 50_000 - i) for i in range(0, 50_000, 128)]
    o["sh-a4"] = [q(len(sizes)), q(sizes[-1]), q(sum(v == 128 for v in sizes))]
    o["sh-a5"] = [q(round(64 * 3 * 224 ** 2 * 4 / 1e6, 1))]
    o["sh-b1"] = [q(25 * 4 * (2 + n)) for n in (2, 1)]
    n = 8 * 1024 * 12 * 16 * 768
    o["sh-b2"] = [q(round(n * b / 1e9, 1)) for b in (4, 2)]
    o["sh-b3"] = [q(40 + R(160, 20)), R(200, 48), R(200, 40)]
    g = np.random.default_rng(0).normal(size=(500, 6))

    def adam(k):
        m = v = 0
        for i, x in enumerate(k * g, 1):
            m, v = .9 * m + .1 * x, .999 * v + .001 * x * x
        return m / (1 - .9 ** i) / (np.sqrt(v / (1 - .999 ** i)) + 1e-8)
    same = np.allclose(adam(1), adam(4), rtol=1e-6)
    o["sh-b4"] = mc.letters(same, not same, False, False)
    o["sh-b5"] = mc.letters(False, round(math.log(20), 2) == 3.0, round(math.log(20), 2) == 1.3, False)

    def walk(step):
        w = np.float16(1)
        for _ in range(1000):
            w = np.float16(w + np.float32(step))
        return float(w)
    half = R(1, 2 ** 11)
    assert walk(float(half) * 1.001) > 1 and walk(float(half) * .999) == 1
    o["sh-c1"] = [q(walk(.0004)), half, q(walk(.0006))]
    units = {k: 36 / k + k for k in range(1, 37)}
    k = min(units, key=units.get)
    o["sh-c2"] = [q(k), q(units[k])]
    o["sh-c3"] = [q(sp.solve(9 * R(64, 100) * 2 / sp.Symbol("n") - d ** 2)[0]) for d in (R(6, 10), R(12, 10))]
    cost = lambda n: R(16, 10) + R(4, 10) * n
    o["sh-c4"] = [1000 / cost(1), 16 * 1000 / cost(16), 15 + cost(16)]
    return o
