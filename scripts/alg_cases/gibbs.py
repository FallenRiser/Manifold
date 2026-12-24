"""Answers for search-and-reasoning/inference-by-sampling. Tables are read from the page as drawn. Nothing is estimated here: every average is
taken over all possible draws, in exact fractions, and the walks are matrices."""
import math
import re
from fractions import Fraction as F
from itertools import product

import sympy as sp

import bayesnet as B
import math_cases as mc

MOD, PAGE = "src/content/search/drawingWorlds.tsx", "src/app/learn/search-and-reasoning/inference-by-sampling/page.tsx"
q, P, on = mc.q, B.P, B.on


def roll(net, us):
    w = {}
    for (v, (pa, t)), u in zip(net.items(), us):
        w[v] = int(F(str(u)) < t[tuple(w[p] for p in pa)])
    return w


def weigh(net, seen):
    "every possible draw of likelihood weighting: [(world, chance of drawing it, weight)]"
    out = []
    for w in B.worlds(list(net)):
        if any(w[k] != b for k, b in seen.items()):
            continue
        chance = weight = F(1)
        for v, (pa, t) in net.items():
            c = t[tuple(w[p] for p in pa)]
            c = c if w[v] else 1 - c
            if v in seen:
                weight *= c
            else:
                chance *= c
        out.append((w, chance, weight))
    return out


def alone(net, v, w):
    "the chance that v is yes, given all other values"
    p = [B.joint(net, {**w, v: b}) for b in (1, 0)]
    return p[0] / sum(p)


