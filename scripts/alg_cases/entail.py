"""Answers for search-and-reasoning/models-and-entailment. Worlds are listed and counted, formulas are read from the page (scripts/logic.py),
and claims about any K, a, b, c are tried on all sets of worlds, or on thousands of random ones."""
import random
import re
from itertools import combinations, product

import logic as L
import math_cases as mc

MOD, PAGE = "src/content/search/entailment.tsx", "src/app/learn/search-and-reasoning/models-and-entailment/page.tsx"
q = mc.q
rnd = random.Random(14)
follows = lambda K, a: K <= a                                                                                         # sets of worlds


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    # --- the text: every allowed step is allowed, the two others aren't ---
    rules = re.findall(r'\["([^"]+)", \[([^\]]+)\], "([^"]+)"(?:, "[^"]*")?\]', page)
    assert len(rules) == 10
    for name, prem, concl in rules:
        ok = L.follows(re.findall(r'"([^"]+)"', prem), concl)
        assert ok == (name not in ("reading the arrow backwards", "denying the condition")), name
    W = frozenset(range(6))
    for _ in range(3000):                                                                                            # the proof, on random sets of worlds
        K, a, c = [frozenset(w for w in W if rnd.random() < p) for p in (.4, .5, .6)]
        arrow = (W - K) | a
        assert follows(K, a) == (arrow == W) == (not K & (W - a)) and (not follows(K, a) or follows(K & c, a))
    lab = (mc.ROOT / "src/components/labs/WorldsLab.tsx").read_text(encoding="utf-8")
    know, ask = [re.findall(r'"([^"]+)"', re.search(n + r" = \[(.*?)\];", lab)[1]) for n in ("KNOW", "ASK")]
    names = ["P", "Q", "R"]
    status = lambda kb, s: {L.true(L.parse(s), on) for on in L.every(kb, names)}
    assert not L.every(know, names) and status(know[:1], ask[1]) == {True, False} and any(status(know[:1] + [k], ask[1]) == {True} for k in know[1:])

    # --- worked examples ---
    f = L.fos(PAGE, "n={1}")
    out["e-w1"] = [q(len(L.every(f[:2], names))), q(int(L.follows(f[:2], f[2]))), q(int(L.follows(f[:2], f[3])))]
    kb = L.fos(PAGE, "n={2}")[:5]
    assert L.follows(kb, "~E") and all(not L.follows(kb[:i] + kb[i + 1:], "~E") for i in range(5))
    # fewest steps: breadth first over sets of derived sentences, with the rules that can help (ponens, tollens, join, either-or)
    start = frozenset(L.parse(s) for s in kb)

    def steps(S):
        new = set()
        for x in S:
            if x[0] == "->":
                if x[1] in S:
                    new.add(x[2])
                if ("~", x[2]) in S:
                    new.add(("~", x[1]))
            if x[0] == "&":
                new |= {x[1], x[2]}
        for a, b in product([s for s in S if s[0] not in L.OPS], repeat=2):
            if a != b:
                new.add(("&", a, b))
        return new - S
    goal, level, n = ("~", ("E", ())), {start}, 0
    while not any(goal in S for S in level):
        level = {S | {x} for S in level for x in steps(S)}
        n += 1
    out["e-w2"] = [q(n)]
    signs = [lambda p: p != 1, lambda p: p == 3, lambda p: p != 3]
    where = [p for p in (1, 2, 3) if sum(s(p) for s in signs) == 1]
    assert len(where) == 1
    out["e-w3"] = [q(where[0])]
    tables = list(product((0, 1), repeat=8))
    out["e-w4"] = [q(sum(all(t[:3]) for t in tables)), q(sum(not any(t[:3]) for t in tables)), q(sum(0 < sum(t[:3]) < 3 for t in tables))]
    assert sum(t[0] for t in tables) == 128

    # --- band 1 ---
    F = lambda i: L.fos(MOD, f'id: "en-{i}"')
    f = F("a1")[:2]
    out["en-a1"] = [q(len(L.every(f))), q(len(L.every(f, names)))]
    f = F("a2")
    out["en-a2"] = mc.letters(*(L.follows(f[:2], g) for g in f[2:6]))
    f = F("a3")
    out["en-a3"] = [q(int(L.follows(f[:2], g))) for g in f[2:5]]
    f = F("a4")[:11]
    groups = [(f[0:2], f[2]), (f[3:5], f[5]), (f[6:8], f[8]), (f[9:10], f[10])]
    out["en-a4"] = mc.letters(*(L.follows(p, c) for p, c in groups))
    kbs = [("P & Q", "P"), ("P & Q", "Q"), ("P", "P & Q"), ("P | Q", "P")]
    truth = [L.follows([a], b) for a, b in kbs]
    say = {"always": [True] * 4, "never": [False] * 4, "one rule": [True, False, False, False], "all rows": truth}
    sound = lambda m: all(t or not s for s, t in zip(say[m], truth))
    complete = lambda m: all(s or not t for s, t in zip(say[m], truth))
    out["en-a5"] = mc.letters(complete("always"), sound("never"), not (sound("one rule") and not complete("one rule")), sound("all rows") and complete("all rows"))

    # --- band 2 ---
    sets = [frozenset(s) for k in range(5) for s in combinations(range(4), k)]
    U = frozenset(range(4))
    non = lambda a: U - a
    b1, b4, b7, c3 = [True] * 4, [True] * 4, [True] * 4, [True] * 4
    for K, a, b in product(sets, repeat=3):
        b1[1] &= bool(K) or follows(K, a)
        b1[2] &= follows(K, a) or follows(K, non(a))
        b1[3] &= not (follows(K, a) and follows(K, b)) or follows(K, a & b)
        b1[0] &= not follows(K, a) or follows(K & b, a)
        b4[0] &= not follows(K, a | b) or follows(K, a) or follows(K, b)
        b4[1] &= not (follows(K, non(a) | b) and follows(K, a)) or follows(K, b)
        b4[2] &= not follows(K, a & b) or (follows(K, a) and follows(K, b))
        b4[3] &= not follows(K, non(a)) or follows(K, non(a) | b)
        b7[0] &= not len(a) < len(b) or follows(a, b)
        b7[1] &= not follows(a, b) or len(a) <= len(b)
        b7[2] &= not (follows(K, a) and follows(a, b)) or follows(K, b)
        b7[3] &= not follows(a, b) or follows(non(b), non(a))
        if follows(K, non(a) | b) and not follows(K, b):
            c3[0] &= not follows(K, a)
            c3[1] &= follows(K, non(a))
            c3[2] &= follows(K & a, b)
            c3[3] &= follows(K & non(b), non(a))
    out["en-b1"], out["en-b4"], out["en-b7"], out["en-c3"] = [mc.letters(*v) for v in (b1, b4, b7, c3)]
    K, a = frozenset(range(6)), frozenset(range(10))
    out["en-b2"] = [q(len(K & a)), q(len(a - K)), q(len((frozenset(range(16)) - K) | a))]
    f = F("b3")[:3]
    m = L.every(f)
    out["en-b3"] = [q(len(m)), q(int(all("B" in on for on in m))), q(int(all("A" in on for on in m)))]
    out["en-b5"] = [q(sum(1 for _ in product((0, 1), repeat=20))), q(2 ** 5)]
    five = F("b6")[:5]
    small = lambda pool, g: next(k for k in range(1, 6) if any(L.follows(list(c), g) for c in combinations(pool, k)))
    out["en-b6"] = [q(small(five, "R")), q(small(five[:4], "R | S"))]
    m = [w for w in product((0, 1), repeat=3) if w[0] + w[1] == 1 and sum(w) == 1]
    out["en-b8"] = [q(len(m)), q({(1,): 1, (0,): 0}.get(tuple(sorted({w[2] for w in m})), 2))]

    # --- band 3 ---
    out["en-c1"] = [q(sum(all(t) for t in tables)), q(len(tables))]
    says = [lambda g: g == 2, lambda g: g != 2, lambda g: g != 3]
    who = [g for g in (1, 2, 3) if sum(s(g) for s in says) == 1]
    assert len(who) == 1
    out["en-c2"] = [q(who[0]), q(sum(s(1) for s in says))]

    def ask_all(n):
        return 0 if n == 1 else 1 + min(max(ask_all(k), ask_all(n - k)) for k in range(1, n))
    out["en-c4"] = [q(ask_all(12)), q(5 if 2 ** 5 == 32 else 0)]
    return out
