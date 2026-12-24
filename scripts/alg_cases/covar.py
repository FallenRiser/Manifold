"""Answers for math-foundations/independence. Covariances from listed outcomes or from distributions built to have the means
and variances in the statement, so the rules for sums and products are tested rather than used."""
from fractions import Fraction as F
from itertools import permutations, product

import numpy as np
import sympy as sp

import math_cases as mc

q, R = mc.q, sp.Rational
num = lambda v: sp.N(v, 30)
Phi = lambda z: (1 + sp.erf(z / sp.sqrt(2))) / 2


def E(cases, g):
    "average of g over [(chance, outcome)], exactly"
    return sum(w * g(o) for w, o in cases)


def cov(cases, f, g):
    return E(cases, lambda o: f(o) * g(o)) - E(cases, f) * E(cases, g)


def pair(m, sd):
    return [(F(1, 2), m - sd), (F(1, 2), m + sd)]


def both(a, b):
    return [(u * v, (x, y)) for u, x in a for v, y in b]


def even(cases):
    cases = list(cases)
    return [(F(1, len(cases)), c) for c in cases]


X, Y = (lambda o: o[0]), (lambda o: o[1])


def compute():
    out = {}
    t = {(0, 0): 2, (0, 1): 1, (0, 2): 1, (1, 0): 1, (1, 1): 2, (1, 2): 3}
    J = [(F(w, 10), k) for k, w in t.items()]
    c = cov(J, X, Y)
    out["c-w1"] = [q(c), num(q(c) / sp.sqrt(q(cov(J, X, X) * cov(J, Y, Y))))]
    # deviations 3 and 4 with correlation -1/2: two values each, tied by the right amount
    p = F(1, 4) * (1 - F(1, 2))
    J = [(p, (3, 4)), (p, (-3, -4)), (F(1, 2) - p, (3, -4)), (F(1, 2) - p, (-3, 4))]
    assert cov(J, X, X) == 9 and cov(J, Y, Y) == 16 and cov(J, X, Y) == -6
    v = lambda J, f: cov(J, f, f)
    out["c-w2"] = [q(v(J, lambda o: o[0] + o[1])), q(v(J, lambda o: o[0] - o[1])), q(v(J, lambda o: 2 * o[0] - o[1]))]
    # two normals on a fine grid of both densities
    s = np.linspace(-9, 9, 1801)
    d = np.exp(-s * s / 2)
    d /= d.sum()
    A, B = 50 + 3 * s[:, None], 45 + 4 * s[None, :]
    P = lambda m: float((np.outer(d, d) * np.where(m > 1e-9, 1, np.where(abs(m) <= 1e-9, 0.5, 0))).sum())
    late, long = P(B - A), P(A + B - 105)
    want = [num(1 - Phi(1)), num(1 - Phi(2))]
    assert abs(late - float(want[0])) < 1e-4 and abs(long - float(want[1])) < 1e-4
    out["c-w3"] = want
    J = both(pair(2, 1), pair(3, 2))
    out["c-w4"] = [q(v(J, lambda o: o[0] * o[1])), q(cov(J, X, lambda o: o[0] * o[1]))]

    c = 13 - 2 * 5
    out["cv-a1"] = [c, R(c) / sp.sqrt(4 * 9)]
    # variances 4 and 9, covariance -2
    p = F(1, 4) * (1 - F(1, 3))
    J = [(p, (2, 3)), (p, (-2, -3)), (F(1, 2) - p, (2, -3)), (F(1, 2) - p, (-2, 3))]
    assert cov(J, X, Y) == -2
    out["cv-a2"] = [q(v(J, lambda o: o[0] + o[1])), q(v(J, lambda o: o[0] - o[1]))]
    p = F(1, 4) * (1 + F(6, 10))
    J = [(p, (1, 1)), (p, (-1, -1)), (F(1, 2) - p, (1, -1)), (F(1, 2) - p, (-1, 1))]
    rho = lambda J, f, g: sp.simplify(q(cov(J, f, g)) / sp.sqrt(q(v(J, f)) * q(v(J, g))))
    assert rho(J, X, Y) == R(6, 10)
    out["cv-a3"] = mc.letters(rho(J, lambda o: 2 * o[0] + 1, Y) == R(6, 10), rho(J, lambda o: -o[0], Y) == -R(6, 10),
                              cov(J, lambda o: 2 * o[0], Y) == 2 * cov(J, X, Y), rho(J, lambda o: 2 * o[0], Y) == R(12, 10))
    J = [(F(3, 10), (1, 1)), (F(2, 10), (1, 0)), (F(1, 10), (0, 1)), (F(4, 10), (0, 0))]
    out["cv-a4"] = [q(cov(J, X, Y)), num(rho(J, X, Y))]
    J = even([(a, a * a) for a in (-1, 0, 1)])
    out["cv-a5"] = [q(cov(J, X, Y)), q(cov(J, lambda o: o[0] ** 2, Y))]

    root = lambda var: [(F(1, 2 * var + 2) * 1, var + 1), (F(1, 2 * var + 2), -(var + 1)), (1 - F(1, var + 1), 0)]   # variance var + 1
    J = both(root(2), root(4))
    assert v(J, X) == 3 and v(J, Y) == 5
    out["cv-b1"] = [q(cov(J, lambda o: o[0] + o[1], lambda o: o[0] - o[1])), q(v(J, lambda o: 2 * o[0] - 3 * o[1] + 7))]
    S = np.full((10, 10), 0.2) + 0.8 * np.eye(10)
    ones = np.ones(10)
    out["cv-b2"] = [sp.Integer(round(ones @ S @ ones)), sp.nsimplify(round(float(ones @ S @ ones / 100), 10))]
    sym = [[(F(w, 2 * sum(ws)), s_ * a) for a, w in zip((1, 2, 5), ws) for s_ in (1, -1)] for ws in product(range(3), repeat=3) if sum(ws)]
    lift = lambda d, f: [(w, (a, f(a))) for w, a in d]
    disc = even([(a, b) for a, b in product(range(-12, 13), repeat=2) if a * a + b * b <= 144])
    out["cv-b3"] = mc.letters(all(cov(both(a, b), X, Y) == 0 for a in sym for b in sym[:4]), all(cov(lift(d, abs), X, Y) == 0 for d in sym),
                              cov(disc, X, Y) == 0, all(cov(lift(d, lambda a: a ** 3), X, Y) == 0 for d in sym))
    J = both(pair(10, 2), root(4))
    m = E(J, lambda o: o[0] - 2 * (o[1] + 6))
    D = v(J, lambda o: o[0] - o[1])
    out["cv-b4"] = [q(m), q(v(J, lambda o: o[0] - 2 * o[1])), num(Phi((1 - 4) / sp.sqrt(q(D))))]
    two = [[(F(w, 8), c) for w, c in zip(ws, product((0, 1), repeat=2))] for ws in product(range(9), repeat=4) if sum(ws) == 8]

    def free(J):
        P = lambda f: sum(w for w, o in J if f(o))
        return all(P(lambda o: o == (a, b)) == P(lambda o: o[0] == a) * P(lambda o: o[1] == b) for a, b in {o for _, o in J} | set(product({o[0] for _, o in J}, {o[1] for _, o in J})))
    flat = [J for J in two if cov(J, X, Y) == 0]
    # jointly normal with correlation 0: the density splits. The coin that flips a normal, and a circle: they don't
    z1, z2 = sp.symbols("z1 z2", real=True)
    f2 = lambda a, b: sp.exp(-(a * a + b * b) / 2) / (2 * sp.pi)
    f1 = lambda a: sp.exp(-a * a / 2) / sp.sqrt(2 * sp.pi)
    coin = [(F(1, 8), (a, s_ * a)) for a in (1, -1, 2, -2) for s_ in (1, -1)]        # needs two sizes: with one, it is independent
    ring = even([(1, 0), (0, 1), (-1, 0), (0, -1)])
    assert cov(coin, X, Y) == 0 and cov(ring, X, Y) == 0
    out["cv-b5"] = mc.letters(len(flat) > 5 and all(free(J) for J in flat), sp.simplify(f2(z1, z2) - f1(z1) * f1(z2)) == 0, free(coin), free(ring))
    J = even([(a, a + b) for a, b in product(range(1, 7), repeat=2)])
    out["cv-b6"] = [q(cov(J, X, Y)), num(rho(J, X, Y))]
    gap = lambda r: sum(w * (a - b) ** 2 for w, (a, b) in [(F(1 + r, 4), (1, 1)), (F(1 + r, 4), (-1, -1)), (F(1 - r, 4), (1, -1)), (F(1 - r, 4), (-1, 1))])
    out["cv-b7"] = [q(7 * gap(F(0))), q(7 * gap(F(1, 2)))]

    adds = lambda J: v(J, lambda o: o[0] + o[1]) == v(J, X) + v(J, Y)
    # every table on {0, 1, 3} x {0, 2} in sixths, sorted by what is known about it
    cells = list(product((0, 1, 3), (0, 2)))
    tables = [[(F(w, 6), c) for w, c in zip(ws, cells) if w] for ws in product(range(4), repeat=6) if sum(ws) == 6]
    tables = [J for J in tables if v(J, X)]
    zero = [J for J in tables if cov(J, X, Y) == 0]
    loose = [both(a, b) for a in sym for b in sym[:3]]
    split = [J for J in tables if E(J, lambda o: o[0] * o[1]) == E(J, X) * E(J, Y)]
    out["cv-b8"] = mc.letters(all(adds(J) for J in loose), len(zero) > 5 and all(adds(J) for J in zero), all(adds(lift(d, lambda a: -a)) for d in sym), all(adds(J) for J in split))
    a, b_ = sp.symbols("a b_", positive=True)
    dbl = lambda g: sp.integrate(sp.integrate(g / a, (b_, 0, a)), (a, 0, 1))
    out["cv-b9"] = [dbl(a * b_), dbl(a * b_) - dbl(a) * dbl(b_)]
    # coats: listed for 4 to 7 people, where the formula in 1/n is seen, and taken to 10
    for n in range(4, 8):
        J = even(permutations(range(n)))
        own = lambda i: (lambda o: int(o[i] == i))
        assert cov(J, own(0), own(1)) == F(1, n * n * (n - 1)) and v(J, lambda o: sum(a == b for a, b in enumerate(o))) == 1
    out["cv-c1"] = [R(1, 900), sp.Integer(1)]
    low = {}
    for n in (3, 5):
        rs = [R(i, 40) for i in range(-40, 1)]
        ok = [r for r in rs if min(np.linalg.eigvalsh(np.full((n, n), float(r)) + (1 - float(r)) * np.eye(n))) > -1e-9]
        low[n] = min(ok)
    out["cv-c2"] = [low[3], low[5]]
    b = sp.Symbol("b", real=True)
    f = 9 - 2 * b * 3 + 4 * b * b
    best = sp.solve(sp.diff(f, b), b)[0]
    out["cv-c3"] = [best, f.subs(b, best)]
    J = even(permutations(range(1, 10), 3))
    out["cv-c4"] = [q(cov(J, X, Y)), q(v(J, sum))]
    return out
