"""Answers for logistic-regression/by-hand. Probabilities come from exact exponentials (sympy), gradients from differentiating the
written-out loss, and best fits from a numerical minimiser. "Always true" is tried on random values."""
import math
import random
import re

import numpy as np
import sympy as sp

import math_cases as mc

R, N, ln, exp = sp.Rational, sp.Integer, sp.log, sp.exp
MOD, PAGE = "src/content/learning/logistic.tsx", "src/app/learn/logistic-regression/by-hand/page.tsx"
rnd = random.Random(3)
rng = np.random.default_rng(3)
sig = lambda z: sp.nsimplify(sp.simplify(1 / (1 + exp(-z))))
odds = lambda p: p / (1 - p)
f = lambda z: 1 / (1 + math.exp(-z))


def newton(X, y, lam=0.0, steps=60):
    "the best weights of a logistic regression, numerically. X has its own column of ones if there's an intercept"
    w = np.zeros(X.shape[1])
    for _ in range(steps):
        p = 1 / (1 + np.exp(-X @ w))
        G = (X.T * (p * (1 - p))) @ X + lam * np.eye(len(w))
        w = w - np.linalg.solve(G, X.T @ (p - y) + lam * w)
    return w


def nll(X, y, w):
    z = X @ w
    return float(np.sum(np.logaddexp(0, np.where(y == 1, -z, z))))


def step(xs, ys, rate, mean):
    "one step of gradient descent from 0, by differentiating the loss itself. Returns the weights (features first, then b)."
    d = len(xs[0])
    w = sp.symbols(f"w0:{d + 1}")
    L = 0
    for x, y in zip(xs, ys):
        z = w[-1] + sum(a * v for a, v in zip(w, x))
        p = 1 / (1 + exp(-z))
        L += -(ln(p) if y else ln(1 - p))
    L = L / len(xs) if mean else L
    zero = {v: 0 for v in w}
    return [sp.nsimplify(sp.simplify(-rate * sp.diff(L, v).subs(zero))) for v in w]


