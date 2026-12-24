"""Answers for /learn/databases/keys-and-null. Rows and SQL are read out of the page, keys are found by trying every set of columns,
and everything about constraints is done by a real SQLite database."""
import re
import sqlite3
from itertools import combinations, product

import sympy as sp

import math_cases as mc

N = sp.Integer
PAGE, SET = "src/app/learn/databases/keys-and-null/page.tsx", "src/content/databases/keys.tsx"


def rows_of(path, start):
    "the RowTables that follow a marker, up to the next problem or example: {name: rows}"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start):]
    part = part[:min([m.start() for m in re.finditer(r"\n    id: |<Worked", part)][:1] or [len(part)])]
    out = {}
    for m in re.finditer(r'<RowTable (?:name="(\w+)" )?cols="[^"]*" rows=(?:"([^"]*)"|\{(\w+)\})', part):
        out[m[1]] = mc.rowtable(m[2] or re.search(rf'const {m[3]} = "([^"]*)"', t)[1])
    return out


def supers(rows):
    n = len(rows[0])
    return [c for k in range(1, n + 1) for c in combinations(range(n), k) if len({tuple(r[i] for i in c) for r in rows}) == len(rows)]


def minimal(sets):
    return [s for s in sets if not any(set(o) < set(s) for o in sets)]


def count(columns, keys):
    return N(sum(any(set(k) <= set(s) for k in keys) for n in range(len(columns) + 1) for s in combinations(columns, n)))


class Db:
    def __init__(self, script=""):
        self.c = sqlite3.connect(":memory:", isolation_level=None)
        self.c.execute("PRAGMA foreign_keys = ON")
        self.c.executescript(script)

    def do(self, text):
        "how many of the statements were accepted"
        ok = 0
        for s in filter(str.strip, text.split(";")):
            try:
                self.c.execute(s)
                ok += 1
            except sqlite3.IntegrityError:
                pass
        return ok

    def fill(self, table, rows):
        self.c.executemany(f"INSERT INTO {table} VALUES ({', '.join('?' * len(rows[0]))})", rows)

    def one(self, q):
        return N(self.c.execute(q).fetchone()[0])


def chain(t, first, second):
    d = Db(f"""CREATE TABLE Customer (id INTEGER PRIMARY KEY);
        CREATE TABLE Orders (number INTEGER PRIMARY KEY, customer INTEGER REFERENCES Customer(id) ON DELETE {first});
        CREATE TABLE Line (id INTEGER PRIMARY KEY, ord INTEGER REFERENCES Orders(number) ON DELETE {second});""")
    for k in ("Customer", "Orders", "Line"):
        d.fill(k, t[k])
    size = lambda: sum(d.one(f"SELECT COUNT(*) FROM {k}") for k in t)
    was = size()
    d.do("DELETE FROM Customer WHERE id = 1")
    return was - size()


