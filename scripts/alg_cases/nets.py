"""Answers for perceptron-to-mlp/by-hand. Derivatives come from sympy or from exact nudges, never from the blame rule. Gates are searched
over many weights, straight pieces are counted from slopes, parameters by building the matrices."""
import math
import random
import re
from fractions import Fraction as F
from itertools import product

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/learning/networks.tsx", "src/app/learn/perceptron-to-mlp/by-hand/page.tsx"
q = mc.q
rnd = random.Random(4)
relu = lambda z: max(z, 0)


def perceptron(points, w, b, cap=1000):
    "rounds over the points until one round has no mistake"
    n, w = 0, list(w)
    for _ in range(cap):
        clean = True
        for x, y in points:
            if y * (sum(a * c for a, c in zip(w, x)) + b) <= 0:
                w, b, n, clean = [a + y * c for a, c in zip(w, x)], b + y, n + 1, False
        if clean:
            return w, b, n
    return None


def size(layers, bias=True):
    return sum(np.zeros((m, n)).size + (m if bias else 0) for n, m in zip(layers, layers[1:]))


def gate(want, n):
    "is there a weighted sum above 0 exactly where `want` is true? Small whole weights are enough for up to three inputs"
    pts = list(product((0, 1), repeat=n))
    return any(all((sum(a * c for a, c in zip(w, x)) + b > 0) == want(*x) for x in pts) for w in product(range(-3, 4), repeat=n) for b in [F(k, 2) for k in range(-9, 10)])


def pieces(f, lo, hi, n):
    "straight pieces of f, whose corners lie on a grid of n steps"
    xs = [lo + F(hi - lo, n) * k for k in range(n + 1)]
    s = [f(b) - f(a) for a, b in zip(xs, xs[1:])]
    return 1 + sum(a != b for a, b in zip(s, s[1:]))


