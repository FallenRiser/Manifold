"""Answers for math-foundations/conditional-expectation. Two-stage experiments are listed in full, or integrated over both
stages at once, and never through the rules for totals, which are what's being taught."""
from fractions import Fraction as F
from itertools import product

import sympy as sp

import math_cases as mc

q, R, E, oo = mc.q, sp.Rational, sp.exp, sp.oo
x, y, l, p, t = sp.symbols("x y l p t", positive=True)
k = sp.Symbol("k", integer=True, nonnegative=True)
num = lambda v: sp.N(v, 30)


def mean(d, g=lambda v: v):
    return sum(g(v) * w for v, w in d.items())


def var(d):
    return mean(d, lambda v: v * v) - mean(d) ** 2


def add(d, key, w):
    d[key] = d.get(key, 0) + w


def given(joint, value):
    "Y once X is known, from a table {(x, y): chance}"
    row = {b: w for (a, b), w in joint.items() if a == value}
    total = sum(row.values())
    return {b: w / total for b, w in row.items()}


def column(joint):
    d = {}
    for (_, b), w in joint.items():
        add(d, b, w)
    return d


def sums(count, item):
    "the total of a random number of independent items, every case"
    out, now = {}, {0: F(1)}
    for n in range(max(count) + 1):
        for s, w in now.items():
            if n in count:
                add(out, s, w * count[n])
        new = {}
        for s, w in now.items():
            for v, u in item.items():
                add(new, s + v, w * u)
        now = new
    return out


def heads(n, c=F(1, 2)):
    d = {}
    for f in product((0, 1), repeat=n):
        w = F(1)
        for b in f:
            w *= c if b else 1 - c
        add(d, sum(f), w)
    return d


