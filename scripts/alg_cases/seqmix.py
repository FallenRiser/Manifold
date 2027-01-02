"""Answers for recurrent-networks/mixed-set: counted, searched and compared with what was measured."""
import json
import math
from collections import Counter

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/sequences.tsx", "src/app/learn/recurrent-networks/mixed-set/page.tsx"
q, R = mc.q, sp.Rational


def share(a, b, n):
    x, y = [Counter(tuple(w[i:i + n]) for i in range(len(w) - n + 1)) for w in (a.split(), b.split())]
    return R(sum(min(c, y[k]) for k, c in x.items()), sum(x.values()))


def bleu(a, b):
    p = [share(a, b, n) for n in (1, 2, 3, 4)]
    short = sp.Min(1, sp.exp(1 - R(len(b.split()), len(a.split()))))
    return p, short, short * sp.prod(p) ** R(1, 4)


def compute():
    out = {}
    facts = json.loads((mc.ROOT / "src/data/seqFacts.json").read_text(encoding="utf-8"))
    hit, marked, true = 9, 12, 10
    out["rm-1"] = [R(hit, marked), R(hit, true), R(2 * hit, marked + true)]
    s = [20, 22, 21, 25]
    out["rm-2"] = [sp.sqrt(R(sum((b - a) ** 2 for a, b in zip(s, s[1:])), 3))]
    out["rm-3"] = [share("the dog sleeps the", "the small dog sleeps", n) for n in (1, 2)]
    assert share("the dog sleeps the", "the small dog sleeps", 3) == 0
    out["rm-4"] = mc.letters(False, True, True, False)                 # is the end there when the answer is due?
    out["rm-5"] = [R(95, 100) ** 12, R(9, 10) ** R(1, 12)]
    tree = {"A": (R(6, 10), R(5, 10), R(4, 10)), "B": (R(4, 10), R(9, 10), R(9, 10))}
    out["rm-6"] = [sp.prod(max(tree.values(), key=lambda t: t[0])), max(sp.prod(t) for t in tree.values())]
    a, b = [R(1, 2)] * 2, [R(7, 10)] * 5
    m = [float(sum(sp.log(p) for p in s) / len(s)) for s in (a, b)]
    out["rm-7"] = [sp.prod(a), sp.prod(b), q(1 + m.index(max(m)))]
    p, short, score = bleu("cinq mille trois cent nonante sept", "cinq mille trois cent quatre vingt dix sept")
    assert p == [R(5, 6), R(3, 5), R(2, 4), R(1, 3)]
    assert abs(float(bleu("cinq mille trois cent quatre vingt dix huit", "cinq mille trois cent quatre vingt dix sept")[2]) - .84) < .005
    out["rm-8"] = [short, score]
    s = [2, 1, 1, 0]
    out["rm-9"] = [R(sum(a * b for a, b in zip(s, s[1:])), sum(a * a for a in s[:-1]))]
    one = facts["nino"]["1"]
    assert one["usual plus part of today's surprise"] < one["GRU"] + .005
    d = 128
    n = next(n for n in range(1, 10 ** 5) if 4 * d * d + 2 * d * n >= 8 * d * d)
    out["rm-10"] = [q(n), q(2 * d), q(2 * d * n)]
    P = {"no": R(2, 100), "where": R(4, 1000), "now": R(1, 100), "here": R(6, 1000), "nowhere": R(1, 10000)}

    def split(t):
        return [(1, [])] if not t else [(P[t[:i]] * v, [t[:i]] + w) for i in range(1, len(t) + 1) if t[:i] in P for v, w in split(t[i:])]
    x = max(split("nowhere"))
    P["nowhere"] /= 2
    y = max(split("nowhere"))
    assert x[1] == ["nowhere"] and y[1] == ["no", "where"]
    out["rm-11"] = [x[0], y[0]]
    gru = 3 * (32 * 64 + 64 * 64 + 64)
    out["rm-12"] = [q(31 * 32 + 29 * 32 + 2 * gru + 64 * 29 + 29)]
    b = 16 * sp.log(10, 2)
    out["rm-13"] = [b, b / 32]
    out["rm-14"] = mc.letters(True, facts["cut"]["GRU 20 5"]["mean"] < .5, True, False)
    out["rm-15"] = [2 ** (R(9, 10) + R(1, 10) * 10), 2 ** (R(9, 10) + R(1, 10) * 4)]
    three = facts["nino"]["3"]
    out["rm-16"] = mc.letters(True, True, False, three["the usual for the month"] < min(three["GRU"], three["RNN"]))
    return out
