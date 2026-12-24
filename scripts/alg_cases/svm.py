"""Answers for support-vector-machines/by-hand. The widest street is found by turning the direction in small steps and measuring the gap
between the shadows, then confirmed exactly from the optimality conditions of the dual, in fractions. Never by "nearest points"."""
import math
import random
import re
from fractions import Fraction as F
from itertools import combinations, product

import numpy as np
import sympy as sp

import math_cases as mc

M, R, N = sp.Matrix, sp.Rational, sp.Integer
MOD, PAGE = "src/content/learning/margins.tsx", "src/app/learn/support-vector-machines/by-hand/page.tsx"
rnd = random.Random(7)
rng = np.random.default_rng(7)


def gap(pos, neg, n=20000):
    "the widest gap between the shadows over all directions, numerically"
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    U = np.stack([np.cos(t), np.sin(t)])
    return float((np.array(pos, float) @ U).min(0).__sub__((np.array(neg, float) @ U).max(0)).max())


def solve(pts, ys, K=None):
    """The exact hard-margin solution: the sets of points whose weights satisfy every optimality condition. Returns (alphas, b).
    Any solution of these conditions is optimal, because the problem is convex."""
    K = K or (lambda a, b: sum(p * q for p, q in zip(a, b)))
    n = len(pts)
    for k in range(2, n + 1):
        for S in combinations(range(n), k):
            if len({ys[i] for i in S}) < 2:
                continue
            al = sp.symbols(f"a0:{k}")
            b = sp.Symbol("b")
            eq = [sum(a * ys[j] * K(pts[i], pts[j]) for a, j in zip(al, S)) + b - ys[i] for i in S] + [sum(a * ys[j] for a, j in zip(al, S))]
            s = sp.solve(eq, [*al, b], dict=True)
            if not s or any(v not in s[0] for v in (*al, b)) or any(s[0][v].free_symbols for v in (*al, b)):
                continue
            s = s[0]
            if any(s[a] <= 0 for a in al):
                continue
            f = lambda x: sum(s[a] * ys[j] * K(x, pts[j]) for a, j in zip(al, S)) + s[b]
            if all(ys[i] * f(pts[i]) >= 1 for i in range(n)):
                return {pts[j]: s[a] for a, j in zip(al, S)}, s[b]
    return None


def street(pos, neg):
    "w, b, width^2 and the weights, checked against the turning ruler"
    pts, ys = [tuple(map(sp.nsimplify, p)) for p in pos + neg], [1] * len(pos) + [-1] * len(neg)
    al, b = solve(pts, ys)
    sign = dict(zip(pts, ys))
    w = [sum(a * sign[p] * p[i] for p, a in al.items()) for i in (0, 1)]
    w2 = w[0] ** 2 + w[1] ** 2
    assert -5e-3 < gap(pos, neg) - 2 / math.sqrt(w2) < 1e-9 and sum(al.values()) == w2 and sum(a * sign[p] for p, a in al.items()) == 0
    return w, b, 4 / w2, al


pairs = lambda s: [(F(a), F(b)) for a, b in re.findall(r"\((-?[\d.]+), (-?[\d.]+)\)", s)]


