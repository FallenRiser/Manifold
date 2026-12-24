"""Answers for math-foundations/mixed-linear-algebra-and-calculus, each by a route that isn't the one in its solution."""
import random
from itertools import permutations, product

import sympy as sp

import math_cases as mc

x, k, t, a, b, c, d = sp.symbols("x k t a b c d", real=True)
R, M = sp.Rational, sp.Matrix
rnd = random.Random(8)
mat = lambda m, n, lo=-4, hi=4: M(m, n, lambda *_: rnd.randint(lo, hi))


def invertible(n):
    while True:
        A = mat(n, n, -3, 3)
        if A.det() != 0:
            return A


def real(A):
    "the real eigenvalues, from the determinant of x - A"
    return [sp.N(e) for e in sp.Poly((x * sp.eye(A.rows) - A).det(), x).real_roots()]


def compute():
    out = {}
    A = mat(4, 6)
    while A.rank() < 4:                                       # solvable for every b: each unit vector is reached
        A = mat(4, 6)
    assert all(A.row_join(sp.eye(4)[:, j]).rank() == A.rank() for j in range(4))
    out["xl-1"] = [sp.Integer(A.rank()), sp.Integer(len(A.nullspace()))]
    roots = lambda v: len(set(sp.Poly(x ** 3 - 3 * x ** 2 + v, x).real_roots()))
    out["xl-2"] = [sp.Integer(sum(roots(v) == 3 for v in range(-30, 31))), sp.Integer(roots(4))]
    for _ in range(3):                                        # any matrix with trace 5 and determinant 6
        S = invertible(2)
        A = S * M([[0, -6], [1, 5]]) * S.inv()
        out["xl-3"] = [(A ** 2 + sp.eye(2)).det(), A.inv().trace()]
    X = sp.symbols("X", positive=True)
    lims = [sp.limit(f, X, sp.oo) for f in (sp.log(X) / sp.sqrt(X), (1 + 1 / X) ** X - sp.E, sp.sqrt(X ** 2 + X) - X, X * sp.sin(1 / X))]
    assert lims[2:] == [R(1, 2), 1]
    out["xl-4"] = mc.letters(*(sp.simplify(l) == 0 for l in lims))
    V, p = M([[1, 0], [0, 1], [1, 1]]), M([3, 1, 2])
    out["xl-5"] = list(V * (V.T * V).solve(V.T * p))
    f = (3 * x + 1) / (x - 2)
    y = sp.symbols("y")
    inv = sp.solve(sp.Eq(f, y), x)[0]
    out["xl-6"] = [inv.subs(y, 4), sp.solve(sp.denom(sp.together(inv)), y)[0]]
    ok = [True] * 4
    for _ in range(40):
        A = invertible(3)
        A[0, :] = A[0, :] * R(2, A.det())
        assert A.det() == 2
        ok[0] &= (2 * A).det() == 4
        ok[1] &= (A.T * A).det() == 4
        ok[2] &= not A.nullspace()
        ok[3] &= len(real(A)) >= 1
    out["xl-7"] = mc.letters(*ok)
    out["xl-8"] = [sp.diff(x ** 2 * sp.sin(x), x, n).subs(x, 0) for n in (3, 5)]
    Z = M([[a, b], [c, d]])
    B = M([[1, 1], [0, 1]])
    rows = lambda E, un: M([[sp.diff(e, u) for u in un] for e in E])
    un = sp.symbols("u1:7")
    U = M([[un[0], un[1], un[2]], [0, un[3], un[4]], [0, 0, un[5]]])
    out["xl-9"] = [sp.Integer(4 - rows(Z * B - B * Z, (a, b, c, d)).rank()), sp.Integer(6 - rows([U.trace()], un).rank())]
    g = lambda v: abs(v * v - 4) + v
    grid = [R(i, 200) for i in range(-600, 601)]
    out["xl-10"] = [min(map(g, grid)), max(map(g, grid))]
    L = M([[1, 0, 0], [rnd.randint(-3, 3), 1, 0], [rnd.randint(-3, 3), rnd.randint(-3, 3), 1]])
    A = L * M([[2, 1, -3], [0, 3, 4], [0, 0, 5]])
    A[2, :] = 2 * A[2, :]
    out["xl-11"] = [A.det(), A.det() / A[:2, :2].det()]
    e = M(3, 3, lambda i, j: x if i == j else 1).det()
    peak = [s for s in sp.solve(sp.diff(e, x), x) if sp.diff(e, x, 2).subs(x, s) < 0]
    out["xl-12"] = [peak[0], e.subs(x, peak[0])]
    ok, seen = [True] * 4, 0
    for _ in range(4000):
        m, n = rnd.randint(1, 4), rnd.randint(1, 4)
        A, bb = mat(m, n, -1, 1), mat(m, 1, -1, 1)
        if A.rank() == A.row_join(bb).rank() == n:            # exactly one solution
            seen += 1
            ok[0] &= not A.nullspace()
            ok[1] &= (A.T * A).det() != 0
            ok[2] &= A.rank() == m
            ok[3] &= m >= n
    assert seen > 200
    out["xl-13"] = mc.letters(*ok)
    A = M([[2, 1], [0, 3]])
    out["xl-14"] = [(A ** 5)[0, 1], sp.Integer(next(n for n in range(1, 50) if (A ** n)[0, 1] > 1000))]
    side = [sp.limit((s * (x - 1) * (x ** 2 + k * x - 6)) / (x - 1), x, 1) for s in (1, -1)]
    kk = sp.solve(sp.Eq(*side), k)[0]
    out["xl-15"] = [kk, side[0].subs(k, kk)]
    turn = lambda p, q: M([[R(p * p - q * q, p * p + q * q), -R(2 * p * q, p * p + q * q)], [R(2 * p * q, p * p + q * q), R(p * p - q * q, p * p + q * q)]])
    A = turn(2, 1) * sp.diag(R(1, 2), 3) * turn(3, 2).T
    W = sp.eye(2).row_join(A).col_join(A.T.row_join(sp.eye(2)))
    ev = sorted(W.eigenvals())
    out["xl-16"] = [ev[0], ev[-1], W.det()]
    line = 8 + sp.diff(x ** 3, x).subs(x, 2) * (x - 2)
    other = [s for s in sp.solve(x ** 3 - line, x) if s != 2]
    out["xl-17"] = [other[0], other[0] ** 3]
    fit = [(p, q) for p in (6, -6) for q in (2, -2) if p + q > 0 and p * q < 0]
    assert len(fit) == 1
    A = turn(2, 1) * sp.diag(*fit[0]) * turn(2, 1).T
    assert sorted((A.T * A).eigenvals()) == [4, 36]
    out["xl-18"] = sorted(A.eigenvals(), reverse=True)
    s = sp.interpolate([(1, 4), (2, 3), (3, 6)], x)
    out["xl-19"] = [s.subs(x, 0), sp.diff(s, x).subs(x, 0), sp.diff(s, x, 2) / 2, sp.solve(sp.diff(s, x), x)[0]]
    # 20: orthogonal matrices with determinant -1: turned flips, and every signed rearrangement
    ok = [True] * 4
    cases = [M(3, 3, lambda i, j: sg[i] if pm[i] == j else 0) for pm in permutations(range(3)) for sg in product((1, -1), repeat=3)]
    G = sp.diag(sp.eye(1), turn(2, 1))
    H = sp.diag(turn(3, 1), sp.eye(1))
    cases += [G * sp.diag(-1, 1, 1), H * G * sp.diag(1, 1, -1), H * sp.diag(1, 1, -1)]
    for Q in cases:
        assert Q.T * Q == sp.eye(3)
        if Q.det() == -1:
            ok[0] &= (Q + sp.eye(3)).det() == 0
            ok[1] &= len((Q - sp.eye(3)).nullspace()) == 2
            ok[2] &= (Q ** 2).det() == 1
            ok[3] &= -3 <= Q.trace() <= 1
    out["xl-20"] = mc.letters(*ok)
    q2 = lambda v: M([[1, R(v, 2)], [R(v, 2), 4]])
    good = [v for v in range(-20, 21) if all(e > 0 for e in q2(v).eigenvals())]
    out["xl-21"] = [sp.Integer(len(good)), q2(max(good)).det()]
    ok = [True] * 4
    for _ in range(60):
        A = mat(3, 3, -2, 2)
        A = A + A.T
        A[2, 2] = -A[0, 0] - A[1, 1]
        if A == sp.zeros(3):
            continue
        ev = real(A)
        ok[0] &= max(ev) > 1e-9 and min(ev) < -1e-9
        ok[1] &= A.det() == 0
        ok[2] &= (A ** 2).trace() > 0
        ok[3] &= max(ev) > 1e-9 and min(ev) < -1e-9 or A.det() == 0
    out["xl-22"] = mc.letters(*ok)
    seq = [sp.Float(0, 60)]
    for _ in range(40):
        seq.append(sp.sqrt(6 + seq[-1]))
    lim = sp.nsimplify(seq[-1], tolerance=1e-20)
    out["xl-23"] = [lim, sp.nsimplify((seq[21] - 3) / (seq[20] - 3), rational=True, tolerance=1e-10)]
    assert [round(float(v), 3) for v in seq[:5]] == [0, 2.449, 2.907, 2.984, 2.997] and [round(3 - float(v), 3) for v in seq[1:5]] == [.551, .093, .016, .003]
    F = sp.integrate(t ** 2 - 4, (t, 0, x))
    best = min((R(i, 100) for i in range(0, 601)), key=lambda v: F.subs(x, v))
    out["xl-24"] = [best, F.subs(x, best)]
    S = invertible(3)
    A = S * M([[1, 1, 0], [0, 1, 0], [0, 0, 1]]) * S.inv()
    assert A ** 2 == 2 * A - sp.eye(3)
    s = sp.solve(list(A ** 10 - a * A - b * sp.eye(3)), [a, b])
    out["xl-25"] = [s[a], s[b], A.trace()]
    return out
