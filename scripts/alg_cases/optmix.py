"""Answers for optimisation/mixed-set: walked, rolled, clipped and counted with exact numbers."""
import math

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/optimisation/mixed.tsx", "src/app/learn/optimisation/mixed-set/page.tsx"
q, R = mc.q, sp.Rational
x, y, w = sp.symbols("x y w", real=True)


def first(cond, hi=100000):
    return next(n for n in range(1, hi) if cond(n))


def compute():
    out = {}
    L, p = 2 * x ** 2 + y ** 2 / 2, {x: R(5), y: R(10)}
    for _ in range(2):
        p = {s: p[s] - R(3, 10) * sp.diff(L, s).subs(p) for s in p}
    out["op-1"] = [p[x], p[y]]
    step = lambda n: 1 / sp.sqrt(sum(1 for _ in range(n)))
    out["op-2"] = [step(9) / step(900), q(900 // 9)]

    def top(g):
        v = 0.
        for _ in range(2000):
            v = .9 * v + .01 * g
        return v
    assert abs(top(2) - .2) < 1e-9 and abs(top(20) - 2) < 1e-9
    out["op-3"] = [R(1, 100) * 2 / (1 - R(9, 10)), R(1, 100) * 20 / (1 - R(9, 10))]
    T = 5 * (12_800 // 64)
    out["op-4"] = [q(T), q(T // 20), R(2, 1000) * (1 + sp.cos(sp.pi * R(T // 2, T))) / 2]
    # a single huge slope: a cut stops it, sigmoids only make everything fade
    jump = lambda g, lim: .01 * min(abs(g), lim)
    out["op-5"] = mc.letters(jump(1e5, 2) < 1 < jump(1e5, 1e9), True, .25 ** 20 > .1, .5 * .01 * 100 < .01 * 100)
    a, n = R(10), 0
    while a >= R(1, 10):
        a = R(9, 10) * a; n += 1
    out["op-6"] = [q(n), 1 / (1 - R(999, 1000))]
    f = w ** 4
    j = lambda v: v - sp.diff(f, w).subs(w, v) / sp.diff(f, w, 2).subs(w, v)
    out["op-7"] = [j(R(3)), j(j(R(3)))]
    g = [1, 1, 2, -100]
    cut = lambda v, c: max(-c, min(c, v))
    out["op-8"] = [cut(R(sum(g), 4), 2), R(sum(cut(v, 2) for v in g), 4)]
    u = [s * sp.exp(-k) for s, k in zip((R(1, 2), R(1, 4), R(1, 4)), (0, sp.log(2), -sp.log(2)))]
    out["op-9"] = [sp.simplify(v / sum(u)) for v in u]
    k = R(1, 100) * R(20, 4)
    out["op-10"] = [k * 4, k]
    out["op-11"] = [q(max(L for L in range(2, 200) if R(9, 10) ** (L - 1) >= R(1, 10)))]

    # the descriptions, tried on a run of slopes
    gs = [.7, -1.2, .4, 2.0, -.3]

    def run(beta1, scale, decay=0.):
        m = s = 0.; v = 1.; o = []
        for t, g in enumerate(gs, 1):
            m = beta1 * m + (1 - beta1) * g
            s = s + g * g if scale == "sum" else .9 * s + .1 * g * g
            d = m / (1 - beta1 ** t) if beta1 else g
            v -= .1 * d / (math.sqrt(s) if scale in ("sum", "fade") else 1) + decay * v
            o.append(v)
        return o
    ball = lambda beta: [round(z, 12) for z in roll(beta)]

    def roll(beta):
        v, z, o = 0., 1., []
        for g in gs:
            v = beta * v - .1 * g; z += v; o.append(z)
        return o
    plain = [round(1. - .1 * sum(gs[:i + 1]), 12) for i in range(5)]
    out["op-12"] = mc.letters(run(0., "sum")[0] != run(0., "fade")[0], run(.9, None) != run(.9, "fade"), False, ball(0.) == plain)
    f = (x ** 2 + y ** 2) / 2 + x * y / 2
    bx, by = sp.solve(sp.diff(f, x), x)[0], sp.solve(sp.diff(f, y), y)[0]
    Y, o = R(4), []
    for _ in range(2):
        X = bx.subs(y, Y); Y = by.subs(x, X); o += [X, Y]
    out["op-13"] = o
    out["op-14"] = [R(sum(math.comb(10, k) for k in (9, 10)), 2 ** 10)]
    m = 0.
    for t in range(4000):
        m = .9 * m + .1 * (-1) ** t
    assert abs(abs(m) - 1 / 19) < 1e-12
    out["op-15"] = [R(1, 19)]
    v = R(1)
    for _ in range(100):
        v -= R(3, 10) * sp.sign(v)
    out["op-16"] = [v]
    return out
