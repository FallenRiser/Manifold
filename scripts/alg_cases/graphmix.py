"""Answers for networks-on-graphs/mixed-set, played through."""
import itertools
import math

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/graphs/mixed.tsx", "src/app/learn/networks-on-graphs/mixed-set/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))


def far(n, E):
    D = np.full((n, n), 99); np.fill_diagonal(D, 0)
    for a, b in E:
        D[a, b] = D[b, a] = 1
    for k in range(n):
        D = np.minimum(D, D[:, [k]] + D[[k], :])
    return D


def compute():
    o = {}
    o["ng-a1"] = [rnd(156 / 34, 2), q(156), rnd(156 / 34 ** 2, 3)]
    v = [1, 1, 1, 1, 3, 5]; o["ng-a2"] = [q(sum(v)), R(sum(v), 6), q(max(v)), q(2 * sum(v)), R(2 * sum(v), 12), q(max(v))]
    C, S = far(5, [(i, i + 1) for i in range(4)]), far(5, [(0, i) for i in range(1, 5)]); o["ng-a3"] = [q(int(C.sum()) // 2), q(int(S.sum()) // 2), q(int((C == 3).sum()) // 2), q(int((S == 3).sum()) // 2)]
    L = np.array([[1, 1, 0], [0, 1, 1], [1, 1, 1]]); o["ng-a4"] = [q(int((L @ L.T @ L)[0, 2]))]
    o["ng-a5"] = mc.letters(True, True, False, True)
    P = far(6, [(i, i + 1) for i in range(5)]); H = far(7, [(i, i + 1) for i in range(5)] + [(i, 6) for i in range(6)]); o["ng-a6"] = [q(int(P[0, 5])), q(int(H[0, 5]))]
    o["ng-b1"] = [rnd(.6 ** 2 + .4 ** 2, 9)]
    e = np.exp(np.r_[np.full(4, 2.), np.zeros(4)]); o["ng-b2"] = [rnd(e[4:].sum() / e.sum(), 3), R(1, 2)]
    o["ng-b3"] = [q(3 ** 6), q(3 ** 6 * 3), q(3 ** 6)]
    no = math.comb(10_000, 2) - 50_000; o["ng-b4"] = [q(no), rnd(45_000 / (45_000 + .001 * no), 3)]
    o["ng-b5"] = mc.letters(False, True, True, False)
    o["ng-b6"] = [q(21), q(1), rnd(1.5 / math.sqrt(5), 2)]
    A = np.zeros((20, 20), int)                              # everybody has three friends and there's no triangle: two rings of ten and rungs
    for i in range(10):
        for a, b in ((i, (i + 1) % 10), (10 + i, 10 + (i + 1) % 10), (i, 10 + i)):
            A[a, b] = A[b, a] = 1
    assert (A.sum(0) == 3).all(); o["ng-c1"] = [q(int(np.trace(A @ A))), q(int(np.trace(A @ A @ A)))]
    a, b = 49 * .2, 50 * .02; o["ng-c2"] = [rnd(a, 9), rnd(b, 9), rnd((a - b) / (a + b), 3), rnd(4 / (a + b), 3)]
    T = {tuple(sorted(tuple(sorted((p[i], p[i + 1]))) for i in range(3))) for p in itertools.permutations(range(4))}; o["ng-c3"] = [q(2 ** 6), q(len(T))]
    def end(al, lam):
        c = 1.
        for _ in range(2000):
            c = al + (1 - al) * lam * c
        return rnd(c, 3)
    o["ng-c4"] = [end(.1, 1.), end(.1, .5)]
    return o