def slope(loss, at, i, e=F(1, 10 ** 6)):
    "exact derivative of a loss that is quadratic near `at`: the middle difference"
    up, down = [list(at), list(at)]
    up[i] += e
    down[i] -= e
    return (loss(up) - loss(down)) / (2 * e)


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text ---
    bits = list(product((0, 1), repeat=2))
    assert [a + b - 1.5 > 0 for a, b in bits] == [a and b for a, b in bits] and [a + b - .5 > 0 for a, b in bits] == [bool(a or b) for a, b in bits] and [.5 - a > 0 for a in (0, 1)] == [True, False]
    for _ in range(200):
        w, x, b, y = [rnd.randint(-5, 5) for _ in range(3)], [rnd.randint(-5, 5) for _ in range(3)], rnd.randint(-5, 5), rnd.choice((-1, 1))
        s = lambda w, b: sum(a * c for a, c in zip(w, x)) + b
        assert y * (s([a + y * c for a, c in zip(w, x)], b + y) - s(w, b)) == sum(c * c for c in x) + 1
        z, c = F(rnd.randint(-50, 50), 7), F(rnd.randint(1, 40), 9)
        assert relu(c * z) == c * relu(z)
    zz = np.linspace(-12, 12, 20001)
    sg = 1 / (1 + np.exp(-zz))
    assert abs((sg * (1 - sg)).max() - .25) < 1e-9 and abs((1 - np.tanh(zz) ** 2).max() - 1) < 1e-9 and .25 ** 10 < 1e-6
    assert perceptron([((0, 0), -1), ((0, 1), -1), ((1, 0), -1), ((1, 1), 1)], (0, 0), 0) is not None and perceptron([((0, 0), -1), ((0, 1), 1), ((1, 0), 1), ((1, 1), -1)], (0, 0), 0, 300) is None
    # the lab: 60 steps from every input never raise the loss above the start, and end at 0 unless both units are off
    def lab(x, n):
        W, v, L = [[1., -1.], [1., 1.]], [2., 1.], []
        for _ in range(n):
            z = [w[0] * x[0] + w[1] * x[1] for w in W]
            h = [relu(a) for a in z]
            e = v[0] * h[0] + v[1] * h[1] - 3
            L.append((e * e / 2, [a > 0 for a in z]))
            bl = [e * v[i] * (z[i] > 0) for i in (0, 1)]
            W = [[W[i][j] - .02 * bl[i] * x[j] for j in (0, 1)] for i in (0, 1)]
            v = [v[i] - .02 * e * h[i] for i in (0, 1)]
        return L
    src = (mc.ROOT / "src/components/labs/BlameLab.tsx").read_text(encoding="utf-8")
    assert "W: [[1, -1], [1, 1]], v: [2, 1]" in src and "TARGET = 3, ETA = 0.02" in src
    for x in product(range(-3, 4), repeat=2):
        L = lab(x, 80)
        assert max(l for l, _ in L) <= L[0][0] + 1e-9 and (L[-1][0] < .01 or not any(L[-1][1]))
    assert lab((3, -3), 2)[0][1] == [True, False] and lab((3, -3), 2)[1][1] == [False, False]                      # the first step throws it over the edge
    assert lab((-1, 2), 1)[0][1] == [False, True] and lab((2, 1), 1)[0][1] == [True, True]

    # --- worked examples ---
    pts = [((2, 1), 1), ((1, 2), -1), ((-1, -2), 1)]
    w, b, n = perceptron(pts, (0, 0), 0)
    out["n-w1"] = [q(v) for v in (*w, b, n)]
    f = lambda x1, x2: relu(x1 - x2) + relu(x2 - x1)
    out["n-w2"] = [q(f(3, 5)), q(f(4, 1)), q(size([2, 2, 1]))]
    assert all(f(a, b) == (a != b) for a, b in bits)
    net = dict(re.findall(r"(\w+>\w+):([−\d]+)", re.search(r'<GraphDraw g="([^"]+)"', page)[1]))
    g = {k: F(v.replace("−", "-")) for k, v in net.items()}
    first = [g["h1>y"], g["h2>y"], F(2), g["x1>h1"], g["x2>h1"], F(1), g["x1>h2"], g["x2>h2"], F(0)]                  # v1 v2 c, w11 w12 b1, w21 w22 b2
    yhat = lambda t, x=(1, 2): t[0] * relu(t[3] * x[0] + t[4] * x[1] + t[5]) + t[1] * relu(t[6] * x[0] + t[7] * x[1] + t[8]) + t[2]
    loss = lambda t: (yhat(t) - 4) ** 2 / 2
    grad = [round(float(slope(loss, first, i)), 6) for i in range(9)]
    out["n-w3"] = [q(yhat(first))] + [q(F(v)) for v in grad]
    go = lambda eta: [a - eta * F(d) for a, d in zip(first, grad)]
    assert loss(first) == 2 and round(float(yhat(go(F(1, 100)))), 2) == 3.42 and round(float(loss(go(F(1, 100)))), 2) == .17 and round(float(yhat(go(F(1, 10))))) == 16
    z = sp.symbols("z1:4", real=True)

    def soft(scores, right):
        P = [sp.exp(a) / sum(map(sp.exp, z)) for a in z]
        at = dict(zip(z, scores))
        return [sp.nsimplify(sp.simplify(p.subs(at))) for p in P], [sp.nsimplify(sp.simplify(sp.diff(-sp.log(P[right]), a).subs(at))) for a in z]
    p, d = soft([0, sp.log(3), sp.log(4)], 2)
    out["n-w4"] = [*p, *d, 2 * d[2]]
    assert sum(d) == 0

    # --- band 1 ---
    s = 2 * 1 - 1 * 3 + 1
    t = sp.Symbol("t", real=True)
    sig = 1 / (1 + sp.exp(-t))
    out["nw-a1"] = [q(s), sig.subs(t, s), sp.diff(sig, t).subs(t, s)]
    out["nw-a2"] = [q(size([8, 5, 4, 3])), q(size([8, 5, 4, 3], False))]
    out["nw-a3"] = mc.letters(gate(lambda a, b: bool(a and not b), 2), gate(lambda a, b, c: a + b + c >= 2, 3), gate(lambda a, b: a != b, 2), gate(lambda a, b, c: a == b == c, 3))
    w, b, _ = [1 - 3, -2 - 1], 0 - 1, 0
    assert 1 * 3 - 2 * 1 > 0
    out["nw-a4"] = [q(w[0]), q(w[1]), q(b), q(w[0] * 3 + w[1] * 1 + b)]
    out["nw-a5"] = mc.letters(abs((sg * (1 - sg)).max() - .25) < 1e-9, sp.diff(sp.tanh(t), t).subs(t, 0) == 1, all(relu(F(v) + 1) - relu(F(v)) == v for v in (2, 3)), sp.solveset(sp.Eq(sig, 1), t, sp.Reals) != sp.S.EmptySet)

    # --- band 2 ---
    tent = lambda x: relu(x) - 2 * relu(x - 1) + relu(x - 2)
    out["nw-b1"] = [q(tent(F(3, 2))), q(tent(F(3))), q(pieces(tent, F(-3), F(6), 9 * 4))]
    L = lambda t: (t[0] * relu(t[1] * 2 + t[2]) - 1) ** 2 / 2
    out["nw-b2"] = [q(slope(L, [F(3), F(1), F(-1)], i).limit_denominator(1000)) for i in range(3)]
    assert round(float(L([F(3), F(101, 100), F(-1)])), 4) == 2.1218
    # one hidden unit is off: nudge everything
    ok = [True, True, True, True]
    for _ in range(300):
        th = [F(rnd.randint(-4, 4)) for _ in range(9)]
        z1, z2 = th[3] + 2 * th[4] + th[5], th[6] + 2 * th[7] + th[8]
        if z1 == -2 and z2 > 0:
            ok[0] &= all(slope(loss, th, i) == 0 for i in (3, 4, 5))
            ok[1] &= slope(loss, th, 0) == 0
            ok[2] &= all(slope(loss, th, i) == 0 for i in (6, 7, 8)) or loss(th) == 0
    out["nw-b3"] = mc.letters(ok[0], ok[1], ok[2], relu(-2 + 5) > 0)
    out["nw-b4"] = soft([0, sp.log(2), sp.log(5)], 1)[1]

    def same(change, act):
        for _ in range(200):
            W, v, x = np.array([[rnd.uniform(-2, 2) for _ in range(3)] for _ in range(4)]), np.array([rnd.uniform(-2, 2) for _ in range(4)]), np.array([rnd.uniform(-2, 2) for _ in range(3)])
            W2, v2 = W.copy(), v.copy()
            change(W2, v2)
            if abs(v @ act(W @ x) - v2 @ act(W2 @ x)) > 1e-9:
                return False
        return True

    def swap(W, v):
        W[[0, 1]], v[[0, 1]] = W[[1, 0]], v[[1, 0]]

    def scale(a, c):
        def go(W, v):
            W[0] *= a
            v[0] *= c
        return go
    R = lambda z: np.maximum(z, 0)
    out["nw-b5"] = mc.letters(same(swap, R) and same(swap, np.tanh), same(scale(3, 1 / 3), R), same(scale(-1, -1), R), same(scale(-1, -1), np.tanh))
    m = next(m for m in range(1, 50) if size([10, m, 1]) == 97)
    out["nw-b6"] = [q(m), q(size([10, 2 * m, 1]))]
    A, B = np.random.default_rng(1).normal(size=(3, 20)), np.random.default_rng(2).normal(size=(20, 3))
    Ms = [np.random.default_rng(i).normal(size=(5, 5)) for i in range(10)]
    v = np.arange(5.)
    deep = v
    for Mi in Ms:
        deep = Mi @ deep
    one = np.linalg.multi_dot(Ms[::-1]) @ v
    grid = np.linspace(0, 6, 4001)
    close = [np.abs(np.interp(grid, np.linspace(0, 6, k + 1), np.sin(np.linspace(0, 6, k + 1) ** 2 / 4)) - np.sin(grid ** 2 / 4)).max() for k in (5, 50, 500)]
    out["nw-b7"] = mc.letters(np.allclose(deep, one), close[0] > close[1] > close[2] and close[2] < 1e-3, False, np.linalg.matrix_rank(B @ A) == 20)
    a, b, h1, h2 = sp.symbols("a b h1 h2", real=True)
    Lg = -sp.log(1 / (1 + sp.exp(-(a * h1 + b * h2))))
    at = {a: sp.Rational(1, 2), b: -sp.Rational(1, 4), h1: 1, h2: 2}
    out["nw-b8"] = [sp.simplify(sp.diff(Lg, s).subs(at)) for s in (a, b, h1)]

    # --- band 3 ---
    out["nw-c1"] = [q(F(1, 4) ** 5), q(next(w for w in range(1, 9) if F(w, 4) >= 1))]
    spots = [((1, 2), 1), ((3, 1), -1), ((1, 1), -1)]
    todo = [spots[0]] * 3 + [spots[1]] * 2 + [spots[2]]
    ends = set()
    for _ in range(20):
        rnd.shuffle(todo)
        w, b = [0, 0], 0
        for x, y in todo:
            w, b = [w[0] + y * x[0], w[1] + y * x[1]], b + y
        ends.add((*w, b))
    assert len(ends) == 1
    w1, w2, b = ends.pop()
    out["nw-c2"] = [q(v) for v in (w1, w2, b)]
    assert all(y * (w1 * x[0] + w2 * x[1] + b) > 0 for x, y in spots)      # "it stopped": every point is right at the end
    w, b, wrong, calm = [0, 0], 0, [0, 0, 0], False                         # and a real run makes exactly these mistakes
    while not calm:
        calm = True
        for i, (x, y) in enumerate(spots):
            if y * (w[0] * x[0] + w[1] * x[1] + b) <= 0:
                w, b, calm = [w[0] + y * x[0], w[1] + y * x[1]], b + y, False
                wrong[i] += 1
    assert wrong == [3, 2, 1] and (*w, b) == (w1, w2, 0)
    # everything at 0: train a small tanh network by nudges and watch
    X, Y = np.array([[1., 2.], [0., 1.], [2., -1.], [1., 1.]]), np.array([1., 0., 1., 1.])

    def total(t):
        W, B, u, c = t[:6].reshape(3, 2), t[6:9], t[9:12], t[12]
        p = 1 / (1 + np.exp(-(np.tanh(X @ W.T + B) @ u + c)))
        return -(Y * np.log(p) + (1 - Y) * np.log(1 - p)).sum()

    def nudge(t):
        return np.array([(total(t + e) - total(t - e)) / 2e-5 for e in np.eye(13) * 1e-5])
    t, g0 = np.zeros(13), nudge(np.zeros(13))
    for _ in range(60):
        t = t - .2 * nudge(t)
    W, B, u = t[:6].reshape(3, 2), t[6:9], t[9:12]
    alike = np.allclose(W, W[0], atol=1e-6) and np.allclose(B, B[0], atol=1e-6) and np.allclose(u, u[0], atol=1e-6)
    wl = np.zeros(2)                                                                                                 # logistic regression from 0: the two weights differ after a step
    wl -= .2 * X.T @ (1 / (1 + np.exp(-(X @ wl))) - Y)
    out["nw-c3"] = mc.letters(np.allclose(g0[:9], 0, atol=1e-7), alike, np.allclose(g0, 0, atol=1e-7), wl[0] != wl[1])
    T = lambda x: 2 * x if x <= F(1, 2) else 2 - 2 * x

    def fold(n):
        def go(x):
            for _ in range(n):
                x = T(x)
            return x
        return go
    count = [pieces(fold(n), F(0), F(1), 2 ** n) for n in range(1, 11)]
    out["nw-c4"] = [q(count[4]), q(next(n for n in range(1, 11) if count[n - 1] > 1000))]
    assert count[8] == 512 and count[9] == 1024
    return out