def compute():
    out = {}
    road = B.nets(PAGE, '<div className="lesson">')[0]
    # --- the text ---
    assert roll(road, [.62, .11, .35, .81, .15]) == on("~R W J ~L U")
    assert round(math.sqrt(.3 * .7 / 10000), 3) == .005 and P(road, on("L")) == F(".3072")
    d = weigh(road, on("L"))
    assert {w for _, _, w in d} == {F(".8"), F(".1")} and sum(c * w for _, c, w in d) == P(road, on("L"))
    assert sum(c * w for z, c, w in d if z["R"]) / sum(c * w for _, c, w in d) == P(road, on("R"), on("L"))
    a = alone(road, "R", on("R W J L ~U"))
    assert a == F(27, 307) and round(float(a), 3) == .088
    assert round(float(P(road, on("L ~U W"))), 3) == .055
    # the walk keeps the right distribution, and gets there: a full round as a matrix over the worlds that fit
    seen = on("L")
    free = [v for v in road if v not in seen]
    ws = [w for w in B.worlds(list(road)) if w["L"]]
    pi = sp.Matrix([[q(B.joint(road, w) / P(road, seen)) for w in ws]])
    R = sp.eye(len(ws))
    for v in free:
        step = sp.zeros(len(ws))
        for i, w in enumerate(ws):
            p = q(alone(road, v, w))
            step[i, ws.index({**w, v: 1})] += p
            step[i, ws.index({**w, v: 0})] += 1 - p
        assert pi * step == pi
        R = R * step
    assert min(R) > 0
    # exactly one of two switches: stuck
    sw = {"A": ((), {(): F(1, 2)}), "B": ((), {(): F(1, 2)}), "C": (("A", "B"), {(1, 1): F(0), (1, 0): F(1), (0, 1): F(1), (0, 0): F(0)})}
    stuck = all(alone(sw, v, on(s)) == on(s)[v] for s in ("A ~B C", "~A B C") for v in "AB")
    assert stuck

    # --- worked examples ---
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    w = roll(road, [.24, .55, .71, .04, .93])
    out["g-w1"] = [q(w[v]) for v in "RWJLU"] + [q(B.joint(road, w))]
    kept = 10000 * F(".04")
    out["g-w2"] = [q(kept), sp.sqrt(sp.Rational(1, 4) / q(kept)), q(F(1, 4) / F(".01") ** 2 / F(".04"))]
    part = page[page.index("n={3}"):page.index("n={4}")]
    rows = [[int(x == "yes") for x in re.findall(r"\\text\{(yes|no)\}", line)] for line in re.search(r"\\hline(.*?)\\end\{array\}", part)[1].split(r"\\")]
    assert len(rows) == 5 and all(len(x) == 3 for x in rows)
    ds = []
    for x in rows:
        z = {**dict(zip("RWJ", x)), "L": 1, "U": 0}
        ds.append((z, next(w for y, _, w in weigh(road, on("L ~U")) if y == z)))
    tot = sum(w for _, w in ds)
    out["g-w3"] = [q(ds[2][1]), q(sum(w for z, w in ds if z["R"]) / tot), q(sum(w for z, w in ds if z["W"]) / tot)]
    assert round(float(P(road, on("R"), on("L ~U"))), 2) == .13 and round(float(P(road, on("W"), on("L ~U"))), 2) == .43
    assert round(float(tot ** 2 / sum(w * w for _, w in ds)), 1) == 2.1

    def dot(neighbours, noisy, same=3, agrees=4):                    # 1 = black
        w = [F(same) ** sum(n == c for n in neighbours) * (agrees if noisy == c else 1) for c in (1, 0)]
        return w[0] / sum(w)
    out["g-w4"] = [q(dot([1, 1, 1, 0], 0)), q(dot([1] * 4, 1))]
    assert dot([1, 1, 1, 0], 0, agrees=10) < F(1, 2)

    # --- band 1 ---
    N = lambda i: B.nets(MOD, f'id: "gs-{i}"')[0]
    w = roll(N("a1"), [.61, .35, .52])
    out["gs-a1"] = [q(w[v]) for v in "ABC"]
    out["gs-a2"] = [q(2000 * F(".035")), q(42 / (2000 * F(".035")))]
    ps = [P(road, on(s)) for s in ("L", "L ~U", "L ~U W")]
    out["gs-a3"] = mc.letters(True, ps[0] < ps[1] < ps[2], True, math.isclose(math.sqrt(.21 / 4000), math.sqrt(.21 / 1000) / 2))
    n = N("a4")
    at = {z["X"]: w for z, _, w in weigh(n, on("E"))}
    ws = [at[b] for b in (1, 0, 0, 0)]
    out["gs-a4"] = [q(sum(ws)), q(ws[0] / sum(ws))]
    assert P(n, on("X"), on("E")) == F(2, 3)
    se = lambda p, m: sp.sqrt(q(F(p) * (1 - F(p)) / m))
    out["gs-a5"] = [se(".2", 1600), sp.Integer(next(m for m in range(1600, 20000, 100) if se(".2", m) <= se(".2", 1600) / 2))]

    # --- band 2 ---
    out["gs-b1"] = [q(51200 * F(1, 2) ** 8), q(1000 / F(1, 2) ** 8)]

    def equal(shape, seen):                                          # equal weights on random tables?
        import random
        rnd = random.Random(2)
        return all(len({w for _, _, w in weigh(B.fill(B.parse(shape), rnd), seen)}) == 1 for _ in range(3))
    out["gs-b2"] = mc.letters(equal("A; B|A", {}), equal("A; B|A", on("A")), equal("A; B|A", on("B")), equal("A; B|A; C|B", on("A B")))
    n = N("b3")
    out["gs-b3"] = [q(alone(n, "A", on("A B ~C"))), q(alone(n, "A", on("A B C")))]

    def after(j, k, start=(1, 1)):
        "{(x, y): chance} after k rounds, and the chance of x before y is rolled in the last round. j: joint chances by (x, y)"
        now = {start: F(1)}
        for _ in range(k):
            mid, new = {}, {}
            for (x, y), p in now.items():
                s = j[1, y] + j[0, y]
                for b in (1, 0):
                    mid[b] = mid.get(b, 0) + p * j[b, y] / s
            for x, p in mid.items():
                s = j[x, 1] + j[x, 0]
                for b in (1, 0):
                    new[x, b] = p * j[x, b] / s
            now = new
        return now, mid
    J = lambda s: dict(zip([(1, 1), (1, 0), (0, 1), (0, 0)], map(F, s.split())))
    one, _ = after(J(".4 .1 .1 .4"), 1)
    out["gs-b4"] = [q(one[1, 1]), q(one[0, 0])]
    free_all = min(R) > 0                                            # strictly between 0 and 1: one round reaches every world
    three = {**{v: ((), {(): F(1, 2)}) for v in "ABC"}, "E": (tuple("ABC"), {w: F(int(sum(w) % 2 == 0)) for w in product((1, 0), repeat=3)})}
    lamps = all(alone(three, v, w) == w[v] for w in B.worlds(list("ABCE")) if w["E"] and (w["A"] + w["B"] + w["C"]) % 2 == 0 for v in "ABC")
    lead = [after(J(".4 .1 .1 .4"), 200, s)[1][1] for s in ((1, 1), (0, 0))]
    out["gs-b5"] = mc.letters(lamps, free_all, abs(lead[0] - lead[1]) > F(1, 1000), after(J(".4 .1 .1 .4"), 1, (1, 1))[1] != after(J(".4 .1 .1 .4"), 1, (0, 0))[1])
    n = N("b6")
    at = {z["A"]: w for z, _, w in weigh(n, on("B C"))}
    out["gs-b6"] = [q(at[1]), q(at[0]), q(5 * at[1] / (5 * at[1] + 5 * at[0]))]
    assert P(n, on("A"), on("B C")) == F("2.7") / F("3.02")
    x = sp.symbols("x")
    wait = sp.solve(sp.Eq(x, 1 + sp.Rational(96, 100) * x), x)[0]
    out["gs-b7"] = [wait, sp.Float(.96 ** 25)]
    worth = lambda ws: sum(ws) ** 2 / sum(v * v for v in ws)
    out["gs-b8"] = [q(worth([F(".9")] + [F(".1")] * 9)), q(worth([F(".1")] * 10))]
    assert worth([F(1)] * 7 + [F(0)] * 30) == 7

    # --- band 3 ---
    old = se(".5", 2000)
    kept = next(m for m in range(1, 5000) if se(".2", m) <= old)
    assert se(".2", kept) == old
    out["gs-c1"] = [q(kept), q(kept / (F(2000, 50000) * F(".1")))]
    first = lambda s: next(k for k in range(1, 60) if after(J(s), k)[1][1] < F(".505"))
    out["gs-c2"] = [q(first(".45 .05 .05 .45")), q(first(".3 .2 .2 .3"))]
    n = {"X": ((), {(): F(".4")}), "E": (("X",), {(1,): F(".9"), (0,): F(".3")})}
    d = weigh(n, on("E"))
    mean_weight = sum(c * w for _, c, w in d) == P(n, on("E"))
    share, weighted = F(2, 5), 2 * F(".7") / (5 * F(".7"))
    zero = any(w == 0 for _, _, w in weigh({"X": ((), {(): F(1, 2)}), "E": (("X",), {(1,): F(0), (0,): F(1)})}, on("E")))
    single = sum(c * z["X"] for z, c, _ in d)                        # one draw: the estimate is the value that was rolled
    out["gs-c3"] = mc.letters(mean_weight, share == weighted, not zero, single == P(n, on("X"), on("E")))
    out["gs-c4"] = [sp.N(4 * sp.sqrt(sp.pi / 4 * (1 - sp.pi / 4) / 10000), 15), sp.Integer(10000 * 10 ** 2)]
    return out
