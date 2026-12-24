"""Searching a drawn graph, for the checkers of the search pages (scripts/alg_cases/states.py and its neighbours).

`graph(path, start)` reads the <GraphDraw g="..."> string that a reader sees, after a marker such as `id: "st-b1"`. The searches
are written straight from their definitions and know nothing of the labs' code in src/lib/pathfind.ts. Every method returns
(order in which states were taken, the path it found, its cost), or None where nothing was found.

Rules, as the pages state them: neighbours in alphabetical order, ties by the alphabet, the goal is tested when a state is taken,
and a state that is waiting or finished isn't added again (unless a cheaper way to it turns up, for the methods that know costs).
"""
import heapq
import re
from fractions import Fraction as F

import math_cases as mc


def parse(text):
    "{state: {neighbour: cost}} from 'A-B B>C:4'. A dash goes both ways, > one way, and a missing cost is 1"
    out = {}
    for e in text.split():
        u, how, v, w = re.fullmatch(r"([^->:@]+)([->])([^->:@]+)(?::([^@]+))?(?:@[\d.]+)?", e).groups()
        w = F(w) if w else F(1)
        out.setdefault(u, {})[v] = w
        out.setdefault(v, {})
        if how == "-":
            out[v][u] = w
    return out


def graph(path, start, stop=r"\n    id: |<Worked"):
    "the first drawn graph after a marker"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    part = part[:end.start()] if end else part
    m = re.search(r'g=(?:"([^"]+)"|\{(\w+)\})', part)
    return parse(m[1] or re.search(rf'const {m[2]} = "([^"]+)"', t)[1])


def values(path, start, name):
    "numbers beside the states, written as `const NAME = { S: 7, A: 6 }` or inline"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start):]
    return {k: F(v) for k, v in re.findall(r"(\w+): (-?[\d.]+)", re.search(name + r"[^{]*\{([^}]*)\}", part)[1])}


cost = lambda g, p: sum(g[a][b] for a, b in zip(p, p[1:]))


def blind(g, start, goal, last_in_first_out, remember=True, cap=10_000):
    "breadth-first (oldest first) or depth-first (newest first)"
    waiting, seen, taken = [[start]], {start}, []
    while waiting and len(taken) < cap:
        p = waiting.pop(0)
        taken.append(p[-1])
        if p[-1] == goal:
            return taken, p, cost(g, p)
        new = [p + [v] for v in sorted(g[p[-1]]) if not remember or v not in seen]
        seen |= {p[-1] for p in new}
        waiting = new + waiting if last_in_first_out else waiting + new
    return None


bfs = lambda g, s, t, **k: blind(g, s, t, False, **k)
dfs = lambda g, s, t, **k: blind(g, s, t, True, **k)


def ordered(g, start, goal, rank, reopen=False, cap=10_000, watch=None):
    """Best-first: always take the smallest rank(state, cost so far), ties by the alphabet. A cheaper way replaces a waiting one.
    `watch`, if given, collects the waiting list {state: cost} after every step."""
    best, back, closed, taken = {start: F(0)}, {start: None}, set(), []
    heap = [(rank(start, F(0)), start, F(0))]
    while heap and len(taken) < cap:
        _, u, d = heapq.heappop(heap)
        if u in closed or d != best[u]:
            continue
        closed.add(u)
        taken.append(u)
        if u == goal:
            p = [u]
            while back[p[0]]:
                p.insert(0, back[p[0]])
            return taken, p, d
        for v in sorted(g[u]):
            e = d + g[u][v]
            if v in closed and (not reopen or e >= best[v]):
                continue
            if v not in best or e < best[v]:
                closed.discard(v)
                best[v], back[v] = e, u
                heapq.heappush(heap, (rank(v, e), v, e))
        if watch is not None:
            watch.append({v: best[v] for v in best if v not in closed})
    return None


ucs = lambda g, s, t, **k: ordered(g, s, t, lambda v, d: d, **k)
greedy = lambda g, h, s, t, **k: ordered(g, s, t, lambda v, d: h[v], **k)
astar = lambda g, h, s, t, **k: ordered(g, s, t, lambda v, d: d + h[v], **k)


def cheapest(g, s):
    "true distances from s to everything, by relaxing all edges until nothing changes"
    d = {s: F(0)}
    for _ in g:
        for u in list(d):
            for v, w in g[u].items():
                if v not in d or d[u] + w < d[v]:
                    d[v] = d[u] + w
    return d


def turned(g):
    out = {u: {} for u in g}
    for u in g:
        for v, w in g[u].items():
            out[v][u] = w
    return out


to_goal = lambda g, t: cheapest(turned(g), t)
admissible = lambda g, h, t: all(h[v] <= d for v, d in to_goal(g, t).items())
consistent = lambda g, h, t: h[t] == 0 and all(h[u] <= w + h[v] for u in g for v, w in g[u].items())


def all_paths(g, s, t):
    "every path without a repeated state"
    todo, out = [[s]], []
    while todo:
        p = todo.pop()
        if p[-1] == t:
            out.append(p)
        else:
            todo += [p + [v] for v in g[p[-1]] if v not in p]
    return out
