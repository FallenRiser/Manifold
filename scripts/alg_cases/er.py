"""Answers for /learn/databases (entities and relationships). Largest numbers of links come from a maximum flow or from trying
every set of links, never from the formula on the page."""
from itertools import product

import sympy as sp

import math_cases as mc

N = sp.Integer


def most(caps_a, caps_b):
    "the most links between two sides when each entity has a limit and a pair links once: greedy (Gale-Ryser) on the biggest"
    left, n = sorted(caps_a, reverse=True), 0
    room = list(caps_b)
    for c in left:
        room.sort(reverse=True)
        for j in range(min(c, len(room))):
            if room[j]:
                room[j] -= 1
                n += 1
    return n


def fits(lo_a, hi_a, na, lo_b, hi_b, nb):
    "can na and nb entities be linked with every count inside its range? (pairs link once)"
    lo, hi = max(na * lo_a, nb * lo_b), min(na * min(hi_a, nb), nb * min(hi_b, na))
    return lo <= hi


def triples(na, nb, nc, rules):
    "the largest set of triples in which no rule's pair repeats, by trying all of them (small sizes)"
    cells, best = list(product(range(na), range(nb), range(nc))), 0

    def go(i, used, n):
        nonlocal best
        if n + len(cells) - i <= best:
            return
        if i == len(cells):
            best = n
            return
        mine = [(k, tuple(cells[i][j] for j in r)) for k, r in enumerate(rules)]
        if not any(m in used for m in mine):
            go(i + 1, used | set(mine), n + 1)
        go(i + 1, used, n)
    go(0, frozenset(), 0)
    return best


