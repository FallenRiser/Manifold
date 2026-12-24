"""Bayesian networks for the checkers of the four pages on uncertainty (bnet, dsep, velim, gibbs in scripts/alg_cases/).

`nets(path, start)` reads every net="..." after a marker such as `id: "by-b1"` or `n={2}`, so a checker works on the network that a
reader sees. The format is described in src/lib/bayes.ts. Nothing here is shared with that file.

A network is an ordered dict {name: (parents, table)}, where table maps a tuple of 0/1 for the parents to the exact chance of 1. Without
numbers the table is None. Every probability is a sum over all worlds, in exact fractions, and never a formula from a page."""
import random
import re
from fractions import Fraction as F
from itertools import product

import math_cases as mc


def parse(s):
    out = {}
    for part in filter(None, (x.strip() for x in s.split(";"))):
        head, _, nums = part.partition(":")
        name, _, pa = head.strip().partition("|")
        pa, nums = tuple(pa.strip()), [F(v) for v in nums.split()]
        assert not nums or len(nums) == 2 ** len(pa), (s, name)
        assert all(q in out for q in pa), ("a parent must come first", s)
        out[name.strip()] = (pa, dict(zip(product((1, 0), repeat=len(pa)), nums)) if nums else None)
    return out


def nets(path, start, stop=r"\n    id: |<Worked|<Proof"):
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    part = part[:end.start()] if end else part
    out = []
    for m in re.finditer(r'\bnet=(?:"([^"]+)"|\{(\w+)\})', part):
        here = re.search(rf'const {m[2]} = "([^"]+)"', t) or re.search(rf'const {m[2]} = "([^"]+)"', (mc.ROOT / "src/lib/roadNet.ts").read_text(encoding="utf-8"))
        out.append(parse(m[1] or here[1]))
    return out


def worlds(names):
    return [dict(zip(names, v)) for v in product((1, 0), repeat=len(names))]


def joint(net, w):
    p = F(1)
    for v, (pa, table) in net.items():
        c = table[tuple(w[q] for q in pa)]
        p *= c if w[v] else 1 - c
    return p


def P(net, want, seen=None):
    "P(want | seen), both as {name: 0 or 1}"
    seen = seen or {}
    top = bottom = F(0)
    for w in worlds(list(net)):
        if all(w[k] == v for k, v in seen.items()):
            p = joint(net, w)
            bottom += p
            top += p if all(w[k] == v for k, v in want.items()) else 0
    return top / bottom


def on(s):
    "'R ~W' as {R: 1, W: 0}"
    return {x.strip("~"): int(x[0] != "~") for x in s.split()}


def fill(net, rnd, size=97):
    "the same arrows with random tables"
    return {v: (pa, {row: F(rnd.randint(1, size - 1), size) for row in product((1, 0), repeat=len(pa))}) for v, (pa, _) in net.items()}


def independent(net, a, b, seen=(), tries=3, rnd=None):
    """Does the graph promise that a and b are independent once `seen` is known? Tried on random tables: an equation that isn't forced by
    the arrows fails on nearly every random table, and one failure is enough."""
    rnd = rnd or random.Random(5)
    for _ in range(tries):
        n = fill(net, rnd)
        table = {}
        for w in worlds(list(n)):
            key = (tuple(w[s] for s in seen), w[a], w[b])
            table[key] = table.get(key, 0) + joint(n, w)
        for z in product((1, 0), repeat=len(seen)):
            x = [[table[z, i, j] for j in (1, 0)] for i in (1, 0)]
            if x[0][0] * x[1][1] != x[0][1] * x[1][0]:
                return False
    return True


def children(net, v):
    return [c for c, (pa, _) in net.items() if v in pa]


def below(net, v):
    out = set()
    for c in children(net, v):
        out |= {c} | below(net, c)
    return out


def above(net, vs):
    out = set(vs)
    for v in vs:
        out |= above(net, net[v][0]) if net[v][0] else set()
    return out


def paths(net, a, b, seen=()):
    "[(nodes, open)] for every way from a to b that visits nothing twice, by the rule for blocked paths"
    out = []

    def go(p):
        if p[-1] == b:
            ok = True
            for x, m, y in zip(p, p[1:], p[2:]):
                if x in net[m][0] and y in net[m][0]:
                    ok &= bool(({m} | below(net, m)) & set(seen))
                else:
                    ok &= m not in seen
            out.append(("".join(p), ok))
            return
        for v in net:
            if v not in p and (v in net[p[-1]][0] or p[-1] in net[v][0]):
                go(p + [v])
    go([a])
    return out


def separated(net, a, b, seen=()):
    "by paths, and by keeping the ancestors, joining parents and dropping the arrows. The two must agree"
    one = not any(o for _, o in paths(net, a, b, seen))
    keep = above(net, {a, b} | set(seen))
    near = {v: set() for v in keep}
    for v in keep:
        fam = [v, *net[v][0]]
        for x in fam:
            near[x] |= set(fam) - {x}
    todo, done = [a], {a}
    while todo:
        for y in near[todo.pop()] - done - set(seen):
            done.add(y)
            todo.append(y)
    assert one == (b not in done), (a, b, seen)
    return one


