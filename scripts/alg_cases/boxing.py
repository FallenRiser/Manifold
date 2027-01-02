"""Answers for seeing-more/boxes-by-hand: overlaps, tidying up and average precision, played through."""
import math

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/images/boxes.tsx", "src/app/learn/seeing-more/boxes-by-hand/page.tsx"
q, R = mc.q, sp.Rational
rnd = lambda v, n: sp.nsimplify(round(float(v), n))


def parts(a, b):
    "counted square by square, on whole pixels"
    c = lambda b: {(x, y) for x in range(b[0], b[2]) for y in range(b[1], b[3])}
    A, B = c(a), c(b)
    return q(len(A & B)), q(len(A | B))


iou = lambda a, b: parts(a, b)[0] / parts(a, b)[1]


def tidy(B, limit):
    left, stay = sorted(B, key=lambda n: -B[n][1]), []
    while left:
        k = left.pop(0); stay.append(k); left = [j for j in left if iou(B[k][0], B[j][0]) <= limit]
    return sorted(stay)


def ap(hits, things):
    p = [R(sum(hits[:i + 1]), i + 1) for i in range(len(hits))]
    return sum(R(1, things) * max(p[i:]) for i, h in enumerate(hits) if h)


def compute():
    o = {}
    a = parts((0, 0, 6, 4), (2, 1, 8, 5)); o["vb-a1"] = [*a, a[0] / a[1]]
    o["vb-a2"] = [iou((0, 0, 4, 4), (5, 6, 9, 9))]
    o["vb-a3"] = [q((416 // 8) ** 2), q((416 // 8) ** 2 * 85)]
    p, c = R(30, 40), R(30, 50); o["vb-a4"] = [p, c, rnd(2 * p * c / (p + c), 3)]
    o["vb-a5"] = mc.letters(True, True, True, False)
    B = {"A": ((0, 0, 10, 10), .9), "B": ((1, 0, 11, 10), .8), "C": ((6, 0, 16, 10), .7), "D": ((20, 0, 30, 10), .6)}
    o["vb-b1"] = [*(sp.Symbol(k) for k in tidy(B, R(1, 2))), q(len(tidy(B, R(1, 5))))]
    o["vb-b2"] = [ap([1, 0, 1, 1, 0], 4)]
    x, y, w, h = 6.5 * 8 - .25 * 8, 2.5 * 8 + .5 * 8, 16 * math.exp(math.log(2)), 16.; o["vb-b3"] = [rnd(v, 6) for v in (x - w / 2, y - h / 2, x + w / 2, y + h / 2)]
    n = 3
    while iou((0, 0, n, n), (2, 2, n + 2, n + 2)) < R(1, 2):
        n += 1
    o["vb-b4"] = [q(n)]
    ok, extra, miss = 15, 10, 5; o["vb-b5"] = [R(1000 - extra - miss, 1000), R(ok, ok + extra + miss), rnd(R(2 * ok, 25 + 20), 3)]
    w, d = sp.Symbol("w", real=True), sp.Symbol("d"); f = (w - d) / (2 * w - (w - d)); o["vb-c1"] = [sp.simplify(f), sp.solve(sp.Eq(f, R(1, 2)), d)[0] / w]
    o["vb-c2"] = [ap([1] * 6, 10), rnd(ap([1] * 5 + [0] * 5 + [1] * 5, 10), 3)]
    e, g = 6390 * -math.log(.99), 10 * -math.log(.01); o["vb-c3"] = [rnd(e, 1), rnd(g, 1), rnd(e * .01 ** 2, 3), rnd(g * .99 ** 2, 1)]
    k = lambda a, b, c: R(a, 100) * R(b, 100) * R(c, 100); o["vb-c4"] = [k(95, 90, 80), k(99, 90, 80), k(95, 90, 85)]
    a = parts((2, 2, 10, 8), (4, 4, 12, 10)); o["b-w1"] = [*a, rnd(a[0] / a[1], 3)]
    B = {"P": ((0, 0, 8, 8), .95), "Q": ((1, 1, 9, 9), .9), "S": ((5, 0, 13, 8), .85)}
    o["b-w2"] = [rnd(iou(B["P"][0], B["Q"][0]), 2), rnd(iou(B["P"][0], B["S"][0]), 2), q(len(tidy(B, R(1, 2))))]
    o["b-w3"] = [rnd(ap([1, 1, 0, 1, 0], 5), 2)]
    o["b-w4"] = [q(4 * 4 + 2), q(4 * 3 - 2), rnd(math.log(1.5), 3)]
    return o
