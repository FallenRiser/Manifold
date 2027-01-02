"""Answers for support-vector-regression/by-hand: the loss itself, small programs for the flattest line, and scikit-learn's own SVR."""
import numpy as np
import sympy as sp
from scipy.optimize import linprog, minimize_scalar
from sklearn.svm import SVR

import math_cases as mc

MOD, PAGE = "src/content/learning/svr.tsx", "src/app/learn/support-vector-regression/by-hand/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))
loss = lambda m, e: np.maximum(0, np.abs(np.asarray(m, float)) - e)


def flattest(P, e):
    "smallest |w| with every point within e of w x + b, by two linear programs (w up to a sign), and None if there is no such line"
    best = None
    for s in (1, -1):
        A = [[x, 1] for x, _ in P] + [[-x, -1] for x, _ in P]; b = [y + e for _, y in P] + [e - y for _, y in P]
        o = linprog([s, 0], A_ub=A, b_ub=b, bounds=[(0, None) if s > 0 else (None, 0), (None, None)])
        if o.status == 0 and (best is None or abs(o.x[0]) < abs(best[0])):
            best = o.x
    return best


def compute():
    o = {}
    o["sv-a1"] = [rnd(v, 6) for v in loss([.3, -.7, 1.5, -.5], .5)]
    m = np.array([.1, .9, 1., -1.4, -.6]); inside = np.abs(m) < 1
    o["sv-a2"] = mc.letters(inside.sum() == 3, not inside[2], not inside[1], not inside[3])
    m = np.array([1, 2, 6.]); c = [m ** 2, m, loss(m, 2)]
    o["sv-a3"] = [rnd(v.sum(), 6) for v in c] + [rnd(100 * v[2] / v.sum(), 0) for v in c]
    o["sv-a4"] = mc.letters(np.allclose(loss([1, -3], 0), [1, 3]), np.allclose(loss([1, -3], 0), [1, 9]), np.allclose(loss([1, -3], 0), 0), loss([-3], 0)[0] == 0)
    y = [3, 5, 6, 7]; f = minimize_scalar(lambda h: max(abs(v - h) for v in y), bounds=(0, 10), method="bounded", options={"xatol": 1e-9}); o["sv-a5"] = [rnd(f.fun, 4), rnd(f.x, 4)]
    A, B = (lambda C: .5 * 4 + C * 0), (lambda C: .5 * 1 + C * 1); C = sp.Symbol("C")
    o["sv-b1"] = [rnd(A(1), 6), rnd(B(1), 6), sp.solve(sp.Rational(1, 2) + C - 2, C)[0]]
    o["sv-b2"] = [rnd(v, 4) for v in flattest([(0, 1), (5, 11)], 2)]
    s = SVR(kernel="linear", C=1e6, epsilon=2, tol=1e-9).fit([[0], [5]], [1, 11]); assert abs(s.coef_[0, 0] - 1.2) < 1e-4 and abs(s.intercept_[0] - 3) < 1e-3
    w = -.5 * 1 + .5 * 3; b = (5 - 1) - w * 3; o["sv-b3"] = [rnd(w, 6), rnd(b, 6), rnd(10 * w + b, 6)]
    # the same model the other way round: a table for which these really are the support vectors
    s = SVR(kernel="linear", C=100, epsilon=1, tol=1e-9).fit([[1], [3]], [1, 5]); assert np.allclose([s.coef_[0, 0], s.intercept_[0]], [1, 1], atol=1e-3) and np.allclose(sorted(s.dual_coef_[0]), [-.5, .5], atol=1e-3)
    f = lambda x: 3 * np.exp(-.5 * x ** 2) - 3 * np.exp(-.5 * (x - 2) ** 2) + 4; o["sv-b4"] = [rnd(f(0), 2), rnd(f(1), 6), rnd(f(100), 6)]
    o["sv-b5"] = [rnd(2 * loss([3], 1)[0], 6), rnd(2 * loss([30], 1)[0], 6), q(9), q(900)]
    P = [(0, 0), (2, 3), (4, 10)]; assert flattest(P, .99) is None; o["sv-c1"] = [rnd(v, 4) for v in flattest(P, 1)]
    g = np.random.default_rng(0); X = g.uniform(-2, 2, (40, 1)); y = 5 * np.sin(2 * X[:, 0]) + g.normal(0, 2, 40); fit = lambda k, C, e: SVR(C=C, epsilon=e, gamma=1, tol=1e-8).fit(X, k * y).predict(X)
    a, b, wrong = fit(1, 5, 2), fit(10, 50, 20), fit(10, 5, 20); assert np.allclose(b, 10 * a, atol=1e-3) and not np.allclose(wrong, 10 * a, atol=1); o["sv-c2"] = [q(20), q(50)]
    m = loss([1, -3, 2, 5, -.5], 2); o["s-w1"] = [rnd(v, 6) for v in m] + [q(3)]
    o["s-w2"] = [rnd(v, 4) for v in flattest([(0, 0), (4, 8)], 1)]
    o["s-w3"] = [rnd(.5 * 9 + 2 * 0, 6), rnd(.5 * 4 + 2 * 1, 6)]
    f = lambda x: 2 * np.exp(-(x - 1) ** 2) - 2 * np.exp(-(x - 2) ** 2) + 5; o["s-w4"] = [rnd(f(1), 2), rnd(f(2), 2), rnd(f(50), 4)]
    return o
