"""Answers for attention-and-transformers/mixed-set: attended, turned, counted and walked through."""
import itertools

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/transformers.tsx", "src/app/learn/attention-and-transformers/mixed-set/page.tsx"
q, R, ln = mc.q, sp.Rational, sp.log


def soft(z):
    e = [sp.exp(x) for x in z]
    return [sp.simplify(x / sum(e)) for x in e]


def layers(n, w):
    "layers until the last of n words can know the first, if each sees w words including itself"
    has, k = {1}, 0
    while n not in has:
        has = {i for i in range(1, n + 1) if any(j in has for j in range(max(1, i - w + 1), i + 1))}
        k += 1
    return k


def turn(v, quarter):
    for _ in range(quarter % 4):
        v = (-v[1], v[0])
    return v


def compute():
    out = {}
    w = soft([1, 1, 1 + ln(2)])
    out["tm-1"] = [*w, sum(a * b for a, b in zip(w, [10, 20, 40]))]
    out["tm-2"] = mc.letters(True, False, False, True)                    # is a later word missing at the moment of use?
    out["tm-3"] = [q(4 * 12 * 128 ** 2 + 2000 * 128)]
    om = sp.pi / 6
    m = lambda t: (sp.sin(t * om), sp.cos(t * om))
    out["tm-4"] = [*m(0), *m(3), sp.simplify(sum(a * b for a, b in zip(m(2), m(5)))), q(next(n for n in range(1, 99) if m(n) == m(0)))]
    a = sum(range(1, 101))
    out["tm-5"] = [q(a), q(100), R(a, 100)]
    n, d = sp.symbols("n d", positive=True)
    eq = sp.solve(sp.Eq(2 * n ** 2 * d, 12 * n * d ** 2), n)[0]
    share = (2 * n ** 2 * d / (2 * n ** 2 * d + 12 * n * d ** 2)).subs({n: 512, d: 256})
    out["tm-6"] = [eq.subs(d, 256), sp.simplify(share)]
    out["tm-7"] = [q(layers(50, 8)), q(layers(50, 25))]
    out["tm-8"] = mc.letters(True, True, False, False)
    out["tm-9"] = [R(1, 2) ** R(1, 100), R(95, 100) ** 100]
    out["tm-10"] = [q(16 * 50 + 200), q(2 * 50 + 200), R(300, 1000)]
    f = lambda a, b: max(0, a + b) - 2 * max(0, a + b - 1)
    out["tm-11"] = [q(f(a, b)) for a, b in itertools.product([0, 1], repeat=2)]
    dot = lambda u, v: u[0] * v[0] + u[1] * v[1]
    a, b = turn((1, 0), 3), turn((1, 0), 1)
    out["tm-12"] = [q(x) for x in (*a, *b, dot(a, b), dot(turn((1, 0), 43), turn((1, 0), 41)))]
    out["tm-13"] = [q(4 * 8 * 12), sp.sqrt(64 // 4), q(8 * 64)]
    N, D = 10_000, 50
    out["tm-14"] = [q(N * D * N + N * N * D), q(D * N * D + N * D * D), R(2 * N * N * D, 2 * N * D * D)]
    one = R(2 * 40 * 2000 * 5120 * 2, 10 ** 9)
    out["tm-15"] = [one, 1000 * one, 1000 * one / 8]
    out["tm-16"] = mc.letters(True, 12 < 6, True, False)
    return out
