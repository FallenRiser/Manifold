"""Evaluate the relational algebra and tuple calculus that the database pages show, from the very strings on the page.

The pages write an expression as text, <Alg>{"π[name](σ[stars > 3](Cook ⋈ Makes))"}</Alg>, and the component only turns the square
brackets into subscripts. So what is parsed here is what the reader sees.

    algebra   σ[condition](E)  π[a, b](E)  ρ[X](E)  γ[a; count(b)→n](E)
              E × F   E ⋈ F   E ⋈[condition] F   E ⟕ F   E ⟖ F   E ⟗ F   E ∪ F   E ∩ F   E − F   E ÷ F      (left to right)
    calculus  { c.name | c ∈ Cook ∧ ∃m ∈ Makes (m.cook = c.cook ∧ m.stars > 3) }     with ¬ ∧ ∨ ⇒ ∃ ∀ and = ≠ < ≤ > ≥

A relation is (columns, set of rows), and a column is (table, name), so that both Cook.town and town can be asked for. A
comparison with NULL (None) is not true, which is all that a selection needs.
"""
import html
import re
from itertools import product

OPS = {"=": lambda a, b: a == b, "≠": lambda a, b: a != b, "<": lambda a, b: a < b, "≤": lambda a, b: a <= b, ">": lambda a, b: a > b, "≥": lambda a, b: a >= b}
TOKEN = re.compile(r"\s*(\d+(?:\.\d+)?|'[^']*'|[A-Za-z_]\w*(?:\.\w+)?|→|[^\s\w])")


def tokens(s):
    out, i = [], 0
    s = s.strip()
    while i < len(s):
        m = TOKEN.match(s, i)
        out.append(m[1])
        i = m.end()
    return out


class Reader:
    def __init__(self, text):
        self.t, self.i = tokens(text), 0

    def peek(self):
        return self.t[self.i] if self.i < len(self.t) else None

    def take(self, want=None):
        v = self.peek()
        if want is not None and v != want:
            raise SyntaxError(f"wanted {want!r}, found {v!r} at {' '.join(self.t[self.i:self.i + 6])}")
        self.i += 1
        return v


def value(tok, look):
    if tok[0] == "'":
        return tok[1:-1]
    if re.fullmatch(r"\d+", tok):
        return int(tok)
    if re.fullmatch(r"\d+\.\d+", tok):
        return float(tok)
    return look(tok)


def compare(a, op, b):
    return a is not None and b is not None and OPS[op](a, b)


# ---- algebra ------------------------------------------------------------------------------------

def find(cols, name):
    tab, _, col = name.rpartition(".")
    hits = [i for i, (t, c) in enumerate(cols) if c == col and (not tab or t == tab)]
    if len(hits) != 1:
        raise NameError(f"{name} fits {len(hits)} columns of {cols}")
    return hits[0]


def condition(text):
    "a condition as a function of (columns, row); and binds tighter than or"
    r = Reader(text)

    def one():
        if r.peek() == "(":
            r.take()
            f = either()
            r.take(")")
            return f
        if r.peek() == "not":
            r.take()
            f = one()
            return lambda c, v: not f(c, v)
        a, op, b = r.take(), r.take(), r.take()
        return lambda c, v: compare(value(a, lambda n: v[find(c, n)]), op, value(b, lambda n: v[find(c, n)]))

    def both():
        fs = [one()]
        while r.peek() == "and":
            r.take()
            fs.append(one())
        return lambda c, v: all(f(c, v) for f in fs)

    def either():
        fs = [both()]
        while r.peek() == "or":
            r.take()
            fs.append(both())
        return lambda c, v: any(f(c, v) for f in fs)
    f = either()
    assert r.peek() is None, text
    return f


def project(rel, names):
    cols, rows = rel
    at = [find(cols, n) for n in names]
    return [cols[i] for i in at], {tuple(v[i] for i in at) for v in rows}


def times(a, b):
    return a[0] + b[0], {v + w for v in a[1] for w in b[1]}


def natural(a, b, keep=""):
    "keep: L and R for the rows without a partner"
    names = [c for _, c in b[0]]
    same = [c for _, c in a[0] if c in names]
    ia, ib = [find(a[0], c) for c in same], [find(b[0], c) for c in same]
    rest = [i for i, (_, c) in enumerate(b[0]) if c not in same]
    out, la, lb = set(), set(), set()
    for v in a[1]:
        for w in b[1]:
            if all(compare(v[i], "=", w[j]) for i, j in zip(ia, ib)):
                out.add(v + tuple(w[i] for i in rest))
                la.add(v)
                lb.add(w)
    if "L" in keep:
        out |= {v + (None,) * len(rest) for v in a[1] - la}
    if "R" in keep:
        back = {i: j for i, j in zip(ia, ib)}
        out |= {tuple(w[back[i]] if i in back else None for i in range(len(a[0]))) + tuple(w[i] for i in rest) for w in b[1] - lb}
    return a[0] + [b[0][i] for i in rest], out


def divide(a, b):
    "the X values that appear in a with every row of b, straight from the definition"
    want = [c for _, c in b[0]]
    left = [c for c in a[0] if c[1] not in want]
    X = project(a, [c[1] for c in left])
    pairs = project(a, [c[1] for c in left] + want)[1]
    return X[0], {v for v in X[1] if all(v + w for w in b[1]) and all(v + w in pairs for w in b[1])}


