"""Answers for naive-bayes/by-hand. Scores are counted from the tables on the page with exact fractions. Numbers of free parameters are
the rank of the constraints, counted one list at a time. Boundaries are solved from the densities themselves."""
import math
import random
import re
from collections import Counter
from fractions import Fraction as F
from itertools import product

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/learning/naiveBayes.tsx", "src/app/learn/naive-bayes/by-hand/page.tsx"
q = mc.q
rnd = random.Random(5)


def scores(rows, new, alpha=0, values=None):
    "class -> prior times the smoothed share of every known feature. The label is the last column."
    out = {}
    for c in sorted({r[-1] for r in rows}):
        mine = [r for r in rows if r[-1] == c]
        s = F(len(mine), len(rows))
        for j, v in enumerate(new):
            if v is not None:
                V = len(values[j] if values else {r[j] for r in rows})
                s *= F(sum(r[j] == v for r in mine) + alpha, len(mine) + alpha * V)
        out[c] = s
    return out


post = lambda s, c: s[c] / sum(s.values())
free = lambda lists: sum(n - 1 for n in lists)


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    parcels = mc.tables(PAGE, "Count, divide, multiply")[None][1]
    # --- the text ---
    s = scores(parcels, ("snow", "heavy"))
    assert s == {"late": F(3, 20), "on_time": F(1, 30)} and round(float(post(s, "late")), 2) == .82 and Counter(r[2] for r in parcels) == {"late": 4, "on_time": 6}
    miss, both = scores(parcels, ("snow", None)), [scores(parcels, ("snow", w)) for w in ("heavy", "light")]
    assert miss == {"late": F(3, 10), "on_time": F(1, 10)} and all(miss[c] == both[0][c] + both[1][c] for c in miss)
    assert free([2]) + 2 * free([2] * 10) == 21 and free([2]) + 2 * free([2 ** 10]) == 2047
    cell = re.findall(r'\("(\w+)", "(\w+)", "([\w ]+)"\)', re.search(r"rows = \[(.*?)\]\n\ndef score", page, re.S)[1])
    assert sorted((a, b, c.replace(" ", "_")) for a, b, c in cell) == sorted(map(tuple, parcels))
    # the lab: its counts, and what the insight and the problems say about it
    src = (mc.ROOT / "src/components/labs/NaiveScoreLab.tsx").read_text(encoding="utf-8")
    cl = {n: (int(k), [int(v) for v in h.split(",")]) for n, k, h in re.findall(r'name: "(\w+)", n: (\d+), has: \[([^\]]+)\]', src)}
    lab = lambda seen, a: {c: F(n, 10) * math.prod(F((h if s else n - h) + a, n + 2 * a) for s, h in zip(seen, has)) for c, (n, has) in cl.items()}
    assert lab((1, 1, 0), 0)["normal"] == 0 < lab((1, 1, 0), 0)["spam"] and set(lab((1, 1, 1), 0).values()) == {0} and set(lab((0, 1, 1), 0).values()) == {0}
    assert lab((1, 1, 1), 1)["spam"] > lab((1, 1, 1), 1)["normal"] > 0
    # binary features: the log odds are linear, with the weights of the proof
    for _ in range(50):
        P, Q = [rnd.uniform(.05, .95) for _ in range(3)], [rnd.uniform(.05, .95) for _ in range(3)]
        w = [math.log(p * (1 - s) / s / (1 - p)) for p, s in zip(P, Q)]
        b = sum(math.log((1 - p) / (1 - s)) for p, s in zip(P, Q))
        for x in product((0, 1), repeat=3):
            direct = sum(math.log((p if v else 1 - p) / (s if v else 1 - s)) for p, s, v in zip(P, Q, x))
            assert abs(direct - b - sum(a * v for a, v in zip(w, x))) < 1e-9
    assert F(3, 4) == F(3, 1 + 3) and F(9, 10) == F(3 * 3, 1 + 9)

    # --- worked examples ---
    out["n-w1"] = [q(s["late"]), q(s["on_time"]), q(post(s, "late")), q(post(miss, "late"))]
    snowy = [r for r in parcels if r[0] == "snow"]
    assert sum(r[2] == "late" for r in snowy) == 3 and len(snowy) == 4
    items = [("red", "A")] * 3 + [("green", "A")] * 2 + [("red", "B")] * 2 + [("green", "B")] * 3 + [("blue", "B")] * 4
    s = scores(items, ("blue",), 1)
    out["n-w2"] = [q(s["A"] / F(5, 14)), q(s["B"] / F(9, 14)), q(post(s, "A"))]
    x = sp.Symbol("x", real=True)
    bell = lambda m, v: sp.exp(-(x - m) ** 2 / (2 * v)) / sp.sqrt(v)
    cut = lambda a, b: sp.solve(sp.expand(sp.expand_log(sp.log(a) - sp.log(b), force=True)), x)
    A, B = bell(2, 4), bell(6, 4)
    out["n-w3"] = [cut(A, B)[0], cut(3 * A, B)[0], sp.simplify((3 * A / (3 * A + B)).subs(x, 4))]
    assert sp.simplify(cut(3 * A, B)[0] - 4 - sp.log(3)) == 0
    out["n-w4"] = [q(free([3]) + 3 * free([2, 3, 4])), q(free([3]) + 3 * free([2 * 3 * 4]))]

    # --- band 1 ---
    a, b = F(6, 10) * F(1, 2) * F(2, 10), F(4, 10) * F(1, 2) * F(9, 10)
    out["nb-a1"] = [q(a), q(b), q(b / (a + b))]
    rows = [("south", "c")] * 5 + [("east", "c")] * 8 + [("west", "c")] * 7
    vals = [["north", "south", "east", "west"]]
    out["nb-a2"] = [q(scores(rows, (v,), 1, vals)["c"]) for v in ("north", "south")]
    assert sum(scores(rows, (v,), 1, vals)["c"] for v in vals[0]) == 1
    # independent inside the classes, and not overall: B is not needed
    joint = {(u, v, c): F(1, 2) * (F(8, 10) if (u == 1) == (c == 1) else F(2, 10)) * (F(8, 10) if (v == 1) == (c == 1) else F(2, 10)) for u in (0, 1) for v in (0, 1) for c in (0, 1)}
    both1 = sum(p for (u, v, _), p in joint.items() if u and v)
    assert both1 != F(1, 4)
    out["nb-a3"] = mc.letters(True, both1 == F(1, 4), False, True)
    y1, n1 = F(8, 10), F(4, 10)
    y2, n2 = y1 * F(3, 10), n1 * F(9, 10)
    out["nb-a4"] = [q(y1 / (y1 + n1)), q(y2 / (y2 + n2))]
    ok = [True] * 4
    for _ in range(300):
        u, v = [F(rnd.randint(1, 99), 100) for _ in range(2)]
        k = F(rnd.randint(1, 99), 100)
        ok[0] &= (u > v) == (u * k > v * k)
        ok[1] &= u * k / u == v * k / v
        ok[2] &= u * k / (u * k + v * k) > u / (u + v)
        ok[3] &= u * k / (u * k + v * k) == u / (u + v)
    out["nb-a5"] = mc.letters(*ok)

    # --- band 2 ---
    cafe = mc.tables(MOD, 'id: "nb-b1"')[None][1]
    s = scores(cafe, ("sun", "work"))
    out["nb-b1"] = [q(s["yes"]), q(s["no"]), q(post(s, "yes"))]
    assert Counter(r[2] for r in cafe if r[:2] == ["sun", "work"]) == {"yes": 2, "no": 1}
    out["nb-b2"] = [q(free([4]) + 4 * free([3, 3, 5, 2])), q(free([4]) + 4 * free([3 * 3 * 5 * 2]))]
    assert free([4]) + 4 * free([3, 3, 5, 2, 5]) == 39 + 16 and free([4]) + 4 * free([450]) == 1799
    lin = lambda a, b: sp.degree(sp.expand(sp.expand_log(sp.log(a) - sp.log(b), force=True)), x) <= 1
    c = sp.Symbol("x", positive=True)
    words = sp.expand_log(sp.log(sp.Rational(1, 6) ** c / sp.Rational(1, 20) ** c), force=True)
    out["nb-b3"] = mc.letters(True, lin(bell(1, 3), bell(4, 3)), lin(bell(1, 3), bell(4, 2)), sp.diff(words, c, 2) == 0)       # the first was tried above
    odds = lambda o: F(o) / (1 + F(o))
    out["nb-b4"] = [q(odds(3)), q(odds(3 ** 3))]
    sh = lambda n, tot: F(n + 1, tot + 10)
    lr = (sh(4, 20) / sh(1, 30)) ** 2 * sh(1, 20) / sh(2, 30)
    out["nb-b5"] = [q(sh(4, 20)), q(sh(1, 30)), q(lr)]
    dist = lambda al: [F(k + al, 7 + 3 * al) for k in (0, 2, 5)]
    wide = [max(dist(al)) - min(dist(al)) for al in (0, 1, 5, 50, 5000)]
    changes = (lambda p, r: (p["spam"] > p["normal"]) != (r["spam"] > r["normal"]))(lab((1, 0, 1), 0), lab((1, 0, 1), 0)) or any(
        (lab(s, 0)["spam"] - lab(s, 0)["normal"]) * (lab(s, a)["spam"] - lab(s, a)["normal"]) <= 0 for s in product((0, 1), repeat=3) for a in (1, 2, 3))
    out["nb-b6"] = mc.letters(min(dist(1)) > 0, wide == sorted(wide, reverse=True), not changes, all(sum(dist(al)) == 1 for al in (0, 1, 7)))
    pts = sp.solve(sp.expand_log(sp.log(bell(0, 1)) - sp.log(bell(0, 4)), force=True), x)
    out["nb-b7"] = [sp.nsimplify(sp.simplify(pts[0] ** 2 / sp.log(2))), q(len(pts))]
    assert abs(abs(float(pts[0])) - 1.36) < .005
    f1, f0 = F(8, 10) / F(2, 10), F(2, 10) / F(8, 10)
    out["nb-b8"] = [q(f1), q(f0), q(f1 / f0)]

    # --- band 3 ---
    n = next(k for k in range(1, 40) if odds(F(2 ** k, 1000)) > F(1, 2))
    out["nb-c1"] = [q(n), q(odds(F(2 ** n, 1000)))]
    L = next(F(k, 10) for k in range(1, 200) if odds(F(2, 8) * F(k, 10)) == F(1, 2))
    out["nb-c2"] = [q(L), q(odds(L))]
    xor = [(str(a), str(b), "yes" if a != b else "no") for a in (0, 1) for b in (0, 1)] * 25
    share = {F(sum(r[j] == "1" and r[2] == c for r in xor), sum(r[2] == c for r in xor)) for j in (0, 1) for c in ("yes", "no")}
    flat = all(len(set(scores(xor, r[:2]).values())) == 1 for r in xor)
    full = Counter(xor)
    exact = all(full[(a, b, "yes" if a != b else "no")] and not full[(a, b, "no" if a != b else "yes")] for a in "01" for b in "01")
    more = any(len(set(scores(xor * 20, r[:2]).values())) != 1 for r in xor[:4])
    out["nb-c3"] = mc.letters(share == {F(1, 2)}, flat, exact, more)
    d = next(k for k in range(1, 40) if free([2 ** k]) > 10 ** 6)
    out["nb-c4"] = [q(d), q(free([2] * d))]
    return out
