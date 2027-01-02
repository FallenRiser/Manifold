"""Answers for convolutional-networks/sizes-by-hand. Sizes come from sliding, views from tracing pixels back."""
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/images/sizes.tsx", "src/app/learn/convolutional-networks/sizes-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def out(n, k, p=0, s=1):
    return len(range(0, n + 2 * p - k + 1, s))


def weights(k, a, b, bias=True, groups=1):
    return b * (k * k * (a // groups) + (1 if bias else 0))


def view(layers):
    "how many pixels of a long row reach one unit at the end: layers are (window, stride), traced back"
    need = {500}
    for k, s in reversed(layers):
        need = {i * s + j for i in need for j in range(k)}
    return max(need) - min(need) + 1


def compute():
    o = {}
    o["c-w1"] = [q(out(64, 3)), q(out(64, 3, 1)), q(out(64, 3, 1, 2))]
    o["c-w2"] = [q(weights(3, 3, 32)), q(weights(3, 3, 32, False) * 64 * 64)]
    o["c-w3"] = [q(view([(3, 1), (3, 1)])), q(view([(3, 1), (3, 1), (2, 2), (3, 1)]))]
    a = weights(5, 1, 6) + weights(5, 6, 16)
    b = (16 * 5 * 5 + 1) * 120 + 121 * 84 + 85 * 10
    assert out(out(out(28, 5, 2), 2, 0, 2), 5) == 10 and out(10, 2, 0, 2) == 5
    o["c-w4"] = [q(a), q(b), q(a + b)]

    o["cs-a1"] = [q(out(28, 5)), q(out(28, 5, 2))]
    o["cs-a2"] = [q(out(32, 3, 1, 2)), q(out(33, 3, 1, 2))]
    o["cs-a3"] = mc.letters(False, weights(3, 8, 4) != weights(3, 4, 4), weights(5, 4, 4) != weights(3, 4, 4), False)
    o["cs-a4"] = [q(weights(5, 3, 16)), q((32 * 32 * 3 + 1) * 16)]
    o["cs-a5"] = [q(8 * out(14, 2, 0, 2) ** 2), q(0)]
    o["cs-b1"] = [q(weights(3, 8, 16)), q(weights(3, 8, 16, False) * out(28, 3, 1) ** 2)]
    o["cs-b2"] = [q(view([(3, 1)] * 3)), q(view([(3, 1), (2, 2), (3, 1)]))]
    a, b = 3 * weights(3, 64, 64, False), weights(7, 64, 64, False)
    assert view([(3, 1)] * 3) == view([(7, 1)])
    o["cs-b3"] = [q(a), q(b), R(b, a)]
    base = view([(3, 1), (3, 1)])
    gap = lambda: max({i + j for i in range(0, 5, 2) for j in range(3)}) + 1
    o["cs-b4"] = mc.letters(view([(3, 1), (2, 2), (3, 1)]) > base, False, gap() > base, view([(3, 1)] * 3) > base)
    m = 16 * out(out(28, 2, 0, 2), 2, 0, 2) ** 2
    o["cs-b5"] = [q(m), q(weights(3, 1, 8) + weights(3, 8, 16) + (m + 1) * 10)]
    a, b = weights(3, 64, 128, False), weights(3, 64, 64, False, 64) + weights(1, 64, 128, False)
    o["cs-c1"] = [q(a), q(b), R(a, b)]
    o["cs-c2"] = [q(weights(1, 256, 64, False) + weights(3, 64, 64, False) + weights(1, 64, 256, False)), q(weights(3, 256, 256, False))]

    def tower(L):
        t = []
        for i in range(1, L + 1):
            t.append((3, 1))
            if i % 2 == 0 and i < L:
                t.append((2, 2))
        return t
    o["cs-c3"] = [q(next(L for L in range(1, 99) if view([(3, 1)] * L) >= 28)), q(next(L for L in range(1, 99) if view(tower(L)) >= 28))]
    a, b, c = sp.symbols("a b c")
    T = sp.zeros(4, 6)
    for i in range(4):
        T[i, i], T[i, i + 1], T[i, i + 2] = a, b, c
    o["cs-c4"] = [q(T.rows * T.cols), q(sum(1 for v in T if v != 0)), q(len({v for v in T if v != 0}))]
    return o