def compute():
    out = {}
    rows = rows_of(PAGE, 'verify="1, 2"')[None]
    ok = minimal(supers(rows))
    out["k-w1"] = [N(sum(len(s) == 1 for s in ok)), N(sum(len(s) == 2 for s in ok))]
    assert (1, 2) in supers(rows[:4]) and (1, 2) not in supers(rows)
    out["k-w2"] = [count("ABCDE", ["A"]), count("ABCDE", ["A", "BC"])]
    t = rows_of(PAGE, 'verify="6, 0"')
    assert set(t) == {"Customer", "Orders", "Line"}
    out["k-w3"] = [chain(t, "CASCADE", "CASCADE"), chain(t, "CASCADE", "RESTRICT")]
    d = Db("CREATE TABLE T (size INTEGER UNIQUE CHECK (size > 10))")
    tries = "; ".join(f"INSERT INTO T VALUES ({v})" for v in (5, 12, "NULL", 12, "NULL", 20))
    out["k-w4"] = [N(d.do(tries))]
    assert Db("CREATE TABLE T (size INTEGER NOT NULL UNIQUE CHECK (size > 10))").do(tries) == 2
    seat = rows_of(PAGE, "What makes a key")["Seat"]
    assert (0, 1, 2) in minimal(supers(seat))
    # the lab, with its opening rows, against SQLite for all nine settings
    lab = {"Customer": [[1], [2], [3]], "Orders": [[10, 1], [11, 1], [12, 2]], "Line": [[1, 10], [2, 10], [3, 12]]}
    want = {("RESTRICT", b): 0 for b in ("RESTRICT", "CASCADE", "SET NULL")} | {("SET NULL", b): 1 for b in ("RESTRICT", "CASCADE", "SET NULL")}
    want |= {("CASCADE", "RESTRICT"): 0, ("CASCADE", "CASCADE"): 5, ("CASCADE", "SET NULL"): 3}
    for (a, b), n in want.items():
        assert chain(lab, a, b) == n, (a, b)

    rows = rows_of(SET, 'id: "ke-a1"')[None]
    out["ke-a1"] = mc.letters(*[(i,) in supers(rows) for i in range(4)])
    out["ke-a2"] = [count("ABCD", ["A"]), count("ABCD", ["AB"])]
    base = """CREATE TABLE Customer (id INTEGER PRIMARY KEY);
        CREATE TABLE Orders (number INTEGER PRIMARY KEY, customer INTEGER REFERENCES Customer(id) ON DELETE %s);"""
    d = Db(base % "RESTRICT" + "INSERT INTO Customer VALUES (1), (2), (5);")
    out["ke-a3"] = mc.letters(*[d.do(f"INSERT INTO Orders(customer) VALUES {v}") for v in ("(2)", "(3)", "(NULL)", "(5), (5)")])
    t = rows_of(SET, 'id: "ke-a4"')
    d = Db(base % "SET NULL")
    d.fill("Customer", t["Customer"]), d.fill("Orders", t["Orders"])
    d.do("DELETE FROM Customer WHERE id = 1")
    out["ke-a4"] = [d.one("SELECT COUNT(*) FROM Orders"), d.one("SELECT COUNT(*) FROM Orders WHERE customer IS NULL")]
    d = Db("""CREATE TABLE C (id INTEGER PRIMARY KEY); CREATE TABLE O (n INTEGER PRIMARY KEY, c INTEGER REFERENCES C(id), day TEXT);
        CREATE TABLE L (id INTEGER PRIMARY KEY, o INTEGER REFERENCES O(n)); INSERT INTO C VALUES (1), (2); INSERT INTO O VALUES (10, 1, 'mon'); INSERT INTO L VALUES (1, 10);""")
    out["ke-a5"] = mc.letters(not d.do("INSERT INTO O VALUES (12, 7, 'mon')"), not d.do("DELETE FROM O WHERE n = 10"), not d.do("UPDATE O SET c = 7"), not d.do("UPDATE O SET day = 'tue'"))

    d = Db("CREATE TABLE Team (id INTEGER PRIMARY KEY); INSERT INTO Team VALUES (1);")
    d.do(mc.shown(SET)["ke-b1"])
    out["ke-b1"] = [d.one("SELECT COUNT(*) FROM Player")]
    t = rows_of(SET, 'id: "ke-b2"')["Employee"]
    left = []
    for who in (2, 1):
        d = Db("CREATE TABLE E (id INTEGER PRIMARY KEY, boss INTEGER REFERENCES E(id) ON DELETE CASCADE)")
        d.fill("E", t)
        d.do(f"DELETE FROM E WHERE id = {who}")
        left.append(d.one("SELECT COUNT(*) FROM E"))
    out["ke-b2"] = left
    # over every table of up to 3 different rows with 3 columns of 0 and 1
    worlds = [list(w) for n in (2, 3) for w in combinations(list(product((0, 1), repeat=3)), n)]
    S = [(supers(w), minimal(supers(w))) for w in worlds]
    out["ke-b3"] = mc.letters(all(set(m) <= set(s) for s, m in S), all(any(set(c) <= set(k) for c in m) for s, m in S for k in s),
                              any(len(m) > 1 for _, m in S), all(len(c) == 1 for _, m in S for c in m))
    out["ke-b4"] = [count("ABCDEF", ["AB", "BC"])]
    # SQLite lets NULL into a text primary key by an old bug it documents; WITHOUT ROWID tables follow the standard
    null = lambda rule, tail="": bool(Db(f"CREATE TABLE Customer (id INTEGER PRIMARY KEY); CREATE TABLE T (x TEXT {rule}){tail}").do("INSERT INTO T VALUES (NULL)"))
    out["ke-b5"] = mc.letters(null("UNIQUE"), null("CHECK (x > 0)"), null("PRIMARY KEY", " WITHOUT ROWID"), null("REFERENCES Customer(id)"))
    got = []
    for rule in ("ON UPDATE CASCADE", ""):
        d = Db(f"CREATE TABLE C (id INTEGER PRIMARY KEY); CREATE TABLE O (n INTEGER PRIMARY KEY, c INTEGER REFERENCES C(id) {rule}); INSERT INTO C VALUES (1); INSERT INTO O VALUES (1, 1), (2, 1), (3, 1);")
        d.do("UPDATE C SET id = 9 WHERE id = 1")
        got.append(d.one("SELECT (SELECT COUNT(*) FROM C WHERE id = 9) + (SELECT COUNT(*) FROM O WHERE c = 9)"))
    out["ke-b6"] = got
    t = rows_of(SET, 'id: "ke-b7"')["Takes"]
    d = Db("""CREATE TABLE S (id INTEGER PRIMARY KEY); CREATE TABLE C (id TEXT PRIMARY KEY); INSERT INTO S VALUES (1), (2), (3); INSERT INTO C VALUES ('x'), ('y'), ('z');
        CREATE TABLE Takes (s INTEGER REFERENCES S(id) ON DELETE CASCADE, c TEXT REFERENCES C(id) ON DELETE RESTRICT, PRIMARY KEY (s, c));""")
    d.fill("Takes", t)
    got = []
    for q in ("DELETE FROM C WHERE id = 'x'", "DELETE FROM S WHERE id = 1"):
        d.do(q)
        got.append(d.one("SELECT COUNT(*) FROM Takes"))
    out["ke-b7"] = got
    ok = minimal(supers(rows_of(SET, 'id: "ke-b8"')[None]))
    out["ke-b8"] = mc.letters(*[c in ok for c in ((0, 1), (0, 2), (1, 2), (0, 1, 2))])

    def anti(n):
        "the most sets of n columns, none inside another"
        sets, best = [m for m in range(1, 2 ** n)], 0

        def go(i, chosen):
            nonlocal best
            best = max(best, len(chosen))
            for j in range(i, len(sets)):
                if len(chosen) + len(sets) - j <= best:
                    return
                if all(sets[j] & c not in (c, sets[j]) for c in chosen):
                    go(j + 1, chosen + [sets[j]])
        go(0, [])
        return N(best)
    out["ke-c1"] = [anti(4), N(max(len(list(combinations(range(5), k))) for k in range(6)))]
    # two tables that need each other
    def circle(null, when, steps):
        d = Db(f"""CREATE TABLE Dept (id INTEGER PRIMARY KEY, head INTEGER {null} REFERENCES Emp(id) {when});
            CREATE TABLE Emp (id INTEGER PRIMARY KEY, dept INTEGER NOT NULL REFERENCES Dept(id) {when});""")
        try:
            for s in steps:
                d.c.execute(s)
        except sqlite3.IntegrityError:
            pass
        if d.c.in_transaction:
            d.c.execute("ROLLBACK")
        return d.one("SELECT COUNT(*) FROM Dept WHERE head IS NOT NULL") == 1 and d.one("SELECT COUNT(*) FROM Emp") == 1
    plain = ["INSERT INTO Dept VALUES (1, 1)", "INSERT INTO Emp VALUES (1, 1)"]
    out["ke-c2"] = mc.letters(circle("", "", ["INSERT INTO Dept VALUES (1, NULL)", plain[1], "UPDATE Dept SET head = 1"]),
                              circle("NOT NULL", "DEFERRABLE INITIALLY DEFERRED", ["BEGIN", *plain, "COMMIT"]), circle("NOT NULL", "", plain), circle("NOT NULL UNIQUE", "", plain[::-1]))
    out["ke-c3"] = [count("ABCDE", ["A", "B", "CD"])]
    cells = list(product(range(3), repeat=3))
    small = next(n for n in range(2, 6) if any(minimal(supers(w)) == [(0, 1, 2)] for w in combinations(cells, n)))
    out["ke-c4"] = [N(small)]
    return out
