"""Answers for large-language-models/sampling-by-hand: softmax, cuts, masks and drafts, each worked out again."""
import itertools
import math

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/sampling.tsx", "src/app/learn/large-language-models/sampling-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def heat(p, T):
    w = [v ** (1 / sp.nsimplify(T)) for v in p]
    return [sp.simplify(v / sum(w)) for v in w]


def top_p(p, share):
    s, n = 0, 0
    while s < share:
        s += p[n]; n += 1
    return n


norm = lambda p: [v / sum(p) for v in p]
bits = lambda p: float(-sum(v * sp.log(v, 2) for v in p))


def compute():
    o = {}
    pct = lambda *v: [R(x, 100) for x in v]
    p = pct(50, 30, 20)
    o["sm-a1"] = norm(p[:2]) + [q(0)]
    p = pct(40, 25, 15, 10, 6, 4); n = top_p(p, R(75, 100))
    o["sm-a2"] = [q(n), sum(p[:n])]
    ratio = lambda a, T: (lambda h: h[0] / h[1])(heat([a / (a + 1), 1 / (a + 1)], T))
    o["sm-a3"] = [sp.simplify(ratio(q(9), 2)), sp.simplify(ratio(q(9), R(1, 2)))]
    o["sm-a4"] = heat([R(3, 4), R(1, 4)], 1) + heat([R(3, 4), R(1, 4)], R(1, 2))
    o["sm-a5"] = norm(pct(12, 8))
    p = norm([q(8), q(4), q(2), q(1)]); n = top_p(p, R(3, 4))
    o["sm-b1"] = p + norm(p[:n])
    first, best = {"A": R(6, 10), "B": R(4, 10)}, {"A": R(3, 10), "B": R(9, 10)}
    greedy = max(first, key=first.get); all_ = {k: first[k] * best[k] for k in first}; top = max(all_, key=all_.get)
    o["sm-b2"] = mc.letters((greedy, all_[greedy], top, all_[top]) == ("A", R(18, 100), "B", R(36, 100)), greedy == "B", top == "A", False)
    o["sm-b3"] = [q(round(.98 ** 100, 3)), q(2), q(round((1 - .9 ** .01) * 100, 2))]
    a, b = pct(80, 9, 5, 4, 2), pct(20, 18, 15, 12, 10, 10, 8, 5, 2)
    o["sm-b4"] = [q(sum(bool(v >= l[0] / 10) for v in l)) for l in (a, b)] + [q(top_p(l, R(9, 10))) for l in (a, b)]
    z = [3.0, 1.2, .3, -2.0]
    soft = lambda T: [math.exp(v / T) / sum(math.exp(u / T) for u in z) for v in z]
    o["sm-b5"] = mc.letters(all(soft(T) == sorted(soft(T), reverse=True) for T in (.1, 1, 7, 50)), max(soft(1e6)) - min(soft(1e6)) < 1e-4, False, True)
    T = sp.Symbol("T", positive=True)
    t = sp.solve(sp.Eq(sp.log(2) / T, sp.log(4)), T)[0]
    o["sm-c1"] = [sp.nsimplify(sp.simplify(t)), R(1, 2)]
    p = [R(1, 2), R(1, 4), R(1, 4)]
    o["sm-c2"] = [q(round(bits(p), 6)), q(round(bits(heat(p, R(1, 2))), 3)), q(round(2 ** bits(p), 2))]
    words_ = 0
    for ok in itertools.product((0, 1), repeat=4):               # every pattern of agreement
        w = math.prod(.8 if k else .2 for k in ok); run = next((i for i, k in enumerate(ok) if not k), 4)
        words_ += w * (run + 1)
    o["sm-c3"] = [q(round(words_, 2)), q(round(words_ / 1.4, 2))]
    vote = lambda a: sum(math.prod(a if k else 1 - a for k in v) for v in itertools.product((0, 1), repeat=5) if sum(v) >= 3)
    o["sm-c4"] = [q(round(vote(.7), 3)), q(round(vote(.4), 3))]
    # worked examples
    o["w-w1"] = heat([R(4, 7), R(2, 7), R(1, 7)], 1) + heat([R(4, 7), R(2, 7), R(1, 7)], R(1, 2))
    p = pct(45, 20, 14, 13, 5, 3); n = top_p(p, R(8, 10))
    o["w-w2"] = [q(n), q(round(float(p[0] / sum(p[:n])), 3))]
    o["w-w3"] = [R(9, 14), R(5, 14)]
    o["w-w4"] = [R(56, 100) * R(1, 2), R(44, 100) * R(9, 10)]
    return o
