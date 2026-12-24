"""Answers for databases/mixed-databases. Queries run in SQLite on the rows drawn beside them, algebra and calculus are evaluated from the
text on the page, dependencies by trying every set of columns, and sizes by building the thing."""
import heapq
import math
import random
import re
import statistics
from fractions import Fraction as F
from itertools import combinations, product

import sympy as sp

import depend as d
import math_cases as mc
import relational as rel

MOD = "src/content/databases/mixedDatabases.tsx"
N, q = sp.Integer, mc.q
rnd = random.Random(21)


def play(tabs, text):
    db = mc.Sql(tabs)
    out = []
    for s in filter(str.strip, text.split(";")):
        cur = db.c.execute(s)
        if cur.description:
            out.append(cur.fetchall())
    return out


def compute():
    out = {}
    code = mc.shown(MOD)
    text = mc.html_text((mc.ROOT / MOD).read_text(encoding="utf-8"))
    part = lambda i: text[text.index(f'id: "xd-{i}"'):text.index(f'id: "xd-{i + 1}"') if i < 25 else len(text)]
    T = lambda i: mc.tables(MOD, f'id: "xd-{i}"')
    rules = lambda i: d.fds(MOD, f'id: "xd-{i}"')
    size = lambda x, i: N(len(rel.algebra(x, T(i))[1]))

    R, Fs = "ABCDE", rules(1)[0]
    out["xd-1"] = [N(len(d.keys(R, Fs))), N(d.form(R, Fs))]
    a, b = play(T(2), code["xd-2"])
    out["xd-2"] = [N(len(a)), N(len(b)), N(sum(n == 0 for _, n in a))]
    who = [rnd.randrange(28) for _ in range(300 - 28)] + list(range(28))          # 28 of 40 customers have an order
    tabs = {"Orders": (["o", "c"], [[i, c] for i, c in enumerate(who)]), "Customer": (["c", "n"], [[i, i] for i in range(40)])}
    out["xd-3"] = [N(len(rel.algebra("Orders ⋈ Customer", tabs)[1])), N(len(rel.algebra("Orders ⟗ Customer", tabs)[1]))]

    def keys(levels, full):
        "most or fewest keys of a tree with this many levels"
        if full:
            return 40 * 50 ** (levels - 1)
        return 1 if levels == 1 else 2 * 25 ** (levels - 2) * 20
    fits = [L for L in range(1, 9) if keys(L, False) <= 60000 <= keys(L, True)]
    out["xd-4"] = [N(min(fits)), N(max(fits))]
    entities, many, multi, ones = 3, 1, 1, 1
    out["xd-5"] = [N(entities + many + multi), N(ones + 2 * many + multi)]
    say = re.findall(r'<Alg>\{"([^"]+)"\}</Alg>', part(6))
    out["xd-6"] = [size(x, 6) for x in say[:2]]

    # xd-7: does the kept summary decide the answer? Two sets of sales with the same summary and different answers would disprove it
    def decided(answer):
        seen = {}
        for _ in range(60000):
            sales = [[(rnd.randint(1, 4), rnd.randint(1, 3)) for _ in range(rnd.randint(1, 3))] for _ in range(2)]           # two months of (amount, customer)
            key = tuple((len(m), sum(x for x, _ in m), min(x for x, _ in m), len({c for _, c in m})) for m in sales)
            got = answer(sales[0] + sales[1])
            if seen.setdefault(key, got) != got:
                return False
        return True
    amounts = lambda s: [x for x, _ in s]
    out["xd-7"] = mc.letters(decided(lambda s: F(sum(amounts(s)), len(s))), decided(lambda s: statistics.median(amounts(s))), decided(lambda s: len({c for _, c in s})), decided(lambda s: min(amounts(s))))
    out["xd-8"] = [N(math.ceil(5500 / (1000 // 90))), N(math.ceil(5500 * 90 / 1000))]
    qs = re.findall(r"<code>(SELECT.*?)</code>,", part(9))
    assert len(qs) == 4

    def always(s, want):
        for _ in range(200):
            rows = [[i, rnd.randint(1, 4)] for i in range(rnd.randint(2, 5))]
            if play({"T": (["id", "p"], rows)}, s)[0] != want(rows):
                return False
        return True
    out["xd-9"] = mc.letters(*(always(s, lambda rows: [(max(p for _, p in rows),)]) for s in qs))
    Fs = rules(10)[0]
    splits = [re.findall(r"<code>([A-D]+)</code>", o) for o in re.findall(r"<>((?:<code>[A-D]+</code>(?:, )?)+)</>", part(10))[:4]]
    assert [len(s) for s in splits] == [3, 2, 2, 2] and all(d.lossless("ABCD", Fs, s) for s in splits)
    out["xd-10"] = mc.letters(*(d.lossless("ABCD", Fs, s) and not d.lost(Fs, s) for s in splits))
    xs = [16, 24]                                                    # mean 20, standard deviation 4
    ys = [3 * x - 10 for x in xs]
    m, s = statistics.mean(ys), statistics.pstdev(ys)
    out["xd-11"] = [N(m), N(int(s)), q(F(3 * 26 - 10 - m) / F(int(s)))]
    out["xd-12"] = [N(len(x)) for x in play(T(12), code["xd-12"])]
    t = T(13)
    db = mc.Sql({})
    db("PRAGMA foreign_keys = ON")
    db("CREATE TABLE Team (id INTEGER PRIMARY KEY)")
    db("CREATE TABLE Player (id INTEGER PRIMARY KEY, team INTEGER REFERENCES Team(id) ON DELETE SET NULL)")
    db("CREATE TABLE Shirt (nr INTEGER PRIMARY KEY, player INTEGER REFERENCES Player(id) ON DELETE CASCADE)")
    for n in ("Team", "Player", "Shirt"):
        db.c.executemany(f"INSERT INTO {n} VALUES ({', '.join('?' * len(t[n][0]))})", t[n][1])
    db("DELETE FROM Team WHERE id = 1")
    db("DELETE FROM Player WHERE team IS NULL")
    out["xd-13"] = [N(db(f"SELECT COUNT(*) FROM {n}")[0][0]) for n in ("Player", "Shirt")]
    h = [F(v, 10) for v in (4, 3, 2, 1)]
    heapq.heapify(h)
    bits = F(0)
    while len(h) > 1:
        x = heapq.heappop(h) + heapq.heappop(h)
        bits += x
        heapq.heappush(h, x)
    out["xd-14"] = [q(bits), q(1000 * (2 - bits))]
    A, Bc = frozenset("A"), frozenset("B")
    cases = [[], [(A, Bc)], [(Bc, A)], [(A, Bc), (Bc, A)]]
    form = [d.form("AB", c) == 4 for c in cases]
    count = [len(d.keys("AB", c)) for c in cases]
    out["xd-15"] = mc.letters(all(form), set(count) <= {1, 2}, all(any(len(k) == 1 for k in d.keys("AB", c)) for c in cases), all(d.lossless("AB", c, ["A", "B"]) for c in cases))
    x = re.search(r'<Alg>\{"(\{.*?\})"\}</Alg>', part(16))[1]
    out["xd-16"] = [N(len(rel.calculus(v, T(16)))) for v in (x, x.replace("≤", "<"))]
    v = [2, 3, 5, 8, 13, 21, 34, 55]
    out["xd-17"] = [N(sum(x < v[0] + F(v[-1] - v[0], 2) for x in v)), q(F(sum(sorted(v)[4:]), 4))]
    say = re.findall(r'<Alg>\{"([^"]+)"\}</Alg>', part(18))
    out["xd-18"] = [size(x, 18) for x in say[:2]]
    key = {"id", "code", "nr"}
    out["xd-19"] = [N(len(key)), N(len(key | {"mark"}))]
    cols, rows = T(20)[None]
    says = rules(20)[:4]
    ix = lambda S: [cols.index(c) for c in sorted(S)]
    out["xd-20"] = mc.letters(*(all(d.holds(rows, ix(X), ix(Y)) for X, Y in f) for f in says))
    Fs = rules(21)[0]
    out["xd-21"] = [N(len(d.keys("ABCDE", Fs))), N(len(list(d.superkeys("ABCDE", Fs))))]
    blocks = 200000 // 20

    def halving(n):
        "most reads of a binary search over n blocks"
        return 0 if n == 0 else 1 + max(halving((n - 1) // 2), halving(n // 2))
    levels, n = 0, blocks
    while n > 1:
        n = math.ceil(n / 100)
        levels += 1
    out["xd-22"] = [N(halving(blocks)), N(levels + 1)]
    out["xd-23"] = [N(len(x)) for x in play(T(23), code["xd-23"])]
    cub = list(product(("day", "month", "year", None), ("shop", "city", None), ("item", None)))
    out["xd-24"] = [N(len(cub)), N(sum(c[0] is None for c in cub))]
    qs = re.findall(r"<code>(SELECT.*?)</code>", part(25))[:4]
    assert len(qs) == 4
    ok = [True] * 4
    for _ in range(300):
        rows = [[rnd.randint(1, 3), rnd.randint(0, 2)] for _ in range(rnd.randint(0, 6))]
        want = sorted({(a,) for a, b in rows if b == 1})
        for i, s in enumerate(qs):
            ok[i] &= sorted(play({"R": (["a", "b"], rows)}, s)[0]) == want
    out["xd-25"] = mc.letters(*ok)
    return out
