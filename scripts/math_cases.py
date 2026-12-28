"""Independent answers for the pages added from December 2026 on. Imported by scripts/math_check.py.

Same rule as there: every answer is computed from the STATEMENT, by listing cases or with exact
fractions, never copied from the page. Where the page uses a formula, this file counts by brute force,
so a wrong formula cannot agree with itself.

Three helpers for the kinds of answer the exam asks for:
  letters(...)   the letters of the true options, from a list of booleans
  code(key, id)  the code shown in a problem, read out of the content module, run, and its output returned
"""
import contextlib
import io
import math
import pathlib
import re
import sys
from fractions import Fraction as F
from itertools import combinations, permutations, product

import sympy as sp

ROOT = pathlib.Path(__file__).resolve().parents[1]
R = sp.Rational
comb = math.comb


def q(x):
    "a Fraction or int as an exact sympy number"
    x = F(x)
    return R(x.numerator, x.denominator)


def letters(*true):
    return [sp.Symbol("ABCDEFGH"[i]) for i, t in enumerate(true) if t]


def crossings(f, lo, hi, n=200_000):
    "sign changes and zeros of f on a fine grid, refined"
    out, last = [], None
    for i in range(n + 1):
        v = lo + (hi - lo) * i / n
        s = f(v)
        if abs(s) < 1e-13:
            out.append(v)
            last = None
            continue
        if last is not None and last[1] * s < 0:
            a, b = last[0], v
            for _ in range(80):
                m = (a + b) / 2
                a, b = (a, m) if f(a) * f(m) <= 0 else (m, b)
            out.append((a + b) / 2)
        last = (v, s)
    return out


def rowtable(s):
    "the rows of a <RowTable rows=...> as lists of numbers, words and None, split as parseRows does"
    one = lambda v: None if v == "NULL" else int(v) if re.fullmatch(r"-?\d+", v) else v
    return [[one(v) for v in r.split()] for r in s.split("|") if r.strip()]


