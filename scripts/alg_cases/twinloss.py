"""Answers for seeing-more/contrast-by-hand: the contrastive loss with small arrows, played through."""
import math

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/images/twins.tsx", "src/app/learn/seeing-more/contrast-by-hand/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))
unit = lambda v: np.array(v, float) / np.linalg.norm(v)


def share(s, k, heat=1.):
    e = np.exp(np.array(s, float) / heat); return e[k] / e.sum()


def compute():
    o = {}
    o["vt-a1"] = [rnd(unit([3, 4]) @ unit([4, 3]), 6)]
    o["vt-a2"] = [q(128), q(127), rnd(-math.log(share([0] * 127, 0)), 2)]
    o["vt-a3"] = [rnd(share([.8, .2, .2, .2], 0, .2), 3)]
    o["vt-a4"] = mc.letters(True, False, True, False)
    o["vt-a5"] = [q(-1), rnd(-math.log(share([1, 1, 1], 0)), 3)]
    a = unit([1, 0]); o["vt-b1"] = [rnd(-math.log(share([a @ unit(v) for v in ([.8, .6], [0, 1], [-1, 0])], 0, .5)), 3)]
    T = np.array([[2, 0, 0], [0, 2, 0], [2, 0, 2]]); o["vt-b2"] = [rnd(-math.log(share(T[2], 2)), 3), rnd(-math.log(share(T[:, 0], 0)), 3)]
    o["vt-b3"] = [rnd(share([.7, .1], 0, .1), 3), rnd(share([.7, .1], 0, 1.), 3)]
    o["vt-b4"] = [q(2) * 255 * R(1, 10), q(2) * 255 * R(1, 10) / 510]
    n = (224 // 16) ** 2; o["vt-b5"] = [q(n // 4), R(n * n, (n // 4) ** 2)]
    def spread(P): P = np.array([unit(v) for v in P]); G = P @ P.T; return G[~np.eye(len(P), dtype=bool)].max()
    o["vt-c1"] = [rnd(spread([[math.cos(t), math.sin(t)] for t in (0, 2 * math.pi / 3, 4 * math.pi / 3)]), 9), sp.nsimplify(round(spread([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]), 12), rational=True).limit_denominator(100)]
    f = lambda s: -math.log(math.exp(s / .5) / (math.exp(s / .5) + 3)); o["vt-c2"] = [rnd((f(.5 + 1e-5) - f(.5 - 1e-5)) / 2e-5, 3)]
    o["vt-c3"] = [1 / sp.sqrt(4), q(sum(v > .25 for v in (.5, .5, .02, .01)))]
    o["vt-c4"] = [rnd(share([26, 24], 0), 3), rnd(share([26, 24, 27], 0), 3)]
    o["t-w1"] = [rnd(unit([1, 0]) @ unit([.6, .8]), 6), rnd(unit([1, 0]) @ unit([-3, 4]), 6)]
    o["t-w2"] = [rnd(share([.6, 0, -.6], 0, .3), 3), rnd(-math.log(share([.6, 0, -.6], 0, .3)), 3)]
    o["t-w3"] = [rnd(-math.log(share([3, 1], 0)), 3), rnd(-math.log(share([1, 1], 0)), 3)]
    o["t-w4"] = [rnd(share([.5, .1], 0, .1), 3), rnd(share([.5, .1], 0, .4), 3)]
    return o
