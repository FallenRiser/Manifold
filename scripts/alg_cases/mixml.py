"""Answers for model-selection/mixed-machine-learning. Each method is run, on the numbers of the statement and in exact fractions where that's
possible. Statements about a method in general are tried on many random tables."""
import math
import random
from fractions import Fraction as F
from itertools import combinations, product

import numpy as np
import sympy as sp

import math_cases as mc

N, R, q = sp.Integer, sp.Rational, mc.q
rnd = random.Random(31)
MOD = "src/content/learning/mixedLearning.tsx"


def line(ps):
    "least squares with an intercept, by solving the normal equations"
    a, b = sp.symbols("a b")
    loss = sum((a + b * x - y) ** 2 for x, y in ps)
    s = sp.solve([sp.diff(loss, a), sp.diff(loss, b)], [a, b])
    return s[b], s[a]


def street(pos, neg):
    "the widest street: smallest |w|^2 with y(w x + b) >= 1, by scipy. Returns w, b"
    from scipy.optimize import minimize
    c = [{"type": "ineq", "fun": lambda v, p=p, y=y: y * (v[0] * p[0] + v[1] * p[1] + v[2]) - 1} for ps, y in ((pos, 1), (neg, -1)) for p in ps]
    return min((minimize(lambda v: v[0] ** 2 + v[1] ** 2, s, constraints=c, method="SLSQP", options={"ftol": 1e-14, "maxiter": 500}) for s in ([1, 1, 0], [1, 0, -1])), key=lambda o: o.fun).x


def linkage(xs, how):
    g, hs = [[x] for x in xs], []
    d = lambda a, b: how(abs(x - y) for x in a for y in b)
    while len(g) > 1:
        a, b = min(combinations(g, 2), key=lambda p: d(*p))
        hs.append(d(a, b))
        g = [x for x in g if x is not a and x is not b] + [a + b]
    return hs


def kmeans(P, C, rounds=100):
    for _ in range(rounds):
        own = [min(range(len(C)), key=lambda j: sum((a - b) ** 2 for a, b in zip(p, C[j]))) for p in P]
        new = [tuple(F(sum(p[i] for p, o in zip(P, own) if o == j), own.count(j)) for i in range(len(P[0]))) if j in own else C[j] for j in range(len(C))]
        if new == C:
            break
        C = new
    return C, sum(sum((a - b) ** 2 for a, b in zip(p, C[o])) for p, o in zip(P, own))


