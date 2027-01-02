"""Answers for gans/by-hand: tables of chances, wheelbarrows and circles, played through."""
import math

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/generative/game.tsx", "src/app/learn/gans/by-hand/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))
best = lambda p, f: [a / (a + b) for a, b in zip(p, f)]


def value(p, f):
    d = [float(v) for v in best(p, f)]
    return sum(float(a) * math.log(v) for a, v in zip(p, d) if a) + sum(float(b) * math.log(1 - v) for b, v in zip(f, d) if b)


def js(p, f):
    m = [(a + b) / 2 for a, b in zip(p, f)]
    kl = lambda u: sum(float(a) * math.log(float(a) / float(c)) for a, c in zip(u, m) if a)
    v = (kl(p) + kl(f)) / 2
    assert abs(value(p, f) - (2 * v - math.log(4))) < 1e-9
    return v


earth = lambda p, f: sum(abs(sum(p[:i + 1]) - sum(f[:i + 1])) for i in range(len(p)))
right = lambda p, f: sum(max(a, b) for a, b in zip(p, f)) / 2
P = lambda *v: [R(x, 100) for x in v]


def compute():
    o = {}
    o["gg-a1"] = best(P(50, 30, 20), P(25, 30, 45))
    o["gg-a2"] = [rnd((math.log(.8) + math.log(.5)) / 2 + (math.log(.5) + math.log(.8)) / 2, 3)]
    sig, h = lambda x: 1 / (1 + math.exp(-x)), 1e-6
    x = math.log(.1 / .9)
    o["gg-a3"] = [rnd(abs(math.log(1 - sig(x + h)) - math.log(1 - sig(x - h))) / 2 / h, 5), rnd(abs(math.log(sig(x + h)) - math.log(sig(x - h))) / 2 / h, 5), R(1, 2)]
    a, b, c = [q(1), q(0), q(0), q(0)], [q(0), q(1), q(0), q(0)], [q(0), q(0), q(0), q(1)]
    o["gg-a4"] = [earth(a, b), earth(a, c), rnd(js(a, b), 3), rnd(js(a, c), 3)]
    o["gg-a5"] = mc.letters(True, False, True, False)
    p, f = P(50, 50), P(100, 0)
    o["gg-b1"] = best(p, f) + [rnd(value(p, f), 3), rnd(js(p, f), 3), right(p, f)]
    p, f = P(20, 50, 30, 0, 0), P(0, 10, 20, 30, 40)
    o["gg-b2"] = [earth(p, f), sum(i * (b - a) for i, (a, b) in enumerate(zip(p, f)))]
    def play(g, n, h=R(1, 2)):
        t, s = q(1), q(0)
        for _ in range(n):
            t, s = t - h * s, s + h * (t - g * s)
        return t, s
    t, s = play(0, 2); u, v = play(0, 1)
    o["gg-b3"] = [t, s, (t * t + s * s) / (u * u + v * v)]
    t, s = play(1, 2)
    o["gg-b4"] = [t, s, t * t + s * s]
    fre = lambda m, a, n, b: q((m - n) ** 2 + (a - b) ** 2)
    o["gg-b5"] = [fre(2, 1, 3, 3), fre(2, 1, 2, 0)]
    D = sp.Symbol("D", positive=True)
    o["gg-c1"] = [sp.solve(sp.diff(R(8, 10) * R(3, 10) * sp.log(D) + R(2, 10) * R(6, 10) * sp.log(1 - D), D), D)[0]]
    n = 4000; k = n // 4; pr, fo = np.r_[np.ones(n), np.zeros(k)] / n, np.r_[np.zeros(k), np.ones(n)] / n
    m = (pr + fo) / 2; kl = lambda w: float((w[w > 0] * np.log(w[w > 0] / m[w > 0])).sum())
    o["gg-c2"] = [rnd(np.abs(np.cumsum(pr) - np.cumsum(fo)).sum() / n, 3), rnd((kl(pr) + kl(fo)) / 2, 3)]
    w = np.linspace(-3, 3, 600_001); g = -3 * w - 10 * (np.abs(w) - 1) ** 2; top = w[g.argmax()]
    o["gg-c3"] = [q(3), rnd(top, 3), rnd(-3 * top, 3)]
    o["gg-c4"] = [R(222 - 200, 10), 1 - R(95, 200)]
    p, f = P(60, 40), P(20, 80)
    o["g-w1"] = best(p, f) + [right(p, f)]
    o["g-w2"] = [rnd(value(p, f), 3), rnd(js(p, f), 3)]
    p, f = P(50, 50, 0, 0), P(0, 0, 40, 60)
    o["g-w3"] = [earth(p, f), rnd(js(p, f), 3)]
    o["g-w4"] = [R(3, 100), R(97, 100), q(round(97 / 3))]
    return o