def soft(zs):
    e = [sp.simplify(exp(z)) for z in zs]
    return [sp.nsimplify(v / sum(e)) for v in e]


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    for p, o, z in re.findall(r'\["([\d.]+)", "([\d/]+)", (?:r`|")([^`"]*)', re.search(r"const THREE.*?\];", page, re.S)[0]):
        p = sp.nsimplify(p, rational=True)
        assert odds(p) == R(o) and (z == "0" or abs(float(z.split("approx ")[1]) - math.log(float(R(o)))) < .06)
    for _ in range(300):
        z, w = rnd.uniform(-5, 5), rnd.uniform(-2, 2)
        assert abs(f(-z) - 1 + f(z)) < 1e-12 and abs(f(z + w) - f(z)) <= abs(w) / 4 + 1e-12 and abs(odds(f(z + w)) / odds(f(z)) - math.exp(w)) < 1e-6 * math.exp(w)
        y, h = rnd.randint(0, 1), 1e-6
        L = lambda z: -math.log(f(z) if y else 1 - f(z))
        assert abs((L(z + h) - L(z - h)) / 2 / h - (f(z) - y)) < 1e-5
    X = np.column_stack([rng.normal(size=(40, 2)), np.ones(40)])
    y = (X @ [1, -1, .3] + rng.logistic(size=40) > 0).astype(int)
    w = newton(X, y)
    p = 1 / (1 + np.exp(-X @ w))
    assert np.allclose(X.T @ (p - y), 0, atol=1e-8) and np.isclose(p.sum(), y.sum())
    assert all(nll(X, y, w) <= nll(X, y, w + rng.normal(size=3) * .1) for _ in range(200))
    for _ in range(200):                                         # no hill between two points
        a, b, t = rng.normal(size=3) * 3, rng.normal(size=3) * 3, rng.random()
        assert nll(X, y, t * a + (1 - t) * b) <= t * nll(X, y, a) + (1 - t) * nll(X, y, b) + 1e-9
    assert odds(R(6, 10)) / odds(R(2, 10)) == 6 and abs(odds(.02) / odds(.01) - 2) < .03 and round(math.log(2), 2) == .69 and round(math.log(100), 1) == 4.6
    hours = np.array([float(v) for v in re.search(r"hours\s*= np.array\(\[([^\]]+)\]", page)[1].split(",")])
    passed = np.array([int(v) for v in re.search(r"passed = np.array\(\[([^\]]+)\]", page)[1].split(",")])
    w = newton(np.column_stack([hours, np.ones(10)]), passed)
    assert abs(math.exp(w[0]) - 3.9) < .05 and passed.sum() == 5
    # the lab
    big = max(range(-40, 31), key=lambda k: f(k / 10 + 1) - f(k / 10))
    assert big / 10 == -.5

    # --- worked examples ---
    x1, x2 = sp.symbols("x1 x2")
    z = -ln(3) + x1 * ln(3) + x2 * ln(2)
    o = lambda a, b: sp.simplify(exp(z.subs({x1: a, x2: b})))
    out["l-w1"] = [o(2, 2), sig(z.subs({x1: 2, x2: 2})), sig(z.subs({x1: 1, x2: 2}))]
    assert o(1, 0) == 1
    w, b, P = sp.Matrix([3, 4]), -10, sp.Matrix([4, 2])
    t = sp.symbols("t")
    zz = lambda q: w.dot(q) + b
    a, c = sp.symbols("a c")
    near = sp.solve([sp.diff((a - 4) ** 2 + (c - 2) ** 2 - t * (3 * a + 4 * c - 10), v) for v in (a, c)] + [3 * a + 4 * c - 10], [a, c, t], dict=True)[0]
    out["l-w2"] = [zz(P), sp.sqrt((near[a] - 4) ** 2 + (near[c] - 2) ** 2), sp.solve(3 * a - 10)[0], sp.solve(4 * c - 10)[0]]
    assert (near[a], near[c]) == (R(28, 10), R(4, 10))
    rows = mc.tables(PAGE, "n={3}")[None][1]
    s = step([[r[0]] for r in rows], [r[1] for r in rows], R(6, 10), True)
    out["l-w3"] = [sig(0), *s]
    assert [s[1] + s[0] * r[0] for r in rows] == [R(7, 10), R(19, 10), R(-11, 10)]
    p, q = soft([ln(2), ln(3), ln(5)]), soft([ln(2), ln(3), ln(5) + ln(2)])
    out["l-w4"] = [*p, q[1], q[2]]

    # --- band 1 ---
    back = lambda o: sp.solve(odds(t) - o, t)[0]
    out["lo-a1"] = [odds(R(3, 4)), back(R(1, 4))]
    out["lo-a2"] = [sig(ln(9)), sig(-ln(9))]
    slope = [f(z / 100) * (1 - f(z / 100)) for z in range(-300, 301)]
    out["lo-a3"] = mc.letters(sig(0) == R(1, 2), all(abs(f(-z) + f(z) - 1) < 1e-12 for z in (.3, 2, -4)), all(abs(f(2 * z) - 2 * f(z)) < 1e-9 for z in (0, 1, -1)), slope.index(max(slope)) == 300)
    out["lo-a4"] = [sp.simplify(-ln(R(1, 2)) / ln(2)), sp.simplify(-ln(1 - R(3, 4)) / ln(2))]
    assert math.log(100) / math.log(2) > 6
    up = lambda p, n=1: f(math.log(p / (1 - p)) + .7 * n)
    ratio = [odds(up(p)) / odds(p) for p in (.1, .5, .9)]
    out["lo-a5"] = mc.letters(all(abs(v - 2) < .05 for v in ratio), abs(up(.2) - .9) < .05, abs(odds(up(.3, 2)) / odds(.3) - 4) < .2, abs(up(.5) - .67) < .01)
    assert round(up(.95), 3) in (.974, .975) and abs(up(.95) - .95 - .024) < .0015 and abs(up(.5) - .5 - .17) < .005

    # --- band 2 ---
    x = sp.symbols("x")
    z = -2 * ln(3) + x * ln(3)
    out["lo-b1"] = [sig(z.subs(x, 1)), next(N(v) for v in range(20) if sig(z.subs(x, v)) == R(9, 10))]
    X = np.array([[0, 1]] * 100 + [[1, 1]] * 100, float)
    y = np.array([1] * 25 + [0] * 75 + [1] * 60 + [0] * 40)
    w = newton(X, y)
    out["lo-b2"] = [sp.nsimplify(round(math.exp(w[1]), 9), rational=True), sp.nsimplify(round(math.exp(w[0]), 9), rational=True)]
    ok = [True] * 4
    for _ in range(300):
        w, xx = rng.normal(size=3), rng.normal(size=3)
        z = float(w @ xx)
        ok[1] &= abs(f(2 * z) - .5) > abs(f(z) - .5)
        ok[3] &= (f(z) >= .5) == (f(2 * z) >= .5)
    X = np.column_stack([hours, np.ones(10)])
    best = newton(X, passed)
    ok[2] = nll(X, passed, 2 * best) < nll(X, passed, best)
    out["lo-b3"] = mc.letters(*ok)
    spam = lambda t: next(N(v) for v in range(30) if back(R(1, 4) * 2 ** v) >= t)
    out["lo-b4"] = [spam(R(1, 2)), spam(R(8, 10))]
    s = step([[2, -1]], [1], R(4, 10), False)
    out["lo-b5"] = [*s, 2 * s[0] - s[1] + s[2]]
    zs = [ln(2), ln(3), ln(7)]
    p = soft(zs)
    z1, z2 = R(3, 2), R(-1, 3)
    out["lo-b6"] = mc.letters(sum(p) == 1, all(sp.simplify(a - b) == 0 for a, b in zip([exp(v + 5) / sum(exp(u + 5) for u in zs) for v in zs], p)), soft([2 * v for v in zs]) == p, sp.simplify(exp(z1) / (exp(z1) + exp(z2)) - 1 / (1 + exp(-(z1 - z2)))) == 0)
    assert soft([N(0), ln(3)]) == [R(1, 4), R(3, 4)] and soft([N(0), 2 * ln(3)]) == [R(1, 10), R(9, 10)]
    W = [[f"w{k}{j}" for j in range(11)] for k in range(4)]
    out["lo-b7"] = [N(sum(map(len, W))), N(4), N(len([(a, b) for a in range(4) for b in range(a)]))]
    w = newton(np.ones((120, 1)), np.array([1] * 30 + [0] * 90))
    out["lo-b8"] = [sp.nsimplify(round(f(w[0]), 9), rational=True), sp.nsimplify(round(math.exp(w[0]), 9), rational=True)]

    # --- band 3 ---
    X = np.column_stack([rng.normal(size=50), np.ones(50)])
    y = np.zeros(50, int)
    y[np.argsort(X[:, 0] + rng.normal(size=50) * .7)[-20:]] = 1
    p = 1 / (1 + np.exp(-X @ newton(X, y)))
    assert np.isclose(p.sum(), 20)                               # whatever the data: the count of yes
    out["lo-c1"] = [N(20 - 6), R(20 - 6, 20)]
    k = odds(R(1, 2)) / odds(R(2, 10))
    out["lo-c2"] = [back(k * odds(R(1, 2))), back(k * odds(R(8, 10)))]
    X, y = np.array([[1, 1], [2, 1], [3, 1], [4, 1.]]), np.array([0, 0, 1, 1])
    at = lambda s: nll(X, y, np.array([s, -2.5 * s]))
    falls = [at(s) for s in (1, 4, 16, 64)]
    w, ws = np.zeros(2), []
    for i in range(1, 40001):
        p = 1 / (1 + np.exp(-X @ w))
        w = w - .5 * X.T @ (p - y) / 4
        if i in (10, 100, 1000, 10000, 20000, 40000):
            ws.append(w[0])
    pen = [newton(X, y, l) for l in (.1, 1)]
    grows = all(a < b for a, b in zip(ws, ws[1:])) and ws[-1] - ws[-2] < 20000 * (ws[-2] - ws[-3]) / 10000
    out["lo-c3"] = mc.letters(falls[-1] < 1e-10 and falls == sorted(falls, reverse=True), any(at(2 * s) >= at(s) for s in (1, 2, 4)), grows, all(np.isfinite(v).all() and abs(v).max() < 20 for v in pen))
    X2 = np.array([[1, 1], [3.5, 1], [3, 1], [4, 1.]])
    assert np.isfinite(newton(X2, y, 0, 200)).all() and nll(X2, y, newton(X2, y)) > .1
    c = sp.symbols("c", positive=True)
    line = lambda a, b: 2 * a + b - 6
    assert line(3, 0) == line(0, 6) == 0
    cc = ln(9) / line(5, 2)
    out["lo-c4"] = [sig(sp.simplify(cc * line(4, 1))), sig(sp.simplify(cc * line(1, 1)))]
    return out
