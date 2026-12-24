"""Answers for math-foundations/orthogonal-matrices. Coordinates come from solving a system, R from a Cholesky factor of AᵀA, best
fits from the derivative, turns and flips from complex numbers, and counts from listing every matrix: never by the page's shortcut."""
import random
from itertools import permutations, product

import numpy as np
import sympy as sp

import math_cases as mc

M, N, R = sp.Matrix, sp.Integer, sp.Rational
rnd = random.Random(11)
rng = np.random.default_rng(11)
ID = sp.eye


def is_orth(A):
    "square, and every column has length 1 and dot product 0 with the others"
    A = M(A)
    return A.rows == A.cols and all(sp.simplify(A.col(i).dot(A.col(j)) - int(i == j)) == 0 for i in range(A.cols) for j in range(A.cols))


def random_orth(n):
    "an exact orthogonal matrix: a product of one to four mirrors with whole-number normals"
    Q = ID(n)
    for _ in range(rnd.randint(1, 4)):
        v = [0]
        while not any(v):
            v = [rnd.randint(-3, 3) for _ in range(n)]
        v = M(v)
        Q = Q * (ID(n) - 2 * v * v.T / v.dot(v))
    return Q


def fit(A, b):
    "the best x and the miss, from setting the derivative of |b - Ax|² to 0"
    A, b = M(A), M(b)
    xs = M(sp.symbols(f"u0:{A.cols}"))
    miss = b - A * xs
    s = sp.solve([sp.diff(miss.dot(miss), v) for v in xs], list(xs), dict=True)[0]
    x = xs.subs(s)
    e = b - A * x
    for _ in range(40):                                     # no other x comes closer
        d = b - A * (x + M([R(rnd.randint(-9, 9), 7) for _ in range(A.cols)]))
        assert d.dot(d) >= e.dot(e)
    return list(x), e


def cols(*c):
    return M(c).T


def r_of(A):
    "R with a positive diagonal, from AᵀA = RᵀR alone"
    A = M(A)
    U = (A.T * A).cholesky().T
    assert is_orth(M.hstack(A * U.inv())) or A.rows != A.cols
    return U


def turn_c(deg):
    "a turn of the plane as a matrix, from multiplying complex numbers"
    w = sp.expand_complex(sp.exp(sp.I * sp.pi * R(deg, 180)))
    im = [sp.expand_complex(w * z) for z in (1, sp.I)]
    return M([[sp.re(z) for z in im], [sp.im(z) for z in im]]).applyfunc(sp.simplify)


def flip_c(deg):
    "a flip in the line at this angle: turn the line onto the x-axis, take the conjugate, turn back"
    w = sp.exp(2 * sp.I * sp.pi * R(deg, 180))
    im = [sp.expand_complex(w * sp.conjugate(z)) for z in (1, sp.I)]
    return M([[sp.re(z) for z in im], [sp.im(z) for z in im]]).applyfunc(sp.simplify)


flat = lambda deg, flip=False: (lambda t: np.array([[np.cos(t), np.sin(t)], [np.sin(t), -np.cos(t)]]) if flip else np.array([[np.cos(t), -np.sin(t)], [np.sin(t), np.cos(t)]]))(np.radians(2 * deg if flip else deg))
heading = lambda A: round(np.degrees(np.arctan2(A[1, 0], A[0, 0])), 6) % 360


