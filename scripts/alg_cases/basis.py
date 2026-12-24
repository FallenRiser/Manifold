"""Answers for math-foundations/basis-and-dimension. Dimensions are ranks: a space given by equations is turned into the matrix of
those equations, and every "always" is tried on random sets."""
import random
from itertools import combinations

import sympy as sp

import math_cases as mc

M, N = sp.Matrix, sp.Integer
x, k, a, b, c = sp.symbols("x k a b c")
rnd = random.Random(3)


def rank(*vs):
    return N(M([list(v) for v in vs]).rank())


def coords(v, *basis):
    return list(M([list(w) for w in basis]).T.LUsolve(M(v)))


def dim(n, *eqs):
    "dimension of the solutions of linear conditions on n unknowns, each a function that must give 0"
    unit = [[int(i == j) for j in range(n)] for i in range(n)]
    A = M([[f(e) for e in unit] for f in eqs]) if eqs else sp.zeros(1, n)
    return N(n - A.rank())


def mats(n, *eqs):
    return dim(n * n, *[lambda e, f=f: f(lambda i, j: e[n * i + j]) for f in eqs])


def overlap(n, p, q):
    "every dimension that the intersection of subspaces of dimension p and q can have, from coordinate subspaces and random ones"
    seen = set()
    for V in combinations(range(n), q):
        seen.add(len(set(range(p)) & set(V)))
    for _ in range(30):
        U, V = (M(d, n, lambda i, j: rnd.randint(-5, 5)) for d in (p, q))
        if U.rank() == p and V.rank() == q:
            seen.add(p + q - M.vstack(U, V).rank())
    return seen


