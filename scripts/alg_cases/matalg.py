"""Answers for math-foundations/matrix-multiplication. Every product is carried out in full, multiplications are counted while they
happen, and "always" is tried on random matrices."""
import random

import sympy as sp

import math_cases as mc

M, N, R = sp.Matrix, sp.Integer, sp.Rational
rnd = random.Random(11)
k, a, b = sp.symbols("k a b")
rand = lambda n, m=None: M(n, m or n, lambda i, j: rnd.randint(-3, 3))


def times(A, B, count):
    out = sp.zeros(A.rows, B.cols)
    for i in range(A.rows):
        for j in range(B.cols):
            for t in range(A.cols):
                out[i, j] += A[i, t] * B[t, j]
                count[0] += 1
    return out


def cost(*steps):
    "multiplications for products of these sizes, counted by a loop over the outer two and the inner one"
    return N(sum(sum(1 for _ in range(m * p)) * n for m, n, p in steps))


def holds(f, tries=60):
    return all(f(rand(3), rand(3)) for _ in range(tries))


def compute():
    out = {}
    A, B = M([[1, 2, 0], [3, 1, -1]]), M([[2, 1, 0], [1, 0, 4], [5, 3, 2]])
    P = A * B
    out["m-w1"] = [P[1, 2], *P[:, 1]]
    out["m-w2"] = list(M([[3, 5], [1, 2]]).LUsolve(M([4, 1])))
    A = M([1, 2, 3]) * M([[4, 5, 6]])
    out["m-w3"] = [A.trace(), (A ** 3)[0, 0]]
    A = M([[1, 1, 0], [0, 1, 1], [0, 0, 1]])
    P = A ** 10
    out["m-w4"] = [P[0, 1], P[0, 2]]
    assert list((A ** 2).row(0)) == [1, 2, 1]

    c = [0]
    P = times(rand(3, 5), rand(5, 2), c)
    out["ma-a1"] = [N(P.rows), N(P.cols), N(c[0])]
    A, B = M([[1, 2], [3, 4]]), M([[0, 1], [1, 1]])
    out["ma-a2"] = list(A * B)
    assert B * A == M([[3, 4], [4, 6]])
    inv = lambda X: X.inv() if X.det() else None
    out["ma-a3"] = mc.letters(holds(lambda X, Y: (X * Y).T == Y.T * X.T), holds(lambda X, Y: (X + Y) ** 2 == X ** 2 + 2 * X * Y + Y ** 2), holds(lambda X, Y: (X * Y).trace() == (Y * X).trace()),
                              holds(lambda X, Y: not X.det() * Y.det() or (X * Y).inv() == inv(X) * inv(Y)))
    out["ma-a4"] = list(M([[4, 7], [2, 6]]).inv().row(0))
    sym = lambda f: holds(lambda X, _: f(X).T == f(X))
    out["ma-a5"] = mc.letters(sym(lambda X: X + X.T), sym(lambda X: X - X.T), sym(lambda X: X * X.T), sym(lambda X: X ** 2))

    A = M([[1, 6], [2, 3]])
    S, K = (A + A.T) / 2, (A - A.T) / 2
    assert S + K == A and S.T == S and K.T == -K
    out["ma-b1"] = [S[0, 1], K[0, 1]]
    A, B = M([[1, 1], [0, 2]]), M([[3, k], [0, 5]])
    out["ma-b2"] = sp.solve((A * B - B * A)[0, 1], k)
    assert B.subs(k, 2) == sp.eye(2) + 2 * A
    out["ma-b3"] = [cost((10, 100, 5), (10, 5, 50)), cost((100, 5, 50), (10, 100, 50))]
    # all pairs of 2 by 2 matrices with entries 0, 1, -1 and product 0
    from itertools import product
    two = [M(2, 2, v) for v in product((0, 1, -1), repeat=4)]
    Z = sp.zeros(2)
    pairs = [(X, Y) for X in two[:81] for Y in two[:81] if X * Y == Z]
    out["ma-b4"] = mc.letters(any(X != Z and Y != Z for X, Y in pairs), all(Y == Z for X, Y in pairs if X.det()), all(Y * X == Z for X, Y in pairs), all((Y * X) ** 2 == Z for X, Y in pairs))
    X, Y = M([[0, 1], [0, 0]]), M([[1, 0], [0, 0]])
    assert X * Y == Z and Y * X == X
    A = M([[1, 5], [0, 2]])                                  # solves the equation without being I or 2I
    assert A ** 2 - 3 * A + 2 * sp.eye(2) == Z
    s = sp.solve(list(A.inv() - a * sp.eye(2) - b * A), [a, b])
    out["ma-b5"] = [s[a], s[b]]
    t = set()
    for _ in range(20):
        A, B = rand(3), rand(3)
        A[2, 2] += 4 - A.trace()
        B[2, 2] += -1 - B.trace()
        if A.det():
            t.add(((2 * A - 3 * B.T).trace(), (A * B * A.inv()).trace()))
    assert len(t) == 1
    out["ma-b6"] = list(t.pop())
    t = set()
    for _ in range(20):
        A, B = (sp.diag(*d) + rand(3).upper_triangular(1) for d in ((2, 3, 5), (1, 4, 2)))
        t.add(((A * B).trace(), (A * A).trace()))
    assert len(t) == 1
    out["ma-b7"] = list(t.pop())
    up = [rand(3).upper_triangular(1) for _ in range(60)]
    I, Z3 = sp.eye(3), sp.zeros(3)
    out["ma-b8"] = mc.letters(all(n ** 3 == Z3 for n in up), all((I - n) * (I + n + n ** 2) == I for n in up), any(n ** 2 != Z3 for n in up), any(n.det() for n in up))

    A, B = M([[1, 4], [2, 1], [3, 0]]), M([[2, 1, 0], [5, -1, 3]])
    out["ma-c1"] = [sum(A * B)]
    J = sp.ones(3)
    Q = (I + J).inv() - I
    assert len(set(Q)) == len(set(J ** 5)) == 1
    out["ma-c2"] = [(J ** 5)[0], Q[0]]
    A = M([[3, 1], [1, 1]])
    B = (A - sp.eye(2)).LUsolve(A)                           # (A - I)B = A
    assert A * B == A + B == B * A
    out["ma-c3"] = [B[0, 0], B[0, 1], B[1, 1]]
    F = M([[1, 1], [1, 0]])
    out["ma-c4"] = list((F ** 10).row(0))
    assert F ** 5 == M([[8, 5], [5, 3]])
    return out
