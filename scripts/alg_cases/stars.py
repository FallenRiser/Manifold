"""Answers for databases/warehouse-schemas. "Can it be built from the parts" is decided by search: a measure can't be if two tables give the
same reports and different values. Joins are counted by following the foreign keys of the schema shown in the problem."""
import random
import re
from collections import defaultdict
from fractions import Fraction as F
from itertools import combinations_with_replacement as multi, product
from statistics import median

import math_cases as mc

MOD, PAGE = "src/content/databases/warehouse.tsx", "src/app/learn/databases/warehouse-schemas/page.tsx"
q = mc.q
rnd = random.Random(19)
mean = lambda xs: F(sum(xs)) / len(xs)
var = lambda xs: mean([x * x for x in xs]) - mean(xs) ** 2
med = lambda xs: F(median([F(x) for x in xs]))
LISTS = [c for n in range(1, 5) for c in multi(range(1, 6), n)]


def buildable(measure, report):
    "do equal reports always mean equal values of the whole? Tried on every pair of small lists."
    seen = {}
    for a, b in product(LISTS, repeat=2):
        key = (report(a), report(b))
        if seen.setdefault(key, measure(a + b)) != measure(a + b):
            return False
    return True


def schema(path, start):
    "table -> (columns, {column: table it points at})"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start):]
    out = {}
    for s in re.findall(r'"([^"]+)"', re.search(r"tables=\{\[(.*?)\]\}", part, re.S)[1]):
        name, cols = s.split(":")
        out[name] = ([c.strip(" *").split(">")[0] for c in cols.split(",")], {c.strip().split(">")[0]: c.strip().split(">")[1] for c in cols.split(",") if ">" in c})
    return out


def path_to(sch, start, column, stop):
    "the tables you pass on the way from start to the table `stop`, which must hold `column`"
    todo = [[start]]
    while todo:
        p = todo.pop(0)
        if p[-1] == stop:
            assert column in sch[stop][0]
            return p[1:]
        todo += [p + [t] for t in sch[p[-1]][1].values()]


