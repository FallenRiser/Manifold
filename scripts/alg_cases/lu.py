"""Answers for math-foundations/lu-decomposition. The factors are found by solving L U = A entry by entry (Doolittle's equations),
not by the elimination that the page teaches, and determinants by expansion."""
import random

import sympy as sp

import math_cases as mc

M, N, R = sp.Matrix, sp.Integer, sp.Rational
k = sp.Symbol("k")
rnd = random.Random(9)


def doolittle(A):
    "L, U with ones on the diagonal of L, or None if a division by 0 with something to clear comes up"
    A = M(A)
    n = A.rows
    L, U = sp.eye(n), sp.zeros(n)
    for i in range(n):
        for j in range(i, n):
            U[i, j] = A[i, j] - sum(L[i, t] * U[t, j] for t in range(i))
        for j in range(i + 1, n):
            top = A[j, i] - sum(L[j, t] * U[t, i] for t in range(i))
            if U[i, i] == 0:
                if top != 0:
                    return None
                continue
            L[j, i] = top / U[i, i]
    assert L * U == A
    return L, U


det = lambda A: M(A).det(method="berkowitz")


def compute():
    out = {}
    A = M([[2, 1, 1], [4, 3, 3], [8, 7, 9]])
    L, U = doolittle(A)
    out["l-w1"] = [L[1, 0], L[2, 0], L[2, 1]]
    b = M([3, 7, 13])
    x = A.LUsolve(b)
    out["l-w2"] = [*(U * x), *x]
    A = M([[0, 1, 2], [1, 1, 1], [2, 1, 3]])
    assert doolittle(A) is None
    _, U = doolittle(M([A.row(1), A.row(0), A.row(2)]))
    out["l-w3"] = [*[U[i, i] for i in range(3)], det(A)]
    n = N(300)
    out["l-w4"] = [(n ** 3 / 3 + 100 * n ** 2) / 10 ** 6, 100 * (n ** 3 / 3 + n ** 2) / 10 ** 6]
    # the lab's matrices need what their names say
    assert doolittle([[1, 1, 2], [1, 3, 0], [2, 0, 9]]) and doolittle([[0, 1, 1], [1, 1, 0], [2, 3, 3]]) is None

    L, U = doolittle([[2, 3], [4, 7]])
    out["lu-a1"] = [L[1, 0], U[1, 1]]
    T = sp.diag(2, -1, 3) + M(3, 3, lambda i, j: rnd.randint(1, 5) if j > i else 0)
    swap = lambda X, i, j: X.permute_rows([[i, j]])
    out["lu-a2"] = [det(swap(swap(T, 0, 1), 1, 2)), det(swap(T, 0, 2))]
    mats = [M(3, 3, lambda i, j: rnd.randint(-3, 3)) for _ in range(60)] + [M([[0, 1], [1, 0]])]
    ok = [(X, doolittle(X)) for X in mats]

    def multipliers(X):
        "eliminate, and collect what was subtracted"
        X, S = X.as_mutable().copy(), sp.eye(X.rows)
        for p in range(X.rows):
            for i in range(p + 1, X.rows):
                S[i, p] = X[i, p] / X[p, p] if X[p, p] else N(0)
                X[i, :] = X[i, :] - S[i, p] * X[p, :]
        return S, X
    full = [(X, f) for X, f in ok if f and det(X)]
    out["lu-a3"] = mc.letters(all(multipliers(X)[0] == f[0] for X, f in full), all(multipliers(X)[1] == f[1] for X, f in full), all(f for _, f in ok), all(det(X) == sp.prod([f[1][i, i] for i in range(X.rows)]) for X, f in full))
    out["lu-a4"] = list(M([[1, 0, 0], [2, 1, 0], [-1, 3, 1]]).LUsolve(M([1, 5, 6])))
    out["lu-a5"] = [N(v) for v in range(-20, 21) if doolittle([[1, 2, 3], [2, v, 1], [3, 1, 5]]) is None]

    L, U = doolittle([[1, 2, 3], [2, 5, 8], [3, 8, 14]])
    assert U == L.T
    out["lu-b1"] = [L[1, 0], L[2, 0], L[2, 1]]
    out["lu-b2"] = list((M([[1, 0], [3, 1]]) * M([[2, 1], [0, 4]])).LUsolve(M([4, 20])))
    L, U = doolittle([[2, 4], [6, 15]])
    out["lu-b3"] = [L[1, 0], U[0, 0], U[1, 1], U[0, 1] / U[0, 0]]
    L, U = doolittle([[2, 2], [1, 4]])
    out["lu-b4"] = [L[1, 0], U[1, 1], det([[1, 4], [2, 2]])]
    out["lu-b5"] = mc.letters(*[doolittle(X) is not None for X in ([[1, 2], [2, 4]], [[0, 1], [1, 0]], [[2, 1, 0], [1, 2, 1], [0, 1, 2]], [[1, 1, 1], [1, 1, 2], [1, 2, 1]])])
    v = sp.Symbol("n", positive=True)
    tri = v * (v + 1) / 2                                    # one triangular system, divisions included
    cheap = lambda ops: sp.limit(ops / v ** 2, v, sp.oo) <= 1
    out["lu-b6"] = mc.letters(cheap(2 * tri), cheap(v - 1), cheap(v * tri), cheap(2 * tri))
    assert [sp.limit(f.subs(v, 2 * v) / f, v, sp.oo) for f in (v * (v ** 2 - 1) / 3, 2 * tri)] == [8, 4]
    A = M([[1, 0, 0], [1, 1, 0], [0, 2, 1]]) * M([[1, 1, 0], [0, 1, 1], [0, 0, 2]])
    out["lu-b7"] = list(A.inv().col(2))
    a, b_, c, d, l = sp.symbols("a b c d l")
    only = all(sp.solve([p - q for p, q in zip(M([[1, 0], [l, 1]]) * M([[a, b_], [0, d]]), X[:2, :2])], [l, a, b_, d], dict=True)[0][l] == f[0][1, 0] for X, f in full[:10])
    out["lu-b8"] = mc.letters(only, all(det(X) == det(f[1]) for X, f in full), all(X.inv() == f[0].inv() * f[1].inv() for X, f in full), all(X.T == f[1].T * f[0].T for X, f in full))

    T = M(10, 10, lambda i, j: {0: 2, 1: -1}.get(abs(i - j), 0))
    out["lu-c1"] = [det(T), doolittle(T)[1][9, 9]]
    # any matrix with these leading minors: start from random off-diagonal entries and solve for the diagonal
    X = M(3, 3, lambda i, j: k if i == j else rnd.randint(-3, 3))
    for size, want in ((1, 2), (2, 6), (3, -12)):
        e = det(X[:size, :size].subs({}) if size == 1 else M(size, size, lambda i, j: X[i, j]))
        X[size - 1, size - 1] = sp.solve(e - want, k)[0]
        if size < 3:
            X[size, size] = k
    U = doolittle(X)[1]
    out["lu-c2"] = [U[i, i] for i in range(3)]
    A = M(5, 5, lambda i, j: min(int(i), int(j)) + 1)
    out["lu-c3"] = [det(A), sum(doolittle(A)[1])]
    L = M([[1, 0, 0], [2, 1, 0], [-1, 3, 1]])
    A = L * M([[2, 5, 1], [0, 3, -2], [0, 0, 4]])
    A[2, 2] += 5
    out["lu-c4"] = [det(A)]
    return out
