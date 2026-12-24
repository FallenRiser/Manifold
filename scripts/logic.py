"""Formulas for the checkers of the logic pages (prop, entail, resol, pred, quant in scripts/alg_cases/).

`fos(path, start)` returns the text of every <Fo>{"..."}</Fo> after a marker, so that a checker works on what a reader sees. The
grammar is described in src/lib/logic.ts, and nothing here is shared with that file.

A formula is a nested tuple: ("P", args), ("~", f), ("&", f, g), ("|", f, g), ("->", f, g), ("<->", f, g), ("all", x, f), ("some", x, f),
("=", s, t). A term is a string, or (function, terms)."""
import re
from itertools import combinations, product

import math_cases as mc

TOKEN = re.compile(r"\s*(<->|->|!=|[~&|(),=]|[A-Za-z]\w*)")
LEVELS = [("<->",), ("->",), ("|",), ("&",)]


def parse(s):
    toks, i = [], 0
    while i < len(s.rstrip()):
        m = TOKEN.match(s, i)
        assert m, (s, i)
        toks.append(m[1])
        i = m.end()

    def term():
        w = toks.pop(0)
        if toks and toks[0] == "(":
            toks.pop(0)
            args = [term()]
            while toks[0] == ",":
                toks.pop(0)
                args.append(term())
            assert toks.pop(0) == ")"
            return (w, tuple(args))
        return w

    def unit():
        if toks[0] == "~":
            toks.pop(0)
            return ("~", unit())
        if toks[0] in ("all", "some"):
            q, v = toks.pop(0), toks.pop(0)
            return (q, v, unit())
        if toks[0] == "(":
            toks.pop(0)
            f = level(0)
            assert toks.pop(0) == ")", s
            return f
        a = term()
        if toks and toks[0] in ("=", "!="):
            op = toks.pop(0)
            e = ("=", a, term())
            return e if op == "=" else ("~", e)
        return (a, ()) if isinstance(a, str) else a

    def level(n):
        if n == len(LEVELS):
            return unit()
        f = level(n + 1)
        if toks and toks[0] in LEVELS[n]:
            op = toks.pop(0)
            if op == "->":
                return (op, f, level(n))
            f = (op, f, level(n + 1))
            while toks and toks[0] == op:
                toks.pop(0)
                f = (op, f, level(n + 1))
        return f
    out = level(0)
    assert not toks, (s, toks)
    return out


def fos(path, start, stop=r"\n    id: |<Worked|<Proof"):
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    return re.findall(r'<Fo(?: block)?>\{"([^"]+)"\}</Fo>', part[:end.start()] if end else part)


def atoms(f):
    if f[0] in ("&", "|", "->", "<->"):
        return atoms(f[1]) | atoms(f[2])
    if f[0] in ("~",):
        return atoms(f[1])
    return {f[0]}


P = lambda f: parse(f) if isinstance(f, str) else f
OPS = {"&": lambda a, b: a and b, "|": lambda a, b: a or b, "->": lambda a, b: b or not a, "<->": lambda a, b: a == b}


def true(f, on):
    "a formula without quantifiers, when exactly the letters in `on` are true"
    return (not true(f[1], on)) if f[0] == "~" else OPS[f[0]](true(f[1], on), true(f[2], on)) if f[0] in OPS else f[0] in on


def rows(names):
    return [{n for n, b in zip(names, w) if b} for w in product((1, 0), repeat=len(names))]


def models(f, names=None):
    f = P(f)
    return [on for on in rows(sorted(names or atoms(f))) if true(f, on)]


def every(fs, names=None):
    "the rows in which all formulas are true"
    fs = [P(f) for f in fs]
    names = sorted(names or set().union(*map(atoms, fs)))
    return [on for on in rows(names) if all(true(f, on) for f in fs)]


def follows(kb, f):
    names = sorted(set().union(*(atoms(P(g)) for g in [*kb, f])))
    return all(true(P(f), on) for on in every(kb, names))


valid = lambda f: len(models(f)) == 2 ** len(atoms(P(f)))
sat = lambda f: bool(models(f))
same = lambda f, g: follows([f], g) and follows([g], f)


# ---- clauses ------------------------------------------------------------------------------------------------------------------

def nnf(f, neg=False):
    op = f[0]
    if op == "~":
        return nnf(f[1], not neg)
    if op == "<->":
        a, b = f[1], f[2]
        return nnf(("&", ("->", a, b), ("->", b, a)), neg)
    if op == "->":
        return nnf(("|", ("~", f[1]), f[2]), neg)
    if op in ("&", "|"):
        return ({"&": "|", "|": "&"}[op] if neg else op, nnf(f[1], neg), nnf(f[2], neg))
    return ("~", f) if neg else f


