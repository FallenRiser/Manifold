"""Answers for /learn/databases/nested-queries. Every query is read from the page and run in SQLite on the tables drawn beside it. ANY
and ALL, which SQLite doesn't have, are worked out in Python with three-valued logic."""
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
PAGE, SET = "src/app/learn/databases/nested-queries/page.tsx", "src/content/databases/sqlNested.tsx"
rnd = random.Random(12)


def longor(vals):
    return True if True in vals else None if None in vals else False


def longand(vals):
    return False if False in vals else None if None in vals else True


OP = {">": lambda a, b: None if None in (a, b) else a > b, "<>": lambda a, b: None if None in (a, b) else a != b, "=": lambda a, b: None if None in (a, b) else a == b}
many = lambda how, op, x, ys: {"ANY": longor, "ALL": longand}[how]([OP[op](x, y) for y in ys])


def compute():
    out = {}
    code, text = mc.shown(SET), mc.shown(PAGE)
    K = mc.kitchen()
    out["s-w1"] = sizes(K, text["W1"])
    out["s-w2"] = sizes(mc.tables(PAGE, 'verify="0, 3"'), text["W2"])
    middle = """SELECT d.title FROM Dish d WHERE d.title <> 'tart' AND NOT EXISTS (SELECT * FROM Makes m WHERE m.cook = %d AND m.dish = d.dish)"""
    out["s-w3"] = [*sizes(K, middle % 2), *sizes(K, middle % 4), *sizes(K, text["W3"])]
    got = play(K, text["W4"])
    out["s-w4"] = [N(got[0][0][0]), N(len(got[1]))]
    assert len(got[0]) == 1 and first(K, "SELECT AVG(price) FROM Dish") == [sp.Rational(13, 2)]
    # the four queries of the lab, as they are written there
    src = (mc.ROOT / "src/components/labs/InnerQueryLab.tsx").read_text(encoding="utf-8")
    lab = [play(K, q)[0] for q in mc.re.findall(r"sql: `([^`]*)`", src)]
    assert [sorted(r[-1] for r in v) for v in lab] == [["curry", "pasta"], ["p", "s", "s"], ["Ana", "Cem"], ["Ana"]]

    T = lambda k: mc.tables(SET, f'id: "sn-{k}"')
    for k in ("a1", "a2", "a4", "a5", "b1", "b2", "b4", "b6", "c1"):
        out[f"sn-{k}"] = sizes(T(k), code[f"sn-{k}"])
    out["sn-b5"] = first(T("b5"), code["sn-b5"])

    trials = [(rnd.randint(1, 4), [rnd.randint(1, 4) for _ in range(rnd.randint(1, 4))]) for _ in range(400)]
    isin = lambda x, ys: bool(play({"T": (["y"], [[y] for y in ys])}, f"SELECT {x} IN (SELECT y FROM T)")[0][0][0])
    out["sn-a3"] = mc.letters(all(many("ALL", ">", x, ys) == (x > max(ys)) for x, ys in trials), all(many("ANY", "=", x, ys) == isin(x, ys) for x, ys in trials[:80]),
                              all(many("ANY", "<>", x, ys) == (not isin(x, ys)) for x, ys in trials[:80]), all(many("ALL", "<>", x, ys) == (not isin(x, ys)) for x, ys in trials[:80]))

    html = (mc.ROOT / SET).read_text(encoding="utf-8")

    def options(k):
        part = html[html.index(f'id: "sn-{k}"'):]
        return [mc.html_text(q) for q in mc.re.findall(r"<code>(SELECT .*?)</code>,\n", part)[:4]]

    def right(qs, make, base, tries=80):
        ok = [True] * len(qs)
        for _ in range(tries):
            t = make()
            want = sorted(play(t, base)[0])
            ok = [o and sorted(play(t, q)[0], key=str) == sorted(want, key=str) for o, q in zip(ok, qs)]
        return ok
    shop = lambda: {"Customer": (["id"], [[i] for i in range(5)]), "Orders": (["nr", "customer"], [[i, rnd.choice([0, 1, 2, 3, None])] for i in range(rnd.randint(0, 5))])}
    qs = options("b3")
    assert len(qs) == 4
    out["sn-b3"] = mc.letters(*right(qs, shop, "SELECT c.id FROM Customer c LEFT JOIN Orders o ON o.customer = c.id GROUP BY c.id HAVING COUNT(o.nr) = 0"))
    t = T("b7")
    xs, ys = [r[0] for r in t["R"][1]], [r[0] for r in t["S"][1]]
    out["sn-b7"] = [N(sum(many(h, ">", x, ys) is True for x in xs)) for h in ("ALL", "ANY")]
    assert "ALL" in code["sn-b7"].split(";")[0] and "ANY" in code["sn-b7"].split(";")[1]
    e = {"S": (["y"], [])}
    out["sn-b8"] = mc.letters(many("ALL", ">", 5, []) is True, many("ANY", ">", 5, []) is True, bool(play(e, "SELECT EXISTS (SELECT y FROM S)")[0][0][0]), bool(play(e, "SELECT 5 NOT IN (SELECT y FROM S)")[0][0][0]))
    assert play(e, "SELECT 5 > (SELECT MAX(y) FROM S)") == [[(None,)]]

    out["sn-c2"] = [*sizes(T("c2"), code["sn-c2"]), *first(T("c2"), "SELECT AVG(t) FROM (SELECT SUM(amount) AS t FROM Sale GROUP BY shop)")]
    school = lambda: {"Student": (["id"], [[i] for i in range(5)]), "Result": (["student", "exam", "mark"], [[rnd.randint(0, 3), i, rnd.randint(1, 9)] for i in range(rnd.randint(0, 5))])}
    qs = options("c3")
    assert len(qs) == 4
    out["sn-c3"] = mc.letters(*right(qs, school, "SELECT id FROM Student EXCEPT SELECT student FROM Result WHERE mark < 5"))
    out["sn-c4"] = sizes({"T": (["x"], [[v] for v in rnd.sample(range(100), 12)])}, code["sn-c4"])
    return out
