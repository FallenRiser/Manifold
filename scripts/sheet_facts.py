"""Checks the rules on the seven one-page summaries (src/content/revision/sheet*.tsx) by trying them out.

    python scripts/sheet_facts.py

A summary has no answers to recompute, only rules. So every rule that can be wrong is tested here on examples: formulas against exact sums
and integrals, facts about Python by running it, facts about tables in SQLite, facts about searches by searching. Each check is
named after the line it belongs to. It can't notice that a line was changed, so change both."""
import itertools
import math
import random
import sqlite3
from collections import Counter

import sympy as sp

import depend as d
import logic as L

R, N = sp.Rational, sp.Integer
rnd = random.Random(5)
done = []


def ok(name, *facts):
    assert all(bool(f) for f in facts), (name, facts)
    done.append(name)


x, y, t, a, b = sp.symbols("x y t a b", positive=True)
k, n = sp.symbols("k n", integer=True, positive=True)


def probability():
    per = lambda n_, k_: math.factorial(n_) // math.factorial(n_ - k_)
    ok("order matters", len(list(itertools.permutations(range(6), 3))) == per(6, 3), len(list(itertools.product(range(6), repeat=3))) == 6 ** 3)
    rings = {min(p[i:] + p[:i] for i in range(5)) for p in itertools.permutations(range(5))}
    ok("round a table", len(rings) == math.factorial(4))
    ok("letters that repeat", len(set(itertools.permutations("BANANA"))) == math.factorial(6) // (6 * 2))
    share = lambda n_, k_, lo: sum(sum(v) == n_ for v in itertools.product(range(lo, n_ + 1), repeat=k_))
    ok("share equal things", share(7, 4, 0) == math.comb(10, 3), share(7, 4, 1) == math.comb(6, 3))
    der = [sum(all(p[i] != i for i in range(m)) for p in itertools.permutations(range(m))) for m in range(2, 8)]
    ok("derangements", der[:4] == [1, 2, 9, 44], all(v == round(math.factorial(m) / math.e) for m, v in enumerate(der, 2)))
    # a joint table with exact chances
    w = {(i, j): R(rnd.randint(1, 9)) for i in range(4) for j in range(3)}
    s = sum(w.values())
    w = {c: v / s for c, v in w.items()}
    E = lambda f: sum(v * f(*c) for c, v in w.items())
    Var = lambda f: E(lambda i, j: f(i, j) ** 2) - E(f) ** 2
    X, Y = (lambda i, j: i * i), (lambda i, j: 2 * j + 1)
    cov = E(lambda i, j: X(i, j) * Y(i, j)) - E(X) * E(Y)
    ok("variance rules", Var(lambda i, j: 3 * X(i, j) - 5) == 9 * Var(X), Var(lambda i, j: X(i, j) + Y(i, j)) == Var(X) + Var(Y) + 2 * cov, Var(lambda i, j: X(i, j) - Y(i, j)) == Var(X) + Var(Y) - 2 * cov)
    px = {i: sum(w[i, j] for j in range(3)) for i in range(4)}
    m = {i: sum(w[i, j] * Y(i, j) for j in range(3)) / px[i] for i in px}
    v = {i: sum(w[i, j] * Y(i, j) ** 2 for j in range(3)) / px[i] - m[i] ** 2 for i in px}
    ok("total expectation and variance", sum(px[i] * m[i] for i in px) == E(Y), sum(px[i] * v[i] for i in px) + sum(px[i] * m[i] ** 2 for i in px) - E(Y) ** 2 == Var(Y))
    p, q = R(1, 3), R(1, 5)
    ok("bayes in odds", (p * R(7, 10)) / ((1 - p) * q) == p / (1 - p) * (R(7, 10) / q))
    three = lambda f, lo=0, hi=sp.oo: [sp.simplify(sp.summation(f * g, (k, lo, hi))) for g in (1, k, k ** 2)]
    lam = R(3, 2)
    for name, pmf, lo, hi, mean, var in (("geometric", (1 - p) ** (k - 1) * p, 1, sp.oo, 1 / p, (1 - p) / p ** 2), ("poisson", sp.exp(-lam) * lam ** k / sp.factorial(k), 0, sp.oo, lam, lam),
                                         ("uniform on 1 to n", R(1, 9), 1, 9, R(10, 2), R(80, 12)), ("binomial", sp.binomial(6, k) * p ** k * (1 - p) ** (6 - k), 0, 6, 6 * p, 6 * p * (1 - p))):
        one, m1, m2 = three(pmf, lo, hi)
        ok(name, sp.simplify(one - 1) == 0, sp.simplify(m1 - mean) == 0, sp.simplify(m2 - m1 ** 2 - var) == 0)
    def cont(f, lo, hi):
        one, m1, m2 = (sp.integrate(f * x ** i, (x, lo, hi)) for i in range(3))
        return one, sp.simplify(m1), sp.simplify(m2 - m1 ** 2)
    ok("uniform from a to b", cont(R(1, 5), 2, 7) == (1, R(9, 2), R(25, 12)))
    ok("exponential", cont(3 * sp.exp(-3 * x), 0, sp.oo) == (1, R(1, 3), R(1, 9)), sp.integrate(3 * sp.exp(-3 * x), (x, 2, sp.oo)) == sp.exp(-6))
    chi = lambda f: x ** (R(f, 2) - 1) * sp.exp(-x / 2) / (2 ** R(f, 2) * sp.gamma(R(f, 2)))
    ok("chi-squared", all(cont(chi(f), 0, sp.oo) == (1, f, 2 * f) for f in (2, 4, 6)))
    f = 5
    dens = sp.gamma(R(f + 1, 2)) / (sp.sqrt(f * sp.pi) * sp.gamma(R(f, 2))) * (1 + t ** 2 / f) ** (-R(f + 1, 2))
    ok("t", sp.simplify(2 * sp.integrate(t ** 2 * dens, (t, 0, sp.oo)) - R(f, f - 2)) == 0)
    first = sp.integrate(2 * sp.exp(-2 * x) * sp.exp(-5 * x), (x, 0, sp.oo))
    ok("first of several", first == R(2, 7), sp.integrate(sp.exp(-7 * x), (x, 0, sp.oo)) == R(1, 7))
    pois = lambda l_, j: math.exp(-l_) * l_ ** j / math.factorial(j)
    ok("poisson sums and binomials", abs(sum(pois(2, j) * pois(3, 4 - j) for j in range(5)) - pois(5, 4)) < 1e-12, all(abs(math.comb(1000, j) * .003 ** j * .997 ** (1000 - j) - pois(3, j)) < .001 for j in range(9)))
    M = sp.eye(6) - sp.ones(6, 6) / 6
    ok("n - 1", M.trace() == 5, (M * M).trace() == 5)
    Phi = lambda z: .5 * math.erfc(-z / math.sqrt(2))
    ok("normal by heart", all(abs(2 * Phi(z) - 1 - v_) < .0005 for z, v_ in ((1, .6827), (2, .9545), (3, .9973), (1.645, .90), (1.96, .95), (2.576, .99))))
    A = [[12, 8, 5], [6, 9, 10]]
    s, ro, co = sum(map(sum, A)), [sum(r) for r in A], [sum(c) for c in zip(*A)]
    free = sp.Matrix([[int(i == r) for i in range(2) for j in range(3)] for r in range(2)] + [[int(j == c) for i in range(2) for j in range(3)] for c in range(3)]).rank()
    ok("independence in a table", 6 - free == (2 - 1) * (3 - 1), sum(ro[i] * co[j] / s for i in range(2) for j in range(3)) == s)
    # uniform on the triangle below the diagonal: the product of the marginals isn't the joint density
    fx, fy = sp.integrate(2, (y, 0, x)), sp.integrate(2, (x, y, 1))
    ok("region that isn't a rectangle", sp.simplify(fx * fy - 2) != 0)


def algebra():
    rand = lambda r_, c_: sp.Matrix(r_, c_, lambda i, j: rnd.randint(-4, 4))
    def full(m):
        while True:
            A = rand(m, m)
            if A.det() != 0:
                return A
    A, C = full(3), full(3)
    ok("products", (A * C).T == C.T * A.T, (A * C).inv() == C.inv() * A.inv(), (A * C).trace() == (C * A).trace(), (A * C).det() == A.det() * C.det(), (5 * A).det() == 125 * A.det(), A.adjugate().det() == A.det() ** 2)
    U, W = [[sp.eye(5).col(i) for i in ix] for ix in ((0, 1, 2), (1, 2, 4))]                    # spaces whose overlap is known: e1 and e2
    turn = full(5)
    ok("dimension of a sum", sp.Matrix.hstack(*[turn * v for v in U + W]).rank() == 3 + 3 - 2)
    B = rand(4, 6)
    ok("rank and nullity", B.rank() + len(B.nullspace()) == 6, (B.T * B).rank() == B.rank(), (B * rand(6, 3)).rank() <= 3, all((B * v).is_zero_matrix for v in B.nullspace()))
    D, E, G = full(2), rand(2, 3), rand(3, 2)
    H = full(3)
    ok("blocks", sp.Matrix(sp.BlockMatrix([[D, E], [sp.zeros(3, 2), H]])).det() == D.det() * H.det(), sp.Matrix(sp.BlockMatrix([[D, E], [G, H]])).det() == D.det() * (H - G * D.inv() * E).det())
    Q = sp.Matrix([[2, 1, 0], [1, 3, 1], [0, 1, 4]])
    ev = [complex(v).real for v in map(sp.N, Q.eigenvals(multiple=True))]
    near = lambda u, v, e=1e-7: len(u) == len(v) and all(abs(p - q_) < e for p, q_ in zip(sorted(u), sorted(v)))
    num = lambda M_: [complex(v).real for v in map(sp.N, M_.eigenvals(multiple=True))]
    ok("eigenvalues of functions", abs(sum(ev) - 9) < 1e-9, abs(math.prod(ev) - float(Q.det())) < 1e-9, near(num(Q ** 3), [v ** 3 for v in ev], 1e-5), near(num(Q.inv()), [1 / v for v in ev]), near(num(Q + 2 * sp.eye(3)), [v + 2 for v in ev]))
    u, v = sp.Matrix([1, 2, 3]), sp.Matrix([2, 0, 1])
    ok("read them off", (u * v.T).eigenvals() == {5: 1, 0: 2}, sp.Matrix([[1, 2, 3], [4, 1, 1], [0, 5, 1]]) * sp.ones(3, 1) == 6 * sp.ones(3, 1))
    P2 = B[:, :2]
    Pr = P2 * (P2.T * P2).inv() * P2.T
    ok("projection", Pr * Pr == Pr, Pr.T == Pr, Pr.trace() == Pr.rank() == 2)
    c, s = R(3, 5), R(4, 5)
    rot = sp.Matrix([[c, -s], [s, c]])
    ok("orthogonal", rot.T * rot == sp.eye(2), rot.det() == 1, rot.trace() == 2 * c, all(sp.simplify(sp.Abs(e)) == 1 for e in rot.eigenvals()))
    best = max(float((Q[0, 0] * p ** 2 + Q[1, 1] * q_ ** 2 + Q[2, 2] * r_ ** 2 + 2 * p * q_ + 2 * q_ * r_)) for p, q_, r_ in ((math.sin(i / 60) * math.cos(j / 60), math.sin(i / 60) * math.sin(j / 60), math.cos(i / 60)) for i in range(189) for j in range(377)))
    ok("largest on the unit sphere", 0 <= max(ev) - best < .002)
    sv = [abs(complex(sp.N(e))) for e in A.singular_values()]
    ok("singular values", abs(math.prod(sv) - abs(float(A.det()))) < 1e-6, abs(sum(e * e for e in sv) - float(sum(e ** 2 for e in A))) < 1e-6)
    mult = lambda m: sum((m - i) * (m - i - 1) + (m - i - 1) for i in range(m))         # multiplications and divisions of elimination
    ok("cost of elimination", abs(mult(200) / (200 ** 3 / 3) - 1) < .02)


def calculus():
    X = sp.symbols("X", real=True)
    ok("limits by heart", sp.limit(sp.sin(X) / X, X, 0) == 1, sp.limit((1 - sp.cos(X)) / X ** 2, X, 0) == R(1, 2), sp.limit((sp.exp(X) - 1) / X, X, 0) == 1, sp.limit(sp.log(1 + X) / X, X, 0) == 1)
    ok("one to the infinity", sp.limit((1 + 3 / x) ** x, x, sp.oo) == sp.exp(3), sp.limit(sp.cos(x) ** (1 / x ** 2), x, 0) == sp.exp(sp.limit((sp.cos(x) - 1) / x ** 2, x, 0)))
    ok("who wins", sp.limit(sp.log(x) / x ** R(1, 10), x, sp.oo) == 0, sp.limit(x ** 5 / R(11, 10) ** x, x, sp.oo) == 0, sp.limit(sp.exp(x * sp.log(5) - x * sp.log(x)), x, sp.oo) == 0)
    r_ = R(2, 7)
    ok("geometric sums", sp.summation(r_ ** k, (k, 0, sp.oo)) == 1 / (1 - r_), sp.simplify(sp.summation(k * r_ ** (k - 1), (k, 1, sp.oo)) - 1 / (1 - r_) ** 2) == 0)
    ok("series", sp.series(sp.sin(X), X, 0, 6).removeO() == X - X ** 3 / 6 + X ** 5 / 120, sp.series(sp.cos(X), X, 0, 5).removeO() == 1 - X ** 2 / 2 + X ** 4 / 24, sp.series(sp.log(1 + X), X, 0, 4).removeO() == X - X ** 2 / 2 + X ** 3 / 3)
    ok("ln 2 from the series at 1", abs(sum((-1) ** (j + 1) / j for j in range(1, 200001)) - math.log(2)) < 1e-5)
    ok("exponential integrals", all(sp.integrate(x ** m * sp.exp(-3 * x), (x, 0, sp.oo)) == sp.factorial(m) / N(3) ** (m + 1) for m in range(5)), sp.integrate(sp.exp(-X ** 2 / 2), (X, -sp.oo, sp.oo)) == sp.sqrt(2 * sp.pi))
    def walk(eta, c=4, w=1.0):
        for _ in range(200):
            w -= eta * c * w
        return abs(w)
    ok("stable step", walk(.49) < 1e-3, walk(.51) > 1e3)


def programming():
    p = [1, [2]]
    q = p[:]
    q[1].append(3)
    q.append(4)
    ok("copies", p == [1, [2, 3]], len(q) == 3)
    def f(v, S=[]):
        S.append(v)
        return S
    f(1)
    ok("defaults remember", f(2) == [1, 2])
    ok("operators", -7 // 2 == -4, -7 % 2 == 1, 2 ** 3 ** 2 == 512, (0 or "a") == "a", ("a" and []) == [], "abcdef"[1:99] == "bcdef", [3, 1].sort() is None)
    ok("closures", [g() for g in [lambda: i for i in range(3)]] == [2, 2, 2], [g() for g in [lambda i=i: i for i in range(3)]] == [0, 1, 2])
    g = (i for i in range(3))
    ok("generators run once", sum(g) == 3, sum(g) == 0)
    def T(m, a_, b_, e):
        return 1 if m <= 1 else a_ * T(m // b_, a_, b_, e) + m ** e
    grow = lambda a_, b_, e, lg=0: (T(b_ ** 16, a_, b_, e) / T(b_ ** 15, a_, b_, e))
    ok("master theorem", abs(grow(3, 2, 1) - 3) < .01, abs(grow(2, 2, 2) - 4) < .01, abs(grow(2, 2, 1) / 2 - 17 / 16) < .001)
    one = {0: 1}
    two = {0: 1}
    for m in range(1, 200):
        one[m], two[m] = one[m - 1] + m, 2 * two[m - 1] + 1
    ok("subtract one", abs(one[199] / one[99] - 4) < .1, two[50] == 2 ** 51 - 1)
    def shapes(m):
        return 1 if m == 0 else sum(shapes(i) * shapes(m - 1 - i) for i in range(m))
    ok("shapes of trees", [shapes(m) for m in range(1, 6)] == [1, 2, 5, 14, 42] == [math.comb(2 * m, m) // (m + 1) for m in range(1, 6)])
    def looks(m):
        most = 0
        for want in range(m):
            lo, hi, c = 0, m - 1, 0
            while lo <= hi:
                mid, c = (lo + hi) // 2, c + 1
                if mid == want:
                    break
                lo, hi = (mid + 1, hi) if mid < want else (lo, mid - 1)
            most = max(most, c)
        return most
    ok("binary search", all(looks(m) == int(math.log2(m)) + 1 for m in range(1, 130)))
    # which sorts keep equal items in order, counted on every list of 5 small numbers
    def insertion(v):
        v = list(v)
        for i in range(1, len(v)):
            j = i
            while j and v[j - 1][0] > v[j][0]:
                v[j - 1], v[j], j = v[j], v[j - 1], j - 1
        return v
    def bubble(v):
        v = list(v)
        for i in range(len(v)):
            for j in range(len(v) - 1 - i):
                if v[j][0] > v[j + 1][0]:
                    v[j], v[j + 1] = v[j + 1], v[j]
        return v
    def selection(v):
        v = list(v)
        for i in range(len(v)):
            m = min(range(i, len(v)), key=lambda z: v[z][0])
            v[i], v[m] = v[m], v[i]
        return v
    def merge(v):
        if len(v) < 2:
            return list(v)
        l_, r_, o = merge(v[:len(v) // 2]), merge(v[len(v) // 2:]), []
        while l_ and r_:
            o.append(l_.pop(0) if l_[0][0] <= r_[0][0] else r_.pop(0))
        return o + l_ + r_
    def quick(v):
        v = list(v)
        def go(lo, hi):
            if lo < hi:
                i = lo
                for j in range(lo, hi):
                    if v[j][0] < v[hi][0]:
                        v[i], v[j], i = v[j], v[i], i + 1
                v[i], v[hi] = v[hi], v[i]
                go(lo, i - 1), go(i + 1, hi)
        go(0, len(v) - 1)
        return v
    def heap(v):
        v = list(v)
        def down(i, m):
            while 2 * i + 1 < m:
                c = max((c for c in (2 * i + 1, 2 * i + 2) if c < m), key=lambda z: v[z][0])
                if v[i][0] >= v[c][0]:
                    return
                v[i], v[c], i = v[c], v[i], c
        for i in reversed(range(len(v) // 2)):
            down(i, len(v))
        for m in range(len(v) - 1, 0, -1):
            v[0], v[m] = v[m], v[0]
            down(0, m)
        return v
    keeps = lambda s_: all(s_([(c, i) for i, c in enumerate(w)]) == sorted((c, i) for i, c in enumerate(w)) for w in itertools.product(range(3), repeat=5))
    sorts = lambda s_: all([c for c, _ in s_([(c, 0) for c in w])] == sorted(w) for w in itertools.product(range(3), repeat=5))
    ok("stable or not", *(keeps(s_) for s_ in (insertion, bubble, merge)), *(not keeps(s_) for s_ in (selection, quick, heap)), *(sorts(s_) for s_ in (insertion, bubble, merge, selection, quick, heap)))


def databases():
    db = sqlite3.connect(":memory:")
    db.executescript("CREATE TABLE A(i, v); INSERT INTO A VALUES (1, 1), (2, NULL), (3, 4); CREATE TABLE B(i, w); INSERT INTO B VALUES (1, 5), (1, 0), (NULL, 9);")
    q = lambda s: db.execute(s).fetchall()
    ok("NULL", q("SELECT COUNT(*), COUNT(v), AVG(v) FROM A") == [(3, 2, 2.5)], q("SELECT i FROM A WHERE i NOT IN (SELECT i FROM B)") == [], q("SELECT i FROM A WHERE v = NULL") == [])
    ok("left join", len(q("SELECT * FROM A LEFT JOIN B ON A.i = B.i AND w > 1")) == 3, len(q("SELECT * FROM A LEFT JOIN B ON A.i = B.i WHERE w > 1")) == 1)
    cols, hit = "ABCD", Counter()
    left = [frozenset(c) for m in (1, 2) for c in itertools.combinations(cols, m)]
    for _ in range(400):
        F = [(rnd.choice(left), frozenset(rnd.choice(cols))) for _ in range(rnd.randint(1, 3))]
        F = [(l_, r_) for l_, r_ in F if not r_ <= l_]
        if not F:
            continue
        keys = [frozenset(k_) for k_ in d.keys(cols, F)]
        prime, right = set().union(*keys), set().union(*(r_ for _, r_ in F))
        ok_all = [c for c in cols if c not in right]
        assert all(set(ok_all) <= k_ for k_ in keys)
        # the two rules on the sheet, on the given dependencies, against the definition on all that follow
        sup = lambda s_: d.closure(s_, F) >= set(cols)
        bc = all(sup(l_) for l_, r_ in F)
        third = all(sup(l_) or r_ <= prime for l_, r_ in F)
        form = d.form(cols, F)
        assert (form == 4) == bc and (form >= 3) == third, (F, form)
        hit[form] += 1
        for m in (1, 2, 3):
            for p1 in map(frozenset, itertools.combinations(cols, m)):
                for p2 in map(frozenset, itertools.combinations(cols, 3)):
                    if p1 | p2 == set(cols) and p1 & p2:
                        c = d.closure(p1 & p2, F)
                        assert bool(d.lossless(cols, F, ["".join(p1), "".join(p2)])) == (c >= p1 or c >= p2)
    ok("normal forms and splits", len(hit) >= 3)
    dims = [("day", "month", "year"), ("shop", "city")]
    ok("cuboids", len(list(itertools.product(*[[*d_, "all"] for d_ in dims]))) == 4 * 3)
    ps = [5, 9, 12, 20, 30]
    def merges(v):
        v, s = sorted(v), 0
        while len(v) > 1:
            m = v[0] + v[1]
            v, s = sorted([m, *v[2:]]), s + m
        return s
    best = min(sum(p_ * l_ for p_, l_ in zip(ps, ls)) for ls in itertools.product(range(1, 5), repeat=5) if sum(2.0 ** -l_ for l_ in ls) <= 1)
    ok("huffman", merges(ps) == best)


def learning():
    xs, ys = [R(v) for v in (1, 2, 4, 7)], [R(v) for v in (2, 1, 6, 8)]
    mx, my = sum(xs) / 4, sum(ys) / 4
    slope = sum((p - mx) * (q - my) for p, q in zip(xs, ys)) / sum((p - mx) ** 2 for p in xs)
    X, Y = sp.Matrix([[1, p] for p in xs]), sp.Matrix(ys)
    w = (X.T * X).inv() * X.T * Y
    e = Y - X * w
    r2 = 1 - e.dot(e) / sum((q - my) ** 2 for q in ys)
    corr2 = sum((p - mx) * (q - my) for p, q in zip(xs, ys)) ** 2 / (sum((p - mx) ** 2 for p in xs) * sum((q - my) ** 2 for q in ys))
    ok("least squares", w[1] == slope, w[0] == my - slope * mx, (X.T * e).is_zero_matrix, r2 == corr2, sum(p * q for p, q in zip(xs, ys)) / sum(p * p for p in xs) == ((sp.Matrix(xs).T * sp.Matrix(xs)).inv() * sp.Matrix(xs).T * Y)[0])
    rid = lambda l_: (X.T * X + l_ * sp.eye(2)).inv() * X.T * Y
    ok("ridge shrinks", rid(5).dot(rid(5)) < rid(1).dot(rid(1)) < w.dot(w), all(v != 0 for v in rid(50)))
    z = sp.symbols("z")
    sig = 1 / (1 + sp.exp(-z))
    ok("sigmoid and log loss", sp.simplify(sp.diff(sig, z) - sig * (1 - sig)) == 0, sp.diff(sig, z).subs(z, 0) == R(1, 4), sp.simplify(sp.diff(-sp.log(sig), z) - (sig - 1)) == 0, sp.simplify(sp.diff(-sp.log(1 - sig), z) - sig) == 0, sp.simplify(sig / (1 - sig) - sp.exp(z)) == 0)
    count = lambda K, D: (K - 1 + K * D, K - 1 + K * (2 ** D - 1))
    ok("naive Bayes parameters", count(2, 3) == (7, 15), 2 ** 4 - 1 == count(2, 3)[1])
    pos, neg = [rnd.random() + .3 for _ in range(30)], [rnd.random() for _ in range(30)]
    cuts = sorted(pos + neg, reverse=True)
    roc = [(0, 0)] + [(sum(v >= c for v in neg) / 30, sum(v >= c for v in pos) / 30) for c in cuts]
    area = sum((u2 - u1) * (v1 + v2) / 2 for (u1, v1), (u2, v2) in zip(roc, roc[1:]))
    ok("area under the ROC curve", abs(area - sum(p > q for p in pos for q in neg) / 900) < 1e-9)
    tp, fp, fn = 7, 2, 5
    pr, re = R(tp, tp + fp), R(tp, tp + fn)
    ok("F1", 2 * pr * re / (pr + re) == R(2 * tp, 2 * tp + fp + fn))


def search():
    ok("nodes in a tree", all(sum(b_ ** i for i in range(d_ + 1)) == (b_ ** (d_ + 1) - 1) // (b_ - 1) for b_ in (2, 3, 5) for d_ in range(6)))
    def ab(depth, lo, hi, up, val, b_):
        "perfect order: the first move is the best one"
        if depth == 0:
            return val, 1
        seen, best = 0, -math.inf if up else math.inf
        for i in range(b_):
            v, c = ab(depth - 1, lo, hi, not up, val - i * 10 ** depth if up else val + i * 10 ** depth, b_)
            seen += c
            best = max(best, v) if up else min(best, v)
            lo, hi = (max(lo, best), hi) if up else (lo, min(hi, best))
            if lo >= hi:
                break
        return best, seen
    ok("alpha-beta at its best", all(ab(m, -math.inf, math.inf, True, 0, b_)[1] == b_ ** (m // 2) + b_ ** (m - m // 2) - 1 for b_ in (2, 3, 4) for m in (2, 3, 4, 5)))
    ok("implication", L.same("P -> Q", "~P | Q"), L.same("P -> Q", "~Q -> ~P"), L.same("~(P -> Q)", "P & ~Q"), not L.same("P -> Q", "Q -> P"))
    ok("quantifiers", L.counterexample(["some y all x R(x, y)"], "all x some y R(x, y)") is None, L.counterexample(["all x some y R(x, y)"], "some y all x R(x, y)") is not None, L.counterexample(["~all x P(x)"], "some x ~P(x)") is None, L.counterexample(["some x ~P(x)"], "~all x P(x)") is None)
    ways = lambda f, g: (L.counterexample([f], g) is None, L.counterexample([g], f) is None)
    ok("moving quantifiers", ways("all x (P(x) & Q(x))", "all x P(x) & all x Q(x)") == (True, True), ways("some x (P(x) | Q(x))", "some x P(x) | some x Q(x)") == (True, True), sum(ways("all x (P(x) | Q(x))", "all x P(x) | all x Q(x)")) == 1, sum(ways("some x (P(x) & Q(x))", "some x P(x) & some x Q(x)")) == 1)
    ok("refutation", L.follows(["P -> Q", "P"], "Q") == (not L.every(["P -> Q", "P", "~Q"])))


for f in (probability, algebra, calculus, programming, databases, learning, search):
    f()
print(f"clean: {len(done)} rules from the summaries hold")
