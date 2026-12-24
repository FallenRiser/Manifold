"""Answers for /learn/databases/sql-one-table. Every query is read from the page and run in SQLite on the rows drawn beside it."""
import random
from fractions import Fraction as F
from itertools import product

import sympy as sp

import math_cases as mc

N = sp.Integer
PAGE, SET = "src/app/learn/databases/sql-one-table/page.tsx", "src/content/databases/sqlOne.tsx"
rnd = random.Random(8)


def play(tabs, text):
    "run the statements in order, and return the rows of each one that gives rows"
    db = mc.Sql(tabs)
    db("PRAGMA case_sensitive_like = ON")                    # as in the standard
    out = []
    for q in filter(str.strip, text.split(";")):
        cur = db.c.execute(q)
        if cur.description:
            out.append(cur.fetchall())
    return out


sizes = lambda tabs, text: [N(len(r)) for r in play(tabs, text)]
num = lambda v: N(v) if isinstance(v, int) else sp.nsimplify(v, rational=True)
first = lambda tabs, text: [num(v) for v in play(tabs, text)[-1][0]]


def compute():
    out = {}
    code, text = mc.shown(SET), mc.shown(PAGE)
    rows = mc.re.search(r'const GUEST = "([^"]*)"', (mc.ROOT / PAGE).read_text(encoding="utf-8"))[1]
    G = {"Guest": (["name", "age", "town"], mc.rowtable(rows))}
    out["s-w1"] = sizes(G, text["W1"])
    out["s-w2"] = first(G, text["W2"])
    out["s-w3"] = sizes(G, text["W3"])
    out["s-w4"] = first(G, text["W4"])
    # the lab, all eight conditions, against SQLite
    P = {"Pantry": (["item", "price"], [["rice", 3], ["tea", 5], ["salt", None], ["oil", 8], ["milk", 5], ["jam", None]])}
    lab = {"price > 5": 1, "price <> 5": 2, "NOT (price > 5)": 3, "price > 5 OR price <= 5": 4, "price = NULL": 0, "price IS NULL": 2, "price NOT IN (3, 5)": 1, "price NOT IN (3, NULL)": 0}
    src = (mc.ROOT / "src/components/labs/UnknownLab.tsx").read_text(encoding="utf-8")
    for c, n in lab.items():
        assert f'sql: "{c}"' in src and sizes(P, f"SELECT * FROM Pantry WHERE {c}") == [n], c
    # 1, 1/2, 0 for true, unknown, false: min, max and 1 - a
    val = {1: "1 = 1", 0: "1 = 0", F(1, 2): "NULL = 1"}
    ask = lambda e: mc.Sql({})(f"SELECT {e}")[0][0]
    back = {1: 1, 0: 0, None: F(1, 2)}
    for a, b in product(val, repeat=2):
        assert back[ask(f"({val[a]}) AND ({val[b]})")] == min(a, b) and back[ask(f"({val[a]}) OR ({val[b]})")] == max(a, b) and back[ask(f"NOT ({val[a]})")] == 1 - a

    T = lambda k: mc.tables(SET, f'id: "so-{k}"')
    for k in ("a1", "a2", "b2", "b8"):
        out[f"so-{k}"] = sizes(T(k), code[f"so-{k}"])
    for k in ("a4", "b1", "b4", "c2"):
        out[f"so-{k}"] = first(T(k), code[f"so-{k}"])
    one = {"T": (["price"], [[None]])}
    keeps = lambda c: sizes(one, f"SELECT * FROM T WHERE {c}") == [1]
    out["so-a3"] = mc.letters(*map(keeps, ("price IS NULL", "price = NULL", "price <> 5", "NOT (price IS NOT NULL)")))
    order = "FROM WHERE GROUP HAVING SELECT DISTINCT ORDER LIMIT".split()
    before = lambda a, b: order.index(a) < order.index(b)
    some = {"T": (["x"], [[i] for i in range(5)])}
    assert play(some, "SELECT x * 2 AS d FROM T ORDER BY d DESC LIMIT 1") == [[(8,)]]
    out["so-a5"] = mc.letters(before("WHERE", "SELECT"), before("SELECT", "ORDER"), before("HAVING", "GROUP"), order[-1] == "LIMIT")
    x = {"T": (["x"], [[None]])}
    out["so-b3"] = mc.letters(*[play(x, f"SELECT {c} FROM T") == [[(None,)]] for c in ("x > 3 OR 1 = 1", "x > 3 AND 1 = 0", "NOT (x > 3)", "x = x")])

    def repeats(q):
        for _ in range(60):
            t = {"T": (["id", "x", "y"], [[i, rnd.randint(0, 1), rnd.randint(0, 1)] for i in range(6)])}
            got = play(t, q)[0]
            if len(set(got)) < len(got):
                return True
        return False
    out["so-b5"] = mc.letters(*[not repeats(q) for q in ("SELECT id FROM T", "SELECT x, y FROM T", "SELECT DISTINCT x FROM T", "SELECT id, x FROM T")])
    out["so-b6"] = [N(v) for v, in play(T("b6"), code["so-b6"])[0]]
    got = play(some, "SELECT COUNT(*), SUM(x), MAX(x) FROM T WHERE x > 1000")[0]
    out["so-b7"] = mc.letters(got[0][0] == 0, got[0][1] == 0, got[0][2] is None, len(got) == 1)

    fits = [n for n in range(51) if sizes({"T": (["x"], [[11]] * 17 + [[3]] * (50 - 17 - n) + [[None]] * n)}, "SELECT * FROM T WHERE NOT (x > 10)") == [25]]
    t = {"T": (["x"], [[11]] * 17 + [[3]] * 25 + [[None]] * fits[0])}
    assert len(fits) == 1 and len(t["T"][1]) == 50
    out["so-c1"] = sizes(t, "SELECT * FROM T WHERE x IS NULL; SELECT * FROM T WHERE x > 10 OR NOT (x > 10)")
    got = set()
    for _ in range(10):
        v = [rnd.randint(0, 9) for _ in range(5)]
        t = {"T": (["x"], [[a] for a in v + [36 - sum(v)]] + [[None]] * 4)}
        assert first(t, "SELECT AVG(x) FROM T") == [6]
        got.add(tuple(first(t, "UPDATE T SET x = 0 WHERE x IS NULL; SELECT AVG(x), COUNT(x) FROM T")))
    assert len(got) == 1
    out["so-c3"] = list(got.pop())
    grid = {"T": (["a", "b"], [[a, b] for a in (1, 2, None) for b in (1, 2, None)])}
    keep = lambda c: play(grid, f"SELECT a, b FROM T WHERE {c}")[0]
    want = keep("NOT (a = 1 OR b = 2)")
    out["so-c4"] = mc.letters(*[keep(c) == want for c in ("a <> 1 AND b <> 2", "NOT (a = 1) AND NOT (b = 2)", "(a <> 1 OR a IS NULL) AND (b <> 2 OR b IS NULL)", "NOT (a = 1) OR NOT (b = 2)")])
    return out