def tables(path, start, stop=r"\n    id: |<Worked"):
    """Every named <RowTable> after a marker, up to the next problem or example: {name: (columns, rows)}. An unnamed one is None.
    If a name comes twice, the first counts: a question draws its table before the solution draws others."""
    t = (ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    out = {}
    for m in re.finditer(r'<RowTable (?:name="(\w+)" )?cols="([^"]*)" rows=(?:"([^"]*)"|\{(\w+)\})', part[:end.start()] if end else part):
        rows = m[3] if m[3] is not None else re.search(rf'const {m[4]} = "([^"]*)"', t)[1]
        out.setdefault(m[1], ([c.strip("*>") for c in m[2].split()], rowtable(rows)))
    return out


def mats(path, start, stop=r"\n    id: |<Worked|<Proof"):
    "every pmatrix after a marker, up to the next problem or example, as exact matrices. None where one holds other letters."
    t = (ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    out = []
    for m in re.findall(r"\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}", part[:end.start()] if end else part):
        try:
            out.append(sp.Matrix([[sp.nsimplify(sp.sympify(v), rational=True) for v in row.split("&")] for row in m.split(r"\\")]))
        except (sp.SympifyError, SyntaxError, TypeError, AttributeError):
            out.append(None)
    return out


def algs(path, start, stop=r"\n    id: |<Worked"):
    "every algebra or calculus expression, <Alg>{\"...\"}</Alg>, after a marker and up to the next problem or example"
    t = (ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    return re.findall(r'<Alg(?: block)?>\{"([^"]*)"\}</Alg>', part[:end.start()] if end else part)


def html_text(s):
    "text as the reader sees it: entities such as &lt; resolved"
    import html
    return html.unescape(s)


def kitchen():
    "the kitchen tables as the pages draw them, checked against the setup that the Run button uses"
    t = (ROOT / "src/components/kitchen.tsx").read_text(encoding="utf-8")
    setup = (ROOT / "src/lib/runtimeSetup.ts").read_text(encoding="utf-8")
    out = {}
    for name in ("Cook", "Dish", "Makes"):
        cols = re.search(rf'name="{name}" cols="([^"]*)"', t)[1]
        out[name] = ([c.strip("*>") for c in cols.split()], rowtable(re.search(rf'const {name.upper()} = "([^"]*)"', t)[1]))
        for line in (re.search(rf"INSERT INTO {name} +VALUES (.*);", setup)[1].replace("'", '"'), re.search(rf"^(?:export const \w+ = `)?{name} = \{{(.*)\}}", setup, re.M)[1]):
            assert sorted(eval(f"[{line}]")) == sorted(map(tuple, out[name][1])), name
    return out


class Sql:
    "the tables of a page in a real SQLite database"

    def __init__(self, tabs):
        import sqlite3
        self.c = sqlite3.connect(":memory:", isolation_level=None)
        for name, (cols, rows) in tabs.items():
            self.c.execute(f"CREATE TABLE {name} ({', '.join(cols)})")
            self.c.executemany(f"INSERT INTO {name} VALUES ({', '.join('?' * len(cols))})", rows)

    def __call__(self, q):
        return self.c.execute(q).fetchall()


# ---- counting ----------------------------------------------------------------------------------

def counting():
    out = {}
    pins = list(product(range(10), repeat=4))
    diff = [p for p in pins if len(set(p)) == 4]
    out["n-w1"] = [len(pins), len(diff), len(pins) - len(diff)]
    teams = list(combinations(range(8), 3))
    out["n-w2"] = [len(teams), sum(not {0, 1} <= set(t) for t in teams)]
    # STATISTICS: place letters by position sets rather than 10! strings
    n = sum(1 for s in combinations(range(10), 3) for t in combinations(set(range(10)) - set(s), 3)
            for i in combinations(set(range(10)) - set(s) - set(t), 2)) * 2
    block = sum(1 for s in combinations(range(10), 3) if s[2] - s[0] == 2
                for t in combinations(set(range(10)) - set(s), 3)
                for i in combinations(set(range(10)) - set(s) - set(t), 2)) * 2
    out["n-w3"] = [n, block]

    def folds(rows):                                        # unlabelled pairings, by recursion on the first row
        if not rows:
            return 1
        return sum(folds([x for x in rows[1:] if x != m]) for m in rows[1:])
    unl = folds(list(range(10)))
    out["n-w4"] = [unl * math.factorial(5), unl]

    out["n-a1"] = [len(list(product(range(4), range(5), range(3)))), len(list(product(range(4), range(5), range(4))))]
    out["n-a2"] = [len(list(permutations(range(8), 3))), len(list(combinations(range(8), 3)))]
    out["n-a3"] = [len(set(permutations("MODEL"))), len(set(permutations("LEVEL")))]
    true = sum(1 for t in combinations(range(10), 3) for _ in t)
    out["n-a4"] = letters(10 * comb(9, 2) == true, 3 * comb(10, 3) == true, 10 * 9 * 8 == true, comb(10, 3) == true)
    out["n-a5"] = [q(F(len(diff), len(pins)))]
    seats = list(permutations("ABCDE"))
    near = sum(abs(s.index("A") - s.index("B")) == 1 for s in seats)
    out["n-b1"] = [near, len(seats) - near]
    out["n-b2"] = [sum(1 for v in range(1000, 10000) if v % 2 == 0 and len(set(str(v))) == 4)]
    out["n-b3"] = [sum(1 for t in combinations(range(11), 5) if sum(p < 6 for p in t) >= 2)]
    rng = [(n, k) for n in range(2, 9) for k in range(1, n)]
    out["n-b4"] = letters(all(comb(n, k) == comb(n, n - k) for n, k in rng),
                          all(comb(n, k) == comb(n - 1, k - 1) + comb(n - 1, k) for n, k in rng),
                          all(k * comb(n, k) == n * comb(n - 1, k - 1) for n, k in rng),
                          all(k * comb(n, k) == n * comb(n - 1, k) for n, k in rng))
    # two aces: draw five cards one at a time instead of choosing sets
    p = sum(math.prod(F(4 - sum(s[:i]) if s[i] else 48 - (i - sum(s[:i])), 52 - i) for i in range(5))
            for s in product((0, 1), repeat=5) if sum(s) == 2)
    out["n-b5"] = [q(p)]
    pairs = list(combinations(range(6), 2))
    table = {tuple(p[(p.index("A") + i) % 6] for i in range(6)) for p in permutations("ABCDEF")}      # turned until A is first
    out["n-b6"] = [len(table), sum("B" in (t[1], t[5]) for t in table)]
    out["n-c1"] = [sum(1 for j in range(4) for s in combinations(pairs, j) if len({x for e in s for x in e}) == 2 * j)]
    routes = [s for s in product("RU", repeat=9) if s.count("U") == 4]
    out["n-c2"] = [len(routes), sum(s[:4].count("U") == 2 for s in routes)]
    wrong = sum(all(p[i] != i for i in range(4)) for p in permutations(range(4)))
    out["n-c3"] = [wrong, R(wrong, 24)]
    out["n-c4"] = [sum("11" not in "".join(s) for s in product("01", repeat=10))]
    return out


def shares():
    out = {}

    def sols(total, k, lo=None, hi=None):
        lo = lo or [0] * k
        hi = hi or [total] * k
        return sum(1 for s in product(*[range(a, b + 1) for a, b in zip(lo, hi)]) if sum(s) == total)
    out["s-w1"] = [sols(10, 4), sols(10, 4, [1] * 4), sols(10, 4, [3, 1, 1, 1])]
    hit = sum(1 for v in range(1, 1001) if v % 2 == 0 or v % 3 == 0 or v % 5 == 0)
    out["s-w2"] = [hit, 1000 - hit]
    subs = [s for n in range(11) for s in combinations(range(1, 11), n)]
    out["s-w3"] = [sum(any(v % 3 == 0 for v in s) for s in subs), sum(sum(s) % 2 == 0 for s in subs)]
    exps = list(product(range(4), repeat=5))
    out["s-w4"] = [sum(sum(e) <= 3 for e in exps), sum(sum(e) == 3 for e in exps)]

    out["s-a1"] = [sols(12, 3), sols(12, 3, [1] * 3)]
    s8 = [s for n in range(9) for s in combinations(range(8), n)]
    out["s-a2"] = [len(s8), sum(len(s) == 3 for s in s8), sum(len(s) > 0 for s in s8)]
    py, sql = set(range(60)), set(range(35, 80))
    assert len(sql) == 45 and len(py & sql) == 25
    out["s-a3"] = [len(py | sql), 100 - len(py | sql)]
    out["s-a4"] = letters(*[all(f(n) == 2 ** n for n in range(1, 8)) for f in (
        lambda n: sum(1 for k in range(n + 1) for _ in combinations(range(n), k)),
        lambda n: len(list(product("01", repeat=n))),
        lambda n: sum(comb(n, k) for k in range(n + 1)),
        lambda n: len(list(permutations(range(n), 2))))])
    out["s-a5"] = [sols(7, 3)]
    out["s-b1"] = [sols(15, 4, [2, 3, 0, 0])]
    # three newsletters, region by region
    abc = 5; ab, ac, bc = 12 - abc, 10 - abc, 8 - abc
    a, b, c = 40 - ab - ac - abc, 35 - ab - bc - abc, 30 - ac - bc - abc
    out["s-b2"] = [a + b + c + ab + ac + bc + abc, a + b + c]
    out["s-b3"] = [R(sum(sum(s) >= 2 for s in product((0, 1), repeat=8)), 256)]
    out["s-b4"] = [sum(sum(s) <= 6 for s in product(range(7), repeat=3))]
    throws = {}
    for t in product(range(3), repeat=5):
        key = tuple(t.count(i) for i in range(3))
        throws[key] = throws.get(key, 0) + 1
    out["s-b5"] = letters(len(throws) == 21, sum(min(k) > 0 for k in throws) == 6, len(set(throws.values())) == 1,
                          sum(throws.values()) == 243)
    right = [sum(i == x for i, x in enumerate(p)) for p in permutations(range(5))]
    out["s-b6"] = [right.count(0), right.count(1)]
    out["s-c1"] = [sols(10, 3, hi=[5] * 3)]
    five = [set(s) for n in range(6) for s in combinations(range(5), n)]
    out["s-c2"] = [sum(a <= b for a in five for b in five)]
    out["s-c3"] = [sum(len(set(s)) == 3 for s in product("abc", repeat=4))]
    ten = sum(math.prod(s) % 10 == 0 for s in subs if s)
    out["s-c4"] = [ten, R(ten, len(subs) - 1)]
    return out


# ---- probability -------------------------------------------------------------------------------

def events():
    out = {}
    dice = list(product(range(1, 7), repeat=2))
    A, B = {w for w in dice if sum(w) >= 10}, {w for w in dice if w[0] == 6}
    out["e-w1"] = [R(len(A), 36), R(len(A & B), len(B)), R(len(A & B), len(A))]
    n = 1
    while 1 - F(98, 100) ** n <= F(1, 2):
        n += 1
    out["e-w2"] = [q(1 - F(98, 100) ** 5), n]
    a, b, u = F(1, 2), F(2, 5), F(7, 10)
    out["e-w3"] = [q(a + b - u), q((a + b - u) / b), q(1 - u)]
    p = F(4, 5)
    px = both = F(0)
    for m in product((0, 1), repeat=5):                     # every pattern of right and wrong
        w = math.prod(p if v else 1 - p for v in m)
        x, y = sum(m[:3]) >= 2, sum(m[2:]) >= 2
        px += w * x
        both += w * (x and y)
    out["e-w4"] = [q(px), q(both)]

    d = range(1, 7)
    out["e-a1"] = [R(sum(v % 2 == 0 and v >= 4 for v in d), 6), R(sum(v % 2 == 0 or v >= 4 for v in d), 6)]
    out["e-a2"] = [q(F(3, 10) * F(4, 10)), q(F(3, 10) * F(4, 10) + F(7, 10) * F(1, 10))]
    out["e-a3"] = [R(len(list(permutations(range(13), 2))), 52 * 51)]
    # exclusive events of positive probability: test each claim on many small worlds
    worlds = [(F(i, 10), F(j, 10)) for i in range(1, 10) for j in range(1, 10) if i + j <= 10]
    out["e-a4"] = letters(True, all(F(0) / b == 0 for _, b in worlds), all(a * b == 0 for a, b in worlds),
                          all(a + b <= 1 for a, b in worlds))
    out["e-a5"] = [q(F(9, 10) ** 4), q(1 - F(9, 10) ** 4)]
    pa, pb = F(3, 5), F(1, 2)
    out["e-b1"] = [q(pa * (1 - pb) + (1 - pa) * pb), q((1 - pa) * (1 - pb))]
    kids = list(product("GB", repeat=2))
    gg = [k for k in kids if "G" in k]
    out["e-b2"] = [R(sum(k == ("G", "G") for k in gg), len(gg)), R(1, sum(k[0] == "G" for k in kids))]
    draws = list(permutations("RRRRRBBB", 3))
    out["e-b3"] = [R(sum(x[1] == "R" for x in draws), len(draws)), R(sum(len(set(x)) == 1 for x in draws), len(draws))]
    ind = [(F(i, 7), F(j, 7)) for i in range(1, 7) for j in range(1, 7)]
    out["e-b4"] = letters(all(a - a * b == a * (1 - b) for a, b in ind),
                          all(a * b / b == (a - a * b) / (1 - b) for a, b in ind),
                          all(a * b == 0 for a, b in ind),
                          all(a + b - a * b == 1 - (1 - a) * (1 - b) for a, b in ind))
    months = sum(len(set(m)) < 5 for m in product(range(12), repeat=5))
    out["e-b5"] = [R(months, 12 ** 5)]
    bits = [(x, y, x ^ y) for x, y in product((0, 1), repeat=2)]
    out["e-c1"] = [R(sum(all(b) for b in bits), 4), R(sum(any(b) for b in bits), 4)]
    k = sp.symbols("k", integer=True, nonnegative=True)
    out["e-c2"] = [sp.summation(R(1, 6) * R(25, 36) ** k, (k, 0, sp.oo))]   # the endless series the page avoids
    out["e-c3"] = [R(sum(p == 6 for p in range(10)), 10), R(1, sum(p >= 3 for p in range(10)))]
    fits = [F(o, 100) for o in range(0, 101) if o <= 80 and o <= 70 and 80 + 70 - o <= 100]
    out["e-c4"] = [q(min(fits)), q(max(fits)), q(min(fits) / F(7, 10))]
    return out


def posterior():
    out = {}

    def bayes(prior, like):
        j = [F(p) * F(l) for p, l in zip(prior, like)]
        return sum(j), [x / sum(j) for x in j]
    P = lambda *xs: [F(str(x)) for x in xs]
    tot, post = bayes(P(.5, .3, .2), P(.02, .03, .05))
    out["p-w1"] = [q(tot), q(post[2])]
    # invent 10,000 people and count
    out["p-w2"] = [R(90, 90 + 990), R(81, 81 + 99)]
    _, s = bayes(P(.2, .8), P(.6, .05))
    _, t = bayes(P(.2, .8), P(.4, .95))
    out["p-w3"] = [q(s[0]), q(s[1]), q(t[0])]
    _, f = bayes(P(.4, .6), P(.9, .4))
    out["p-w4"] = [q(f[0]), q((F("0.4") * F("0.81") + F("0.6") * F("0.16")) / (F("0.36") + F("0.24")))]

    tot, post = bayes([F(1, 3), F(2, 3)], [F(3, 4), F(1, 4)])
    out["p-a1"] = [q(tot), q(post[0])]
    tot, post = bayes(P(.3, .7), P(.8, .2))
    out["p-a2"] = [q(tot), q(post[0])]
    out["p-a3"] = [q(bayes(P(.2, .8), P(.1, .7))[1][0])]

    # which pieces of information pin the answer down? Look for two worlds that agree on them and
    # disagree on the posterior.
    seen = {}
    for i in range(1, 20):
        for j in range(1, 20):
            pf, fa = F(i, 20), F(j, 20)
            flag = pf * F(95, 100) + (1 - pf) * fa
            ans = pf * F(95, 100) / flag
            for name, info in (("A", (pf, fa)), ("B", (pf, flag)), ("C", (fa,)), ("D", (pf * F(95, 100), flag))):
                seen.setdefault((name, info), set()).add(ans)
    out["p-a4"] = letters(*[all(len(v) == 1 for (n, _), v in seen.items() if n == name) for name in "ABCD"])
    o = F(1, 4) * 6
    out["p-a5"] = [q(o), q(o / (1 + o))]
    out["p-b1"] = [q(bayes(P(.4, .6), [F("0.5") * F("0.3"), F("0.1") * F("0.2")])[1][0])]
    s = sp.symbols("s")
    out["p-b2"] = [sp.solve(sp.Eq(R(45, 1000) / (R(45, 1000) + R(95, 100) * (1 - s)), R(1, 2)), s)[0]]
    _, c = bayes(P(.1, .9), [F(1), F(1, 8)])
    out["p-b3"] = [q(c[0]), q(c[0] + c[1] / 2)]
    grid = [F(i, 50) for i in range(1, 50)]
    ppv = [p * F(9, 10) / (p * F(9, 10) + (1 - p) * F(1, 10)) for p in grid]
    npv = [(1 - p) * F(9, 10) / ((1 - p) * F(9, 10) + p * F(1, 10)) for p in grid]
    pos = [p * F(9, 10) + (1 - p) * F(1, 10) for p in grid]
    up = lambda v: all(x < y for x, y in zip(v, v[1:]))
    out["p-b4"] = letters(up(ppv), up([-x for x in npv]), False, up(pos))
    _, post = bayes(P(.7, .3), P(.2, .6))
    pick = max((0, 1), key=lambda i: post[i])
    out["p-b5"] = [pick + 1, q(1 - post[pick])]
    # both hosts, by listing prize and door
    know = win = lucky = lwin = F(0)
    for prize in (1, 2, 3):
        doors = [d for d in (2, 3) if d != prize]
        for d in doors:
            w = F(1, 3) / len(doors)
            know += w
            win += w * (prize != 1)
        for d in (2, 3):
            if d != prize:
                lucky += F(1, 6)
                lwin += F(1, 6) * (prize != 1)
    out["p-c1"] = [q(win / know), q(lwin / lucky)]
    draws = [(hidden, bag[i], bag[1 - i]) for hidden in "WB" for bag in [(hidden, "W")] for i in (0, 1)]
    white = [d for d in draws if d[1] == "W"]
    out["p-c2"] = [R(sum(d[2] == "W" for d in white), len(white))]
    out["p-c3"] = [q(sum(math.prod(F(1, 10) if f else F(9, 10) for f in fl)
                         for fl in product((0, 1), repeat=3) if sum(fl) % 2 == 0))]
    bad = lambda n: bayes(P(.1, .9), [F("0.8") ** n, F("0.98") ** n])[1][0]
    n = 0
    while bad(n) >= F(1, 100):
        n += 1
    out["p-c4"] = [q(bad(3)), n]
    return out


# ---- code -------------------------------------------------------------------------------------

def run(src):
    "what a snippet prints, line by line"
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(compile(src, "<snippet>", "exec"), {"__name__": "__main__"})
    return buf.getvalue().rstrip("\n").split("\n")


def shown(path):
    """The code a content module or page shows, by problem id or by constant name. Reading it from the
    page is the point: what gets run here is exactly what the reader is asked about."""
    t = (ROOT / path).read_text(encoding="utf-8")
    un = lambda s: s.replace("\\`", "`").replace("\\\\", "\\")
    ids = [(m.start(), m[1]) for m in re.finditer(r'\bid:\s*"([^"]+)"', t)]
    out = {max(i for i in ids if i[0] < m.start())[1]: un(m[1]) for m in re.finditer(r"\bcode:\s*`([^`]*)`", t)}
    out.update({m[1]: un(m[2]) for m in re.finditer(r"const (\w+) = `([^`]*)`", t)})
    return out


def ints(lines):
    "every number printed, in order"
    return [sp.Integer(v) if re.fullmatch(r"-?\d+", v) else R(v) for v in re.findall(r"-?\d+(?:\.\d+)?", " ".join(lines))]


def calls(src, name):
    "how many times a function called `name` starts while the snippet runs"
    n = 0

    def tick(frame, event, arg):
        nonlocal n
        n += event == "call" and frame.f_code.co_name == name
    with contextlib.redirect_stdout(io.StringIO()):
        sys.setprofile(tick)
        try:
            exec(compile(src, "<snippet>", "exec"), {"__name__": "__main__"})
        finally:
            sys.setprofile(None)
    return n


def pick(lines, *choices):
    "the letter of the choice that matches what was printed"
    got = " ".join(lines).split()
    return letters(*[c.split() == got for c in choices])


ALG = "src/app/learn/programming-and-algorithms/"


def tree(s):
    """A tree as the pages write it, "8(3(1,6),10(,14))", as (value, left, right) with None for nothing.
    Same rules as parseTree in src/components/drawings.tsx, so this reads what the reader sees."""
    i = 0

    def node():
        nonlocal i
        v = ""
        while i < len(s) and s[i] not in "(),":
            v += s[i]
            i += 1
        v, left, right = v.strip(), None, None
        if not v:
            return None
        if i < len(s) and s[i] == "(":
            i += 1
            left = node()
            if s[i] == ",":
                i += 1
                right = node()
            i += 1
        return (v, left, right)
    return node()


def graph(s):
    """The edges of a graph as the pages write it, "A-B B-C:4 C>D:2": a dict from each node, in order of
    first appearance, to {neighbour: weight}. An edge without a weight counts 1. "-" goes both ways."""
    g = {}
    for e in s.split():
        u, way, v, w = re.fullmatch(r"([^->:@]+)([->])([^->:@]+)(?::([^@]+))?(?:@[\d.]+)?", e).groups()
        g.setdefault(u, {})[v] = int(w or 1)
        g.setdefault(v, {})
        if way == "-":
            g[v][u] = int(w or 1)
    return g


def works(src, setup="", test=""):
    "does this run without raising?"
    try:
        run(setup + "\n" + src + "\n" + test)
        return True
    except Exception:                                       # noqa: BLE001 — raising is the answer
        return False


def alias():
    c, w = shown("src/content/algorithms/names.tsx"), shown(ALG + "page.tsx")
    out = {f"a-w{i}": ints(run(w[f"w{i}"])) for i in (1, 2, 4)}
    out["a-w3"] = [sp.Integer(int(float(v))) for v in " ".join(run(w["w3"])).split()]
    for k in ("a1", "a3", "a5", "b1", "b2", "b3", "b5", "c1", "c2", "c3", "c4"):
        out[f"a-{k}"] = ints(run(c[f"a-{k}"]))
    out["a-a2"] = letters(*[hasattr(type(v), "__setitem__") for v in ([1], (1,), {1: 1}, "s")])
    out["a-a4"] = pick(run(c["a-a4"]), "True True True", "True False True", "False False True", "True False False")
    free = lambda line: run(f"a = [1, 2, 3]\n{line}\na.append(4)\nprint(len(b))") == ["3"]
    out["a-b4"] = letters(free("b = a[:]"), free("b = list(a)"), free("b = a"), free("b = a.copy()"))
    return out


def lists():
    c, w = shown("src/content/algorithms/collections.tsx"), shown(ALG + "lists-sets-and-dictionaries/page.tsx")
    out = {f"l-w{i}": ints(run(w[f"w{i}"])) for i in range(1, 5)}
    for k in ("a1", "a3", "a4", "a5", "b1", "b2", "b3", "b4", "c1", "c2", "c3", "c4"):
        out[f"l-{k}"] = ints(run(c[f"l-{k}"]))
    same = lambda line: run(f"a = [1, 2]\n{line}\nprint(a)") == ["[1, 2, 3, 4]"]
    out["l-a2"] = letters(*map(same, ("a.extend([3, 4])", "a.append([3, 4])", "a += [3, 4]", "a.insert(2, [3, 4])")))
    v = [3, 1, 2, 9]
    out["l-b5"] = letters([2, 1].sort() is None, bool(sorted(v)) and v == [3, 1, 2, 9], v[3] in v[1:3], isinstance({}, set))
    return out


def scope():
    c, w = shown("src/content/algorithms/scope.tsx"), shown(ALG + "scope-and-closures/page.tsx")
    out = {f"s-w{i}": ints(run(w[f"w{i}"])) for i in range(1, 5)}
    for k in ("a1", "a2", "a4", "a5", "b1", "b2", "b3", "b4", "c1", "c2", "c3", "c4"):
        out[f"s-{k}"] = ints(run(c[f"s-{k}"]))
    fs = ("def f():\n    print(x)\n    x = 2", "def f():\n    print(x)", "def f():\n    global x\n    x += 1", "def f():\n    x += 1")
    out["s-a3"] = letters(*[not works(f, "x = 1", "f()") for f in fs])
    mk = "def o():\n    v = []\n    def i(x):\n        v.append(x)\n        return len(v)\n    return i\n"
    out["s-b5"] = letters(works("o()(1)", mk), run(mk + "a, b = o(), o()\na(1)\nprint(a(1), b(1))") == ["2 1"],
                          not works("o()(1)", mk), works("o()(1)", mk))
    return out


def recur():
    c, w = shown("src/content/algorithms/recursion.tsx"), shown(ALG + "reading-recursion/page.tsx")
    n = lambda s, f: ints(run(s)) + [calls(s, f)]
    out = {"r-w1": n(w["w1"], "f"), "r-w2": ints(run(w["w2"])), "r-w3": n(w["w3"], "f"), "r-w4": ints(run(w["w4"]))}
    for k in ("a1", "b3", "c1", "c2", "c3", "c4"):
        out[f"r-{k}"] = ints(run(c[f"r-{k}"]))
    for k, f in (("a2", "f"), ("a4", "g"), ("a5", "pw"), ("b1", "f"), ("b2", "m"), ("b4", "h")):
        out[f"r-{k}"] = n(c[f"r-{k}"], f)
    out["r-a3"] = pick(run(c["r-a3"]), "3 2 1", "3 2 1 1 2 3", "3 3 2 2 1 1", "1 2 3 3 2 1")
    # f(n) = f(n-1) + f(n-2): calls, deepest stack, and whether two siblings are ever open together
    tot, deep, sib = {}, {}, False
    for m in range(4, 19):
        open_, tot[m], deep[m] = [], 0, 0

        def f(k):
            nonlocal sib
            open_.append(k)
            tot[m] += 1
            deep[m] = max(deep[m], len(open_))
            sib |= any(x - 1 in open_ and x - 2 in open_ and open_.index(x - 2) != open_.index(x - 1) + 1
                       for x in open_[-3:])
            v = 1 if k <= 1 else f(k - 1) + f(k - 2)
            open_.pop()
            return v
        f(m)
    out["r-b5"] = letters(all(tot[m + 2] >= 2 * tot[m] for m in range(4, 17)), all(deep[m] <= m for m in deep), True, sib)
    return out


def growth():
    c, w = shown("src/content/algorithms/growth.tsx"), shown(ALG + "growth-rates-and-recurrences/page.tsx")
    out = {"g-w1": ints(run(w["w1"])), "g-w3": ints(run(w["w3"]))}

    def T(n, a, b, own, base=1):
        return base if n <= 1 else a * T(n // b, a, b, own, base) + own(n)
    out["g-w2"] = [T(8, 2, 2, lambda n: n)]
    k = 1
    while (2 ** k) ** 2 <= 100 * 2 ** k * k:
        k += 1
    out["g-w4"] = [2 ** k]
    x = sp.symbols("x", positive=True)
    fs = [x * sp.log(x), x ** R(3, 2), x * sp.log(x) ** 2, 100 * x]
    out["g-a1"] = letters(*[all(g is f or sp.limit(g / f, x, sp.oo) == 0 for g in fs) for f in fs])
    for i in ("a2", "a5", "b3", "c3", "c4"):
        out[f"g-{i}"] = ints(run(c[f"g-{i}"]))
    p = 3 * x ** 2 + 5 * x * sp.log(x) + 7
    lim = lambda g: sp.limit(p / g, x, sp.oo)
    out["g-a3"] = letters(lim(x ** 2) != sp.oo, lim(x ** 3) != sp.oo, 0 < lim(x ** 2) < sp.oo, lim(x * sp.log(x)) != sp.oo)

    def shape(f):
        """which of 1, log n, n, n log n, n^1.5, n^2 a growing count follows: the ratio count/shape
        settles down only for the right one"""
        ns = [2 ** j for j in range(12, 19, 2)]
        cand = {"1": lambda n: 1, "log": lambda n: math.log2(n), "n": lambda n: n, "nlog": lambda n: n * math.log2(n),
                "n1.5": lambda n: n ** 1.5, "n2": lambda n: n * n}
        drift = {k: abs(math.log((f(ns[-1]) / g(ns[-1])) / (f(ns[0]) / g(ns[0])))) for k, g in cand.items()}
        return min(drift, key=drift.get)
    s = shape(lambda n: T(n, 1, 2, lambda n: 1))
    out["g-a4"] = letters(s == "1", s == "log", s == "n", s == "nlog")
    big = [T(2 ** j, 3, 2, lambda n: n) for j in (30, 31)]
    out["g-b1"] = [sp.Float(math.log2(big[1] / big[0]), 12)]
    S = Tn = 0
    for i in range(1, 101):
        S += i
    for i in range(10):
        Tn = 2 * Tn + 1
    out["g-b2"] = [S, Tn]
    out["g-b4"] = letters(shape(lambda n: T(n, 2, 2, lambda n: n)) == "nlog", shape(lambda n: T(n, 1, 2, lambda n: n)) == "nlog",
                          shape(lambda n: T(n, 2, 2, lambda n: 1)) == "nlog", shape(lambda n: n * math.log2(n) + n) == "nlog")
    out["g-b5"] = [2 * (5000 // 1000) ** 2, 2 * (2000 // 1000) ** 3]
    s = shape(lambda n: sum(-(-n // i) for i in range(1, n + 1)))
    out["g-c1"] = letters(s == "n", s == "nlog", s == "n1.5", s == "n2")
    out["g-c2"] = [T(16, 4, 2, lambda n: n * n)]
    return out


CASES = {"npick": counting, "shares": shares, "events": events, "posterior": posterior,
         "alias": alias, "lists": lists, "scope": scope, "recur": recur, "growth": growth}
MODULES = {
    "npick": "src/content/math/counting.tsx",
    "shares": "src/content/math/shares.tsx",
    "events": "src/content/math/events.tsx",
    "posterior": "src/content/math/bayes.tsx",
    "alias": "src/content/algorithms/names.tsx",
    "lists": "src/content/algorithms/collections.tsx",
    "scope": "src/content/algorithms/scope.tsx",
    "recur": "src/content/algorithms/recursion.tsx",
    "growth": "src/content/algorithms/growth.tsx",
}
