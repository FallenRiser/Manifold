"""Answers for attention-and-transformers/counting-weights. Every table is listed and added up."""
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/weights.tsx", "src/app/learn/attention-and-transformers/counting-weights/page.tsx"
q, R = mc.q, sp.Rational


def block(d, m=4, bias=False, norm=False, kv=1):
    "weights of the attention, the second half, and the rest"
    w = lambda a, b: a * b + (b if bias else 0)
    att = w(d, d) + 2 * w(d, int(d * kv)) + w(d, d)
    return att, w(d, m * d) + w(m * d, d), 4 * d if norm else 0


def gpt(V, P, d, L):
    return V * d + P * d + L * sum(block(d, 4, True, True)) + 2 * d


def compute():
    out = {}
    out["t-w1"] = [q(v) for v in (block(128)[0], block(128)[1], sum(block(128)))]
    out["t-w2"] = [q(5000 * 128), q(3 * sum(block(128))), R(5000 * 128, 5000 * 128 + 3 * sum(block(128)))]
    out["t-w3"] = [q(2 * 12 * 1000 * 768), R(2 * 12 * 1000 * 768 * 2, 10 ** 6)]
    out["t-w4"] = [q(sum(block(256))), q(sum(block(512))), q(2 * sum(block(256)))]

    a, b, _ = block(256)
    out["cw-a1"] = [q(a), q(b), q(a + b)]
    out["cw-a2"] = [q(10_000 * 256), R(10_000 * 256, a + b)]
    size = lambda V=1000, d=64, L=2, H=4, n=100: V * d + L * sum(block(d // H * H))
    out["cw-a3"] = mc.letters(size(H=8) != size(), size(L=4) != size(), size(n=200) != size(), size(V=2000) != size())
    out["cw-a4"] = [q(12 * sum(block(768))), R(sum(block(1536)), sum(block(768)))]
    extra = sum(block(128, 4, True, True)) - sum(block(128)) - 4 * 128             # the attention has no biases here
    out["cw-a5"] = [q(extra), R(extra * 100, sum(block(128)))]
    out["cw-b1"] = [R(2 * 32 * 8192 * 4096 * 2, 10 ** 9)]
    d = max(d for d in range(1, 1000) if 4 * sum(block(d)) <= 10 ** 6)
    out["cw-b2"] = [q(d), q(max(k for k in range(32, d + 1, 32)))]
    assert 4 * sum(block(128)) == 786_432 and (10 ** 6 - 786_432) // 128 == 1668
    out["cw-b3"] = [R(10 ** 10 * 4, 10 ** 9), q(int((4 * 10 ** 9 / 4) ** .5) // 1000 * 1000)]
    base = lambda L=6, d=256, m=4: L * sum(block(d, m)[:2])
    twice = lambda v: abs(v / base() - 2) < .01
    out["cw-b4"] = mc.letters(twice(base(L=12)), twice(base(d=362)), False, twice(base(m=10)))
    e = block(1024)[1]
    out["cw-b5"] = [q(8 * e), q(2 * e)]
    g = gpt(50_257, 1024, 768, 12)
    out["cw-c1"] = [q(g)]
    out["cw-c2"] = [q(g + 50_257 * 768), R(50_257 * 768 * 100, g)]
    out["cw-c3"] = [q(block(4096, 4, kv=R(1, 4))[0]), q(4)]
    n, w = 10_000, 256
    strip = sum(min(i, w) for i in range(1, n + 1))
    out["cw-c4"] = [q(n * (n + 1) // 2), q(strip), R(n * (n + 1) // 2, strip)]
    return out
