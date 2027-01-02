"""Answers for autoencoders/bound-by-hand: KL by numerical integration and by formula, small worlds added up."""
import math

import numpy as np
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/generative/bound.tsx", "src/app/learn/autoencoders/bound-by-hand/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))
Z = np.linspace(-30, 30, 1_200_001); DZ = Z[1] - Z[0]
bell = lambda z, m, s: np.exp(-(z - m) ** 2 / 2 / s / s) / s / math.sqrt(2 * math.pi)


def kl(m, s):
    "to the standard bell curve, by adding up thin strips, and compared with the formula"
    a = bell(Z, m, s); v = float((a * (np.log(np.maximum(a, 1e-300)) + Z ** 2 / 2 + .5 * math.log(2 * math.pi))).sum() * DZ)
    assert abs(v - .5 * (m * m + s * s - 1 - math.log(s * s))) < 1e-6
    return v


def slope(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / 2 / h


def compute():
    o = {}
    o["el-a1"] = [rnd(kl(2, 1), 6), rnd(kl(-2, 1), 6)]
    s = math.exp(-1); o["el-a2"] = [rnd(s, 2), rnd(.5 + s * 1.5, 2)]
    e = -40 - 6; o["el-a3"] = mc.letters(e == -46, False, False, False)
    k = [kl(*p) for p in ((0, 1), (1, 1), (0, 2))]
    o["el-a4"] = [rnd(v, 3) for v in k] + [rnd(sum(k), 3)]
    o["el-a5"] = mc.letters(True, False, True, False)
    L = lambda m, s, e: (m + s * e - 2) ** 2
    gm, gs = slope(lambda v: L(v, .5, -1), 1), slope(lambda v: L(1, v, -1), .5)
    o["el-b1"] = [rnd(gm, 4), rnd(gs, 4), rnd(1 - .1 * gm, 4), rnd(.5 - .1 * gs, 4)]
    a = sp.Symbol("a", positive=True)
    o["el-b2"] = [rnd(slope(lambda v: kl(v, .5), .8), 4), rnd(slope(lambda v: kl(.8, v), .5), 4), sp.solve(a - 1 / a, a)[0]]
    red = R(7, 10) * R(2, 10) + R(3, 10) * R(9, 10); B = R(27, 100) / red
    o["el-b3"] = [red, B, rnd(.5 * math.log(.5 / (1 - float(B))) + .5 * math.log(.5 / float(B)), 3)]
    p = [R(128, 100) / (2 * v * v) for v in (R(4, 10), R(2, 10))]
    o["el-b4"] = [p[0], p[1], p[1] / p[0]]
    b = 16 * 16 * 9
    o["el-b5"] = [q(b), q(round(128 * 128 * 24 / b)), q(16 * 16 * 10 - b)]
    o["el-c1"] = [rnd((bell(Z, 3, 2) * Z ** 2).sum() * DZ, 5), rnd(kl(3, 2), 3)]
    joint = bell(Z, 0, 1) * bell(1, Z, 1); px = joint.sum() * DZ; post = joint / px; m = (post * Z).sum() * DZ
    var = lambda: sum((bell(Z, 0, 1) * (Z ** 2 + 1))) * DZ
    o["el-c2"] = [rnd(var(), 5), rnd(m, 5), rnd((post * (Z - m) ** 2).sum() * DZ, 5), rnd(math.log(px), 3)]
    sd = math.sqrt(.5)
    bound = lambda m: float((bell(Z, m, sd) * np.log(np.maximum(bell(1, Z, 1), 1e-300))).sum() * DZ) - kl(m, sd)
    ms = np.arange(0, 1.0001, .05); best = ms[int(np.argmax([bound(v) for v in ms]))]
    o["el-c3"] = [rnd(best, 4), rnd(bound(best), 3)]
    c = kl(math.sqrt(.75), .5)
    o["el-c4"] = [rnd(c, 3), rnd(c / math.log(2), 6)]
    o["e-w1"] = [R(1, 2), rnd(kl(0, .5), 3), rnd(kl(1, .5), 3)]
    f = lambda m, s, e: (m + s * e) ** 2
    o["e-w2"] = [rnd(.3 + 2 * .4, 4), rnd(slope(lambda v: f(v, 2, .4), .3), 4), rnd(slope(lambda v: f(.3, v, .4), 2), 4), rnd(slope(lambda v: f(.3, v, -.4), 2), 4)]
    wet = R(1, 2) * R(6, 10) + R(1, 2) * R(1, 10)
    o["e-w3"] = [wet, R(3, 10) / wet, rnd(math.log(wet), 3)]
    el = .5 * (math.log(.6) + math.log(.1))
    o["e-w4"] = [rnd(el, 3), rnd(math.log(wet) - el, 3)]
    return o