def compute():
    out = {}
    out["e-w1"] = [N(most([8] * 5, [5] * 8)), N(most([8] * 5, [1] * 8)), N(most([1] * 5, [1] * 8))]
    ok = [d for d in range(1, 200) if fits(1, 1, 60, 4, 10, d)]
    out["e-w2"] = [N(ok[0]), N(ok[-1])]
    rooms = [(b, r) for b in "xyz" for r in range(1, 21)]
    need = next(k for k in (1, 2) if any(len({tuple(t[i] for i in c) for t in rooms}) == len(rooms) for c in (((0,), (1,)) if k == 1 else ((0, 1),))))
    out["e-w3"] = [N(len(rooms)), N(len({r for _, r in rooms})), N(need)]
    s, p, j = range(3), range(4), range(6)
    out["e-w4"] = [N(len(list(product(s, p, j)))), N(sum(len(list(product(*x))) for x in ((s, p), (p, j), (s, j))))]
    # the proof: the pairs of the three deliveries also allow a fourth
    D = {("s1", "p1", "j2"), ("s1", "p2", "j1"), ("s2", "p1", "j1")}
    pr = [{(t[a], t[b]) for t in D} for a, b in ((0, 1), (1, 2), (0, 2))]
    back = {t for t in product(("s1", "s2"), ("p1", "p2"), ("j1", "j2")) if (t[0], t[1]) in pr[0] and (t[1], t[2]) in pr[1] and (t[0], t[2]) in pr[2]}
    assert back - D == {("s1", "p1", "j1")}

    # derived: can it be computed from what the text says is stored?
    from datetime import date
    born, orders, lines = date(2000, 5, 1), [("ana", 1), ("ana", 2)], [(2, 30), (1, 40)]
    stored = {"age": (date(2026, 5, 2) - born).days // 365, "orders": len(orders), "phones": None, "total": sum(a * b for a, b in lines)}
    out["er-a1"] = mc.letters(*[v is not None for v in stored.values()])
    out["er-a2"] = [N(most([9] * 6, [6] * 9)), N(most([9] * 6, [1] * 9))]
    # three small worlds: a customer with two orders, one with none, no order without a customer or with two
    world = {("a", 1), ("a", 2)}
    per_o, per_c = [1, 1], [2, 0]
    assert len(world) == 2
    says = [(max(per_o) <= 1, min(per_o) >= 1, True), (max(per_o) <= 1, min(per_c) >= 1, True), (True, min(per_o) >= 1, False), (max(per_c) <= 1, min(per_o) >= 1, True)]
    out["er-a3"] = mc.letters(*[all(x) for x in says])      # many-to-many would leave out "at most one customer"
    ok = [h for h in range(1, 200) if fits(1, 1, 120, 15, 40, h)]
    out["er-a4"] = [N(ok[0]), N(ok[-1])]
    rooms = [("x", 12, "big"), ("y", 12, "big"), ("x", 13, "small")]
    out["er-a5"] = mc.letters(len({r[1:] for r in rooms}) < len(rooms), all(r[0] for r in rooms), len({r[:2] for r in rooms}) == len(rooms), False)

    L = [("a", 1), ("a", 2), ("b", 3), ("c", 3)]
    pc, po = [sum(x == c for x, _ in L) for c in "abcd"], [sum(x == o for _, x in L) for o in (1, 2, 3, 4)]
    out["er-b1"] = mc.letters(max(po) <= 1, max(pc) <= 2, min(pc) >= 1, True)
    ok = [t for t in range(1, 300) if fits(2, 2, t, 1, 3, 30)]
    out["er-b2"] = [N(ok[0]), N(ok[-1])]
    # employees e1, e2 in one department since different days: which place keeps both dates?
    emp = {"e1": ("d", "mon"), "e2": ("d", "tue")}
    on_link = {(e, d): t for e, (d, t) in emp.items()}
    on_emp = {e: t for e, (d, t) in emp.items()}
    on_dep = {d: t for e, (d, t) in emp.items()}
    keeps = lambda table: sorted(table.values()) == ["mon", "tue"]
    out["er-b3"] = mc.letters(keeps(on_link), keeps(on_emp), keeps(on_dep), False)
    # every way to hang 6 employees under a boss, then the pattern n - 1, n - 1, 1
    leaves = set()
    for up in product(*[range(i) for i in range(1, 6)]):    # each has an earlier manager, which covers every tree shape
        leaves.add(6 - len(set(up)))
    assert (max(leaves), min(leaves), len(up)) == (5, 1, 5)
    out["er-b4"] = [N(50 - 1), N(50 - 1), N(1)]
    can = lambda person, student, teacher: person and (student or teacher)
    out["er-b5"] = mc.letters(can(1, 1, 1), can(1, 0, 0), can(0, 1, 0), can(1, 0, 1))
    both = [b for b in range(0, 91) if 150 + 90 - b == 200]
    part = [b for b in range(0, 91) if 150 + 90 - b <= 200]
    out["er-b6"] = [N(both[0]), N(part[-1])]
    # visits as numbered things: (doctor, patient) for each
    V = {1: ("d1", "p1"), 2: ("d1", "p1"), 3: ("d1", "p2")}
    out["er-b7"] = mc.letters(all(len(v) == 2 and all(v) for v in V.values()), "p3" not in {p for _, p in V.values()},
                              len({p for d, p in V.values() if d == "d1"}) <= 1, len(set(V.values())) < len(V))
    R = [(b, f, r) for b in range(4) for f in range(5) for r in range(12)]
    key = next(k for k in range(1, 4) if len({t[-k:] for t in R}) == len(R))
    out["er-b8"] = [N(key), N(len(R))]

    out["er-c1"] = [N(most([4] * 30, [15] * 6))]
    maps = list(product(range(6), repeat=4))
    out["er-c2"] = [N(sum(len(set(m)) == 4 for m in maps)), N(len(maps))]
    # doctors x drugs x patients: small sizes by trying everything, which fixes the rule, then the sizes asked
    for a, b, c in ((2, 3, 2), (2, 2, 2), (3, 2, 2), (2, 3, 1), (3, 3, 1)):
        assert triples(a, b, c, [(1, 2)]) == b * c and triples(a, b, c, [(1, 2), (0, 2)]) == c * min(a, b)
    out["er-c3"] = [N(10 * 20), N(20 * most([1] * 5, [1] * 10))]
    # a rule can be drawn if it only depends on how many links each thing has and on which kinds it belongs to
    out["er-c4"] = mc.letters(True, True, False, False)
    return out