def compute():
    out = {}
    # --- the text: the three kinds ---
    one = lambda f: lambda xs: f(xs)
    assert all(buildable(f, one(f)) for f in (sum, len, min, max))
    assert not buildable(mean, one(mean)) and buildable(mean, lambda x: (sum(x), len(x))) and not buildable(var, one(var)) and not buildable(var, lambda x: (var(x), len(x)))
    assert buildable(var, lambda x: (len(x), sum(x), sum(v * v for v in x)))
    mode = lambda xs: min(sorted(set(xs)), key=lambda v: -xs.count(v))
    kinds = lambda xs: len(set(xs))
    for f in (med, mode, kinds):
        assert not buildable(f, lambda x, f=f: (f(x), len(x), sum(x)))
    # the proof, on real lists: any two different lists of one length can be told apart by some other shop
    for a, b in ((x, y) for x in LISTS for y in LISTS if len(x) == len(y) and x < y):
        n, i = len(a), next(j for j in range(len(a)) if a[j] != b[j]) + 1
        other = (0,) * (n - i) + (99,) * (i - 1)
        assert (med(a + other), med(b + other)) == (a[i - 1], b[i - 1])

    # --- the lab ---
    src = (mc.ROOT / "src/components/labs/MeasureMergeLab.tsx").read_text(encoding="utf-8")
    nums = lambda n: [int(v) for v in re.search(rf"{n} = \[([^\]]+)\]", src)[1].split(",")]
    A, rest, spots = nums("FIRST"), nums("REST"), nums("SPOTS")
    seen = {med([x] + rest) for x in spots}, {med(A + [x] + rest) for x in spots}
    assert len(seen[0]) == 1 and len(seen[1]) == 4 and all((mean(A) + mean([x] + rest)) / 2 != mean(A + [x] + rest) for x in spots)
    assert len(A) == 3 and len(rest) + 1 == 5

    # --- worked examples ---
    out["s-w1"] = [q(365 * 200 * 3000), q(365 * 200 * 400), q(F(365 * 200 * 400, 365 * 200 * 3000))]
    assert 365 + 200 + 3000 == 3565
    rows = [27, 33] * 10 + [37, 43] * 40                         # means 30 and 40, both standard deviations 3
    assert (mean(rows[:20]), var(rows[:20]), mean(rows[20:]), var(rows[20:])) == (30, 9, 40, 9)
    s = mc.sp.sqrt(q(var(rows)))
    out["s-w2"] = [q(mean(rows)), s]
    assert sum(v * v for v in rows[:20]) == 18180 and sum(v * v for v in rows[20:]) == 128720 and 146900 / 100 == 1469
    flake = 50_000 * 4 + 400 * (4 + 20 + 4) + 10 * (4 + 20)
    out["s-w3"] = [q(50_000 * 40), q(flake), q(1), q(3)]
    assert 1.75e6 < 2_000_000 - flake < 1.85e6 and (2_000_000 - flake) / 4e9 < 1e-3
    stock = mc.tables(PAGE, "n={4}")["Stock"][1]
    day = defaultdict(int)
    for d, _, n in stock:
        day[d] += n
    out["s-w4"] = [q(day["Wed"]), q(mean(list(day.values()))), q(sum(n for *_, n in stock))]
    assert mean([n for *_, n in stock]) == F(17, 2)

    # --- band 1 ---
    star = schema(PAGE, "<Outline tables")
    assert set(star["Sales"][1].values()) == {"Day", "Product", "Shop"} and "city" in star["Shop"][0] and "city" not in star["Sales"][0]
    out["wh-a1"] = mc.letters(bool(star["Sales"][1].get("shop")), "units" in star["Sales"][0], False, "city" in star["Sales"][0])
    out["wh-a2"] = [q(30 * 10 * 20), q(F(30 * 10 * 20 * 5, 100))]
    out["wh-a3"] = mc.letters(*[buildable(f, one(f)) for f in (sum, mean, max, med)])
    assert mean([10, 20, 20, 20]) == F(35, 2) and mean([10, 20]) == 15 and med([1, 2, 3, 7]) == F(5, 2) and med([2, 2, 2, 7]) == 2
    out["wh-a4"] = [q(mean([20] * 30 + [40] * 10)), q(mean([20, 40]))]
    out["wh-a5"] = mc.letters(True, True, False, True)

    # --- band 2 ---
    parts = mc.tables(MOD, 'id: "wh-b1"')[None][1]
    n, tot, sq = (sum(p[i] for p in parts) for i in (1, 2, 3))
    real = [[3, 7], [3, 4, 5], [0, 4, 6, 6, 12]]
    assert [[len(x), sum(x), sum(v * v for v in x)] for x in real] == [p[1:] for p in parts]
    whole = sum(real, [])
    assert (len(whole), sum(whole)) == (n, tot) and [sum((v - 5) ** 2 for v in x) for x in real] == [8, 5, 77]
    out["wh-b1"] = [q(mean(whole)), mc.sp.sqrt(q(var(whole)))]
    out["wh-b2"] = mc.letters(True, False, False, True)
    take, cost = {"A": 200, "B": 800}, {"A": 150, "B": 400}
    m = lambda s: 100 * F(sum(take[x] - cost[x] for x in s), sum(take[x] for x in s))
    out["wh-b3"] = [q(m("A")), q(m("B")), q(m("AB"))]
    sch = schema(MOD, 'id: "wh-b4"')
    need = set(path_to(sch, "Sales", "name", "Category")) | set(path_to(sch, "Sales", "name", "Region")) | set(path_to(sch, "Sales", "year", "Month"))
    out["wh-b4"] = [q(len(need)), q(len(sch["Sales"][1]))]
    assert len(sch) == 8 and need == set(sch) - {"Sales"}
    ok = [True, True, True]
    for _ in range(2000):
        shops = [{rnd.randint(1, 9) for _ in range(rnd.randint(1, 5))} for _ in range(3)]
        total, reports = len(set.union(*shops)), [len(s) for s in shops]
        ok[0] &= total <= sum(reports)
        ok[1] &= total >= max(reports)
        apart = [{10 * i + v for v in s} for i, s in enumerate(shops)]
        ok[2] &= len(set.union(*apart)) == sum(reports)
    out["wh-b5"] = mc.letters(*ok, buildable(kinds, lambda x: kinds(x)))
    a, b = [1, 5, 6], [2, 3, 100, 101, 102]
    out["wh-b6"] = [q(med(a)), q(med(b)), q(med(a + b))]
    assert med([98, 99, 100, 101, 102]) == 100 and med(a + [98, 99, 100, 101, 102]) == F(197, 2)
    out["wh-b7"] = [q(100 * 2000), q(F(1_500_000, 100 * 2000))]
    out["wh-b8"] = mc.letters("department" in star["Product"][0] and "category" in star["Product"][0], len(need) < 3, True, any("Sales" in t[1].values() for t in star.values()))

    # --- band 3 ---
    fits = [(i, 40 - i) for i in range(41) if i * 20 + (40 - i) * 40 == 40 * 25]
    assert len(fits) == 1
    out["wh-c1"] = [q(v) for v in fits[0]]
    out["wh-c2"] = [q(next(F(d, 2) for d in range(1, 100) if var([0] * k + [F(d, 2)]) == 25)) for k in (1, 4)]

    def undo(f):
        "does (old value, number of rows, deleted value) always fix the new value?"
        seen = {}
        for xs in LISTS:
            for i in range(len(xs)):
                left = xs[:i] + xs[i + 1:]
                if left and seen.setdefault((f(xs), len(xs), xs[i]), f(left)) != f(left):
                    return False
        return True
    out["wh-c3"] = mc.letters(*[undo(f) for f in (sum, max, mean, med)])
    assert med([1, 5, 9]) == med([4, 5, 9]) == 5 and (med([1, 5]), med([4, 5])) == (3, F(9, 2))
    P = [(rnd.randint(0, 20), rnd.randint(0, 20)) for _ in range(60)]
    S = [len(P), sum(x for x, _ in P), sum(y for _, y in P), sum(x * y for x, y in P), sum(x * x for x, _ in P)]
    xb, yb = F(S[1], S[0]), F(S[2], S[0])
    assert F(S[0] * S[3] - S[1] * S[2], S[0] * S[4] - S[1] ** 2) == sum((x - xb) * (y - yb) for x, y in P) / sum((x - xb) ** 2 for x, _ in P)
    formula = re.search(r'id: "wh-c4".*?slope <M>\{r`(.*?)`\}', (mc.ROOT / MOD).read_text(encoding="utf-8"), re.S)[1]
    sums = set(re.findall(r"\\sum (?:xy|x\^2|x|y)", formula)) | {"n"}
    out["wh-c4"] = [q(len(sums)), q(len(sums | {r"\sum y^2"}))]
    return out
