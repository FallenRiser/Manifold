"""Answers for math-foundations/poisson. Everything is a long sum of the mass function (exact fractions times e to a
power), so the rules for joining, splitting and the shortcuts are tested and not assumed."""
import sympy as sp

import math_cases as mc

R, E = sp.Rational, sp.exp
N = 60                                                      # terms: the tail beyond is below 1e-60 for these rates


def po(rate, n=N):
    rate = R(rate)
    return [E(-rate) * rate ** k / sp.factorial(k) for k in range(n)]


num = lambda x: sp.N(x, 30)
mean = lambda p, g=lambda k: k: sum(num(g(k) * w) for k, w in enumerate(p))
var = lambda p: mean(p, lambda k: k * k) - mean(p) ** 2
near = lambda a, b: abs(num(a) - num(b)) < sp.Float("1e-18")
whole = lambda x: sp.Integer(round(float(x))) if abs(float(x) - round(float(x))) < 1e-15 else x


def compute():
    out = {}
    d = po(3)
    out["p-w1"] = [num(d[2]), num(1 - d[0] - d[1]), num(po(1)[0])]
    out["p-w2"] = [num(po(R(1, 2))[0]), num(po(R(3, 2))[1])]
    real, spam = po(2), po(4)
    five = [real[k] * spam[5 - k] for k in range(6)]
    out["p-w3"] = [num(po(2 * R(1, 2))[0] * po(4 * R(1, 2))[0]), sp.simplify(five[1] / sum(five))]
    lam = sp.Symbol("lam", positive=True)
    rate = sp.solve(sp.Eq(lam ** 3 / 6, 2 * lam ** 2 / 2), lam)[0]
    d = [num(v) for v in po(rate)]
    peak = [k for k, v in enumerate(d) if near(v, max(d))]
    out["p-w4"] = [rate, *peak, whole(mean(d, lambda k: k * k))]

    d = po(2)
    out["po-a1"] = [num(d[0]), num(d[0] + d[1])]
    d = po(5, 80)
    out["po-a2"] = [sp.sqrt(var(d)), whole(mean(d, lambda k: k * k))]
    out["po-a3"] = [num(po(R(12, 6))[3])]
    d, half = po(4, 70), po(2, 70)
    out["po-a4"] = mc.letters(near(mean(d), var(d)), all(v > 0 for v in d), near(d[2], half[1]) and near(d[1], 0), sp.simplify(d[3] - d[4]) == 0)
    rate = sp.solve(sp.Eq(E(-lam), R(1, 5)), lam)[0]
    out["po-a5"] = [num(rate), num(rate * E(-rate))]
    p = R(4, 1000)
    exact = (1 - p) ** 250 + 250 * p * (1 - p) ** 249
    quick = po(250 * p)
    assert round(float(exact), 6) == round(float(num(quick[0] + quick[1])), 6)
    assert max(abs(num(sp.binomial(250, i) * p ** i * (1 - p) ** (250 - i)) - num(quick[i])) for i in range(12)) < R(1, 1000)
    out["po-b1"] = [num(quick[0] + quick[1])]
    x, y = po(2), po(3)
    four = [x[k] * y[4 - k] for k in range(5)]
    out["po-b2"] = [num(sum(four)), num(four[1] / sum(four))]
    d, climb, stock = po(2), 0, -1
    while num(1 - climb) >= R(5, 100):
        stock += 1
        climb += num(d[stock])
    out["po-b3"] = [sp.Integer(stock)]
    # visitors from the start: a Poisson number of them, each buying or not
    v, b = po(10, 90), R(3, 10)
    joint = lambda i, j: v[i + j] * sp.binomial(i + j, i) * b ** i * (1 - b) ** j
    buyers = [sum(num(joint(i, j)) for j in range(90 - i)) for i in range(30)]
    others = [sum(num(joint(i, j)) for i in range(90 - j)) for j in range(12)]
    ten = [num(sp.binomial(10, i) * b ** i * (1 - b) ** (10 - i)) for i in range(11)]
    same = lambda p, q: all(abs(s - num(t)) < 1e-12 for s, t in zip(p, q))
    out["po-b4"] = mc.letters(same(buyers, po(3)), all(abs(num(joint(i, j)) - buyers[i] * others[j]) < 1e-12 for i in range(8) for j in range(8)),
                              same(ten, po(3)), abs(var(buyers) - R(21, 10)) < 1e-9)
    assert abs(var(buyers) - 3) < 1e-9 and abs(var(ten) - R(21, 10)) < 1e-9
    d = po(1)
    out["po-b5"] = [mean(d, lambda k: sp.Integer(2) ** k), mean(d, lambda k: R(1, k + 1))]
    rates = [R(i, 10) for i in range(1, 80, 3)] + [sp.Integer(1)]
    some = {l: [num(w) for w in po(l, 90)] for l in rates + [2 * l for l in rates]}
    out["po-b6"] = mc.letters(all(1 - some[l][0] <= l for l in rates), all(some[l][1] <= num(E(-1)) + sp.Float("1e-20") for l in rates),
                              all(near(some[2 * l][0], some[l][0] / 2) for l in rates), all(near(sum(some[l][:int(l) + 1]), R(1, 2)) for l in rates))
    a, b = [num(w) for w in po(2)], [num(w) for w in po(2)]     # 9 to 10 and 10 to 11
    both = lambda i, j: a[i] * b[j - i] if j >= i else 0        # i before 10, j before 11
    second = [sum(both(i, j) for i in range(j + 1)) for j in range(N)]
    out["po-b7"] = mc.letters(True, all(abs(both(i, j) - a[i] * second[j]) < 1e-12 for i in range(6) for j in range(6)),
                              near(a[1] * b[0], (a[1] * b[0] + a[0] * b[1]) / 2), near(a[0], E(-2)))
    out["po-c1"] = [sum(num(w) for w in d[::2])]
    d = [num(w) for w in po(2)]
    seen = sum(d[1:])
    out["po-c2"] = [d[1] / seen, sum(k * w for k, w in enumerate(d)) / seen]
    d = [num(w) for w in po(1)]
    out["po-c3"] = [sum(w * w for w in d), sum(d[i] * d[j] for i in range(N) for j in range(i))]
    # the order of colours, from the times: P(blue gap < red gap), then restart
    t = sp.Symbol("t", positive=True)
    blue = sp.integrate(3 * E(-3 * t) * E(-t), (t, 0, sp.oo))
    k = sp.Symbol("k", integer=True, nonnegative=True)
    out["po-c4"] = [blue ** 2, sp.summation(k * blue ** k * (1 - blue), (k, 0, sp.oo))]
    return out
