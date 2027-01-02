"""Answers for diffusion/mixed-set: autoencoders, GANs, diffusion and flows in one set, played through."""
import math

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/generative/mixed.tsx", "src/app/learn/diffusion/mixed-set/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))
x, z = sp.symbols("x z", positive=True)
var = lambda v: sum((a - sum(v) / len(v)) ** 2 for a in v) / (len(v) - 1)


def compute():
    o = {}
    kl = lambda m, s: (m * m + s * s - 1 - sp.log(s * s)) / 2
    o["gx-a1"] = [kl(q(1), q(1)), 3 * kl(q(1), q(1))]
    o["gx-a2"] = [R(512 * 512 * 3, 64 * 64 * 4), q(32 * 32), q(256 * 256)]
    o["gx-a3"] = [R(12, 16), R(1, 2)]
    t = sp.Symbol("t", real=True); f = sp.exp(-((t + 2) / 4) ** 2 / 2) / sp.sqrt(2 * sp.pi) / 4
    top = sp.solve(sp.diff(f, t), t)[0]; o["gx-a4"] = [top, rnd(f.subs(t, top), 4)]
    o["gx-a5"] = mc.letters(True, True, False, True)
    o["gx-a6"] = [R(30 * 2 * 40 + 200, 1000), R(4 * 40 + 200, 1000)]
    a, b = R(5, 100) * R(80, 100), R(95, 100) * R(3, 100); o["gx-b1"] = [rnd(a / (a + b), 3)]
    p = {q(1): R(6, 10), q(0): R(3, 10), R(1, 2): R(1, 10)}; g = sp.Symbol("g")
    o["gx-b2"] = [sp.solve(sp.diff(sum(w * (g - v) ** 2 for v, w in p.items()), g), g)[0], max(p, key=p.get)]
    s, m = lambda a: sp.log(2) * a, lambda a: a * a
    o["gx-b3"] = [q(1), sp.simplify(3 * sp.exp(s(1)) + m(1)), rnd(s(1), 3), sp.simplify((12 - m(2)) * sp.exp(-s(2)))]
    o["gx-b4"] = [rnd(math.sqrt(.0047) * .8, 3), rnd(math.sqrt(1 - .0047) / 1000, 3)]
    A, B = [R(40, 10), R(52, 10), R(46, 10)], [R(44, 10), R(45, 10), R(43, 10)]; u, v = sum(A) / 3, sum(B) / 3
    o["gx-b5"] = [u, v, sp.sqrt(var(A))]
    o["gx-b6"] = mc.letters(True, True, False, True)
    back = sp.solve(sp.Eq(x, -sp.log(1 - z)), z)[0]; d = sp.diff(back, x)
    o["gx-c1"] = [rnd(d.subs(x, 1), 3), sp.integrate(x * d, (x, 0, sp.oo))]
    e = sorted(sp.Matrix([[5, 2], [2, 2]]).eigenvals()); o["gx-c2"] = [e[0], rnd(e[1] / sum(e), 3)]
    sp0 = R((0 - 2) + (4 - 2), 2); end = 2 + sp0; o["gx-c3"] = [sp0, end, min((end - 0) ** 2, (end - 4) ** 2)]
    k = sp.Symbol("k"); err = sp.expand((1 - k) ** 2 * 4 + k ** 2 * 1 + 1); best = sp.solve(sp.diff(err, k), k)[0]
    o["gx-c4"] = [best, err.subs(k, best), q(1)]
    return o