def group(rel, spec):
    by, _, aggs = spec.partition(";")
    by = [v.strip() for v in by.split(",") if v.strip()]
    cols, rows = rel
    fs = []
    for a in aggs.split(","):
        m = re.fullmatch(r"\s*(count|sum|min|max|avg)\((\S+)\)→(\w+)\s*", a)
        fs.append((m[1], find(cols, m[2]), m[3]))
    at = [find(cols, n) for n in by]
    groups = {}
    for v in rows:
        groups.setdefault(tuple(v[i] for i in at), []).append(v)
    calc = {"count": len, "sum": sum, "min": min, "max": max, "avg": lambda v: sum(v) / len(v)}
    out = {g + tuple(calc[f]([v[i] for v in vs if v[i] is not None]) for f, i, _ in fs) for g, vs in groups.items()}
    return [cols[i] for i in at] + [("", n) for _, _, n in fs], out


def algebra(text, tabs):
    "tabs: {name: (columns, rows)} as math_cases.tables gives them"
    text = html.unescape(text)
    base = {k: ([(k, c) for c in cols], {tuple(v) for v in rows}) for k, (cols, rows) in tabs.items()}
    s, i = text.replace(" ", " "), 0

    def skip():
        nonlocal i
        while i < len(s) and s[i].isspace():
            i += 1

    def bracket():
        "the text of a [ ... ] that starts here, if one does"
        nonlocal i
        if i < len(s) and s[i] == "[":
            j = s.index("]", i)
            out, i = s[i + 1:j], j + 1
            return out
        return None

    def unit():
        nonlocal i
        skip()
        if s[i] == "(":
            i += 1
            e = expr()
            skip()
            assert s[i] == ")", s[i:]
            i += 1
            return e
        if s[i] in "σπργ":
            op = s[i]
            i += 1
            arg = bracket()
            skip()
            assert s[i] == "(", s[i:]
            e = unit()
            if op == "σ":
                f = condition(arg)
                return e[0], {v for v in e[1] if f(e[0], v)}
            if op == "π":
                return project(e, [v.strip() for v in arg.split(",")])
            if op == "ρ":
                return [(arg.strip(), c) for _, c in e[0]], e[1]
            return group(e, arg)
        m = re.compile(r"\w+").match(s, i)
        i = m.end()
        return base[m[0]]

    def expr():
        nonlocal i
        e = unit()
        while True:
            skip()
            if i >= len(s) or s[i] not in "×⋈⟕⟖⟗∪∩−÷":
                return e
            op = s[i]
            i += 1
            arg = bracket()
            f = unit()
            if op == "×":
                e = times(e, f)
            elif op == "⋈" and arg:
                c, p = condition(arg), times(e, f)
                e = p[0], {v for v in p[1] if c(p[0], v)}
            elif op in "⋈⟕⟖⟗":
                e = natural(e, f, {"⋈": "", "⟕": "L", "⟖": "R", "⟗": "LR"}[op])
            elif op == "÷":
                e = divide(e, f)
            else:
                if len(e[0]) != len(f[0]):
                    raise TypeError(f"{op} needs the same columns: {e[0]} and {f[0]}")
                e = e[0], {"∪": e[1] | f[1], "∩": e[1] & f[1], "−": e[1] - f[1]}[op]
    e = expr()
    assert i == len(s), s[i:]
    return e


# ---- tuple calculus -----------------------------------------------------------------------------

def calculus(text, tabs):
    "the set of rows that { head | formula } describes. Variables without a quantifier range over the table of their own ∈."
    text = html.unescape(text)
    data = {k: [dict(zip(cols, v)) for v in rows] for k, (cols, rows) in tabs.items()}
    m = re.fullmatch(r"\s*\{(.*?)\|(.*)\}\s*", text, re.S)
    heads, r = [h.strip() for h in m[1].split(",")], Reader(m[2])
    ranges = {}

    def term(tok, env):
        def look(n):
            v, _, a = n.partition(".")
            return env[v][a] if a else env[v]
        return value(tok, look)

    def formula(top=False):
        f = disj(top)
        if r.peek() == "⇒":
            r.take()
            g = formula()
            return lambda e: not f(e) or g(e)
        return f

    def chain(part, sign, pick, top):
        fs = [part(top)]
        while r.peek() == sign:
            r.take()
            fs.append(part(top))
        return fs[0] if len(fs) == 1 else lambda e: pick(f(e) for f in fs)

    disj = lambda top: chain(conj, "∨", any, top)
    conj = lambda top: chain(unary, "∧", all, top)

    def unary(top):
        t = r.peek()
        if t == "¬":
            r.take()
            f = unary(False)
            return lambda e: not f(e)
        if t in ("∃", "∀"):
            r.take()
            v = r.take()
            r.take("∈")
            rows = data[r.take()]
            r.take("(")
            f = formula()
            r.take(")")
            how = any if t == "∃" else all
            return lambda e: how(f({**e, v: row}) for row in rows)
        if t == "(":
            r.take()
            f = formula(top)
            r.take(")")
            return f
        a, op = r.take(), r.take()
        if op == "∈":
            tab = r.take()
            if top:
                ranges[a] = tab
            return lambda e: e[a] in data[tab]
        b = r.take()
        return lambda e: compare(term(a, e), op, term(b, e))
    f = formula(True)
    assert r.peek() is None, (text, r.t[r.i:])
    names, out = list(ranges), set()
    for rows in product(*(data[ranges[n]] for n in names)):
        env = dict(zip(names, rows))
        if f(env):
            out.add(tuple(x for h in heads for x in (env[h].values() if "." not in h else [term(h, env)])))
    return out
