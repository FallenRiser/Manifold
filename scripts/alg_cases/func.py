"""Answers for math-foundations/functions-and-growth, by trying values and by sympy's solver."""
import math

import sympy as sp

import math_cases as mc

R = sp.Rational
x, u = sp.symbols("x u", real=True)
num = lambda v: sp.N(v, 30)
GRID = [R(i, 20) for i in range(-60, 61)]


def compute():
    out = {}
    ends = sp.solveset(9 - x ** 2 >= 0, x, sp.S.Reals)
    out["f-w1"] = [ends.inf, ends.sup, sp.Integer(sum(v * v - 4 * v + 3 > 0 for v in range(6)))]
    f = (2 * x + 3) / (x - 1)
    out["f-w2"] = [sp.solve(sp.Eq(f, 4), x)[0], next(sp.Integer(c) for c in range(-9, 10) if not sp.solve(sp.Eq(f, c), x))]
    out["f-w3"] = [num(sp.log(2) / sp.log(R(108, 100))), num(sp.log(10) / sp.log(R(108, 100)))]
    a, b, c = sp.symbols("a b c")
    p = lambda v: a * v ** 5 + b * v ** 3 + c * v + 5
    k = sp.solve(sp.Eq(p(2), -3), c)[0]
    g = lambda v: R(4, 3) * v                               # an odd function with g(3) = 4
    out["f-w4"] = [g(-3) ** 2 + g(-3), sp.simplify(p(-2).subs(c, k))]
    # the race in the lab and the text
    lead = lambda k_: next(v / 100 for v in range(1000, 200000) if v / 100 * math.log(2) > k_ * math.log(v / 100))
    assert 58 < lead(10) < 59 and 143 < lead(20) < 145

    ok = [v for v in range(-20, 40) if v >= 2 and v != 5]
    out["fn-a1"] = [min(ok), next(v for v in range(2, 40) if v not in ok)]
    F, G = (lambda v: v * v + 1), (lambda v: 2 * v - 3)
    out["fn-a2"] = [F(G(2)), G(F(2))]
    odd = lambda h, vs: all(abs(float(h(v) + h(-v))) < 1e-12 for v in vs)
    small = [v / 10 for v in range(-9, 10)]
    out["fn-a3"] = mc.letters(odd(lambda v: v ** 3 - v, small), odd(lambda v: v * v * math.sin(v), small), odd(abs, small), odd(lambda v: math.log((1 + v) / (1 - v)), small))
    out["fn-a4"] = [math.floor(2.7) + math.floor(-2.7), sum(v // 3 == 4 for v in range(-50, 50))]
    s = sorted(v for v in GRID + [R(i) for i in range(4, 9)] if abs(2 * v - 3) == 7)
    out["fn-a5"] = [s[0], s[-1], min(abs(v / 10 - 3) + abs(v / 10 - 7) for v in map(R, range(-100, 200)))]

    out["fn-b1"] = [sp.Integer(next(v for v in range(-9, 9) if v ** 3 + v + 1 == t)) for t in (11, 1)]
    same = lambda h, T: all(abs(h(v + T) - h(v)) < 1e-9 for v in [i * 0.137 for i in range(60)])
    per = lambda h: next(2 * math.pi * sp.Rational(n, 6) for n in range(1, 13) if same(h, 2 * math.pi * n / 6))
    out["fn-b2"] = [num(2 * sp.pi / 3), num(2 * sp.pi)]
    assert abs(per(lambda v: math.sin(3 * v)) - 2 * math.pi / 3) < 1e-9 and abs(per(lambda v: math.sin(2 * v) + math.cos(3 * v)) - 2 * math.pi) < 1e-9
    y = sp.Symbol("y", positive=True)
    out["fn-b3"] = mc.letters(*[sp.limit(h / y ** 2, y, sp.oo) == sp.oo for h in (R(101, 100) ** y, y ** 2 * sp.log(y), 100 * y ** 2, y ** R(21, 10))])
    assert 20_000 < 1.01 ** 1000 < 22_000
    s = [v for v in range(-9, 9) if R(4) ** v - 6 * R(2) ** v + 8 == 0]
    out["fn-b4"] = s + [next(v for v in range(3, 60) if abs(math.log2(v) + math.log2(v - 2) - 3) < 1e-12)]
    h = x / (x ** 2 + 1)
    v = sorted(h.subs(x, c0) for c0 in sp.solve(sp.diff(h, x), x))
    assert sp.limit(h, x, sp.oo) == 0
    out["fn-b5"] = v
    fine = [i / 100 for i in range(-700, 701)]
    one = lambda h: all(b_ > a_ for a_, b_ in zip(map(h, fine), map(h, fine[1:]))) or all(b_ < a_ for a_, b_ in zip(map(h, fine), map(h, fine[1:])))
    out["fn-b6"] = mc.letters(one(lambda v: v ** 3 + v), one(lambda v: v * v), one(lambda v: math.exp(-v)), one(lambda v: v + math.sin(v)))
    # two increasing maps on small sets, as tables: the claims about inverses, tried on all of them
    from itertools import permutations
    maps = [dict(zip((1, 2, 3, 4), p_)) for p_ in permutations((1, 2, 3, 4))]
    inv = lambda m: {b_: a_ for a_, b_ in m.items()}
    then = lambda m, n: {a_: m[n[a_]] for a_ in n}
    up = lambda m: all(m[i] < m[i + 1] for i in (1, 2, 3))
    out["fn-b7"] = mc.letters(all({(b_, a_) for a_, b_ in m.items()} == set(inv(m).items()) for m in maps), all(all(inv(m)[i] == R(1, m[i]) for i in m) for m in maps),
                              all(up(inv(m)) for m in maps if up(m)), all(inv(then(m, n)) == then(inv(m), inv(n)) for m in maps for n in maps))

    p_, q_ = sp.symbols("p_ q_")
    s = sp.solve([p_ + 2 * q_ - 6, q_ + 2 * p_ - R(3, 2)], [p_, q_])
    out["fn-c1"] = [s[p_]]
    z = mc.crossings(lambda v: 2.0 ** v - v * v, -10, 30)
    out["fn-c2"] = [len(z), sp.Integer(round(sum(v for v in z if v > 0), 6))]
    assert abs(min(z) + 0.767) < 1e-3
    out["fn-c3"] = [sum(math.isqrt(i) for i in range(1, 101))]
    tot = {v: sum(abs(R(v, 4) - i) for i in range(1, 10)) for v in range(0, 48)}
    out["fn-c4"] = [R(min(tot, key=tot.get), 4), min(tot.values())]
    return out
