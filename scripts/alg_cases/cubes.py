"""Answers for databases/cubes. Cubes are built row by row for small tables, and every count is a count of what came out."""
import random
import re
from itertools import combinations, permutations, product

import math_cases as mc

MOD, PAGE = "src/content/databases/cubes.tsx", "src/app/learn/databases/cubes/page.tsx"
q = mc.q
rnd = random.Random(20)
subsets = lambda n: [c for k in range(n + 1) for c in combinations(range(n), k)]


def group(rows, keep):
    "GROUP BY the kept columns: {key with None for all: sum of the last column}"
    out = {}
    for *vals, x in rows:
        key = tuple(v if i in keep else None for i, v in enumerate(vals))
        out[key] = out.get(key, 0) + x
    return out


def sets(rows, how):
    out = {}
    for keep in how:
        out.update({(k, keep): v for k, v in group(rows, keep).items()})
    return out


full = lambda *d: [(*p, 1) for p in product(*map(range, d))]
cube = lambda rows: sets(rows, subsets(len(rows[0]) - 1))
rollup = lambda rows: sets(rows, [tuple(range(k)) for k in range(len(rows[0]))])

# hierarchies as "which levels can be reached from this one by adding up"
UP = {"day": {"day", "week", "month", "quarter", "year", None}, "week": {"week", None}, "month": {"month", "quarter", "year", None}, "quarter": {"quarter", "year", None}, "year": {"year", None},
      "item": {"item", "category", None}, "category": {"category", None}, "shop": {"shop", "city", "region", None}, "city": {"city", "region", None}, "region": {"region", None}, "age": {"age", None}, None: {None}}


def answers(stored, asked):
    "both as {dimension: level}; a missing dimension is left out"
    return all(asked.get(d) in UP[stored.get(d)] for d in ("time", "place", "item", "customer"))


def reads(size, stored):
    return {g: min(size[s] for s in stored if set(g) <= set(s)) for g in size}


