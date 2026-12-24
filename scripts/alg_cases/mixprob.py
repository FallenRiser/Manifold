"""Answers for math-foundations/mixed-probability. Each is worked out by a different route from the one in its solution: by listing
every case, by adding up exact tables, or by integrating."""
import math
from fractions import Fraction as F
from itertools import combinations, product

import mpmath as mp
import sympy as sp
from scipy import stats

import math_cases as mc

mp.mp.dps = 40
N, R, q = sp.Integer, sp.Rational, mc.q
x, y, t = sp.symbols("x y t", real=True)
up = lambda z: sp.Float(str((1 - mp.erf(mp.mpf(z) / mp.sqrt(2))) / 2), 30)        # P(Z > z)
whole = lambda v, top=400: sp.nsimplify(sp.Float(str(v), 30), rational=True, tolerance=1e-20)


def compute():
    out = {}
    # 1: the four cells from three equations
    both, a, b, none = sp.symbols("both a b none")
    s = sp.solve([both + a - R(1, 2), both + b - R(3, 5), both + a + b - R(4, 5), both + a + b + none - 1], [both, a, b, none])
    out["mp-1"] = mc.letters(s[both] == R(1, 2) * R(3, 5), s[both] == 0, s[a] + s[b] == R(1, 2), s[b] / (s[b] + s[none]) == R(3, 5))
    po = lambda k, m: mp.exp(-m) * mp.mpf(m) ** k / mp.factorial(k)
    out["mp-2"] = [whole(po(4, 3) * po(0, 3) / mp.fsum(po(j, 3) * po(4 - j, 3) for j in range(5)))]
    P = {v: F(v, 10) for v in range(1, 5)}
    assert sum(P.values()) == 1
    out["mp-3"] = [q(sum(v * p for v, p in P.items())), q(P[2] + P[4])]
    C = sp.Matrix([[4, -3], [-3, 9]])                       # correlation -0.5 with deviations 2 and 3
    var = lambda *w: (sp.Matrix([w]) * C * sp.Matrix(w))[0]
    cov = (sp.Matrix([[2, 0]]) * C * sp.Matrix([0, -1]))[0]
    out["mp-4"] = [var(2, -1), cov / sp.sqrt(var(2, 0) * var(0, -1))]
    k = 1 / sp.integrate(1 - x ** 2, (x, -1, 1))
    out["mp-5"] = [k, sp.integrate(k * (1 - x ** 2), (x, R(1, 2), 1))]
    pdf = lambda v, m, s2: mp.exp(-(v - m) ** 2 / (2 * s2)) / mp.sqrt(2 * mp.pi * s2)
    cdf = lambda v, m, s2: (1 + mp.erf((v - m) / mp.sqrt(2 * s2))) / 2
    out["mp-6"] = [sp.Float(str(mp.quad(lambda v: pdf(v, 6, 12) * cdf(v, 10, 4), [-20, 0, 6, 12, 40])), 25)]
    land = lambda n: sum(F(1, 2 ** j) for j in range(1, n + 1) for w in product((1, 2), repeat=j) if sum(w) == n)
    out["mp-7"] = [q(land(5))]
    assert abs(float(land(12)) - 2 / 3) < 1e-3
    got = [8, 12, 9, 11, 14, 6]
    assert sum(got) == 60
    out["mp-8"] = [q(sum(F((g - 10) ** 2, 10) for g in got)), N(len(got) - 1)]
    assert abs(stats.chisquare(got).statistic - 4.2) < 1e-12
    odds = F(1, 4) * F(90, 5) ** 2
    out["mp-9"] = [q(odds / (1 + odds))]
    ten = [6 - 2, 6 + 2] * 5                                 # any ten values with mean 6 and variance 4
    assert (sum(ten), sum((v - 6) ** 2 for v in ten)) == (60, 40)
    new = ten + [17]
    m = F(sum(new), 11)
    out["mp-10"] = [q(m), q(sum((v - m) ** 2 for v in new) / 11)]
    ra, rb = R(1, 10), R(1, 15)
    out["mp-11"] = [sp.integrate(sp.exp(-(ra + rb) * t), (t, 0, sp.oo)), sp.integrate(ra * sp.exp(-ra * t) * sp.exp(-rb * t), (t, 0, sp.oo))]
    # 12: exact means over every sample of 3 from a lopsided little distribution
    vals, hit = {0: F(1, 2), 1: F(1, 4), 4: F(1, 4)}, []
    mu = sum(v * p for v, p in vals.items())
    est = [lambda w: (F(sum(w), 3)) ** 2, lambda w: F(w[0] * w[1]), lambda w: F(sum(w), 3) ** 2 - sum((v - F(sum(w), 3)) ** 2 for v in w) / 2 / 3, lambda w: F(sum(v * v for v in w), 3)]
    for e in est:
        hit.append(sum(math.prod(vals[v] for v in w) * e(w) for w in product(vals, repeat=3)) == mu ** 2)
    out["mp-12"] = mc.letters(*hit)
    seats = list(combinations(range(6), 2))
    out["mp-13"] = [q(F(sum(j - i == 3 for i, j in seats), len(seats)))]
    # 14: moments of a compound sum, over the exact Poisson weights
    e1 = mp.fsum(po(n, 10) * 20 * n for n in range(120))
    e2 = mp.fsum(po(n, 10) * (25 * n + (20 * n) ** 2) for n in range(120))
    out["mp-14"] = [whole(e1), whole(e2 - e1 ** 2)]
    Fx = lambda v: 0 if v < 0 else R(3, 10) if v < 1 else R(1, 2) * v if v < 2 else 1
    eps = R(1, 10 ** 9)
    at = lambda v: sp.nsimplify(sp.N(Fx(R(v)) - Fx(R(v) - eps), 12), rational=True, tolerance=1e-6)
    before = lambda v: sp.nsimplify(sp.N(Fx(R(v) - eps), 12), rational=True, tolerance=1e-6)
    out["mp-15"] = mc.letters(at(0) == R(3, 10), at(1) == R(1, 5), before(1) == R(1, 2), before(2) - Fx(R(1)) == R(1, 2))
    out["mp-16"] = [up(mp.mpf(660 - 64 * 10) / (2 * mp.sqrt(64)))]
    half = (R(5098, 100) - R(4902, 100)) / 2
    sig = half * 10 / R(196, 100)
    out["mp-17"] = [sig, N(next(n for n in range(1, 5000) if R(196, 100) * sig / sp.sqrt(n) <= half / 2))]
    out["mp-18"] = [q(F(sum((n % 4 == 0) != (n % 6 == 0) for n in range(1, 1001)), 1000))]
    area = sp.integrate(1, (y, 2 * x, 1), (x, 0, R(1, 2)))
    out["mp-19"] = [area, sp.integrate(x, (y, 2 * x, 1), (x, 0, R(1, 2))) / area]
    T = (53.2 - 50) / (8 / 5)
    assert round(stats.t.ppf(0.975, 24), 3) == 2.064 and round(stats.t.ppf(0.95, 24), 3) == 1.711
    out["mp-20"] = mc.letters(abs(T - 2) < 1e-9, 25 - 1 == 24, T > stats.t.ppf(0.975, 24), T > stats.t.ppf(0.95, 24))
    pts = {}
    pts[0] = F(1)
    for _ in range(10):                                      # the score's exact distribution, question by question
        nxt = {}
        for v, p in pts.items():
            for d, w in ((3, F(1, 4)), (-1, F(3, 4))):
                nxt[v + d] = nxt.get(v + d, 0) + p * w
        pts = nxt
    m = sum(v * p for v, p in pts.items())
    out["mp-21"] = [q(m), q(sum(v * v * p for v, p in pts.items()) - m * m)]
    phi = sp.exp(-x ** 2 / 2) / sp.sqrt(2 * sp.pi)
    mom = lambda n: sp.integrate(x ** n * phi, (x, -sp.oo, sp.oo))
    out["mp-22"] = [4 * mom(2), 4 * (mom(4) - mom(2) ** 2), mom(2) + mom(2) + 2 * mom(1) ** 2]
    red = {j: F(math.comb(5, j) * math.comb(5, 4 - j), math.comb(10, 4)) for j in range(5)}
    m = sum(j * p for j, p in red.items())
    out["mp-23"] = [q(m), q(sum(j * j * p for j, p in red.items()) - m * m)]
    out["mp-24"] = [up((mp.mpf("103.29") - 105) / 2)]
    assert abs(float(up((mp.mpf("103.29") - 100) / 2)) - 0.05) < 1e-4
    out["mp-25"] = [1 - R(9, 10) ** 4, sp.integrate(1 - x ** 4, (x, 0, 1))]
    return out
