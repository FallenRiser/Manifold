"""Answers for /learn/databases/joins-and-groups. Every query is read from the page and run in SQLite on the tables drawn beside it."""
import importlib.util
import pathlib
import random

import sympy as sp

import math_cases as mc

_s = importlib.util.spec_from_file_location("alg_sqlone_shared", pathlib.Path(__file__).with_name("sqlone.py"))
S = importlib.util.module_from_spec(_s)
_s.loader.exec_module(S)
play, sizes, first, num = S.play, S.sizes, S.first, S.num

N = sp.Integer
PAGE, SET = "src/app/learn/databases/joins-and-groups/page.tsx", "src/content/databases/sqlJoin.tsx"
rnd = random.Random(6)
quoted = lambda tabs: {k: ([f'"{c}"' for c in cols], rows) for k, (cols, rows) in tabs.items()}        # a column may be called order


def compute():
    out = {}
    code, text = mc.shown(SET), mc.shown(PAGE)
    K = mc.kitchen()
    t = mc.tables(PAGE, 'verify="6, 8, 10"')
    out["s-w1"] = sizes(t, "; ".join(f"SELECT * FROM A {j} JOIN B ON A.x = B.x" for j in ("", "LEFT", "FULL")))
    out["s-w2"] = sizes(mc.tables(PAGE, 'verify="1, 2"'), text["W2"])
    got = play(K, text["W3"])[0]
    out["s-w3"] = [N(len(got)), *[N(v) for v in next(r for r in got if r[0] == "Dia")[1:]]]
    out["s-w4"] = first(mc.tables(PAGE, 'verify="8, 3"'), text["W4"])
    # the callout: four cooks with the condition in ON, two in WHERE
    q = "SELECT c.name, m.stars FROM Cook c LEFT JOIN Makes m ON m.cook = c.cook"
    assert sizes(K, f"{q} AND m.stars > 4; {q} WHERE m.stars > 4") == [4, 2]
    # the lab against SQLite for all its settings
    lab = lambda k, h: play(K, f"SELECT name, COUNT(*), AVG(stars) FROM Cook JOIN Makes ON Makes.cook = Cook.cook WHERE stars > {k} GROUP BY name HAVING COUNT(*) >= {h}")[0]
    want = {(2, 2): 1, (0, 1): 3, (3, 3): 0, (3, 2): 1, (4, 1): 2, (0, 3): 1}
    assert all(len(lab(*s)) == n for s, n in want.items())

    T = lambda k: quoted(mc.tables(SET, f'id: "sj-{k}"'))
    for k in ("a1", "a4", "b1", "b2", "b3", "b6", "c4"):
        out[f"sj-{k}"] = sizes(T(k), code[f"sj-{k}"])
    got = play(T("a2"), code["sj-a2"])[0]
    out["sj-a2"] = [N(len(got)), N(max(n for _, n in got))]

    def one_value(cols):
        "does every group have a single value for each selected column?"
        t = {"T": (["id", "town", "price"], [[i, "abc"[i % 3], i % 4] for i in range(12)])}
        for c in cols:
            if "(" not in c and any(n > 1 for n, in play(t, f"SELECT COUNT(DISTINCT {c}) FROM T GROUP BY town")[0]):
                return False
        return True
    out["sj-a3"] = mc.letters(*[one_value(c) for c in (["town", "COUNT(*)"], ["id", "town"], ["MAX(price)"], ["town", "price"])])

    def same(texts, make, base, tries=60):
        ok = [True] * len(texts)
        for _ in range(tries):
            t = make()
            want = sorted(play(t, base)[0], key=str)
            ok = [o and sorted(play(t, q)[0], key=str) == want for o, q in zip(ok, texts)]
        return ok
    v = lambda: rnd.choice([1, 2, 3, None])
    ab = lambda: {"A": (["x", "a"], [[v(), i] for i in range(rnd.randint(0, 5))]), "B": (["x", "b"], [[v(), i] for i in range(rnd.randint(0, 5))])}
    pick = "SELECT A.a, B.b "
    frm = ["FROM A, B WHERE A.x = B.x", "FROM B JOIN A ON B.x = A.x", "FROM A CROSS JOIN B", "FROM A LEFT JOIN B ON A.x = B.x WHERE B.x IS NOT NULL"]
    out["sj-a5"] = mc.letters(*same([pick + f for f in frm], ab, pick + "FROM A JOIN B ON A.x = B.x"))

    out["sj-b4"] = [N(n) for n in next(r for r in play(T("b4"), code["sj-b4"])[0] if r[0] == "art")[1:]]
    t = {"T": (["g", "x"], [[None, 1], [None, 2], ["a", 3], ["a", 9], ["b", 4]])}

    def runs(q):
        import sqlite3
        try:
            return play(t, q)[0]
        except sqlite3.OperationalError:
            return None
    early = runs("SELECT g FROM T WHERE x > 2 GROUP BY g") is not None
    out["sj-b5"] = mc.letters(early, runs("SELECT g FROM T GROUP BY g HAVING SUM(x) > 5") == [("a",)], runs("SELECT g FROM T WHERE COUNT(*) > 1 GROUP BY g") is not None, len(runs("SELECT g, COUNT(*) FROM T GROUP BY g")) == 3)
    got = play(T("b7"), code["sj-b7"])
    out["sj-b7"] = [num(got[0][0][0]), num(sum(m for _, m in got[1]) / len(got[1]))]
    out["sj-b8"] = first(T("b8"), code["sj-b8"])

    P = {"P": (["id", "town"], [[i, t_] for i, t_ in enumerate("aaaabbbccd")])}
    q = "SELECT * FROM P a JOIN P b ON a.town = b.town"
    out["sj-c1"] = sizes(P, f"{q}; {q} AND a.id < b.id")
    join = lambda t_, j: sizes(t_, f"SELECT * FROM A {j} JOIN B ON A.x = B.x")[0]
    got = set()
    for a, b in ((4, 5), (2, 10), (1, 20)):                  # three ways to have 20 pairs, with the leftovers that fit
        t = {"A": (["x"], [[1]] * a + [[7]] * 5), "B": (["x"], [[1]] * b + [[8]] * 2)}
        assert (join(t, ""), join(t, "LEFT"), join(t, "RIGHT")) == (20, 25, 22)
        got.add((join(t, "FULL"), sizes(t, "SELECT * FROM A LEFT JOIN B ON A.x = B.x WHERE B.x IS NULL")[0]))
    assert len(got) == 1
    out["sj-c2"] = list(got.pop())
    src = (mc.ROOT / SET).read_text(encoding="utf-8")
    part = src[src.index('id: "sj-c3"'):]
    qs = [mc.html_text(q) for q in mc.re.findall(r"<code>(SELECT c\.id.*?)</code>", part)[:4]]
    shop = lambda: {"Customer": (["id"], [[i] for i in range(4)]), "Orders": (["id", "customer"], [[i, rnd.randint(0, 3)] for i in range(rnd.randint(0, 5))])}
    out["sj-c3"] = mc.letters(*same(qs, shop, "SELECT id FROM Customer EXCEPT SELECT customer FROM Orders"))
    return out
