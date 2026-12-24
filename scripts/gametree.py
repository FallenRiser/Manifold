"""Game trees for the checkers of the minimax and alpha-beta pages (scripts/alg_cases/minimax.py, abeta.py).

`trees(path, start)` reads every <GameDraw t="..." who={[...]}> after a marker such as `id: "mm-b1"` or `n={2}`, so a checker works on
the tree that a reader sees. The format is described in src/lib/games.ts. Nothing here is shared with that file.

A tree is (kind, name, children, probability). Leaves are ("leaf", value, [], p), where value is a number, a tuple with one number per
player, or a letter that `put` replaces."""
import re
from fractions import Fraction as F

import math_cases as mc

INF = float("inf")


def parse(s, who):
    t = re.findall(r"[()]|[^\s()]+", s)

    def num(w):
        if re.fullmatch(r"-?[\d.]+(/-?[\d.]+)+", w):
            return tuple(F(v) for v in w.split("/"))
        return F(w) if re.fullmatch(r"-?[\d.]+", w) else w

    def node(depth):
        w, p = t.pop(0), None
        m = re.fullmatch(r"([\d.]+):(.*)", w)
        if m:
            p, w = F(m[1]), m[2]
        if t and t[0] == "(":
            t.pop(0)
            kids = []
            while t[0] != ")":
                kids.append(node(depth + 1))
            t.pop(0)
            return ("chance" if w[0] == "*" else who[depth % len(who)], w.lstrip("*"), kids, p)
        return ("leaf", num(w), [], p)
    return node(0)


def trees(path, start, stop=r"\n    id: |<Worked|<Proof"):
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    part = part[:end.start()] if end else part
    out = []
    for m in re.finditer(r"<GameDraw ([\s\S]*?)/>", part):
        a = m[1]
        s = re.search(r'\bt="([^"]+)"', a) or re.search(r"\bt=\{(\w+)\}", a)
        s = s[1] if "(" in s[1] else re.search(rf'const {s[1]} = "([^"]+)"', t)[1]
        out.append(parse(s, re.findall(r'"(\w+(?: \w+)?)"', re.search(r"who=\{\[([^\]]*)\]\}", a)[1])))
    return out


def put(g, at):
    "the same tree with letters replaced by numbers"
    k, name, kids, p = g
    return (k, F(at[name]) if k == "leaf" and name in at else name, [put(c, at) for c in kids], p)


def value(g):
    k, v, kids, _ = g
    if k == "leaf":
        return v
    w = [value(c) for c in kids]
    if k == "chance":
        assert sum(c[3] for c in kids) == 1
        return sum(c[3] * x for c, x in zip(kids, w))
    return max(w) if k == "max" else min(w)


def players(g, order):
    "several players, each looks at their own number. order[kind] is the place in the tuple. Ties must not matter, so they raise"
    k, v, kids, _ = g
    if k == "leaf":
        return v
    i, w = order[k], [players(c, order) for c in kids]
    best = max(x[i] for x in w)
    top = {x for x in w if x[i] == best}
    assert len(top) == 1, ("a tie decides", w)
    return top.pop()


def leaves(g):
    return [g[1]] if g[0] == "leaf" else [v for c in g[2] for v in leaves(c)]


def find(g, name):
    if g[0] != "leaf" and g[1] == name:
        return g
    return next((r for c in g[2] for r in [find(c, name)] if r), None)


def prune(g, a=-INF, b=INF, log=None, path=""):
    "(value, leaves looked at in order). A node stops as soon as alpha >= beta. `log` collects (path, alpha, beta) on entering"
    k, v, kids, _ = g
    if log is not None:
        log[path] = (a, b)
    if k == "leaf":
        return v, [v]
    best, seen = (-INF if k == "max" else INF), []
    for i, c in enumerate(kids):
        w, s = prune(c, a, b, log, f"{path}.{i}" if path else str(i))
        seen += s
        best = max(best, w) if k == "max" else min(best, w)
        if k == "max":
            a = max(a, best)
        else:
            b = min(b, best)
        if a >= b:
            break
    return best, seen