def page_claims():
    "every other number that the explanation, the lab and the examples state"
    assert is_orth(M([[3, -4], [4, 3]]) / 5)
    D = sp.diag(2, R(1, 2))
    assert D.det() == 1 and not is_orth(D) and not is_orth(ID(2) + ID(2))
    for _ in range(150):                                    # the three facts, and the eigenvalues, on random exact matrices
        n = rnd.choice((2, 3, 4))
        P, Q = random_orth(n), random_orth(n)
        assert is_orth(P) and is_orth(Q) and is_orth(Q.T) and Q * Q.T == ID(n) and is_orth(P * Q) and is_orth(Q.inv()) and abs(Q.det()) == 1
        ev = np.linalg.eigvals(np.array(Q.tolist(), float))
        assert np.allclose(abs(ev), 1, atol=1e-6)
        x, y = M([rnd.randint(-5, 5) for _ in range(n)]), M([rnd.randint(-5, 5) for _ in range(n)])
        assert (Q * x).dot(Q * y) == x.dot(y)
        if n == 3:
            assert min(abs(ev - float(Q.det()))) < 1e-6      # 1 for a turn, -1 with determinant -1
        if n == 2:
            c, s = Q[0, 0], Q[1, 0]
            if Q.det() == 1:
                assert Q == M([[c, -s], [s, c]]) and Q.trace() == 2 * c
                assert np.allclose(sorted(ev, key=lambda z: z.imag), [complex(c, -abs(s)), complex(c, abs(s))])
            else:
                assert Q == M([[c, s], [s, -c]]) and Q.trace() == 0 and Q * Q == ID(2) and np.allclose(sorted(ev.real), [-1, 1])
                half = np.arctan2(float(s), float(c)) / 2    # the mirror line is at half the angle of the first image
                m = np.array([np.cos(half), np.sin(half)])
                assert np.allclose(np.array(Q.tolist(), float) @ m, m)
    for a, b in product(range(0, 181, 5), repeat=2):         # two flips: twice the angle from the first line to the second
        A = flat(b, True) @ flat(a, True)
        assert np.isclose(np.linalg.det(A), 1) and min(abs(heading(A) - 2 * (b - a) % 360), 360 - abs(heading(A) - 2 * (b - a) % 360)) < 1e-6
    assert heading(flat(70, True) @ flat(40, True)) == 60
    back = lambda d: next(n for n in range(1, 400) if np.allclose(np.linalg.matrix_power(flat(d), n), np.eye(2)))
    assert back(40) == 9 and back(150) == 12 and 12 * 150 == 5 * 360
    # the permutation in the text
    P = cols([0, 1, 0], [0, 0, 1], [1, 0, 0])
    v = M([1, -1, 0])                                        # perpendicular to the axis, so its angle to the image is the turn
    assert is_orth(P) and P.trace() == 0 and P * M([1, 1, 1]) == M([1, 1, 1]) and sp.acos((P * v).dot(v) / v.dot(v)) == 2 * sp.pi / 3
    for p in permutations(range(4)):
        A = M(4, 4, lambda i, j: int(p[i] == j))
        swaps = sum(p[i] > p[j] for i in range(4) for j in range(i + 1, 4))
        assert is_orth(A) and A.det() == (-1) ** swaps
    A = M([[1, 1], [1, -1]])
    for _ in range(30):
        x = M([rnd.randint(-9, 9), rnd.randint(-9, 9)])
        assert (A * x).dot(A * x) == 2 * x.dot(x)
    assert is_orth(A / sp.sqrt(2)) and not is_orth(A)
    T = random_orth(3)[:, :2]
    assert T.T * T == ID(2) and (T * T.T).rank() == 2 and (T * T.T) != ID(3)
    for _ in range(40):                                      # QR: |det A| is the product of R's diagonal, and AᵀA = RᵀR has one such R
        A = M(3, 3, lambda i, j: rnd.randint(-4, 4))
        if A.det():
            U = np.linalg.cholesky(np.array((A.T * A).tolist(), float)).T
            assert np.isclose(np.prod(np.diag(U)), abs(float(A.det())))
            q = np.array(A.tolist(), float) @ np.linalg.inv(U)
            assert np.allclose(q.T @ q, np.eye(3), atol=1e-6)
    assert min(np.diag(np.linalg.qr(np.array([[1., 3, 2], [2, 3, 1], [2, 0, 7]]))[1])) < 0     # programs return minus signs
    # stretch in the lab: the lengths survive only for a first column of length 1
    u, v = np.array([3., -1]), np.array([-1., 2])
    for s in (0.5, 0.75, 1, 1.25, 1.5):
        A = flat(40) @ np.diag([s, 1])
        assert np.isclose(np.linalg.norm(A @ u), np.linalg.norm(u)) == (s == 1) and np.isclose(A[:, 0] @ A[:, 1], 0)


