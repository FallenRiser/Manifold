"""Answers for databases/types-and-scaling. Scaled values come from the definitions with exact fractions. "Keeps" and "makes sense" are
tested by changing the unit of a column in many ways and looking whether the statement survives."""
import math
import random
import re
from fractions import Fraction as F
from itertools import combinations
from statistics import median

import math_cases as mc

MOD, PAGE = "src/content/databases/scaling.tsx", "src/app/learn/databases/types-and-scaling/page.tsx"
rnd = random.Random(17)
q = mc.q
mean = lambda xs: F(sum(xs), 1) / len(xs)
var = lambda xs: sum((x - mean(xs)) ** 2 for x in xs) / len(xs)


def root(v):
    "exact root of a square fraction"
    v = F(v)
    a, b = math.isqrt(v.numerator), math.isqrt(v.denominator)
    assert a * a == v.numerator and b * b == v.denominator
    return F(a, b)


def mm(x, lo, hi, a=0, b=1):
    return F(x - lo) / (hi - lo) * (b - a) + a


def jof(xs):
    j = 0
    while max(abs(F(x)) for x in xs) / 10 ** j >= 1:
        j += 1
    return j


def halves(xs):
    xs, h = sorted(xs), len(xs) // 2
    return median(xs[:h]), median(xs), median(xs[-h:])


# what each kind of column may be replaced by
CHANGES = {
    "nominal": lambda: (lambda p: lambda x: p[x])(dict(zip(range(-50, 200), rnd.sample(range(1000), 250)))),
    "ordinal": lambda: (lambda c: lambda x: c[x + 50])(sorted(rnd.sample(range(5000), 250))),
    "interval": lambda: (lambda a, b: lambda x: a * x + b)(rnd.randint(1, 9), rnd.randint(-40, 40)),
    "ratio": lambda: (lambda a: lambda x: a * x)(rnd.randint(1, 9)),
}


def survives(kind, claim, tries=300):
    "is claim(rows) the same before and after every allowed change?"
    for _ in range(tries):
        xs = [rnd.randint(1, 60) for _ in range(5)]
        f = CHANGES[kind]()
        try:
            if claim(xs) != claim([f(x) for x in xs]):
                return False
        except ZeroDivisionError:
            pass
    return True


