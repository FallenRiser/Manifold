"""Answers for math-foundations/gaussian-elimination. Solutions come from sympy, and costs from an elimination that counts its own
operations and the zeros it fills."""
import random
from itertools import combinations, product

import sympy as sp

import math_cases as mc

M, N = sp.Matrix, sp.Integer
k = sp.Symbol("k")
rnd = random.Random(7)


def solve(rows):
    A = M(rows)
    return list(A[:, :-1].LUsolve(A[:, -1]))


def run(pattern, rhs=0):
    """Eliminate a matrix with this pattern of nonzeros and random entries, skipping zeros: (divisions and multiplications,
    row subtractions, zeros that filled up, operations of back substitution)."""
    n = len(pattern)
    A = [[sp.Rational(rnd.randint(1, 9), 7) if v else N(0) for v in row] + [N(rnd.randint(1, 9)) for _ in range(rhs)] for row in pattern]
    for i in range(n):
        A[i][i] += 40                                        # no swap needed
    ops = subs = fill = 0
    for p in range(n):
        for i in range(p + 1, n):
            if A[i][p] == 0:
                continue
            m = A[i][p] / A[p][p]
            ops, subs = ops + 1, subs + 1
            A[i][p] = N(0)
            for j in range(p + 1, n + rhs):
                if A[p][j] != 0:
                    ops += 1
                    fill += A[i][j] == 0 and j < n
                    A[i][j] -= m * A[p][j]
    back = 0
    for _ in range(max(rhs, 1)):
        for i in range(n):
            back += 1 + sum(A[i][j] != 0 for j in range(i + 1, n))
    return N(ops), N(subs), N(fill), N(back)


full = lambda n: [[1] * n for _ in range(n)]