def compute():
    out = {}
    page, mod = [(mc.ROOT / p).read_text(encoding="utf-8") for p in (PAGE, MOD)]

    # --- the lab: its street against the turning ruler, for many places of the movable point ---
    src = (mc.ROOT / "src/components/labs/WidestStreetLab.tsx").read_text(encoding="utf-8")
    grab = lambda k: [(float(a), float(b)) for a, b in re.findall(r"\[([\d.]+), ([\d.]+)\]", re.search(k + r": V\[\] = (.*?);", src)[1])]
    red, blue = grab("RED"), grab("BLUE")
    base = gap([(6, 4)] + blue, red)
    assert gap([(9.5, 4)] + blue, red) > base > 0 and gap([(2, 4)] + blue, red) < 0 and abs(gap([(9.5, 4)] + blue, red) - gap(blue, red)) < 1e-9

    # --- the proof: random hulls, the gap equals the distance of the hulls ---
    for _ in range(25):
        P, Q = rng.normal(size=(5, 2)) + [4, 0], rng.normal(size=(5, 2)) - [2, 0]
        T = [np.linspace(0, 1, 401)[:, None] * (b - a) + a for S in (P, Q) for a, b in [(S[i], S[j]) for i in range(5) for j in range(i)]]
        A, B = np.vstack(T[:10]), np.vstack(T[10:])
        d = np.sqrt(((A[:, None, ::1][::4] - B[None][:, ::4]) ** 2).sum(-1)).min()
        g = gap(P, Q)
        if g > 0:
            assert g <= d + 1e-9 and d - g < .02

    # --- worked examples ---
    w, b, w2, al = street([(5, 4)], [(1, 1)])
    out["s-w1"] = [sp.sqrt(w2), *w, b, al[(5, 4)]]
    assert al[(5, 4)] == al[(1, 1)]
    w, b, w2, al = street([(4, 2), (6, 3)], [(1, 1), (1, 5), (0, 3)])
    out["s-w2"] = [sp.sqrt(w2), *w, b, al[(1, 1)], al[(1, 5)], al[(4, 2)]]
    f = lambda x, y: w[0] * x + w[1] * y + b
    assert f(0, 3) == R(-5, 3) and f(6, 3) == R(7, 3) and gap([(4, 2)], [(1, 1)]) > 3.1
    pts = [((3, 3), 1), ((R(5, 2), 2), 1), ((3, 2), -1), ((1, 1), -1)]
    val = [x + y - 4 for (x, y), _ in pts]
    xi = [max(N(0), 1 - s * v) for v, (_, s) in zip(val, pts)]
    out["s-w3"] = [*xi, R(1, 2) * 2 + 2 * sum(xi)]
    assert val == [2, R(1, 2), 1, -2] and len([x for x in xi if x > 1]) == len([1 for v, (_, s) in zip(val, pts) if s * v < 0]) == 1
    K = lambda x, z: (x[0] * z[0] + x[1] * z[1] + 1) ** 2
    w, b, w2, _ = street([(-1, 1), (1, 1)], [(0, 0)])
    out["s-w4"] = [N(K((1, 2), (3, -1))), *w, b, sp.sqrt(w2)]
    x = sp.symbols("x")
    assert set(sp.solve(w[1] * x ** 2 + b, x)) == {1 / sp.sqrt(2), -1 / sp.sqrt(2)}

    # --- band 1 ---
    out["sm-a1"] = [R(2, 5), R(abs(3 * 3 + 4 * 1 - 5), 5)]
    w, b, w2, _ = street([(6, 2)], [(0, 2)])
    out["sm-a2"] = [sp.sqrt(w2), *w, b]
    # a3 on random separable data
    ok, counts = [True, True, True], set()
    for _ in range(12):
        P = [(rnd.randint(4, 9), rnd.randint(0, 6)) for _ in range(3)]
        Q = [(rnd.randint(-3, 1), rnd.randint(0, 6)) for _ in range(3)]
        if len(set(P)) < 3 or len(set(Q)) < 3:
            continue
        w, b, w2, al = street(P, Q)
        f = lambda p: w[0] * p[0] + w[1] * p[1] + b
        ok[0] &= all(abs(f(p)) == 1 for p in al)
        w_, b_, _, _ = street([p for p in P if p in al], [q for q in Q if q in al])
        ok[1] &= (w_, b_) == (w, b)
        ok[2] &= all(f(p) >= 1 for p in P) and all(f(q) <= -1 for q in Q)
        counts.add(len(al))
    three = street([(0, 1), (4, 1)], [(2, 0)])[3]
    assert len(three) == 3
    out["sm-a3"] = mc.letters(ok[0], ok[1], counts == {2}, ok[2])
    out["sm-a4"] = [max(N(0), 1 - y * v) for y, v in ((1, R(3, 2)), (1, R(1, 5)), (-1, R(1, 2)))]

    # the soft street on a line, by brute force over w and b: how it changes with C
    X, Y = np.array([0, 1, 2, 3.2, 3, 4, 5, 6.]), np.array([-1, -1, -1, -1, 1, 1, 1, 1])
    ws, bs = np.linspace(.05, 12, 1200), np.linspace(-40, 5, 1801)

    def soft(C, X=X, Y=Y):
        W, B = np.meshgrid(ws, bs, indexing="ij")
        fx = W[..., None] * X + B[..., None]
        cost = .5 * W ** 2 + C * np.maximum(0, 1 - Y * fx).sum(-1)
        i = np.unravel_index(cost.argmin(), cost.shape)
        return ws[i[0]], bs[i[1]]
    Cs = (.05, .2, 1, 5, 50)
    sol = [soft(C) for C in Cs]
    inside = [int((Y * (w * X + b) < 1 - .02).sum()) for w, b in sol]
    X2 = np.array([0, 1, 2, 4, 5, 6.])
    Y2 = np.array([-1, -1, -1, 1, 1, 1])
    hard = soft(1000, X2, Y2)
    out["sm-a5"] = mc.letters(True, all(p[0] <= q[0] + .02 for p, q in zip(sol, sol[1:])), inside[-1] > inside[0], abs(hard[0] - 1) < .02 and abs(hard[1] + 3) < .05)

    # --- band 2 ---
    w, b, w2, al = street([(1, 2)], [(0, 0), (3, 0)])
    out["sm-b1"] = [sp.sqrt(w2), *w, b, al[(0, 0)], al[(3, 0)], al[(1, 2)]]
    w, b, w2, al = street([(0, 4), (4, 0)], [(1, 1)])
    assert al == {(0, 4): R(1, 2), (4, 0): R(1, 2), (1, 1): 1}
    out["sm-b2"] = [*w, b, w2]
    P = rng.normal(size=(12, 2))
    psd = lambda K: np.linalg.eigvalsh(np.array([[K(a, b) for b in P] for a in P])).min() > -1e-8
    ks = [lambda a, b: a @ b, lambda a, b: (a @ b + 1) ** 3, lambda a, b: -(a @ b), lambda a, b: 2 * a @ b + math.exp(-((a - b) ** 2).sum())]
    out["sm-b3"] = mc.letters(*[psd(K) for K in ks])
    phi = lambda x: M([x[0] ** 2, sp.sqrt(2) * x[0] * x[1], x[1] ** 2])
    u, v = phi((1, 2)), phi((3, 1))
    out["sm-b4"] = [u.dot(v), sp.expand((u - v).dot(u - v))]
    out["sm-b5"] = [sp.sqrt(street([(4, 0), (6, 0)], [(0, 0)])[2]), sp.sqrt(street([(8, 0), (6, 0)], [(0, 0)])[2]), street([(5, 3), (6, 0)], [(0, 0)])[2]]
    # b6: exact weights of a small soft problem, from the conditions on each point, by trying which are 0, free or C
    x1, yy, C = [N(0), N(1), N(3), N(2), N(4), N(5)], [-1, -1, -1, 1, 1, 1], R(1, 4)
    found = None
    for kind in product("0FC", repeat=6):
        al = [sp.Symbol(f"a{i}") if k == "F" else (N(0) if k == "0" else C) for i, k in enumerate(kind)]
        b = sp.Symbol("b")
        w = sum(a * y * x for a, y, x in zip(al, yy, x1))
        eq = [sp.expand(sum(a * y for a, y in zip(al, yy)))] + [sp.expand(y * (w * x + b) - 1) for a, y, x, k in zip(al, yy, x1, kind) if k == "F"]
        un = [a for a, k in zip(al, kind) if k == "F"] + [b]
        s = sp.solve(eq, un, dict=True)
        if len(s) != 1 or len(s[0]) != len(un):
            continue
        s = s[0]
        A = [sp.sympify(a).subs(s) for a in al]
        ff = [y * (sp.sympify(w).subs(s) * x + s[b]) for x, y in zip(x1, yy)]
        if all(0 <= a <= C for a in A) and all((k == "0" and v >= 1) or (k == "F" and v == 1) or (k == "C" and v <= 1) for k, v in zip(kind, ff)):
            found = (A, ff)
            break
    A, ff = found
    out["sm-b6"] = mc.letters(all(a == 0 for a, v in zip(A, ff) if v > 1), all(v == 1 for a, v in zip(A, ff) if 0 < a < C), all(v < 0 for a, v in zip(A, ff) if a == C), sum(a * y for a, y in zip(A, yy)) == 0)
    assert any(a == C and 0 <= v < 1 for a, v in zip(A, ff))
    c = sp.Symbol("c")
    out["sm-b7"] = [R(1, 2) * 4, R(1, 2) + R(6, 5), sp.solve(R(1, 2) * 4 - R(1, 2) - R(6, 5) * c, c)[0]]
    g = lambda x: sp.simplify(sp.exp(-sp.log(2) * x ** 2) - sp.exp(-sp.log(2) * (x - 2) ** 2))
    out["sm-b8"] = [sp.nsimplify(g(N(v))) for v in (1, 0, 3)]

    # --- band 3 ---
    P, Q = [(3, 3), (5, 2), (2, 5)], [(0, 0), (1, -1), (-1, 1)]
    w, b, w2, _ = street(P, Q)
    out["sm-c1"] = [w2, *w, b]
    assert street(P, [(0, 0)])[:3] == (w, b, w2) and w[0] * 5 + w[1] * 2 + b == R(4, 3)
    P, Q = [(6, 1), (8, 5)], [(0, 1), (-2, 0)]
    w, b, w2, al = street(P, Q)
    assert w2 == 36 and w[0] ** 2 + w[1] ** 2 == R(1, 9)
    w, b, w2, al = street([(2 * a, 2 * b) for a, b in P], [(2 * a, 2 * b) for a, b in Q])
    out["sm-c2"] = [sp.sqrt(w2), sp.sqrt(w[0] ** 2 + w[1] ** 2), sum(al.values())]
    ok = [True, False, True]
    for _ in range(12):
        P = [(rnd.randint(4, 8), rnd.randint(0, 6)) for _ in range(3)]
        Q = [(rnd.randint(-2, 1), rnd.randint(0, 6)) for _ in range(3)]
        w, b, w2, al = street(P, Q)
        g1 = gap(P, Q)
        for new in [(rnd.randint(2, 9), rnd.randint(-2, 8)) for _ in range(6)]:
            g2 = gap(P + [new], Q)            # the same turning ruler for both, so its small error cancels
            if w[0] * new[0] + w[1] * new[1] + b > 1:
                ok[0] &= abs(g2 - g1) < 5e-3
            ok[1] |= g2 > g1 + 1e-9
        for p in al:
            P2, Q2 = [v for v in P if tuple(v) != p], [v for v in Q if tuple(v) != p]
            if P2 and Q2:
                ok[2] &= gap(P2, Q2) >= g1 - 1e-9
    full, less = street([(3, 2)], [(0, 0), (0, 2), (0, 4)]), street([(3, 2)], [(0, 0), (0, 4)])
    assert full[:3] == less[:3] == street([(3, 2)], [(0, 2)])[:3]
    out["sm-c3"] = mc.letters(ok[0], ok[1], ok[2], full[:3] != less[:3])
    pts, ys = [(1, 1), (-1, -1), (1, -1), (-1, 1)], [1, 1, -1, -1]
    K = lambda a, b: (a[0] * b[0] + a[1] * b[1]) ** 2
    assert solve([tuple(map(N, p)) for p in pts], ys) is None
    a = sp.Symbol("a")
    val = [sum(a * y * K(p, q) for q, y in zip(pts, ys)) for p in pts]        # equal weights, b = 0 by symmetry
    s = sp.solve(val[0] - 1, a)[0]
    assert [v.subs(a, s) for v in val] == ys
    out["sm-c4"] = [s, sum(s * y * K((2, 3), q) for q, y in zip(pts, ys))]
    return out