def compute():
    out = {}
    s = sp.solve([a * p + b * q - r_ for p, q, r_ in zip((1, 2, 3), (2, 1, 0), (4, 5, 6))], [a, b])
    out["b-w1"] = [s[a], s[b]]
    out["b-w2"] = coords((8, 9), (2, 1), (1, 3))
    assert coords((5, 1), (1, 1), (1, -1)) == [3, 2]
    sym = lambda n: [lambda e, i=i, j=j: e(i, j) - e(j, i) for i in range(n) for j in range(i)]
    skew = lambda n: [lambda e, i=i, j=j: e(i, j) + e(j, i) for i in range(n) for j in range(i + 1)]
    trace = lambda n: [lambda e: sum(e(i, i) for i in range(n))]
    out["b-w3"] = [mats(3, *sym(3)), mats(3, *skew(3)), mats(3, *trace(3)), mats(3, *sym(3), *trace(3))]
    o = overlap(5, 4, 3)
    out["b-w4"] = [N(min(o)), N(max(o))]
    assert min(overlap(3, 2, 2)) == 1

    out["bd-a1"] = [sp.solve(M([[3, 6], [1, k]]).det(), k)[0], next(N(v) for v in range(-20, 20) if rank((2, 3, 1), (6, 9, v)) == 1)]
    is_basis = lambda n, *vs: len(vs) == n and rank(*vs) == n
    out["bd-a2"] = mc.letters(is_basis(2, (1, 0), (1, 1)), is_basis(2, (1, 2), (2, 4)), is_basis(2, (1, 0), (0, 1), (1, 1)), is_basis(2, (2, 3), (3, 2)))
    out["bd-a3"] = [dim(2 * 3), rank(*[[int(i == j) for i in range(5)] for j in range(5)])]
    out["bd-a4"] = coords((4, 2), (1, 1), (2, 0))
    v3 = lambda: [rnd.randint(-2, 2) for _ in range(3)]
    many = lambda n, f: all(f([v3() for _ in range(n)]) for _ in range(300))
    out["bd-a5"] = mc.letters(many(4, lambda w: rank(*w) < 4), not many(2, lambda w: rank(*w) < 3), many(2, lambda w: rank(*w, [0, 0, 0]) < 3),
                              many(3, lambda w: rank(*w) < 3 or all(rank(*w, v3()) == 3 for _ in range(3))))

    d = sp.factor(M([[1, 1, k], [1, k, 1], [k, 1, 1]]).det())
    assert sp.expand(d + (k - 1) ** 2 * (k + 2)) == 0
    out["bd-b1"] = sorted(sp.solve(d, k))
    out["bd-b2"] = coords((3, 4, 5), (1, 1, 0), (0, 1, 1), (1, 0, 1))
    E = [lambda e: sum(e), lambda e: e[0] - e[1], lambda e: 2 * e[0] + e[2] + e[3]]
    out["bd-b3"] = [dim(4, *E[:2]), dim(4, *E)]
    u, v, w = M([1, 0, 0]), M([0, 1, 0]), M([0, 0, 1])
    out["bd-b4"] = mc.letters(*[M.hstack(*t).rank() == 3 for t in ((u + v, v + w, w + u), (u - v, v - w, w - u), (u, u + v, u + v + w), (u + v, u - v, v))])
    S = [(1, 0, 1), (0, 1, 1), (1, 1, 2), (1, -1, 0)]
    out["bd-b5"] = [rank(*S), N(max(n for n in range(4) if any(rank(*t) == rank(*S) for t in combinations(S, 4 - n))))]
    o = overlap(7, 5, 4)
    U, V = [[int(i == j) for i in range(7)] for j in range(5)], [[int(i == j) for i in range(7)] for j in (2, 3, 4, 5)]
    assert rank(*U) + rank(*V) - rank(*U, *V) == 3
    out["bd-b6"] = [N(min(o)), rank(*U, *V)]
    out["bd-b7"] = [mats(4, *sym(4)), mats(4, *skew(4)), mats(4, *trace(4))]
    v5 = lambda: [rnd.choice((0, 0, 1, -1, 2)) for _ in range(5)]
    six = all(rank(*[v5() for _ in range(6)]) < 6 for _ in range(100))
    unit = [[int(i == j) for i in range(5)] for j in range(5)]
    sets = [[v5() for _ in range(5)] for _ in range(100)]    # spanning means: every unit vector is reached
    five = all(rank(*w_) == 5 for w_ in sets if all(rank(*w_, e) == rank(*w_) for e in unit))
    four = [[v5() for _ in range(4)] for _ in range(200)]
    grows = all(any(rank(*w_, e) == 5 for e in unit) for w_ in four if rank(*w_) == 4)
    out["bd-b8"] = mc.letters(six, five, grows, all(rank(*w_) == 4 for w_ in four))

    at = lambda n, p: lambda e: sum(e[i] * sp.diff(x ** i, x, n).subs(x, p) for i in range(4))
    out["bd-c1"] = [dim(4, at(0, 1), at(0, 2)), dim(4, at(0, 1), at(0, 2), at(1, 1))]
    D = [[int(t == i) - int(t == j) for t in range(6)] for i, j in combinations(range(6), 2)]
    out["bd-c2"] = [N(len(D)), rank(*D)]
    R3 = range(3)
    sums = [lambda e, i=i: sum(e(i, j) for j in R3) for i in R3] + [lambda e, j=j: sum(e(i, j) for i in R3) for j in R3]
    out["bd-c3"] = [mats(3, *sums), mats(3, *[lambda e, f=f: f(e) - sums[0](e) for f in sums[1:]])]
    out["bd-c4"] = coords((5, 1, 0), (1, 1, 1), (1, 1, -2), (1, -1, 0))
    # the lab: every order of the seven vectors keeps three
    pool = [(1, 0, 1), (0, 1, 1), (1, 1, 2), (2, -2, 0), (1, 0, 0), (0, 0, 0), (2, 3, 4)]
    for _ in range(200):
        kept = []
        for p in rnd.sample(pool, 7):
            if rank(*kept, p) > len(kept):
                kept.append(p)
        assert len(kept) == 3
    return out
