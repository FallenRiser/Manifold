"""Answers for math-foundations/rank-and-systems. How many solutions a system has is found by solving it with sympy, for each value
of the letter near the answer, and "always" is tried on random matrices of the given shape and rank."""
import random

import sympy as sp

import math_cases as mc

M, N = sp.Matrix, sp.Integer
x, y, z, k, a, b = sp.symbols("x y z k a b", real=True)
rnd = random.Random(2)


def kind(A, rhs):
    "0, 1 or 2 for none, one, infinitely many"
    A, rhs = M(A), M(rhs)
    s = sp.linsolve((A, rhs), *sp.symbols(f"v:{A.cols}"))
    if s is sp.S.EmptySet or not s:
        return 0
    return 2 if any(t.free_symbols for t in list(s)[0]) else 1


def shaped(m, n, rank=None):
    if rank is None:
        return M(m, n, lambda i, j: rnd.randint(-2, 2))
    if rank == 0:
        return sp.zeros(m, n)
    while True:                                              # m by rank times rank by n has at most this rank
        A = M(m, rank, lambda i, j: rnd.randint(-2, 2)) * M(rank, n, lambda i, j: rnd.randint(-2, 2))
        if A.rank() == rank:
            return A


vec = lambda m: [rnd.randint(-3, 3) for _ in range(m)]


def kinds(m, n, rank, tries=25):
    "for matrices of this shape, how the systems turn out over many right sides, reachable ones included"
    out = []
    for _ in range(tries):
        A = shaped(m, n, rank)
        out.append({kind(A, v) for v in [vec(m) for _ in range(6)] + [list(A * M(vec(n))) for _ in range(3)]} | {kind(A, [0] * m) + 10})
    return out


def compute():
    out = {}
    hit = [(p, q) for p in range(-8, 9) for q in range(-8, 9) if kind([[1, 2], [2, p]], [3, q]) == 2]
    assert len(hit) == 1
    out["s-w1"] = [N(v) for v in hit[0]]
    S = lambda v: ([[1, 1, 1], [1, 2, 4], [1, 4, 10]], [1, v, v * v])
    out["s-w2"] = [N(v) for v in range(-20, 21) if kind(*S(v))]
    assert all(kind(*S(v)) != 1 for v in range(-20, 21))
    A, rhs = M([[1, 1, 1], [1, 2, 3]]), M([6, 14])
    p = sp.solve(list(A * M([x, y, 0]) - rhs), [x, y])
    q = sp.solve(list(A * M([x, y, 1])), [x, y])
    out["s-w3"] = [p[x], p[y], q[x], q[y]]
    A, rhs = M([[2, 1, 1], [1, -1, 1], [1, 2, -1]]), M([7, 2, 2])
    B = A.copy()
    B[:, 1] = rhs
    out["s-w4"] = [A.det(), B.det(), A.LUsolve(rhs)[1]]
    assert list(A.LUsolve(rhs)) == [1, 2, 3]

    K = kinds(3, 4, 3)
    out["sy-a1"] = mc.letters(all(0 not in s for s in K), all(1 not in s for s in K), any(1 in s for s in K), all(len(shaped(3, 4, 3).nullspace()) == 1 for _ in range(20)))
    out["sy-a2"] = [N(v) for v in range(-30, 31) if kind([[2, 3], [4, v]], [5, 1]) == 0]
    out["sy-a3"] = [N(len(shaped(4, 5, 3).nullspace())), N(len(shaped(6, 4, 4).nullspace()))]
    out["sy-a4"] = list(M([[3, 2], [1, 4]]).LUsolve(M([12, 14])))
    K, sq = kinds(3, 3, 3), [shaped(3, 3, 3) for _ in range(20)]
    out["sy-a5"] = mc.letters(all(11 in s for s in K), all(s == {1, 11} for s in K), all(not A.nullspace() for A in sq), any(0 in s for s in K))

    hit = [v for v in range(-30, 31) if kind([[1, 2], [2, 1], [3, 3]], [4, 5, v])]
    assert len(hit) == 1
    out["sy-b1"] = [N(hit[0]), *M([[1, 2], [2, 1]]).LUsolve(M([4, 5]))]
    got = {v: kind([[v, 1], [1, v]], [1, 1]) for v in range(-9, 10)}
    out["sy-b2"] = [N(v) for w in (2, 0) for v, g in got.items() if g == w]
    K = kinds(5, 3, 3)
    out["sy-b3"] = mc.letters(all(2 not in s for s in K), all(0 not in s for s in K), all(0 in s for s in K), all(11 in s for s in K))
    d = M([3, 0, 4]) - M([1, 2, 0])
    d = d / d[0]
    t = sp.solve(0 + sp.Symbol("t") * d[2] - 2)[0]
    out["sy-b4"] = [d[1], d[2], *(M([1, 2, 0]) + t * d)[:2]]
    hit = [(p, q) for p in range(-3, 12) for q in range(0, 25) if kind([[1, 1, 1], [1, 2, 3], [1, 3, p]], [6, 10, q]) == 2]
    assert len(hit) == 1
    out["sy-b5"] = [N(v) for v in hit[0]]
    out["sy-b6"] = [N(v) for v in range(-20, 21) if kind([[2 - v, 1], [1, 2 - v]], [0, 0]) == 2]
    K = kinds(3, 5, None) + kinds(3, 5, 2, 5) + kinds(3, 5, 0, 1)
    out["sy-b7"] = mc.letters(all(12 in s for s in K), all(0 not in s for s in K), all(1 not in s for s in K), all(shaped(3, 5).rank() <= 3 for _ in range(30)))

    p, q = M([1, 0, 2]), M([0, 3, 1])
    A = M.hstack(*(M([list(q - p)]).nullspace())).T          # a matrix of rank 2 with q - p in its null space
    assert A.rank() == 2 and A * p == A * q
    s = sp.solve([*(A * M([x, y, z]) - A * p), x + y + z], [x, y, z])
    out["sy-c1"] = [s[x], s[y], s[z]]
    got = {v: kind([[v, 1, 1], [1, v, 1], [1, 1, v]], [1, 1, 1]) for v in range(-9, 10)}
    out["sy-c2"] = [N(v) for w in (2, 0) for v, g in got.items() if g == w] + [M([[3, 1, 1], [1, 3, 1], [1, 1, 3]]).LUsolve(M([1, 1, 1]))[0]]
    ok = {m: any({0, 1} <= s for r_ in range(min(m, 3) + 1) for s in kinds(m, 3, r_, 6)) for m in (1, 2, 3, 4)}
    out["sy-c3"] = [N(min(m for m, v in ok.items() if v))]
    s = sp.solve([a * 3 + b * 4 - 1, a * 7 + b * 10 - 1, a + b - 1], [a, b])
    out["sy-c4"] = [s[a] * 315 + s[b] * 420]
    return out
