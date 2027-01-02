"""Answers for networks-on-graphs/one-round-by-hand: rounds on small graphs, played through."""
import math

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/graphs/round.tsx", "src/app/learn/networks-on-graphs/one-round-by-hand/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))


def table(n, E):
    A = sp.eye(n)
    for a, b in E:
        A[a, b] = A[b, a] = 1
    return A


mean = lambda A: sp.diag(*[R(1, sum(A[i, :])) for i in range(A.shape[0])]) * A
path = lambda n: [(i, i + 1) for i in range(n - 1)]


def colours(n, E, k):
    F = [[j for a, b in E for i_, j in ((a, b), (b, a)) if i_ == i] for i in range(n)]; c = [0] * n
    for _ in range(k):
        c = [(c[i], tuple(sorted((c[j] for j in F[i]), key=str))) for i in range(n)]
    return len(set(c))


def compute():
    o = {}
    A, x = table(4, path(4)), sp.Matrix([8, 0, 4, 2]); o["nf-a1"] = list(mean(A) * x); y = A * x; o["nf-a2"] = [*y, (A * y)[1]]
    o["nf-a3"] = [1 / sp.sqrt(32), R(1, 4)]
    o["nf-a4"] = [q(100 * 16 + 16 + 16 * 7 + 7)] * 2
    o["nf-a5"] = mc.letters(True, False, True, False)
    B = mean(table(4, [(0, 1), (1, 2), (0, 2), (2, 3)])); v = (B ** 2 * sp.Matrix([0, 0, 0, 12]))[0]; o["nf-b1"] = [v, v / 12]
    Z = np.array([[1, 0], [0, 1], [2, 0]]); e = np.exp(Z @ Z[0]); w = e / e.sum(); o["nf-b2"] = [*(rnd(a, 3) for a in w), rnd(w @ Z[:, 0], 3)]
    S = mean(table(5, [(0, i) for i in range(1, 5)])); x = sp.Matrix([1, 0, 0, 0, 0]); a, b = S * x, S ** 2 * x; o["nf-b3"] = [a[0], a[1], b[0], b[1]]
    o["nf-b4"] = [q(1 + 30 + 30 * 29 + 30 * 29 * 29), q(1 + 10 + 50 + 250)]
    P, Q = [1, 1, 2, 2], [1, 2]; assert R(sum(P), 4) == R(sum(Q), 2) and max(P) == max(Q); o["nf-b5"] = [q(sum(P)), q(sum(Q))]
    C = mean(table(5, [(0, 1), (1, 2), (0, 2), (3, 4)])) ** 40 * sp.Matrix([6, 0, 3, 10, 0]); o["nf-c1"] = [C[0], C[3]]
    T = mean(table(3, path(3))); l = T.T.eigenvects(); one = next(v[2][0] for v in l if v[0] == 1); one = one / sum(one); lam = sorted((abs(v[0]) for v in l), reverse=True)[1]; n = 0
    while lam ** n >= R(1, 1000):
        n += 1
    o["nf-c2"] = [*one, lam, q(n)]
    o["nf-c3"] = [q(colours(5, path(5), k)) for k in (1, 2, 6)]
    maj = lambda h: sum(math.comb(5, k) * h ** k * (1 - h) ** (5 - k) for k in (3, 4, 5)); o["nf-c4"] = [rnd(maj(.8), 3), rnd(maj(.2), 3)]
    A = table(4, [(0, 1), (0, 2), (0, 3), (1, 2)]); x = sp.Matrix([0, 6, 3, 9]); o["f-w1"] = list(mean(A) * x); o["f-w4"] = [R(1, 3), R(1, 4), (mean(A) ** 60 * x).applyfunc(lambda v: sp.nsimplify(round(float(v), 9)))[0]]
    d = [sum(A[i, :]) for i in range(4)]; G = sp.Matrix(4, 4, lambda i, j: A[i, j] / sp.sqrt(d[i] * d[j])); o["f-w2"] = [G[0, 3], rnd((G * sp.Matrix([1, 1, 1, 1]))[3], 3)]
    M = mean(table(5, path(5))); o["f-w3"] = [(M ** 4 * sp.Matrix([0, 0, 0, 0, 1]))[0]]
    return o