def compute():
    out = {}
    # --- the text and the lab ---
    size = {g: 1 for g in ("PSD", "PS", "PD", "SD", "P", "S", "D", "")}
    dims = {"P": 20, "S": 10, "D": 30}
    for g in size:
        for c in g:
            size[g] *= dims[c]
    src = (mc.ROOT / "src/components/labs/CuboidLatticeLab.tsx").read_text(encoding="utf-8")
    assert {k: int(v) for k, v in re.findall(r"([PSD]): (\d+)", re.search(r"SIZES[^{]*\{([^}]+)\}", src)[1])} == dims
    cost = lambda st: sum(reads(size, ["PSD", *st]).values())
    one = {g: cost([g]) for g in size if g != "PSD"}
    two = {(a, b): cost([a, b]) for a, b in combinations(one, 2)}
    assert cost([]) == 48000 and min(one, key=one.get) == "PS" and one["PS"] == 24800 and set(min(two, key=two.get)) == {"PS", "SD"} and min(two.values()) == 13400 and one[""] > 41000
    assert sorted(one, key=one.get)[1] == "SD"
    for d in ((2, 3, 4), (1, 5), (3, 1, 2, 2)):
        want = 1
        for v in d:
            want *= v + 1
        assert len(cube(full(*d))) == want
    for _ in range(200):                                          # both limits of the proof
        n = rnd.randint(1, 4)
        d = [rnd.randint(1, 5) for _ in range(n)]
        rows = [(*k, 1) for k in {tuple(rnd.randrange(v) for v in d) for _ in range(rnd.randint(1, 20))}]
        lim = 1
        for v in d:
            lim *= v + 1
        assert len(cube(rows)) <= min(lim, len(rows) * (2 ** n - 1) + 1)

    # --- worked examples ---
    t = full(5, 4, 12)
    out["c-w1"] = [q(len(group(t, (0, 1, 2)))), q(len(cube(t))), q(len(rollup(t)))]
    assert [len(group(t, k)) for k in ((2,), (1,), (1, 2), (0, 2))] == [12, 4, 48, 60]
    levels = {"time": ["day", "month", "quarter", "year", None], "place": ["shop", "city", "region", None], "item": ["item", "category", None]}
    cuboids = [dict(zip(levels, c)) for c in product(*levels.values())]
    base = {"time": "day", "place": "shop", "item": "item"}
    out["c-w2"] = [q(len(cuboids)), q(sum(answers({"time": "month", "place": "city", "item": "category"}, c) for c in cuboids))]
    assert all(answers(base, c) for c in cuboids)
    t = [(i, c, m, rnd.randint(1, 99)) for i in range(10) for c in range(6) for m in range(12)]
    may = [(i, c, x) for i, c, m, x in t if m == 4]
    region = [(i, c // 3, x) for i, c, x in may]
    r2 = group(region, (0, 1))
    dice = {k: v for k, v in r2.items() if k[0] < 3}
    out["c-w3"] = [q(len(may)), q(len(r2)), q(len(dice))]
    assert dice == group([(i, c // 3, x) for i, c, x in may if i < 3], (0, 1)) and group(may, (0, 1)) != group([(i, c, x) for i, c, _, x in t], (0, 1))
    size = {"ABC": 1000, "AB": 800, "AC": 100, "BC": 200, "A": 50, "B": 40, "C": 10, "": 1}
    text = re.search(r"sizes: (.*?)\. Only ABC", (mc.ROOT / PAGE).read_text(encoding="utf-8"), re.S)[1]
    shown = {("" if g == "nothing" else g): int(n.replace(",", "")) for g, n in re.findall(r"([A-C]+|nothing) ([\d,]*\d)", text)}
    assert shown == size
    cost = lambda st: sum(reads(size, ["ABC", *st]).values())
    save1 = {g: cost([]) - cost([g]) for g in size if g != "ABC"}
    assert {g: save1[g] for g in ("AC", "BC", "AB", "A", "B", "C")} == {"AC": 3600, "BC": 3200, "AB": 800, "A": 1900, "B": 1920, "C": 1980}
    a = max(save1, key=save1.get)
    save2 = {g: cost([a]) - cost([a, g]) for g in size if g not in ("ABC", a)}
    b = max(save2, key=save2.get)
    assert (a, b) == ("AC", "BC") and save2["AB"] == 400 and save2["B"] == 960 + 60 and save2["A"] == 50 + 50 and save2["C"] == 90 + 90
    out["c-w4"] = [q(save1[a]), q(save2[b]), q(cost([a, b]))]

    # --- band 1 ---
    before = {"item": "item", "place": "city", "time": "quarter"}
    steps = [{**before, "place": "region"}, {"place": "city", "time": "quarter"}, {**before, "time": "month"}, before]
    out["cu-a1"] = mc.letters(*[s != before and answers(before, s) for s in steps])
    t = full(8, 5, 12)
    out["cu-a2"] = [q(len([x for x in t if x[1] == 0])), q(len([x for x in t if x[0] < 3 and x[1] < 2 and x[2] < 4]))]
    out["cu-a3"] = [q(len(subsets(5))), q(len([s for s in subsets(5) if len(s) == 2]))]
    import datetime as dt
    days = [dt.date(2026, 1, 1) + dt.timedelta(i) for i in range(365)]
    one_to = lambda f, g: all(len({g(d) for d in days if f(d) == v}) == 1 for v in {f(d) for d in days})
    week, month, wday = (lambda d: d.isocalendar()[1]), (lambda d: d.month), (lambda d: d.weekday())
    out["cu-a4"] = mc.letters(one_to(lambda d: d, month) and one_to(month, lambda d: d.year), one_to(week, month), True, one_to(month, wday))
    assert dt.date(2026, 6, 29).weekday() == 0 and dt.date(2026, 7, 5).isocalendar()[1] == dt.date(2026, 6, 29).isocalendar()[1]
    out["cu-a5"] = [q(len([tuple(range(k)) for k in range(4)])), q(len(subsets(3))), q(3)]

    # --- band 2 ---
    rows = mc.tables(MOD, 'id: "cu-b1"')["Sales"][1]
    c = cube(rows)
    out["cu-b1"] = [q(len(c)), q(c[(None, None), ()])]
    assert {k[0]: v for k, v in c.items() if len(k[1]) == 1} == {("tea", None): 6, ("milk", None): 4, (None, "Pune"): 8, (None, "Goa"): 2}
    out["cu-b2"] = [q(len(rollup(full(4, 3, 12)))), q(len(rollup(full(12, 3, 4))))]
    ask = {"item": "category", "time": "year"}
    out["cu-b3"] = mc.letters(*[answers(s, ask) for s in ({"item": "item", "time": "month"}, {"item": "category", "place": "region"}, {"item": "category", "time": "quarter", "place": "city"}, {"item": "item", "time": "year"})])
    cs = list(product(("day", "week", "month", "year", None), ("shop", "city", None), ("age", None)))
    out["cu-b4"] = [q(len(cs)), q(sum(a is None and g == "age" for a, _, g in cs))]
    t = full(9, 19, 4)
    out["cu-b5"] = [q(len(cube(t))), q(len(cube(t)) - len(t))]
    assert 171 + 36 + 76 + 9 + 19 + 4 + 1 == 316
    ok = [True] * 4
    strip = lambda d: sorted((str(k[0]), v) for k, v in d.items())
    for _ in range(60):
        t = [(rnd.randint(0, 2), rnd.randint(5, 8), rnd.randint(1, 9)) for _ in range(6)]
        flip = [(b, a, x) for a, b, x in t]
        back = lambda d: {((k[0][1], k[0][0]), tuple(sorted(1 - i for i in k[1]))): v for k, v in d.items()}
        ok[0] &= strip(rollup(t)) == strip(back(rollup(flip)))
        ok[1] &= strip(cube(t)) == strip(back(cube(flip)))
        ok[2] &= rollup(t).items() <= cube(t).items()
        ok[3] &= ((None, None), ()) in sets(t, [(0,), (1,)])
    out["cu-b6"] = mc.letters(*ok)
    st = [({"item": "item", "place": "city", "time": "day"}, 10000), ({"item": "item", "time": "month"}, 240), ({"place": "city", "time": "day"}, 900)]
    out["cu-b7"] = [q(min(n for s, n in st if answers(s, a))) for a in ({"item": "item", "time": "year"}, {"place": "city", "time": "month"}, {"item": "item", "place": "city"})]
    ok = True
    for _ in range(200):
        t = [(rnd.randint(0, 5), rnd.randint(0, 5), 1) for _ in range(rnd.randint(1, 20))]
        ok &= len(group([(a // 2, b, x) for a, b, x in t], (0, 1))) <= len(group(t, (0, 1))) and len(group(t, (0,))) <= len(group(t, (0, 1)))
    out["cu-b8"] = mc.letters(True, False, True, ok)

    # --- band 3 ---
    fits = [(a, b) for a in range(1, 100) for b in range(a, 100) if a * b == 99 and (a + 1) * (b + 1) == 120]
    assert len(fits) == 1 and len(cube(full(*fits[0]))) == 120
    out["cu-c1"] = [q(v) for v in fits[0]]
    out["cu-c2"] = [q(len(cube([(i, i, i, i, i, 1) for i in range(100)])))]
    assert 1.05 < 1.01 ** 5 < 1.06
    P = [({"time": "week"}, {"time": "month"}), ({"place": "city", "time": "year"}, {"place": "region", "time": "month"}), ({"item": "item", "place": "city"}, {"item": "item", "place": "region"}), ({"time": "day"}, {"time": "week"})]
    out["cu-c3"] = mc.letters(*[not answers(a, b) and not answers(b, a) for a, b in P])
    assert all(answers({"place": "city", "time": "month"}, s) for s in P[1])

    def fewest(n):
        chains = [frozenset(frozenset(p[:k]) for k in range(n + 1)) for p in permutations(range(n))]
        want = 2 ** n
        return next(k for k in range(1, 9) if any(len(frozenset().union(*c)) == want for c in combinations(chains, k)))
    out["cu-c4"] = [q(fewest(3)), q(6)]
    six = ["abcd", "bcda", "cdab", "dabc", "acbd", "bdac"]
    assert len({frozenset(p[:k]) for p in six for k in range(5)}) == 16 and len([s for s in subsets(4) if len(s) == 2]) == 6
    return out
