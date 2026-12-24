"""Answers for evaluation/by-hand. Every rate is counted from a list of cases (truth, answer) that is built from the statement, areas by
adding up the curve, and never by the pair rule alone."""
import random
import re
from fractions import Fraction as F
from itertools import combinations, product

import math_cases as mc

MOD, PAGE = "src/content/learning/metrics.tsx", "src/app/learn/evaluation/by-hand/page.tsx"
q = mc.q
rnd = random.Random(2)
cases = lambda tp, fp, fn, tn: [(1, 1)] * tp + [(0, 1)] * fp + [(1, 0)] * fn + [(0, 0)] * tn
share = lambda hit, of: F(len(hit), len(of)) if of else None


def rates(c):
    said, real, neg = [x for x in c if x[1]], [x for x in c if x[0]], [x for x in c if not x[0]]
    p, r = share([x for x in said if x[0]], said), share([x for x in real if x[1]], real)
    return {"acc": share([x for x in c if x[0] == x[1]], c), "pre": p, "rec": r, "spe": share([x for x in neg if not x[1]], neg), "fpr": share([x for x in neg if x[1]], neg),
            "f1": 1 / ((1 / p + 1 / r) / 2) if p and r else 0}


def roc(pos, neg):
    "the area under the curve, by trapezia over all thresholds"
    pts = [(F(0), F(0))] + [(F(sum(v >= t for v in neg), len(neg)), F(sum(v >= t for v in pos), len(pos))) for t in sorted({*pos, *neg}, reverse=True)]
    return sum((b[0] - a[0]) * (a[1] + b[1]) / 2 for a, b in zip(pts, pts[1:])), pts


pairs = lambda pos, neg: F(sum(2 * (a > b) + (a == b) for a in pos for b in neg), 2 * len(pos) * len(neg))
mean = lambda v: F(sum(v)) / len(v)


