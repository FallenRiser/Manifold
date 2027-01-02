"""Answers for recurrent-networks/gates-by-hand. Cells are run, settings are tried out one by one."""
import itertools
import json

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/gates.tsx", "src/app/learn/recurrent-networks/gates-by-hand/page.tsx"
q, R = mc.q, sp.Rational
sig = lambda z: 1 / (1 + sp.exp(-z))


def lstm(c, f, i, new, o):
    c = f * c + i * new
    return c, o * sp.tanh(c)


def size(e, d, parts):
    return parts * (e * d + d * d + d)


def first(f):
    return next(n for n in range(1, 10_000) if f(n))


def compute():
    out = {}
    c, h = lstm(R(3), R(1, 2), 1, R(1, 2), R(1, 2))
    out["g-w1"] = [c, h]
    out["g-w2"] = [sp.simplify(sig(sp.log(3))), sp.simplify(sig(sp.log(R(1, 3)))), sp.simplify(sig(sp.log(3)) * 4 + sig(-sp.log(3)) * (-2))]
    out["g-w3"] = [q(size(10, 20, 4)), q(size(10, 20, 3)), q(size(10, 20, 1))]
    f = sig(1)
    out["g-w4"] = [f, f ** 10, sig(3) ** 10]

    c, h = lstm(R(2), R(1, 2), R(1, 4), R(-4, 5), R(1, 2))
    out["gt-a1"] = [c, h]
    out["gt-a2"] = [sp.simplify(sig(sp.log(4))), sp.simplify(sig(-sp.log(4))), q(0)]
    k = sp.Symbol("c")
    out["gt-a3"] = mc.letters(sp.simplify(lstm(k, 1, 0, 5, 1)[0] - k) == 0, False, True, lstm(k, 1, 0, 5, 1)[0] == 0)
    out["gt-a4"] = [q(size(16, 32, 4)), q(size(16, 32, 3))]
    gru = lambda h, z, new: z * h + (1 - z) * new
    out["gt-a5"] = [gru(R(3, 5), R(3, 4), R(-1, 5)), gru(R(3, 5), 0, R(-1, 5))]
    out["gt-b1"] = [R(9, 10) ** 20, first(lambda n: .9 ** n < .01)]
    f = R(1, 2) ** R(1, 10)
    out["gt-b2"] = [f, sp.log(f / (1 - f))]
    out["gt-b3"] = [R(9, 10) * R(8, 10) * R(1, 2), (1 - R(6, 10) ** 2) ** 4]
    rec = json.loads((mc.ROOT / "src/data/seqFacts.json").read_text(encoding="utf-8"))["recall"]
    at = rec["lengths"].index(20)
    assert rec["RNN"][at]["mean"] == .216 and rec["GRU"][at]["mean"] == 1
    out["gt-b4"] = mc.letters(True, .5 ** 40 > .1, True, size(16, 32, 3) < size(16, 32, 1))
    n = 0
    for w1, k2, w2, k3, w3 in itertools.product([0, 1], repeat=5):
        c = 2 * w1
        c = k2 * c + 5 * w2
        n += k3 * c + 3 * w3 == 5
    out["gt-b5"] = [q(n)]
    run, s = [], 0
    for ch in "(a((b)c)(":
        s += {"(": 1, ")": -1}.get(ch, 0)
        run.append(s)
    out["gt-c1"] = [q(run[-1]), q(max(run))]
    h, k = R(0), []
    for _ in range(10):
        h = gru(h, R(1, 2), 1)
        k.append(h)
    out["gt-c2"] = [k[4], first(lambda n: k[n - 1] > R(99, 100))]
    d = next(d for d in range(1, 100) if size(10, d, 4) == 1104)
    out["gt-c3"] = [q(d), q(max(e for e in range(1, 100) if size(10, e, 3) <= 1104))]
    out["gt-c4"] = [R(str(float("%.2g" % float(sig(0) ** 40)))), sig(2) ** 40]
    fade = json.loads((mc.ROOT / "src/data/seqFacts.json").read_text(encoding="utf-8"))["fade"]
    assert 11e6 < fade["LSTM, forget 2"][40] / fade["LSTM"][40] < 13e6
    return out
