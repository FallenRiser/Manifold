"""Answers for convolutional-networks/mixed-set: slid, pooled, traced back and counted."""
import sympy as sp

import math_cases as mc
from alg_cases.convo import slide
from alg_cases.convsize import out, view, weights

MOD, PAGE = "src/content/images/convolution.tsx", "src/app/learn/convolutional-networks/mixed-set/page.tsx"
q, R = mc.q, sp.Rational


def compute():
    o = {}
    n = out(64, 3, 1, 2)
    o["cx-1"] = [q(24), q(n), q(n), q(weights(3, 3, 24))]
    P = [[1, 5, 2, 0], [3, 4, 1, 1], [0, 2, 6, 3], [1, 1, 0, 3]]
    sq = [[P[2 * a + i][2 * b + j] for i in range(2) for j in range(2)] for a in range(2) for b in range(2)]
    o["cx-2"] = [q(max(s)) for s in sq] + [R(sum(s), 4) for s in sq]
    b = ((1, 1, 0), (1, 1, 0), (0, 0, 0))                       # any shape will do: is it another letter after the change?
    letters = {"b": ("stem left", "bowl low"), "d": ("stem right", "bowl low"), "p": ("stem left", "bowl high"), "q": ("stem right", "bowl high")}
    flip = {"stem left": "stem right", "stem right": "stem left", "bowl low": "bowl high", "bowl high": "bowl low"}
    same = lambda f: all(f(v) == v for v in letters.values())
    o["cx-3"] = mc.letters(True, same(lambda v: (flip[v[0]], v[1])), True, same(lambda v: (flip[v[0]], flip[v[1]])))
    o["cx-4"] = [q((512 * 49 + 1) * 10), q(513 * 10)]
    v = [max(0, x - 2) for x in (-4, 1, 6, 0, 3)]
    o["cx-5"] = [*map(q, v), q(max(v)), q(sum(1 for x in v if x == max(v)))]
    a, d = weights(1, 128, 32, False) + weights(3, 32, 32, False) + weights(1, 32, 128, False), weights(3, 128, 128, False)
    o["cx-6"] = [q(a), q(d), R(d, a)]
    reach = lambda gaps: len({sum(t) for t in __import__("itertools").product(*[(-g, 0, g) for g in gaps])})
    o["cx-7"] = [q(reach([1, 2, 4, 8])), q(view([(3, 1)] * 4))]
    assert all(reach([2 ** i for i in range(L)]) == 2 ** (L + 1) - 1 for L in range(1, 7))
    o["cx-8"] = [R(400 * 5 * 2, 10_000), sp.sqrt(400) * R(5 * 2, 10_000)]
    o["cx-9"] = mc.letters(True, False, True, False)
    o["cx-10"] = [R(11, 10) ** 20, R(1, 10) ** 20]
    assert .2 ** 9 < 1e-6
    o["cx-11"] = [q(round(120 * (1 - .2 ** 9))), q(60 // 5)]
    a, b = weights(7, 64, 64, False), weights(7, 64, 64, False, 64)
    o["cx-12"] = [q(a), q(b + 64 * 64), R(b, b + 64 * 64)]
    w, u = [1, 0, -1], [1, 2, 1]
    joint = [sum(w[i] * u[k - i] for i in range(3) if 0 <= k - i < 3) for k in range(5)]
    row = [3, 1, 4, 1, 5, 9, 2, 6]
    assert slide(slide(row, w), u) == slide(row, joint)
    o["cx-13"] = [*map(q, joint), q(sum(joint))]
    o["cx-14"] = [q(2 ** 5), R(20, 32)]
    o["cx-15"] = mc.letters(True, True, False, False)
    k = 2049 * 6
    o["cx-16"] = [q(k), q(round(k / 300)), q(round((25_000_000 + k) / 300))]
    return o