def compute():
    out = {}
    out["e-w1"] = solve([[1, 1, 1, 6], [2, 3, 1, 11], [1, -1, 2, 5]])
    A = M([[1, 2, 1, 3], [2, 4, 3, 8], [1, 2, 2, 5]])
    s = [v for v in A.nullspace() if v[3] == 1 and v[1] == 0][0]
    out["e-w2"] = [N(len(A.nullspace())), s[0], s[2]]
    out["e-w3"] = list(M([[1, 0, 1], [0, 1, 1], [1, 1, 1]]).inv().row(0))
    big = [run(full(n))[0] for n in (12, 24)]
    assert run(full(4))[0] == 4 * (4 ** 2 - 1) // 3 and 7.9 < big[1] / big[0] < 8.1
    out["e-w4"] = [run(full(4))[0], run(full(4))[3], N(round(big[1] / big[0]))]
    # the systems of the lab
    ranks = lambda R: (M(R)[:, :-1].rank(), M(R).rank())
    assert [ranks(R) for R in ([[1, 1, 1, 6], [2, 3, 1, 11], [1, -1, 2, 5]], [[0, 1, 2, 7], [1, -1, 0, 3], [2, 0, 1, 8]], [[1, 2, 1, 4], [2, 5, 4, 11], [1, 3, 3, 7]], [[1, 1, 2, 3], [2, 1, 3, 5], [3, 2, 5, 9]])] == [(3, 3), (3, 3), (2, 2), (2, 3)]

    out["ge-a1"] = solve([[1, 3, 10], [2, -1, -1]])
    # which moves keep the solutions of every small system
    rows = list(product((-1, 0, 1), repeat=3))
    pts = lambda S: {p for p in product(range(-3, 4), repeat=2) if all(a * p[0] + b * p[1] == c for a, b, c in S)}
    sys_ = [(u, v) for u in rows for v in rows]
    add = lambda u, v, t: tuple(a + t * b for a, b in zip(u, v))
    out["ge-a2"] = mc.letters(*[all(pts(S) == pts(f(*S)) for S in sys_) for f in (lambda u, v: (v, u), lambda u, v: (u, add(v, u, 3)), lambda u, v: (add(u, u, -1), v), lambda u, v: (add(u, u, -3), v))])
    m = sp.Rational(6, 2)
    out["ge-a3"] = [m, *(M([[6, 5, 1]]) - m * M([[2, 1, -1]]))[1:]]
    A = M([[1, 2, 0, 1, 4], [0, 0, 3, 1, 0], [0, 0, 0, 0, 2]])
    out["ge-a4"] = [N(A.rank()), N(len(A.nullspace()))]
    out["ge-a5"] = mc.letters(*[M(X).rref()[0] == M(X) for X in ([[1, 0, 2], [0, 1, 3]], [[1, 2, 0], [0, 0, 1]], [[1, 1, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0]])])

    out["ge-b1"] = solve([[0, 1, 2, 7], [1, -1, 0, 3], [2, 0, 1, 8]])
    A = M([[1, 2, 1], [2, k, 3], [1, 1, 5]])
    bad = sp.solve(A[:2, :2].det(), k)                       # the second pivot is this minor over the first
    out["ge-b2"] = [*bad, N(A.subs(k, bad[0]).rank())]
    I = M([[1, 2, 0], [0, 1, 3], [0, 0, 1]]).inv()
    out["ge-b3"] = [I[0, 1], I[0, 2], I[1, 2]]
    ops, _, _, back = run(full(10), rhs=5)
    out["ge-b4"] = [run(full(10))[0], ops + back]
    one = run(full(10), rhs=1)
    assert one[0] + one[3] == 430
    sols = lambda row: sp.solve([sum(c * v for c, v in zip(row, sp.symbols("x y z"))) - row[3]], sp.symbols("x y z"), dict=True)
    z = sp.Symbol("z")
    out["ge-b5"] = mc.letters(sols([0, 0, 0, 0]) in ([], [{}]) and M([[0, 0, 0, 0]]).rank() == 0, M([[0, 0, 0]]).rank() < M([[0, 0, 0, 5]]).rank(), sols([0, 0, 2, 6]) == [{z: 3}], sols([0, 0, 2, 0]) == [])
    v = {(w[2], w[3]): w for w in M([[1, 1, 1, 1], [1, 2, 3, 4]]).nullspace()}
    out["ge-b6"] = [v[1, 0][0], v[1, 0][1], v[0, 1][0], v[0, 1][1]]
    band = lambda n: [[int(abs(i - j) <= 1) for j in range(n)] for i in range(n)]
    three = run(band(12))
    assert three[1] == 11 and three[2] == 0 and run(full(12))[1] == 12 * 11 // 2
    out["ge-b7"] = [N(100 - 1), N(100 * 99 // 2)]
    same = [True] * 4
    for _ in range(80):
        A = M(3, 4, lambda i, j: rnd.choice((0, 0, 1, 2, -1)))
        U = A.rref()[0]
        same[0] &= [list(w) for w in A.nullspace()] == [list(w) for w in U.nullspace()]
        same[1] &= M.vstack(A, U).rank() == A.rank() == U.rank()
        same[2] &= M.hstack(A, U).rank() == A.rank()
        same[3] &= A.rank() == U.rank()
    out["ge-b8"] = mc.letters(*same)

    out["ge-c1"] = solve([[int(i != j) for j in range(4)] + [9 - i] for i in range(4)])
    arrow = [[int(i == j or i == 0 or j == 0) for j in range(10)] for i in range(10)]
    out["ge-c2"] = [run(arrow)[2], run([row[::-1] for row in arrow[::-1]])[2]]
    L = M([[int(j <= i) for j in range(50)] for i in range(50)])
    out["ge-c3"] = [L.LUsolve(M([(i + 1) ** 2 for i in range(50)]))[49]]

    def most(m, n):
        "largest number of nonzeros over all choices of pivot columns: a free column can fill the rows of the pivots left of it"
        return N(max(sum(sum(p < c for p in P) for c in range(n) if c not in P) + len(P) for s in range(m + 1) for P in combinations(range(n), s)))
    out["ge-c4"] = [most(3, 5), most(4, 6)]
    return out