def compute():
    out = {}
    # --- the text ---
    for _ in range(200):
        c = cases(*[rnd.randint(1, 9) for _ in range(4)])
        x, (tp, fp, fn, tn) = rates(c), [c.count(v) for v in ((1, 1), (0, 1), (1, 0), (0, 0))]
        assert x["f1"] == F(2 * tp, 2 * tp + fp + fn) and min(x["pre"], x["rec"]) <= x["f1"] <= 2 * min(x["pre"], x["rec"]) and x["fpr"] == 1 - x["spe"]
        pos, neg = [F(rnd.randint(0, 6)) for _ in range(4)], [F(rnd.randint(0, 6)) for _ in range(5)]
        a, pts = roc(pos, neg)
        assert a == pairs(pos, neg) and pts[-1] == (1, 1) and all(p[0] <= s[0] and p[1] <= s[1] for p, s in zip(pts, pts[1:]))
    quiet = rates(cases(0, 0, 1, 999))
    assert quiet["acc"] == F(999, 1000) and quiet["rec"] == 0 and F(1, 1 + 9) == F(1, 10)
    # lowering the threshold: precision goes both ways in the code and in the lab
    lab = re.search(r'START = "([PN]+)"', (mc.ROOT / "src/components/labs/CutoffLab.tsx").read_text(encoding="utf-8"))[1]
    prec = [F(lab[k:].count("P"), 12 - k) for k in range(11, -1, -1)]
    assert any(a < b for a, b in zip(prec, prec[1:])) and any(a > b for a, b in zip(prec, prec[1:])) and "P" in lab and "N" in lab

    # --- worked examples ---
    x = rates(cases(30, 50 - 30, 10, 150 - 10))
    out["m-w1"] = [q(x[k]) for k in ("acc", "pre", "rec", "spe", "f1")]
    clinic, city = rates(cases(90, 90, 10, 810)), rates(cases(9, 99, 1, 891))
    assert all(v["rec"] == v["spe"] == F(9, 10) for v in (clinic, city))
    out["m-w2"] = [q(clinic["pre"]), q(city["pre"])]
    row = "++-+-+--"
    assert "+ + − + − + − −" in (mc.ROOT / PAGE).read_text(encoding="utf-8")
    pos, neg = [8 - i for i, c in enumerate(row) if c == "+"], [8 - i for i, c in enumerate(row) if c == "-"]
    area, pts = roc(pos, neg)
    out["m-w3"] = [q(pts[4][1]), q(pts[4][0]), q(area)]
    assert (F(3, 4) + 1 - F(1, 4)) / 2 == F(3, 4)
    T = [[8, 1, 1], [2, 16, 2], [2, 3, 5]]
    rec = [F(T[i][i], sum(T[i])) for i in range(3)]
    total = sum(map(sum, T))
    fp = sum(sum(T[i][j] for i in range(3)) - T[j][j] for j in range(3))
    out["m-w4"] = [q(mean(rec)), q(F(sum(T[i][i] for i in range(3)), total)), q(F(T[0][0], sum(T[i][0] for i in range(3))))]
    assert F(29, 29 + fp) == F(29, 40)

    # --- band 1 ---
    x = rates(cases(40, 10, 20, 30))
    out["me-a1"] = [q(x[k]) for k in ("acc", "pre", "rec", "spe")]
    f1 = lambda p, r: 1 / ((1 / F(p) + 1 / F(r)) / 2)
    out["me-a2"] = [q(f1(F(1, 2), 1)), q(f1(F(9, 10), F(1, 10)))]
    a, b = rates(cases(80, 20, 20, 80)), rates(cases(80, 200, 20, 800))
    pos, neg = [3, 5, 6], [1, 2, 4]
    out["me-a3"] = mc.letters(a["rec"] == b["rec"], a["pre"] == b["pre"], a["spe"] == b["spe"], roc(pos, neg)[0] == roc(pos, neg * 10)[0])
    e = [-1, 2, 0, -3]
    out["me-a4"] = [q(mean([abs(v) for v in e])), q(mean([v * v for v in e])), q(mean(e))]
    ok = [True] * 4
    for _ in range(500):
        c = [(rnd.randint(0, 1), rnd.random()) for _ in range(8)]
        lo, hi = sorted((rnd.random(), rnd.random()))
        x, y = [[(t, int(s >= th)) for t, s in c] for th in (lo, hi)]
        rx, ry = rates(x), rates(y)
        if None not in (rx["rec"], rx["spe"], rx["pre"], ry["pre"]):
            ok[0] &= ry["rec"] <= rx["rec"]
            ok[1] &= ry["pre"] >= rx["pre"]
            ok[2] &= ry["spe"] >= rx["spe"]
            ok[3] &= y.count((1, 0)) >= x.count((1, 0))
    out["me-a5"] = mc.letters(*ok)

    # --- band 2 ---
    fit = [(tp, fp, 50 - tp, 150 - fp) for tp in range(51) for fp in range(151) if F(tp, 50) == F(8, 10) and tp and F(tp, tp + fp) == F(1, 2)]
    assert len(fit) == 1
    out["me-b1"] = [q(fit[0][1]), q(fit[0][3]), q(rates(cases(*fit[0]))["acc"])]
    s = [[F(v) for v in ("0.9", "0.6", "0.6", "0.3")], [F(v) for v in ("0.7", "0.6", "0.2")]]
    out["me-b2"] = [q(roc(*s)[0])]
    ok = [True, True, True, True]
    for _ in range(300):
        pos, neg = [F(rnd.randint(1, 40), 41) for _ in range(5)], [F(rnd.randint(1, 40), 41) for _ in range(5)]
        a = roc(pos, neg)[0]
        ok[0] &= roc([v * v for v in pos], [v * v for v in neg])[0] == a
        ok[1] &= roc([1 - v for v in pos], [1 - v for v in neg])[0] == 1 - a
        best = max(F(sum(v >= t for v in pos) + sum(v < t for v in neg), 10) for t in {*pos, *neg, F(2)})
        ok[2] &= best == a
        if a == 1:
            ok[3] &= best == 1
    out["me-b3"] = mc.letters(*ok)
    fit = [(F(30, 30 + fn), fp, fn) for fp in range(1, 200) for fn in range(1, 200) if F(30, 30 + fp) == F(1, 2) and F(60, 60 + fp + fn) == F(6, 10)]
    assert len(fit) == 1
    out["me-b4"] = [q(v) for v in fit[0]]
    n, hit = [100, 50, 10], [90, 30, 1]
    out["me-b5"] = [q(mean([F(h, k) for h, k in zip(hit, n)])), q(F(sum(hit), sum(n)))]
    cost = lambda fp, fn, x: fp + fn * x
    out["me-b6"] = [q(next(F(k, 10) for k in range(1, 200) if cost(30, 4, F(k, 10)) == cost(10, 9, F(k, 10)))), q(min(cost(30, 4, 10), cost(10, 9, 10)))]
    ok = [True, True]
    for _ in range(300):
        v = [rnd.randint(-9, 9) for _ in range(5)]
        ok[0] &= mean([a * a for a in v]) >= mean([abs(a) for a in v]) ** 2
        w = v[:4] + [100]
        ok[1] &= mean([a * a for a in w]) - mean([a * a for a in v]) > mean([abs(a) for a in w]) - mean([abs(a) for a in v])
    y, wrong = [0, 0, 9], lambda c: sum(abs(v - c) for v in (0, 0, 9))
    assert wrong(3) == 12 and wrong(0) == 9
    out["me-b7"] = mc.letters(ok[0], ok[1], 1 - F(sum((a - b) ** 2 for a, b in ((0, 5), (1, -4))), sum((a - F(1, 2)) ** 2 for a in (0, 1))) < 0, wrong(mean(y)) == min(wrong(F(k, 10)) for k in range(100)))
    acc = lambda fpr, tpr, pi: pi * tpr + (1 - pi) * (1 - fpr)
    P, Q = (F(1, 10), F(6, 10)), (F(3, 10), F(9, 10))
    out["me-b8"] = [q(acc(*P, F(1, 5))), q(acc(*Q, F(1, 5))), q(next(F(k, 100) for k in range(1, 100) if acc(*P, F(k, 100)) == acc(*Q, F(k, 100))))]
    assert acc(*P, F(2, 5)) == F(78, 100)

    # --- band 3 ---
    lazy = lambda pi: rates(cases(int(100 * pi), int(100 * (1 - pi)), 0, 0))["f1"]
    out["me-c1"] = [q(lazy(F(1, 4))), q(next(F(k, 100) for k in range(1, 100) if lazy(F(k, 100)) == F(2, 3)))]
    out["me-c2"] = [q(roc([1] * 8 + [0] * 2, [1] * 3 + [0] * 7)[0])]
    fit = [c for c in product(range(7), repeat=4) if c[0] and F(c[0], c[0] + c[1]) == 1 and F(c[0], c[0] + c[2]) == F(1, 2)]
    out["me-c3"] = mc.letters(all(c[3] >= c[2] for c in fit), all(c[2] == c[0] for c in fit), all(rates(cases(*c))["f1"] == F(2, 3) for c in fit), all(rates(cases(*c))["acc"] >= F(1, 2) for c in fit))
    got = {roc([-p for p in w], [-p for p in range(1, 11) if p not in w])[0] for w in combinations(range(1, 11), 4) if sum(w) == 14}
    assert len(got) == 1 and sum(1 for w in combinations(range(1, 11), 4) if sum(w) == 14) > 3
    out["me-c4"] = [q(got.pop())]
    return out