def clauses(f):
    "conjunctive normal form as a set of frozensets of literals such as 'P' and '~P', without tautologies"
    def go(g):
        if g[0] == "&":
            return go(g[1]) | go(g[2])
        if g[0] == "|":
            return {a | b for a in go(g[1]) for b in go(g[2])}
        return {frozenset(["~" + g[1][0]] if g[0] == "~" else [g[0]])}
    return {c for c in go(nnf(P(f))) if not any(neg(l) in c for l in c)}


neg = lambda l: l[1:] if l[0] == "~" else "~" + l


def resolve(a, b):
    "all resolvents of two clauses, one pair of literals at a time"
    return {(a - {l}) | (b - {neg(l)}) for l in a if neg(l) in b}


def refute(cs, cap=20000):
    "True if the empty clause can be reached"
    cs = {frozenset(c) for c in cs}
    while True:
        new = {r for a, b in combinations(cs, 2) for r in resolve(a, b) if not any(neg(l) in r for l in r)} - cs
        if frozenset() in new:
            return True
        if not new or len(cs) > cap:
            return False
        cs |= new


# ---- small worlds --------------------------------------------------------------------------------------------------------------

def holds(f, things, facts, env=None, names=None, funcs=None):
    """facts: {predicate: set of tuples}, names: {constant: thing}, funcs: {function: {tuple: thing}}"""
    env = env or {}
    val = lambda t: funcs[t[0]][tuple(map(val, t[1]))] if isinstance(t, tuple) else env.get(t, (names or {}).get(t, t))
    go = lambda g, e: holds(g, things, facts, e, names, funcs)
    op = f[0]
    if op == "~":
        return not go(f[1], env)
    if op in OPS:
        return OPS[op](go(f[1], env), go(f[2], env))
    if op in ("all", "some"):
        return (all if op == "all" else any)(go(f[2], {**env, f[1]: x}) for x in things)
    if op == "=":
        return val(f[1]) == val(f[2])
    return tuple(map(val, f[1])) in facts.get(op, ())


def signature(f, bound=()):
    "({predicate: arity}, constants)"
    op = f[0]
    if op in ("~",):
        return signature(f[1], bound)
    if op in OPS:
        a, b = signature(f[1], bound), signature(f[2], bound)
        return {**a[0], **b[0]}, a[1] | b[1]
    if op in ("all", "some"):
        return signature(f[2], (*bound, f[1]))
    free = lambda t: set() if t in bound else {t} if isinstance(t, str) else set().union(*map(free, t[1]))
    if op == "=":
        return {}, free(f[1]) | free(f[2])
    return {op: len(f[1])}, set().union(*map(free, f[1])) if f[1] else set()


def worlds(preds, names=(), sizes=(1, 2, 3), cap=None, rnd=None):
    "every world of these sizes (or `cap` random ones): (things, facts, names)"
    for n in sizes:
        things = list(range(n))
        cells = [(p, t) for p, k in sorted(preds.items()) for t in product(things, repeat=k)]
        total = 2 ** len(cells) * n ** len(names)
        pick = range(total) if cap is None or total <= cap else (rnd.randrange(total) for _ in range(cap))
        for w in pick:
            bits, rest = w % 2 ** len(cells), w // 2 ** len(cells)
            facts = {p: set() for p in preds}
            for i, (p, t) in enumerate(cells):
                if bits >> i & 1:
                    facts[p].add(t)
            c = {}
            for m in sorted(names):
                c[m], rest = rest % n, rest // n
            yield things, facts, c


def counterexample(fs, g, sizes=(1, 2, 3), cap=4000, rnd=None):
    "a small world in which all of fs hold and g doesn't, or None if none was found"
    import random
    fs, g = [P(f) for f in fs], P(g)
    preds, names = {}, set()
    for f in [*fs, g]:
        a, b = signature(f)
        preds.update(a)
        names |= b
    for w in worlds(preds, names, sizes, cap, rnd or random.Random(1)):
        if all(holds(f, w[0], w[1], None, w[2]) for f in fs) and not holds(g, w[0], w[1], None, w[2]):
            return w
    return None


agree = lambda f, g, **k: counterexample([f], g, **k) is None and counterexample([g], f, **k) is None
