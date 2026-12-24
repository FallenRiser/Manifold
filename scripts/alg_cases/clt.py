"""Answers for math-foundations/lln-and-clt. The published numbers are normal estimates, so each is computed from the
statement and then held against the exact distribution, with the gap the page admits to."""
import math

import numpy as np
import sympy as sp

import math_cases as mc

R = sp.Rational
num = lambda v: sp.N(v, 30)
Phi = lambda z: (1 + sp.erf(sp.sympify(z) / sp.sqrt(2))) / 2


def add_up(p, n):
    "exact distribution of a sum of n draws, p[k] the chance of k"
    s = np.array([1.0])
    for _ in range(n):
        s = np.convolve(s, p)
    return s


def binom(n, p):
    k = np.arange(n + 1)
    lg = np.array([math.lgamma(n + 1) - math.lgamma(i + 1) - math.lgamma(n - i + 1) for i in k])
    return np.exp(lg + k * math.log(p) + (n - k) * math.log(1 - p))


def poisson(rate, top=600):
    return np.exp(np.array([-rate + k * math.log(rate) - math.lgamma(k + 1) for k in range(top)]))


def near(exact, say):
    assert abs(exact - say) < 0.5e-4 + 1e-12, (exact, say)


def smallest(f, start=1):
    n = start
    while not f(n):
        n += 1
    return n


def compute():
    out = {}
    out["c-w1"] = [num(1 - Phi(R(11 - 10) / (R(4) / 8))), num(Phi(R(600 - 640, 32)))]
    out["c-w2"] = [num(1 - Phi((R(119, 2) - 50) / 5))]
    near(binom(100, 0.5)[60:].sum(), 0.0284)
    out["c-w3"] = [num(1 - Phi((R(241, 2) - 100) / 10))]
    near(poisson(100)[121:].sum(), 0.0227)
    z = R(196, 100)
    enough = lambda var, eps: smallest(lambda n: z ** 2 * var <= eps ** 2 * n)
    out["c-w4"] = [enough(R(1, 4), R(3, 100)), enough(R(9, 100), R(3, 100))]
    # claims in the text and the lab: a million flips stray by 500, and how soon each source fits its bell
    assert math.sqrt(10 ** 6) / 2 == 500

    def worst(p, n):
        s = add_up(p, n)
        k = np.arange(len(s))
        m, sd = (k * s).sum(), math.sqrt((k * k * s).sum() - (k * s).sum() ** 2)
        curve = np.array([0.5 * (1 + math.erf((i + 0.5 - m) / sd / math.sqrt(2))) for i in k])
        return np.abs(np.cumsum(s) - curve).max()
    die, game = np.array([0, 1, 1, 1, 1, 1, 1]) / 6, np.array([0.7, 0.2, 0, 0, 0, 0, 0.1])
    assert worst(die, 4) < 0.01 and worst(game, 10) > 0.04 and worst(game, 40) < 0.05

    out["cl-a1"] = [sp.sqrt(R(25 * 100, 25 ** 2)), sp.sqrt(25 * 100)]
    out["cl-a2"] = [num(Phi(R(495 - 500) / (R(12) / 6)))]
    s = add_up(game, 400)
    k = np.arange(len(s))
    m, sd = (k * s).sum(), math.sqrt((k * k * s).sum() - (k * s).sum() ** 2)
    lean = ((k - m) ** 3 * s).sum() / sd ** 3
    one = ((np.arange(7) - 0.8) ** 3 * game).sum()
    out["cl-a3"] = mc.letters(worst(game, 400) < 0.02, worst(game, 1) < 0.02, worst(game, 400) > 0.05, abs(sd / 400 - math.sqrt(((np.arange(7) - 0.8) ** 2 * game).sum() / 400)) < 1e-9 and lean < 0.15 < one)
    out["cl-a4"] = [num(Phi(R(105, 100)) - Phi(-R(105, 100)))]
    assert abs(binom(400, 0.5)[190:211].sum() - 0.7063) < 5e-4
    out["cl-a5"] = [smallest(lambda n: R(1, n) <= R(1, 4)), smallest(lambda n: R(1, n) <= R(1, 100))]

    out["cl-b1"] = [num(1 - Phi(R(2835 - 36 * 75, 15 * 6)))]
    out["cl-b2"] = [num(1 - Phi((R(179, 2) - 100) / 10))]
    near(1 - poisson(100)[:90].sum(), 0.8537)
    ns = (100, 2000, 40000)
    b = {n: binom(n, 0.5) for n in ns}
    a_ = [b[n][[i for i in range(n + 1) if abs(i / n - 0.5) < 0.01]].sum() for n in ns]
    b_ = [b[n][n // 2 - 9:n // 2 + 10].sum() for n in ns]
    c_ = [b[n][n // 2] for n in ns]
    d_ = [b[n][n // 2 + 1:].sum() for n in ns]
    out["cl-b3"] = mc.letters(a_[-1] > 0.999, b_[-1] > b_[0], c_[-1] < c_[1] < c_[0] < 0.1 and c_[-1] < 0.005, abs(d_[-1] - 0.5) < 0.003 and d_[0] < d_[1] < d_[2])
    assert abs(c_[-1] * math.sqrt(40000) - 0.8) < 0.003
    out["cl-b4"] = [num(1 - Phi((R(423, 2) - R(2025, 10)) / R(45, 10)))]
    near(binom(225, 0.9)[212:].sum(), 0.0173)
    out["cl-b5"] = [enough(144, 1), enough(144, R(1, 2))]
    x = sp.Symbol("x", positive=True)
    fine = lambda f: sp.integrate(x ** 2 * f, (x, 1, sp.oo)).is_finite is True
    copies = R(35, 12)                                      # the variance of the average of n copies never changes
    out["cl-b6"] = mc.letters(fine(1 / x ** 2), fine(3 / x ** 4), copies == 0, sp.integrate(x ** 2 * sp.exp(-x), (x, 0, sp.oo)).is_finite is True)
    p = binom(100, 0.6)
    N = lambda v: 0.5 * (1 + math.erf((v - 60) / math.sqrt(24) / math.sqrt(2)))
    out["cl-b7"] = mc.letters(*[abs(u - v) < 0.01 for u, v in ((p[60:].sum(), 1 - N(59.5)), (p[61:].sum(), 1 - N(60.5)), (p[60], N(60.5) - N(59.5)), (p[:60].sum(), N(60.5)))])

    out["cl-c1"] = [num(2 * (1 - Phi(R(20) / sp.sqrt(R(1200, 12)))))]
    need = smallest(lambda k: 1.5 ** k * 0.6 ** (100 - k) > 1)
    assert need == 56
    out["cl-c2"] = [num((R(3, 2) * R(6, 10)) ** 50), num(1 - Phi((need - R(1, 2) - 50) / 5))]
    assert abs(binom(100, 0.5)[need:].sum() - 0.1357) < 2e-4 and 131 < 1.05 ** 100 < 132
    need = smallest(lambda k: 2 * (100 + k) > 10100)
    out["cl-c3"] = [num(1 - Phi((need - R(1, 2) - 5000) / 50))]
    assert abs(binom(10000, 0.5)[need:].sum() - 0.8389) < 2e-4
    out["cl-c4"] = [num(Phi(1))]
    near(poisson(110)[100:].sum(), 0.8417)
    return out
