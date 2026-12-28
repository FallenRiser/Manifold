"""Answers for search-and-reasoning/where-subjects-meet. Each one by a route that isn't the one in its solution: listing all cases, running
the code or the query, or calculus by sympy."""
import contextlib
import io
import itertools
import math
import random
from fractions import Fraction as F

import sympy as sp

import bayesnet as B
import math_cases as mc
import search_graph as sg

MOD = "src/content/search/whereSubjectsMeet.tsx"
N, R, q = sp.Integer, sp.Rational, mc.q
rnd = random.Random(77)


def printed(code):
    s = io.StringIO()
    with contextlib.redirect_stdout(s):
        exec(code, {})
    return [N(v) for v in s.getvalue().split()]


def matrix(g):
    ns = sorted(g)
    return ns, sp.Matrix(len(ns), len(ns), lambda i, j: int(ns[j] in g[ns[i]]))


def compute():
    out = {}
    I = lambda i: f'id: "xa-{i}"'
    code = mc.shown(MOD)
    T = lambda i: {k: v for k, v in mc.tables(MOD, I(i)).items() if k}          # a table without a name belongs to the solution
    play = lambda i: [mc.Sql(T(i))(s) for s in code[f"xa-{i}"].split(";")]

    # exact means: k keys, m slots, by the distribution of one slot. Pairs in a slot with j keys: j(j-1)/2
    pairs = lambda k, m: m * sum(R(math.comb(k, j) * (m - 1) ** (k - j), m ** k) * R(j * (j - 1), 2) for j in range(k + 1))
    out["xa-1"] = [pairs(10, 90), pairs(20, 90)]
    ns, A = matrix(sg.graph(MOD, I(2)))
    out["xa-2"] = [(A ** 3).trace(), (A ** 2)[ns.index("P"), ns.index("S")]]
    assert (A ** 2).trace() == 10
    ok = [True] * 4
    for _ in range(500):                                             # outcomes with random chances, P inside Q, Q not everything
        w = [F(rnd.randint(1, 9)) for _ in range(6)]
        s = sum(w)
        Q = set(rnd.sample(range(6), rnd.randint(1, 5)))
        P = set(rnd.sample(sorted(Q), rnd.randint(1, len(Q))))
        p = lambda E: sum(w[i] for i in E) / s
        ok[0] &= p(P) <= p(Q)
        ok[1] &= p(P & Q) == p(P)
        ok[2] &= p(P & Q) / p(Q) > p(P)
        ok[3] &= p(P & Q) == p(P) * p(Q)
    out["xa-3"] = mc.letters(*ok)
    x = [v for _, v in T(4)["T"][1] if v is not None]
    m = R(sum(x), len(x))
    out["xa-4"] = [sp.nsimplify(play(4)[0][0][0], rational=True), sum((v - m) ** 2 for v in x) / (len(x) - 1)]
    t = sp.symbols("t", positive=True)
    lead = sp.sqrt(t) - t
    out["xa-5"] = [sp.integrate(sp.sqrt(t), (t, 0, 1)), sp.solve(sp.diff(lead, t), t)[0]]
    assert lead.subs(t, R(16, 100)) == lead.subs(t, R(36, 100)) == R(24, 100)
    out["xa-6"] = printed(code["xa-6"])
    big = {}
    exec(code["xa-6"].replace("print(power([[1, 1], [1, 0]], 10)[0][1], calls)", "power([[1, 1], [1, 0]], 1000)"), big)
    assert big["calls"] == 16
    p = sp.symbols("p", positive=True)
    best = [s for s in sp.solve(sp.diff(p ** 7 * (1 - p) ** 3, p), p) if 0 < s < 1]
    out["xa-7"] = [best[0], [s for s in sp.solve(sp.diff(p ** 4 * sp.exp(-20 * p), p), p) if s > 0][0]]

    def pure(rows, a, b):
        return all(len({r[b] for r in rows if r[a] == v}) == 1 for v in {r[a] for r in rows})

    def H(vs):
        return -sum(c / len(vs) * math.log2(c / len(vs)) for c in (vs.count(v) for v in set(vs)))
    ok = [True] * 4
    for _ in range(600):
        f = {k: rnd.randint(1, 3) for k in range(5)}
        rows = [(k, f[k]) for k in (rnd.randrange(5) for _ in range(rnd.randint(3, 9)))]
        X, Y = [r[0] for r in rows], [r[1] for r in rows]
        if len(set(X)) < 2 or len(set(Y)) < 2:
            continue
        gain = H(Y) - sum(X.count(v) / len(X) * H([y for a, y in rows if a == v]) for v in set(X))
        ok[0] &= pure(rows, 0, 1)
        ok[1] &= abs(gain - H(Y)) < 1e-12
        ok[2] &= len(set(X)) >= len(set(Y))
        ok[3] &= pure(rows, 1, 0)
    out["xa-8"] = mc.letters(*ok)

    def meet(lo, hi, i, j, memo={}):
        "the chance that i and j are compared while the numbers lo..hi are sorted"
        if (lo, hi, i, j) not in memo:
            s = F(0)
            for piv in range(lo, hi + 1):
                if piv in (i, j):
                    s += 1
                elif piv < i:
                    s += meet(piv + 1, hi, i, j)
                elif piv > j:
                    s += meet(lo, piv - 1, i, j)
            memo[lo, hi, i, j] = s / (hi - lo + 1)
        return memo[lo, hi, i, j]
    out["xa-9"] = [q(meet(1, 10, 1, 10)), q(meet(1, 10, 3, 5))]
    X, y = sp.Matrix([[1, 0], [1, 1], [1, 2]]), sp.Matrix([1, 0, 5])
    fit = X * (X.T * X).inv() * X.T * y
    out["xa-10"] = [(y - fit).dot(y - fit), fit.dot(fit)]
    net = B.nets(MOD, I(11))[0]
    orders = [o for o in itertools.permutations(net) if all(o.index(u) < o.index(v) for v, (pa, _) in net.items() for u in pa)]
    out["xa-11"] = [N(len(orders)), N(sum(o[-1] == "U" for o in orders))]
    out["xa-12"] = [N(len(r)) for r in play(12)]
    w, h = sp.symbols("w h", positive=True)
    slope = sp.diff(2 * (w - 3) ** 2, w)
    out["xa-13"] = [5 - R(1, 10) * slope.subs(w, 5), sp.solve(sp.Eq((w - h * slope - 3) / (w - 3), -1), h)[0].simplify()]

    def height(vs):
        root = None

        def put(t, v):
            return (v, None, None) if t is None else (t[0], put(t[1], v), t[2]) if v < t[0] else (t[0], t[1], put(t[2], v))
        for v in vs:
            root = put(root, v)
        deep = lambda t: 0 if t is None else 1 + max(deep(t[1]), deep(t[2]))
        return deep(root)

    def perceptron(ps):
        w, right, k = [0, 0, 0], 0, 0
        while right < len(ps):
            (a, b), y = ps[k % len(ps)]
            if y * (w[0] * a + w[1] * b + w[2]) <= 0:
                w, right = [w[0] + y * a, w[1] + y * b, w[2] + y], 0
            else:
                right += 1
            k += 1
        return tuple(w)
    vs = [3, 1, 4, 5, 9, 2]
    pts = [((2, 1), 1), ((1, 3), -1), ((4, 2), 1), ((0, 5), -1)]
    xy = [(F(a), F(b)) for a, b in ((1, 2), (2, 7), (4, 3), (6, 9))]

    def line(ps):
        n, sx, sy = len(ps), sum(a for a, _ in ps), sum(b for _, b in ps)
        s = (n * sum(a * b for a, b in ps) - sx * sy) / (n * sum(a * a for a, _ in ps) - sx * sx)
        return s, (sy - s * sx) / n
    many = lambda f, xs: len({f(list(o)) for o in itertools.permutations(xs)}) > 1
    db = lambda o: tuple(mc.Sql({"T": (["v"], [[v] for v in o])})("SELECT v FROM T ORDER BY v"))
    out["xa-14"] = mc.letters(many(height, vs), many(line, xy), many(perceptron, pts), many(db, vs[:5]))
    out["xa-15"] = [N(len(r)) for r in play(15)]
    z = sp.symbols("z")

    def wrong(cut):
        "error of 'B from cut on', by integrating the densities"
        a = sp.integrate(R(1, 4), (z, min(max(cut, 0), 4), 4))
        b = sp.integrate(R(1, 5), (z, 3, min(max(cut, 3), 8)))
        return R(1, 2) * a + R(1, 2) * b
    cuts = [R(k, 20) for k in range(161)]
    b = min(cuts, key=wrong)
    assert sum(wrong(c) == wrong(b) for c in cuts) == 1 and wrong(3) == R(1, 8) and wrong(R(7, 2)) == R(9, 80)
    out["xa-16"] = [b, wrong(b)]
    ns, A = matrix(sg.graph(MOD, I(17)))
    M = sp.Matrix(4, 4, lambda i, j: R(A[i, j], sum(A[i, :])))
    v = (M.T - sp.eye(4)).nullspace()
    assert len(v) == 1 and all(abs(e) < 1 for e in M.eigenvals() if e != 1)
    v = v[0] / sum(v[0])
    out["xa-17"] = [v[ns.index("B")], v[ns.index("A")]]
    out["xa-18"] = [sp.sqrt(R(9, 100) / 400), N(next(n for n in range(100, 10000) if 1.96 * math.sqrt(.09 / n) <= .01))]
    X = sp.Matrix(50, 3, lambda i, j: 0)
    for i in range(50):
        a, b = rnd.randint(-5, 5), rnd.randint(-5, 5)
        X[i, :] = sp.Matrix([[a, b, a + b]])
    G = X.T * X
    y = sp.Matrix([rnd.randint(-5, 5) for _ in range(50)])
    w0 = sp.Matrix([*(X[:, :2].T * X[:, :2]).inv() * X[:, :2].T * y, 0])
    w1 = w0 + sp.Matrix([1, 1, -1])
    normal = lambda w: G * w == X.T * y
    assert normal(w0) and normal(w1)
    out["xa-19"] = mc.letters(G.det() == 0, len(G.nullspace()) > 0, X * w0 != X * w1, (G + sp.eye(3)).det() != 0)
    rain = R(3, 10)
    first = min(sum(pr * cost for pr, cost in ((rain, c1), (1 - rain, c2))) for c1, c2 in ((2, 2), (10, 0)))
    later = rain * min(2, 10) + (1 - rain) * min(2, 0)
    out["xa-20"] = [first, first - later]
    n = printed(code["xa-21"])[0]
    out["xa-21"] = [n, n / N(36)]
    ch = {"A": F(1, 2), "B": F(1, 4), "C": F(1, 8), "D": F(1, 8)}
    ln = {"A": 1, "B": 2, "C": 3, "D": 3}
    assert sum(F(1, 2 ** v) for v in ln.values()) == 1 and all(ch[c] == F(1, 2 ** ln[c]) for c in ch)
    out["xa-22"] = [q(sum(ch[c] * ln[c] for c in ch)), q(sum(math.prod(ch[c] for c in m) for m in itertools.product("ABCD", repeat=3) if sum(ln[c] for c in m) == 3))]

    def convex(loss, dim):
        for _ in range(3000):
            a, b = [[rnd.uniform(-3, 3) for _ in range(dim)] for _ in range(2)]
            m = [(s + t) / 2 for s, t in zip(a, b)]
            if loss(m) > (loss(a) + loss(b)) / 2 + 1e-9:
                return False
        return True
    D = [(1, 1), (2, 1.5), (-1, .5)]
    lab = [(1, 1), (2, 0), (-1, 1)]
    out["xa-23"] = mc.letters(convex(lambda w: sum((y - w[0] * x) ** 2 for x, y in D), 1), convex(lambda w: sum(abs(y - w[0] * x) for x, y in D), 1),
                              convex(lambda w: sum(math.log(1 + math.exp(-(2 * y - 1) * w[0] * x)) for x, y in lab), 1), convex(lambda w: sum((y - w[1] * w[0] * x) ** 2 for x, y in [(1, 1), (2, 2)]), 2))
    out["xa-24"] = [N(10 ** 6 // 50 // 20), N(min(10 ** 6 // 50, 10 ** 6 // 20))]
    rows = T(25)["Operations"][1]
    share = lambda who: F(sum(r[3] for r in rows if r[0] == who), sum(r[2] for r in rows if r[0] == who))
    at = {(r[0], r[1]): F(r[3], r[2]) for r in rows}
    out["xa-25"] = [q(share("Rao")), q(share("Sen")), N(sum(at["Rao", k] > at["Sen", k] for k in ("easy", "hard")))]
    return out