def compute():
    out = {}
    T = {(0, 1): F(1, 10), (0, 2): F(1, 10), (0, 3): F(2, 10), (1, 1): F(3, 10), (1, 2): F(2, 10), (1, 3): F(1, 10)}
    out["c-w1"] = [q(mean(given(T, 0))), q(mean(given(T, 1))), q(mean(column(T)))]
    f = 6 * x
    fx = sp.integrate(f, (y, x, 1))
    out["c-w2"] = [sp.simplify(sp.integrate(y * f, (y, x, 1)) / fx).subs(x, R(1, 2)), sp.integrate(sp.integrate(y * f, (x, 0, y)), (y, 0, 1)),
                   sp.integrate(sp.integrate(x * f, (x, 0, y)), (y, 0, 1))]
    # the shop: a spend of 2 or 14 has mean 8 and deviation 6; the count is Poisson, cut far out in the tail
    spend = {2: F(1, 2), 14: F(1, 2)}
    assert mean(spend) == 8 and var(spend) == 36
    m1 = m2 = sp.Integer(0)
    w = num(E(-50))
    for n in range(0, 260):
        if n:
            w = w * 50 / n
        m1 += w * 8 * n
        m2 += w * (36 * n + 64 * n * n)                     # the square of a sum of n independent spends
    v = m2 - m1 ** 2
    assert abs(m1 - 400) < 1e-20 and abs(v - 5000) < 1e-15
    out["c-w3"] = [sp.Integer(round(m1)), sp.Integer(round(v)), sp.sqrt(v)]
    pair = lambda m, sd: {m - sd: F(1, 2), m + sd: F(1, 2)}
    mix = {}
    for share, d in ((F(6, 10), pair(10, 2)), (F(4, 10), pair(20, 3))):
        for v, w in d.items():
            add(mix, v, share * w)
    out["c-w4"] = [q(mean(mix)), q(var(mix))]
    # the lab's own example, and the best guess against others
    two = {}
    for m in (50, 70):
        for v, w in pair(m, 5).items():
            add(two, v, w / 2)
    assert var(two) == 125

    T = {(0, 0): F(3, 10), (0, 2): F(1, 10), (1, 0): F(2, 10), (1, 2): F(4, 10)}
    out["ce-a1"] = [q(mean(given(T, 0))), q(mean(given(T, 1))), q(mean(column(T)))]
    days = lambda fast: q(sum(F(3, 10) * fast if i < 3 else F(7, 10) * 6 for i in (0, 9)))
    out["ce-a2"] = [days(2), days(1)]
    joint = 1 / x
    out["ce-a3"] = [sp.integrate(y * joint, (y, 0, x)).subs(x, R(6, 10)), sp.integrate(sp.integrate(y * joint, (y, 0, x)), (x, 0, 1))]
    # all tables on {0, 1} x {0, 1, 3} with weights in eighths, both rows present
    cells = list(product((0, 1), (0, 1, 3)))
    tables = [{c: F(w, 8) for c, w in zip(cells, ws)} for ws in product(range(5), repeat=6) if sum(ws) == 8 and sum(ws[:3]) and sum(ws[3:])]
    share = lambda J, a: sum(w for (i, _), w in J.items() if i == a)
    of = {}
    for i, J in enumerate(tables):
        g = [given(J, a) for a in (0, 1)]
        of[i] = ([share(J, a) for a in (0, 1)], [mean(d) for d in g], [var(d) for d in g], column(J))
    inner = lambda s, m: sum(a * b for a, b in zip(s, m))
    spread = lambda s, m: sum(a * b * b for a, b in zip(s, m)) - inner(s, m) ** 2
    out["ce-a4"] = mc.letters(True, all(inner(s, m) == mean(c) for s, m, _, c in of.values()), all(spread(s, m) <= var(c) for s, m, _, c in of.values()), False)
    d = {}
    for n in range(1, 7):
        for h, w in heads(n).items():
            add(d, h, w / 6)
    out["ce-a5"] = [q(mean(d)), q(var(d))]

    # each insured person on their own: 0 with chance 0.8, else exponential with mean 3
    one, two_ = R(2, 10) * sp.integrate(t * E(-t / 3) / 3, (t, 0, oo)), R(2, 10) * sp.integrate(t * t * E(-t / 3) / 3, (t, 0, oo))
    out["ce-b1"] = [10 * one, 10 * (two_ - one ** 2)]
    # visits: the count's own distribution, with the rate integrated out
    pk = sp.simplify(sp.integrate(E(-l / 4) / 4 * E(-l) * l ** k / sp.factorial(k), (l, 0, oo)))
    m = sp.summation(sp.simplify(k * pk), (k, 0, oo))
    s2 = sp.summation(sp.simplify(k * k * pk), (k, 0, oo))
    out["ce-b2"] = [sp.nsimplify(sp.simplify(m)), sp.nsimplify(sp.simplify(s2 - m ** 2))]
    f = E(-t / 5) / 5
    part = lambda a, b: sp.simplify(sp.integrate(t * f, (t, a, b)) / sp.integrate(f, (t, a, b)))
    out["ce-b3"] = [part(3, oo), num(part(0, 5))]
    free = [v for J, v in zip(tables, of.values()) if all(J[a, b] == share(J, a) * v[3].get(b, 0) for a, b in cells)]
    fixed = [v for J, v in zip(tables, of.values()) if all(sum(J[a, b] > 0 for b in (0, 1, 3)) == 1 for a in (0, 1))]
    assert free and fixed
    out["ce-b4"] = mc.letters(all(spread(s, m) == 0 for s, m, _, _ in free), all(inner(s, v) == 0 for s, _, v, _ in fixed),
                              all(max(v) <= var(c) for _, _, v, c in of.values()), all(inner(s, v) >= 0 and spread(s, m) >= 0 for s, m, v, _ in of.values()))
    crash = {(0, 0): F(9, 10), (1, 10): F(1, 20), (1, -10): F(1, 20)}
    assert var(column(crash)) == 10 and var(given(crash, 1)) == 100
    d = {h: sp.binomial(10, h) * sp.integrate(p ** h * (1 - p) ** (10 - h), (p, 0, 1)) for h in range(11)}
    assert set(d.values()) == {R(1, 11)}
    out["ce-b5"] = [mean(d), var(d)]
    cost = lambda J, g: sum(w * (b - g[a]) ** 2 for (a, b), w in J.items())
    grid = [F(i, 4) for i in range(13)]
    some = tables[::97]
    miss = lambda J: {(a, b - mean(given(J, a))): w for (a, b), w in J.items() if w}

    def apart(J):
        m = miss(J)
        rows, cols = {}, {}
        for (a, b), w in m.items():
            add(rows, a, w)
            add(cols, b, w)
        return all(m.get((a, b), 0) == rows[a] * cols[b] for a in rows for b in cols)
    out["ce-b6"] = mc.letters(all(min(cost(J, (c, c)) for c in grid) >= cost(J, (mean(column(J)),) * 2) for J in some),
                              all(cost(J, [mean(given(J, a)) for a in (0, 1)]) <= min(cost(J, g) for g in product(grid, repeat=2)) for J in some),
                              all(sum(w * b for (a, b), w in miss(J).items() if a == i) == 0 for J in some for i in (0, 1)), all(apart(J) for J in some))
    claims = []
    for n_ in ({1: F(1, 2), 3: F(1, 2)}, {0: F(1, 4), 2: F(1, 2), 5: F(1, 4)}):
        for item in (pair(4, 1), {1: F(2, 3), 4: F(1, 3)}):
            m, still, s_ = mean(item), sums(n_, {mean(item): F(1)}), sums(n_, item)
            claims.append((mean(s_) == mean(n_) * m, var(still) == var(n_) * m ** 2, var(sums({3: F(1)}, item)) == 3 * var(item), var(s_) == mean(n_) * var(item)))
    out["ce-b8"] = mc.letters(*[all(c) for c in zip(*claims)])
    first = [a for a, b in product(range(1, 7), repeat=2) if a + b == 8]
    d = {a: F(1, len(first)) for a in first}
    out["ce-b7"] = [q(mean(d)), q(var(d))]

    u, v_, w_ = sp.symbols("u v w", positive=True)
    # breaks one after another: the next length is uniform on 0 to the last one
    stage = lambda g: sp.integrate(sp.integrate(sp.integrate(g / v_, (w_, 0, v_)) / u, (v_, 0, u)), (u, 0, 1))
    m = stage(w_)
    out["ce-c1"] = [m, stage(w_ ** 2) - m ** 2]
    # rolls one at a time: chance of still going, and the average total so far on those paths
    going, held, done = F(1), F(0), F(0)
    three = None
    for n in range(1, 700):
        fin = going * F(1, 6)
        part_ = held * F(1, 6) + fin * 6
        done += part_
        if n == 3:
            three = part_ / fin
        held = held * F(5, 6) + going * F(1 + 2 + 3 + 4 + 5, 6)
        going *= F(5, 6)
    assert abs(done - 21) < F(1, 10 ** 40)
    out["ce-c2"] = [sp.Integer(round(done)), q(three)]
    po = lambda a, n: R(a) ** n / sp.factorial(n)           # the exponentials cancel in a conditional
    share10 = lambda a, b: sum(i * po(a, i) * po(b, 10 - i) for i in range(11)) / sum(po(a, i) * po(b, 10 - i) for i in range(11))
    out["ce-c3"] = [share10(3, 3), share10(2, 3)]
    pass_on, d = {0: F(1, 4), 1: F(1, 2), 2: F(1, 4)}, {1: F(1)}
    for _ in range(3):
        d = sums(d, pass_on)
    out["ce-c4"] = [q(mean(d)), q(var(d))]
    return out