def compute():
    out = {}
    tp, fp = R(1, 100) * R(9, 10), R(99, 100) * R(5, 100)
    out["xm-1"] = [tp / (tp + fp), tp + R(99, 100) - fp]
    pos, neg = [(4, 0), (4, 4), (16, 2)], [(0, 0), (0, 4)]
    w1, w2, b = street(pos, neg)
    mid = -b / w1
    assert abs(w2) < 1e-6 and abs(mid - round(mid)) < 1e-6
    mean = lambda ps: tuple(F(sum(p[i] for p in ps), len(ps)) for i in (0, 1))
    mp, mn = mean(pos), mean(neg)
    x = sp.symbols("x")
    border = sp.solve(sum((v - q(m)) ** 2 for v, m in zip((x, 0), mp)) - sum((v - q(m)) ** 2 for v, m in zip((x, 0), mn)), x)
    out["xm-2"] = [N(round(mid)), border[0]]
    s, i = line([(0, 1), (2, 3), (4, 8)])
    out["xm-3"] = [s, i, i + 6 * s]

    # xm-4: what changes when one feature is multiplied by 100?
    rng = np.random.default_rng(2)
    ch = [False] * 4
    from sklearn.tree import DecisionTreeClassifier
    for _ in range(8):
        X = rng.normal(size=(9, 2)) * [1, 1.3]
        Z = X * [100, 1]
        y = rng.integers(0, 2, 9)
        t = 3 * X[:, 0] - X[:, 1] + rng.normal(size=9)
        groups = lambda A: frozenset(frozenset(np.flatnonzero(lab == k)) for k in set(lab)) if (lab := best_two(A)) is not None else None
        ch[0] |= groups(X) != groups(Z)
        leaves = lambda A: DecisionTreeClassifier(max_depth=2, random_state=0).fit(A, y).apply(A)
        ch[1] |= bool((leaves(X) != leaves(Z)).any())
        fit = lambda A: np.c_[np.ones(9), A] @ np.linalg.lstsq(np.c_[np.ones(9), A], t, rcond=None)[0]
        ch[2] |= not np.allclose(fit(X), fit(Z))
        first = lambda A: np.linalg.svd(A - A.mean(0))[2][0]
        a = first(X)                                                  # the same direction in space would be (a1 * 100, a2) after stretching
        d = np.array([a[0] * 100, a[1]])
        ch[3] |= abs(abs(d @ first(Z)) / np.linalg.norm(d) - 1) > 1e-6
    out["xm-4"] = mc.letters(*ch)
    rows = [(1, "A"), (2, "A"), (F(9, 2), "B"), (6, "B"), (7, "A"), (10, "B")]

    def one_nn(v, others):
        d = sorted((abs(v - x), l) for x, l in others)
        assert len(d) < 2 or d[0][0] < d[1][0] or d[0][1] == d[1][1]
        return d[0][1]
    out["xm-5"] = [N(sum(one_nn(x, rows) != l for x, l in rows)), N(sum(one_nn(x, [r for r in rows if r[0] != x]) != l for x, l in rows))]
    P = [(0, 0), (0, 2), (4, 0), (4, 2)]
    stop = kmeans(P, [(2, 0), (2, 2)])[1]
    sse = lambda g: sum(sum((F(p[i]) - F(sum(o[i] for o in g), len(g))) ** 2 for i in (0, 1)) for p in g)
    best = min(sse(g) + sse([p for p in P if p not in g]) for n in (1, 2) for g in combinations(P, n))
    out["xm-6"] = [q(stop), q(best)]
    out["xm-7"] = [R(2, 3), R(2 ** 3, 2 ** 3 + 1)]
    relu = lambda v: max(0, v)
    f = lambda a, b: relu(a + b) - 2 * relu(a + b - 1)
    out["xm-8"] = [N(f(0, 0)), N(f(1, 0)), N(f(1, 1))]
    fits, sizes = 0, set()
    rows_, outer = 500, 5
    for _ in range(outer):
        train = rows_ - rows_ // outer
        for _ in range(4):
            for _ in range(10):
                fits += 1
                sizes.add(train - train // 10)
        fits += 1
    out["xm-9"] = [N(fits), N(sizes.pop())]
    S = sp.Matrix([[6, 2], [2, 3]])
    ev = sorted(S.eigenvects(), key=lambda e: -e[0])
    v = ev[0][2][0]
    out["xm-10"] = [ev[0][0], ev[1][0], v[1] / v[0]]
    leaves = [(30, 10), (5, 35), (10, 12)]
    tp = sum(y for y, n in leaves if y > n)
    out["xm-11"] = [R(tp, sum(y + n for y, n in leaves if y > n)), R(tp, sum(y for y, _ in leaves))]
    w, l = sp.symbols("w l", positive=True)
    ridge = lambda lam: sp.solve(sp.diff(20 * w ** 2 - 2 * 60 * w + lam * w ** 2, w), w)[0]
    out["xm-12"] = [sp.solve(sp.Eq(60 / (20 + l), ridge(0) / 2), l)[0], ridge(40)]
    out["xm-13"] = [N(linkage([0, 3, 4, 9, 10], h)[-1]) for h in (min, max)]
    xor = {(0, 0): 0, (1, 1): 0, (0, 1): 1, (1, 0): 1}
    Xa, ya = np.array(list(xor)), np.array(list(xor.values()))
    tree = any(all((l if p[a] == 0 else r)[p[b2]] == y for p, y in xor.items()) for a, b2 in ((0, 1), (1, 0)) for l in product((0, 1), repeat=2) for r in product((0, 1), repeat=2))
    lin = any(all((a * p[0] + b2 * p[1] + c > 0) == bool(y) for p, y in xor.items()) for a, b2, c in product(np.linspace(-3, 3, 13), repeat=3))
    share = lambda y, i, v: F(sum(p[i] == v for p in xor if xor[p] == y), 2)
    nb = all((share(1, 0, p[0]) * share(1, 1, p[1]) > share(0, 0, p[0]) * share(0, 1, p[1])) == bool(y) and share(1, 0, p[0]) * share(1, 1, p[1]) != share(0, 0, p[0]) * share(0, 1, p[1]) for p, y in xor.items())
    out["xm-14"] = mc.letters(tree, lin, all(min(xor, key=lambda o: abs(o[0] - p[0]) + abs(o[1] - p[1])) == p for p in xor), nb)
    p = sp.symbols("p")
    out["xm-15"] = [sp.solve(sp.Eq(2 * (1 - p), 8 * p), p)[0], R(2 * 7, 10)]
    SW, d = sp.Matrix([[4, 0], [0, 1]]), sp.Matrix([4, 2])
    ratio = lambda u: (u.T * d)[0] ** 2 / (u.T * SW * u)[0]
    a = sp.symbols("a", positive=True)
    top = [s for s in sp.solve(sp.diff(ratio(sp.Matrix([1, a])), a), a)]
    out["xm-16"] = [top[0], ratio(sp.Matrix([1, top[0]]))]
    assert ratio(sp.Matrix([2, 1])) == R(100, 17) and all(ratio(sp.Matrix([1, R(k, 10)])) <= 8 for k in range(-50, 100))
    out["xm-17"] = [sp.Float(-.8 * math.log(.8) - .2 * math.log(.2)), sp.Float(math.log(2))]

    # xm-18: the variance of a prediction over many training sets, before and after the change
    def spread(model, n, draws=400):
        g = np.random.default_rng(7)
        out = []
        for _ in range(draws):
            X = g.uniform(0, 1, n)
            out.append(model(X, np.sin(6 * X) + g.normal(0, .5, n)))
        return np.var(out)
    near = lambda k: lambda X, y: y[np.argsort(abs(X - .4))[:k]].mean()

    def rid(lam):
        def go(X, y):
            A = np.vander(X, 6)
            A = A - A.mean(0)
            return y.mean() + (np.vander([.4], 6) - np.vander(X, 6).mean(0)) @ np.linalg.solve(A.T @ A + lam * np.eye(6), A.T @ (y - y.mean()))
        return go
    from sklearn.tree import DecisionTreeRegressor
    deep = lambda k: lambda X, y: DecisionTreeRegressor(max_depth=k, random_state=0).fit(X[:, None], y).predict([[.4]])[0]
    out["xm-18"] = mc.letters(spread(near(9), 40) < spread(near(2), 40), spread(rid(1), 40) < spread(rid(1e-4), 40), spread(deep(6), 40, 200) < spread(deep(1), 40, 200), spread(near(3), 40) >= 0 and spread(rid(.01), 160) < spread(rid(.01), 40))
    w1, w2, b = street([(5, 1)], [(1, 1)])
    size = sp.nsimplify(round(math.hypot(w1, w2), 6))
    out["xm-19"] = [size, size / 4]
    assert abs(w1 * 5 + w2 + b - 1) < 1e-6 and abs(b + 1.5) < 1e-5
    v = [1, 2, 3, 4, 40]
    cost = {m: sum(abs(x - m) for x in v) for m in v}
    m = min(cost, key=cost.get)
    out["xm-20"] = [R(sum(v), 5), N(m), N(cost[m])]
    r2 = 1 - R(9, 25)
    out["xm-21"] = [r2, -sp.sqrt(r2)]
    # an example: any data with this R^2 and a falling line has this correlation
    X = rng.normal(size=30)
    y = -2 * X + rng.normal(size=30)
    c = np.corrcoef(X, y)[0, 1]
    A = np.c_[np.ones(30), X]
    e = y - A @ np.linalg.lstsq(A, y, rcond=None)[0]
    assert abs(1 - e.var() / y.var() - c ** 2) < 1e-9 and c < 0
    w, b, ups, seen, after = [0, 0], 0, 0, 0, None
    data, right, k = [((2, 1), 1), ((1, 3), -1)], 0, 0
    while right < 2:
        (x1, x2), y = data[k % 2]
        if y * (w[0] * x1 + w[1] * x2 + b) <= 0:
            w, b, ups, right = [w[0] + y * x1, w[1] + y * x2], b + y, ups + 1, 0
        else:
            right += 1
        k += 1
        if k == 2:
            after = (*w, b)
    out["xm-22"] = [N(v) for v in after] + [N(ups)]
    out["xm-23"] = [R(1, 10), sp.Float(.1 ** .1)]
    P = [(0, 0), (0, 2), (4, 0), (4, 2)]
    ends = {tuple(sorted(kmeans(P, list(s))[0])) for s in combinations(P + [(2, 0), (2, 2)], 2)}
    XtX = np.array([[2., 2.], [2., 2.]])
    unique = np.linalg.matrix_rank(XtX + .1 * np.eye(2)) == 2        # even with two equal columns
    out["xm-24"] = mc.letters(len(ends) == 1, len({tuple(linkage([1, 4, 6, 11, 19], max)) for _ in range(5)}) == 1, unique, False)

    # xm-25: is the set between two points of the same side always on that side?
    def straight(side, tries=4000):
        for _ in range(tries):
            f = side()
            p, s = [(rnd.uniform(-4, 4), rnd.uniform(-4, 4)) for _ in range(2)]
            t = rnd.random()
            m = tuple(t * a + (1 - t) * b for a, b in zip(p, s))
            if f(p) == f(s) != f(m):
                return False
        return True

    def lin_side():
        w = [rnd.gauss(0, 1) for _ in range(3)]
        cut = math.log(4)
        return lambda x: w[0] * x[0] + w[1] * x[1] + w[2] > cut

    def nn_side():
        rows = [((rnd.uniform(-3, 3), rnd.uniform(-3, 3)), i % 2) for i in range(6)]
        return lambda x: min(rows, key=lambda r: math.dist(r[0], x))[1]

    def nb_side():
        g = [[(rnd.gauss(0, 1), rnd.uniform(.4, 2)) for _ in range(2)] for _ in range(2)]
        ll = lambda c, x: sum(-math.log(s) - (v - m) ** 2 / (2 * s * s) for v, (m, s) in zip(x, g[c]))
        return lambda x: ll(0, x) > ll(1, x)

    def svm_side():
        rows = [((rnd.uniform(-3, 3), rnd.uniform(-3, 3)), rnd.choice((-1, 1)) * rnd.random()) for _ in range(5)]
        b = rnd.gauss(0, 1)
        return lambda x: sum(a * (z[0] * x[0] + z[1] * x[1]) for z, a in rows) + b > 0
    out["xm-25"] = mc.letters(*(straight(s) for s in (lin_side, nn_side, nb_side, svm_side)))
    return out


def best_two(A):
    "the best split of the rows into two groups by the sum of squared distances, by trying all of them"
    n = len(A)
    best, lab = 1e99, None
    for mask in range(1, 2 ** (n - 1)):
        m = np.array([mask >> i & 1 for i in range(n)], bool)
        c = ((A[m] - A[m].mean(0)) ** 2).sum() + ((A[~m] - A[~m].mean(0)) ** 2).sum()
        if c < best:
            best, lab = c, m
    return lab