def compute():
    out = {}
    # --- the four kinds, from what survives a change of unit ---
    order = lambda xs: [a < b for a, b in combinations(xs, 2)]
    ratio = lambda xs: F(xs[0], xs[1])
    steps = lambda xs: F(xs[0] - xs[1], xs[2] - xs[3])
    mode = lambda xs: sorted(i for i, x in enumerate(xs) if xs.count(x) == max(map(xs.count, xs)))
    med = lambda xs: xs.index(sorted(xs)[2])
    above = lambda xs: [x > mean(xs) for x in xs]
    grid = {k: [survives(k, c) for c in (mode, order, med, steps, above, ratio)] for k in CHANGES}
    assert grid == {"nominal": [True] + [False] * 5, "ordinal": [True, True, True, False, False, False], "interval": [True] * 5 + [False], "ratio": [True] * 6}
    fahr = lambda c: F(9, 5) * c + 32
    assert (fahr(10), fahr(20)) == (50, 68) and .1 + .2 != .3 and 2 ** 31 - 1 == 2147483647

    # --- the text and the lab ---
    pay = [30, 33, 35, 38, 44, 400]
    assert float(mm(44, 30, 400)) < .04 and [mm(x, 10, 30) for x in (10, 20, 30)] == [0, F(1, 2), 1]
    src = (mc.ROOT / "src/components/labs/RescaleLab.tsx").read_text(encoding="utf-8")
    assert [int(v) for v in re.search(r"FIVE = \[([^\]]+)\]", src)[1].split(",")] == pay[:5]
    spread = []
    for x in range(45, 401, 5):                                 # every place of the slider
        xs = pay[:5] + [x]
        lo, m, hi = halves(xs)
        s = math.sqrt(var(xs))
        spread.append((14 / (x - 30), 14 / s, 14 / 10 ** jof(xs), 14 / (hi - lo)))
        assert (m, hi - lo) == (36.5, 11) and max(abs(v - float(mean(xs))) / s for v in xs) < math.sqrt(5) + 1e-9
    assert spread[-1][0] < .04 and spread[-1][1] < .11 and len({round(v[3], 9) for v in spread}) == 1 and spread[0][0] > .9
    for _ in range(300):                                        # what ax + b keeps
        xs, ys = [rnd.randint(0, 30) for _ in range(6)], [rnd.randint(0, 30) for _ in range(6)]
        if len(set(xs)) < 2 or len(set(ys)) < 2:
            continue
        zs = [mm(x, min(xs), max(xs)) for x in xs]
        cov = lambda a, b: sum((p - mean(a)) * (r - mean(b)) for p, r in zip(a, b))
        assert cov(zs, ys) ** 2 * cov(xs, xs) == cov(xs, ys) ** 2 * cov(zs, zs) and cov(zs, ys) * cov(xs, ys) >= 0
        n = rnd.randint(2, 12)
        ws = [F(rnd.randint(-50, 50)) for _ in range(n)]
        assert all((w - mean(ws)) ** 2 <= (n - 1) * var(ws) for w in ws)

    # --- worked examples ---
    out["s-w1"] = [q(mm(65, 40, 90, 1, 5)), q(next(F(x, 10) for x in range(400, 901) if mm(F(x, 10), 40, 90, 1, 5) == F(42, 10)))]
    z = lambda x, m, s: F(x - m) / s
    out["s-w2"] = [q(z(78, 70, 4)), q(z(85, 75, 8)), q(next(x for x in range(60, 120) if z(x, 75, 8) == z(78, 70, 4)))]
    xs = [10, 10, 10, 10, 20]
    mad = lambda xs: sum(abs(x - mean(xs)) for x in xs) / len(xs)
    out["s-w3"] = [q(mean(xs)), q(root(var(xs))), q((20 - mean(xs)) / root(var(xs))), q((20 - mean(xs)) / mad(xs))]
    ys = xs[:4] + [1000]
    assert mean(ys) == 208 and root(var(ys)) == 396 and mad(xs) == F(16, 5) and halves(xs)[0] == 10
    flats = {r[0]: r[1:] for r in mc.tables(PAGE, "n={4}")[None][1]}
    raw = lambda a, b: sum((p - r) ** 2 for p, r in zip(flats[a], flats[b]))
    fit = lambda a, b: sum((mm(p, *l) - mm(r, *l)) ** 2 for p, r, l in zip(flats[a], flats[b], ((40, 140), (1, 6))))
    out["s-w4"] = [q(v) for v in (raw("Q", "A"), raw("Q", "B"), fit("Q", "A"), fit("Q", "B"))]
    assert 10.76 ** 2 > 100

    # --- band 1 ---
    ok = {k: survives(k, ratio) for k in CHANGES}
    out["ty-a1"] = mc.letters(ok["ratio"], ok["interval"], ok["ratio"], ok["ordinal"])
    out["ty-a2"] = [q(mm(35, 20, 70)), q(mm(35, 20, 70, -1, 1))]
    j = jof([-320, 75, 1000])
    out["ty-a3"] = [q(j), q(F(-320, 10 ** j)), q(F(1000, 10 ** j))]
    assert jof([-320, 75, 999]) == 3
    out["ty-a4"] = mc.letters(*[survives("ordinal", c) for c in (mode, med, steps, order)])
    out["ty-a5"] = [q(F(10 ** 6 - 1, 100)), q(len({F(v, 100) for v in range(10 ** 6)}))]

    # --- band 2 ---
    s = next(F(s, 2) for s in range(1, 100) if z(62, 50, F(s, 2)) == F(3, 2))
    out["ty-b1"] = [q(s), q(next(x for x in range(100) if z(x, 50, s) == -2))]
    fits = [(lo, hi) for lo in range(-50, 30) for hi in range(49, 200) if mm(30, lo, hi) == F(1, 5) and mm(48, lo, hi) == F(1, 2)]
    assert len(fits) == 1
    out["ty-b2"] = [q(v) for v in fits[0]]
    keep = [True] * 4
    for _ in range(300):
        xs, ys = [rnd.randint(1, 30) for _ in range(6)], [rnd.randint(0, 30) for _ in range(6)]
        zs = [mm(x, min(xs), max(xs)) for x in xs] if len(set(xs)) > 1 else xs
        same = lambda f: (lambda a, b: a == b)(f(xs), f(zs))
        keep[0] &= same(order)
        if zs[1]:
            keep[1] &= F(xs[0], xs[1]) == zs[0] / zs[1]
        if xs[2] != xs[3]:
            keep[2] &= F(xs[0] - xs[1], xs[2] - xs[3]) == F(zs[0] - zs[1]) / (zs[2] - zs[3])
        c = lambda a: (lambda n, d: (n > 0) - (n < 0) and F(n * abs(n)) / d)(sum((p - mean(a)) * (r - mean(ys)) for p, r in zip(a, ys)), var(a) * var(ys) or 1)
        keep[3] &= c(xs) == c(zs)
    out["ty-b3"] = mc.letters(*keep)
    out["ty-b4"] = [q(mm(20, 10, 50)), q(mm(20, 10, 210))]
    assert mm(50, 10, 210) == F(1, 5)
    digits = lambda v, p, s: v == round(v, s) and abs(v) < 10 ** (p - s)
    drift = .1 + .2 != .3
    out["ty-b5"] = mc.letters(str(int("0301234")) != "0301234", not drift, digits(F(12345, 10), 4, 1), 6 + 1 < 20)
    assert digits(F(9999, 10), 4, 1) and not digits(F(10000, 10), 4, 1) and not digits(F(123456, 10), 6, 2)
    out["ty-b6"] = [q(mm(75, 10, 60)), q(mm(0, 10, 60))]
    claims = [ratio, steps, above, None]
    out["ty-b7"] = mc.letters(*[survives("interval", c) if c else all((a - 1900) - (b - 1900) == a - b for a in (1850, 2000) for b in (1910, 1990)) for c in claims])
    rob = lambda x, xs: (lambda lo, m, hi: F(x - m, 1) / (hi - lo))(*halves(xs))
    xs = [4, 6, 8, 10, 12, 14, 90]
    out["ty-b8"] = [q(rob(90, xs)), q(rob(14, xs)), q(rob(14, xs[:-1] + [16]))]
    assert round(float(mm(14, 4, 90)), 2) == .12 and round(float(mm(14, 4, 16)), 2) == .83

    # --- band 3 ---
    col = [20, 70, 30] + [40] * 11                              # a column with exactly these four numbers
    assert mean(col) == 40 and var(col) == 100
    zs = [mm(x, min(col), max(col)) for x in col]
    out["ty-c1"] = [q(mean(zs)), q(root(var(zs))), q((mm(55, 20, 70) - mean(zs)) / root(var(zs)))]
    top = lambda n: (lambda xs: (xs[-1] - mean(xs)) ** 2 / var(xs))([0] * (n - 1) + [10])          # squared z of the lone row
    best = max((max(xs) - mean(xs)) ** 2 / var(xs) for xs in ([rnd.randint(0, 9) for _ in range(9)] + [rnd.randint(0, 99)] for _ in range(4000)) if len(set(xs)) > 1)
    assert best <= top(10)
    out["ty-c2"] = [q(root(top(10))), q(next(n for n in range(2, 99) if top(n) >= 25))]
    rises = lambda f: all(f(a) < f(a + 1) for a in range(1, 5))
    out["ty-c3"] = mc.letters(rises(lambda x: x * x), rises(lambda x: F(1, x)), rises(lambda x: 3 * x + 2), rises(math.log))
    assert mean([1, 25]) == 13 and mean([9, 9]) == 9
    rng = [(lo, hi) for lo in range(-20, 30) for hi in range(31, 120) if mm(30, lo, hi) == F(4, 10) and F(8, hi - lo) == F(2, 10)]
    assert len(rng) == 1
    out["ty-c4"] = [q(v) for v in rng[0]]
    return out
