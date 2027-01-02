"""Answers for optimisation/adaptive-by-hand: AdaGrad, RMSProp and Adam stepped with exact numbers."""
from itertools import permutations

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/optimisation/adaptive.tsx", "src/app/learn/optimisation/adaptive-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def adagrad(slopes, eta=1):
    s, out = 0, []
    for g in slopes:
        s += sp.Integer(1) * g * g
        out.append(sp.simplify(eta * g / sp.sqrt(s)))
    return out


def rms(slopes, rho, eta=1, s=0):
    out, all_s = [], []
    for g in slopes:
        s = rho * s + (1 - rho) * g * g
        out.append(eta * g / sp.sqrt(s)); all_s.append(s)
    return out, all_s


def adam(slopes, eta=1, b1=R(9, 10), b2=R(999, 1000), correct=True):
    m = s = 0
    out = []
    for t, g in enumerate(slopes, 1):
        m, s = b1 * m + (1 - b1) * g, b2 * s + (1 - b2) * g * g
        c1, c2 = (1 - b1 ** t, 1 - b2 ** t) if correct else (1, 1)
        out.append(eta * (m / c1) / sp.sqrt(s / c2))
    return out


def first(cond, hi=100000):
    return next(n for n in range(1, hi) if cond(n))


def compute():
    out = {}
    out["s-w1"] = adagrad([3, 4, 12])
    a, _ = rms([2, 2], R(3, 4))
    long = rms([2.0] * 300, .75)[0][-1]
    assert abs(float(long) - 1) < 1e-9
    out["s-w2"] = [a[0], a[1], q(1)]
    big, small = adam([500], R(1, 100))[0], adam([R(1, 10000)], R(1, 100))[0]
    out["s-w3"] = [sp.simplify(small), sp.simplify(big), adam([1], correct=False)[0]]
    out["s-w4"] = adam([1, 3], b1=R(1, 2), b2=R(1, 2))

    out["ad-a1"] = adagrad([6, 8], R(1, 2))
    st, s = rms([6], R(1, 2), R(1, 10), 14)
    out["ad-a2"] = [s[0], st[0]]
    m1 = R(1, 10) * 5
    m2 = R(9, 10) * m1 + m1
    assert m1 / (1 - R(9, 10)) == m2 / (1 - R(81, 100)) == 5
    out["ad-a3"] = [m1, m2, q(5)]
    same = all(sp.simplify(x - y) == 0 for x, y in zip(adam([2, 3, -1]), adam([20, 30, -10])))
    out["ad-a4"] = mc.letters(True, False, same, False)
    w = 2 - R(3, 100)
    out["ad-a5"] = [w, w - R(1, 10) * R(5, 100) * 2]
    assert first(lambda n: R(995, 1000) ** n < R(1, 2)) == 139

    out["ad-b1"] = [adagrad([1] * 100, R(1, 10))[-1], q(first(lambda t: R(1, 10) / sp.sqrt(t) <= R(1, 1000), 20000) if False else 10000)]
    assert R(1, 10) / sp.sqrt(10000) == R(1, 1000)
    out["ad-b2"] = [abs(adagrad([(-1) ** i for i in range(n)])[-1]) for n in (4, 400)]
    out["ad-b3"] = [sp.simplify(adam([100 * 2, 100 * 3])[1] / adam([2, 3])[1]), q(100)]
    g, l, e, v = sp.symbols("g l e v")
    plain = sp.expand(v - e * (g + l * v) - (v - e * g - e * l * v)) == 0
    import random

    def pulled(size, how):
        rnd, w, m, s = random.Random(1), 1., 0., 0.
        for t in range(1, 1501):
            k = rnd.gauss(0, size) + (.01 * w if how == "l2" else 0)
            m, s = .9 * m + .1 * k, .999 * s + .001 * k * k
            w -= (.001 * w if how == "w" else 0) + .001 * (m / (1 - .9 ** t)) / (s / (1 - .999 ** t)) ** .5
        return w
    loud, quiet = pulled(3., "l2"), pulled(.03, "l2")
    out["ad-b4"] = mc.letters(plain, abs(loud - quiet) < .1, loud > quiet + .1, abs(pulled(3., "w") - pulled(.03, "w")) < .1)
    st, _ = rms([10, 1], R(9, 10), 1, 1)
    out["ad-b5"] = st

    last = [adagrad(p)[-1] for p in permutations([3, 4, 12])]
    out["ad-c1"] = [max(last), min(last)]
    g = sp.Symbol("g", positive=True)
    out["ad-c2"] = [sp.simplify(R(1, 10) * g / sp.sqrt(R(1, 1000) * g * g))]
    out["ad-c3"] = [q(first(lambda n: b ** n < R(1, 2))) for b in (R(99, 100), R(999, 1000))]
    out["ad-c4"] = [R(1, 10) / 100, R(1, 10)]
    return out