def compute():
    page_claims()
    out = {}
    # worked examples
    q1, q2 = [R(3, 5), R(4, 5)], [R(-4, 5), R(3, 5)]
    c = cols(q1, q2).LUsolve(M([5, 10]))
    out["o-w1"] = [*c, c.dot(c)]
    assert c.dot(c) == 5 ** 2 + 10 ** 2 and 5 * M([1, 0]) + 15 * M([1, 1]) != M([5, 10])       # the trap
    A = M([[3, 4], [4, -3]]) / 5
    stay = (A - ID(2)).nullspace()
    assert is_orth(A) and len(stay) == 1 and 53 < np.degrees(np.arctan2(4, 3)) < 53.5
    p = M([7, 1])
    assert (p + A * p) / 2 == M([6, 3])
    out["o-w2"] = [A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0], stay[0][1] / stay[0][0], *(A * p)]
    A3 = cols([1, 2, 2], [3, 3, 0], [2, 1, 7])
    left = lambda A, b: fit(A, b)[1]                         # what's left of b beside the span of the columns
    U = r_of(A3)
    w2, w3 = left(A3[:, :1], A3.col(1)), left(A3[:, :2], A3.col(2))
    assert U == M([[3, 3, 6], [0, 3, -3], [0, 0, 3]]) and list(w2) == [2, 1, -2] and w3.norm() == 3
    assert A3.det() == -27 and 1 * 21 - 3 * 12 + 2 * -6 == -27 and A3[0, :] == M([[1, 3, 2]])
    out["o-w3"] = [*w3, *U.col(2)]
    b = M([9, 6, 3])
    x, e = fit(A3[:, :2], b)
    assert list(e) == [2, -2, 1] and list(A3[:, :2] * M(x)) == [7, 8, 2] and b.dot(b) == 126 and 9 ** 2 + 6 ** 2 == 117
    out["o-w4"] = [*x, e.norm()]

    # band 1
    s = sp.Symbol("s", positive=True)
    A = M([[6, -8], [8, 6]])
    k = sp.solve(s ** 2 * A.col(0).dot(A.col(0)) - 1, s)
    assert len(k) == 1 and is_orth(k[0] * A)
    out["oq-a1"] = [k[0], *(k[0] * A).inv().row(0)]
    four = [M([[1, 1], [1, -1]]), M([[0, 0, 1], [1, 0, 0], [0, 1, 0]]), M([[5, -12], [12, 5]]) / 13, M([[3, 4], [4, 3]]) / 5]
    assert four[3].col(0).dot(four[3].col(1)) == R(24, 25) and four[3].col(0).norm() == 1 and four[0].col(0).dot(four[0].col(1)) == 0
    out["oq-a2"] = mc.letters(*map(is_orth, four))
    T, F = turn_c(60), flip_c(30)
    assert T.col(0) == F.col(0) == M([R(1, 2), sp.sqrt(3) / 2]) and T.col(1) == -F.col(1)
    out["oq-a3"] = [sp.simplify(v) for v in (T.det(), T.trace(), F.det(), F.trace())]
    seen = set()
    for _ in range(20):                                      # whatever the q's are
        Q = random_orth(5)[:, :3]
        x, y = Q * M([2, -3, 6]), Q * M([1, 4, 2])
        seen.add((x.norm(), x.dot(y)))
    assert len(seen) == 1
    out["oq-a4"] = list(seen.pop())
    ok = [True] * 4
    for n in (2, 3):
        for _ in range(80):
            P, Q = random_orth(n), random_orth(n)
            for i, B in enumerate((P * Q, P + Q, Q.T, -Q)):
                ok[i] &= is_orth(B)
    out["oq-a5"] = mc.letters(*ok)

    # band 2
    A = cols([2, -1, 2], [6, 0, 3])
    U, (x, e) = r_of(A), fit(A, [-1, -1, 5])
    assert list(e) == [-1, 2, 2]
    out["oq-b1"] = [U[0, 0], U[0, 1], U[1, 1], *x]
    a, b = M([2, 3, 6]) / 7, M([3, -6, 2]) / 7
    n = M.vstack(a.T, b.T).nullspace()[0]
    n = n / n.norm() * sp.sign(n[0])
    assert is_orth(M.hstack(a, b, n)) and M.hstack(a, b, n).row(0) == M([[2, 3, 6]]) / 7
    out["oq-b2"] = list(n)
    ok = [True] * 4
    for Q in [random_orth(4)[:, :2] for _ in range(80)] + [ID(4)[:, :2]]:
        ok[0] &= Q.rank() == 2
        ok[1] &= Q * Q.T == ID(4)
        ok[2] &= all(Q.row(i).dot(Q.row(i)) == 1 for i in range(4))
        ok[3] &= sum(v ** 2 for v in Q) == 2
    assert ID(4)[:, :2] * ID(4)[:, :2].T == sp.diag(1, 1, 0, 0)
    out["oq-b3"] = mc.letters(*ok)
    S, T = flat(10, True), flat(60, True)
    TS, ST = T @ S, S @ T
    times = next(n for n in range(1, 400) if np.allclose(np.linalg.matrix_power(TS, n), np.eye(2)))
    assert np.allclose(TS @ ST, np.eye(2))
    out["oq-b4"] = [N(round(heading(TS))), N(round(heading(ST))), N(times)]
    X, Y = cols([1, 0, 0], [0, 0, 1], [0, -1, 0]), cols([0, 0, -1], [0, 1, 0], [1, 0, 0])      # e2 to e3, and e3 to e1
    assert X.det() == Y.det() == 1 and is_orth(X) and is_orth(Y)
    Q = Y * X
    assert Q == M([[0, 1, 0], [0, 0, -1], [-1, 0, 0]]) and Q ** 3 == ID(3) and Q != ID(3)
    axis = (Q - ID(3)).nullspace()
    v = axis[0].cross(M([1, 0, 0]))                          # perpendicular to the axis
    out["oq-b5"] = [sp.deg(sp.acos((Q * v).dot(v) / v.dot(v))), axis[0][1] / axis[0][0], axis[0][2] / axis[0][0]]
    ok = [True] * 4
    for _ in range(60):
        u = random_orth(3)[:, 0]
        H = ID(3) - 2 * u * u.T
        K = M([[0, -u[2], u[1]], [u[2], 0, -u[0]], [-u[1], u[0], 0]])
        half = ID(3) + 2 * K * K                              # Rodrigues: the turn by 180 degrees about u
        ok[0] &= H * H == ID(3)
        ok[1] &= H * u == u
        ok[2] &= sp.expand(H.charpoly().as_expr()) == sp.expand((sp.Symbol("lambda") - 1) ** 2 * (sp.Symbol("lambda") + 1))
        ok[3] &= H == half
        assert half == -H and H * u == -u
    out["oq-b6"] = mc.letters(*ok)
    a1, a2, a3 = M([1, 1, 1, 1]), M([5, 1, 3, 3]), M([4, 0, 1, 7])
    assert list(left(a1, a2)) == [2, -2, 0, 0]
    out["oq-b7"] = list(left(M.hstack(a1, a2), a3))
    # does a fact force the matrix to be orthogonal? every 2 by 2 matrix from a list of entries, and every 3 by 3 with entries -1, 0, 1
    force = [True] * 4
    for n, vals in ((2, (0, 1, -1, 0.6, -0.6, 0.8, -0.8, 2, 0.5)), (3, (0, 1, -1))):
        B = np.array(list(product(vals, repeat=n * n))).reshape(-1, n, n)
        BT, E = B.transpose(0, 2, 1), np.eye(n)
        orth = np.isclose(BT @ B, E).all((1, 2))
        x, y = rng.normal(size=(20, n)), rng.normal(size=(20, n))
        facts = [np.isclose(B @ BT, E).all((1, 2)), np.isclose(np.linalg.det(B), 1), (abs(abs(np.linalg.eigvals(B)) - 1) < 1e-4).all(1),
                 np.isclose(np.einsum("mij,kj,mil,kl->mk", B, x, B, y), (x * y).sum(1)).all(1)]
        for i, f in enumerate(facts):
            force[i] &= bool(orth[f].all())
            assert f.sum() >= 8
    shear = M([[1, 1], [0, 1]])
    assert shear.det() == 1 and set(shear.eigenvals()) == {1} and shear.col(1).norm() == sp.sqrt(2)
    out["oq-b8"] = mc.letters(*force)

    # band 3
    p, q, y = M([1, 2, 2]), M([3, 0, 0]), M([0, 3, 0])
    mirror = lambda n, v: v - 2 * n.dot(v) / n.dot(n) * n
    images = {tuple(mirror(M(n), y)) for n in product(range(-3, 4), repeat=3) if any(n) and mirror(M(n), p) == q}
    assert len(images) == 1 and p.dot(y) == q.dot(M(list(images)[0])) == 6
    out["oq-c1"] = list(images.pop())
    B = np.array(list(product((-1, 0, 1), repeat=9))).reshape(-1, 3, 3)        # an entry of 2 or more is longer than 1 by itself
    B = B[(B.transpose(0, 2, 1) @ B == np.eye(3, dtype=int)).all((1, 2))]
    out["oq-c2"] = [N(len(B)), N(int(np.isclose(np.linalg.det(B), 1).sum()))]
    H = M([[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]])
    rhs = M([8, 2, -4, 6])
    x = H.LUsolve(rhs)
    assert H.T * H == 4 * ID(4) and rhs.dot(rhs) == 120 and x.dot(x) == 30
    out["oq-c3"] = list(x)
    G = rng.normal(size=(40000, 3, 3))
    G = G / np.linalg.norm(G, axis=1, keepdims=True) * np.array([2, 3, 5])
    top = abs(np.linalg.det(G)).max()
    assert 29 < top <= 30 + 1e-9
    signs = lambda n: np.array(list(product((-1, 1), repeat=n * n))).reshape(-1, n, n)
    big = [round(np.linalg.det(signs(n)).max()) for n in (3, 4)]
    assert big[0] == 4 and 5.15 < 3 ** 1.5 < 5.25 and abs(H.det()) == 16
    out["oq-c4"] = [sp.diag(2, 3, 5).det() if top <= 30 + 1e-9 else N(0), N(big[1])]
    return out
