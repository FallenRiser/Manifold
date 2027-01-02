"""Answers for optimisation/momentum-by-hand: the ball is rolled with exact fractions, long runs are iterated, not solved."""
import math

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/optimisation/momentum.tsx", "src/app/learn/optimisation/momentum-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def roll(slope, w, v, beta, eta, n, ahead=False):
    out = []
    for t in range(n):
        g = slope(w + beta * v if ahead else w, t)
        v = beta * v - eta * g
        w = w + v
        out.append((w, v))
    return out


def first(cond, hi=100000):
    return next(n for n in range(1, hi) if cond(n))


def compute():
    out = {}
    own = lambda w, t: w
    out["b-w1"] = [w for w, _ in roll(own, R(4), R(0), R(1, 2), R(1, 2), 3)]
    s = [abs(v) for _, v in roll(lambda w, t: 1, R(0), R(0), R(9, 10), R(3, 10), 400)]
    assert abs(float(s[-1]) - 3) < 1e-9
    out["b-w2"] = [s[0], s[1], R(3, 10) / (1 - R(9, 10))]
    a, b = (roll(own, R(2), R(-1), R(1, 2), R(1, 2), 1, z)[0][0] for z in (False, True))
    out["b-w3"] = [a, b]
    out["b-w4"] = [q(50_000 // 125), q(3 * (50_000 // 125)), 1 / sp.sqrt(125)]

    w, v = roll(lambda w, t: 4, R(10), R(2), R(9, 10), R(1, 2), 1)[0]
    out["mo-a1"] = [v, w]
    top = lambda b: roll(lambda w, t: -1, 0., 0., b, 1., 3000)[-1][1]
    assert abs(top(.95) - 20) < 1e-6 and abs(top(.8) - 5) < 1e-9
    out["mo-a2"] = [q(20), q(5)]
    v = R(1, 2) * 3 + 2
    out["mo-a3"] = [v, 1 - R(1, 10) * v]
    bowl = lambda b: first(lambda n: all(p[0] ** 2 / 2 < 1e-3 for p in path[b][n:]) and path[b][n - 1][0] ** 2 / 2 < 1e-3)
    path = {b: roll(own, 2.6, 0., b, .3, 400) for b in (0., .9)}
    slower = bowl(.9) > bowl(0.)
    same = roll(own, R(3), R(0), R(0), R(1, 5), 3)[-1][0] == 3 * R(4, 5) ** 3
    out["mo-a4"] = mc.letters(True, not slower, same, min(p[0] for p in path[.9]) < 0)
    out["mo-a5"] = [q(10_000 // 40), q(5 * (10_000 // 40))]

    z = [v for _, v in roll(lambda w, t: (-1) ** t, R(0), R(0), R(1, 2), R(1), 60)]
    out["mo-b1"] = [z[1], z[2], sp.nsimplify(round(abs(float(z[-1])), 9), rational=True).limit_denominator(100)]
    out["mo-b2"] = [q(first(lambda n: 1 - b ** n >= R(9, 10))) for b in (R(9, 10), R(99, 100))]

    # shrinking per step, measured on the two ends of the valley with the best values
    def rate(cs, eta, beta, n=4000):
        worst = 0
        for c in cs:
            a, b = 1., 1.
            for _ in range(n):
                a, b = (1 + beta - eta * c) * a - beta * b, a
                m = max(abs(a), abs(b))
                if m < 1e-200:
                    break
            ev = sp.Poly(sp.Symbol("l") ** 2 - (1 + beta - eta * c) * sp.Symbol("l") + beta).nroots()
            worst = max(worst, max(abs(complex(e)) for e in ev))
        return worst
    k = 100
    out["mo-b3"] = [R(99, 101), R(9, 11)]
    assert abs(rate((1, k), 2 / (1 + k), 0.) - 99 / 101) < 1e-9 and abs(rate((1, 30, k), (2 / (1 + 10)) ** 2, (9 / 11) ** 2) - 9 / 11) < 1e-6
    out["mo-b4"] = mc.letters(True, False, True, 1 / math.sqrt(4) == 1 / 4)
    out["mo-b5"] = [q(6400 // 64), sp.sqrt(64)]

    far = lambda b: roll(lambda w, t: 0, 0., 5., b, 1., 5000)[-1][0]
    assert abs(far(.9) - 45) < 1e-9 and abs(far(.5) - 5) < 1e-9
    out["mo-c1"] = [q(45), q(5)]
    e = sp.Symbol("e")
    # one step of each program from rest, and a second one with another slope
    fits = lambda eta, big: all(abs(a - b) < 1e-12 for a, b in zip([w for w, _ in roll(lambda w, t: (3, -1, 2)[t], 0., 0., .9, eta, 3)], mean_way(big)))

    def mean_way(big):
        w, m, o = 0., 0., []
        for g in (3, -1, 2):
            m = .9 * m + .1 * g; w -= big * m; o.append(w)
        return o
    assert fits(.01, .1) and fits(.02, .2)
    out["mo-c2"] = [R(1, 100), R(1, 5)]
    out["mo-c3"] = [sp.sqrt(R(81, 100)), q(first(lambda n: R(9, 10) ** n < R(1, 100)))]
    out["mo-c4"] = [q(first(lambda n: 1000 * R(9, 10) ** n < 1))]
    return out