def blanket(net, v):
    "the smallest set that makes v independent of the rest, found by trying: x is in it if x still matters when everything else is known"
    rest = [x for x in net if x != v]
    return {x for x in rest if not independent(net, v, x, [y for y in rest if y != x])}


def numbers(net, sizes=None):
    "how many free numbers the tables need. sizes gives the number of values where it isn't 2"
    k = lambda v: (sizes or {}).get(v, 2)
    total = 0
    for v, (pa, _) in net.items():
        rows = 1
        for q in pa:
            rows *= k(q)
        total += (k(v) - 1) * rows
    return total


# ---- factors ---------------------------------------------------------------------------------------------------------------------

class Factor:
    def __init__(self, names, table):
        self.names, self.table = tuple(names), table

    def __mul__(self, o):
        names = self.names + tuple(n for n in o.names if n not in self.names)
        t = {}
        for w in worlds(names):
            key = tuple(w[n] for n in names)
            t[key] = self.table[tuple(w[n] for n in self.names)] * o.table[tuple(w[n] for n in o.names)]
        return Factor(names, t)

    def drop(self, v):
        i = self.names.index(v)
        t = {}
        for key, p in self.table.items():
            k = key[:i] + key[i + 1:]
            t[k] = t.get(k, 0) + p
        return Factor(self.names[:i] + self.names[i + 1:], t)

    def fix(self, v, b):
        i = self.names.index(v)
        return Factor(self.names[:i] + self.names[i + 1:], {k[:i] + k[i + 1:]: p for k, p in self.table.items() if k[i] == b})


def factors(net, seen=None):
    out = []
    for v, (pa, table) in net.items():
        f = Factor((v, *pa), {(x, *row): (c if x else 1 - c) for row, c in table.items() for x in (1, 0)})
        for s, b in (seen or {}).items():
            if s in f.names:
                f = f.fix(s, b)
        out.append(f)
    return out


def eliminate(fs, order):
    """Sum the variables out in this order. Returns the last table, and for each step (variable, names of the table that was built,
    numbers in it, multiplications if the tables are multiplied one after another)."""
    log = []
    for v in order:
        mine, fs = [f for f in fs if v in f.names], [f for f in fs if v not in f.names]
        g, mult = mine[0], 0
        for f in mine[1:]:
            g = g * f
            mult += len(g.table)
        log.append((v, set(g.names), len(g.table), mult))
        fs.append(g.drop(v))
    g = fs[0]
    for f in fs[1:]:
        g = g * f
    return g, log


def inds(path, start, stop=r"\n    id: |<Worked|<Proof"):
    'every <Ind of="A B | C" /> after a marker, as (a, b, [seen])'
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    out = []
    for s in re.findall(r'<Ind [^>]*\bof="([^"]+)"', part[:end.start()] if end else part):
        ends, _, z = s.partition("|")
        out.append((*ends.split(), z.split()))
    return out


def promised(net, a, b, seen=()):
    "independent by the arrows, and on random tables. The two must agree"
    s = separated(net, a, b, seen)
    assert s == independent(net, a, b, seen), (a, b, seen)
    return s


def closed(net, seen=()):
    "all pairs of unseen variables that the graph makes independent"
    from itertools import combinations
    return {frozenset(p) for p in combinations([v for v in net if v not in seen], 2) if separated(net, *p, seen)}


def tables(path, start, stop=r"\n    id: |<Worked|<Proof"):
    'every <FactorTable of="AB: 2 1 3 4" name="f" /> after a marker, as {name: Factor}'
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    out = {}
    for m in re.finditer(r'<FactorTable (?:key="\w+" )?of="([^"]+)"(?: name="(\w+)")?', part[:end.start()] if end else part):
        head, nums = m[1].split(":")
        names, p = head.strip(), [F(v) for v in nums.split()]
        assert len(p) == 2 ** len(names)
        out[m[2] or "f"] = Factor(names, dict(zip(product((1, 0), repeat=len(names)), p)))
    return out


def sizes(scopes, order, k=2):
    "rows of the table that is built in each step. scopes: the letters of each table; k: values of a variable, or {letter: values}"
    now, out = [set(s) for s in scopes], []
    for v in order:
        mine = [s for s in now if v in s]
        big = set().union({v}, *mine)
        rows = 1
        for x in big:
            rows *= k[x] if isinstance(k, dict) else k
        out.append(rows)
        now = [s for s in now if v not in s] + [big - {v}]
    return out


def scopes(net, seen=()):
    return [({v, *pa} - set(seen)) for v, (pa, _) in net.items() if {v, *pa} - set(seen)]
