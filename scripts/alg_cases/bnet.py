"""Answers for search-and-reasoning/bayesian-networks. Networks are read from the page as drawn (scripts/bayesnet.py), and every chance
is a sum over all worlds."""
import random
import re
from fractions import Fraction as F
from itertools import combinations, product

import bayesnet as B
import math_cases as mc

MOD, PAGE = "src/content/search/networks.tsx", "src/app/learn/search-and-reasoning/bayesian-networks/page.tsx"
q, P, on = mc.q, B.P, B.on


def build(joint, names, order):
    "the network you get by adding variables in this order, each with the fewest earlier ones that do. joint: {world tuple: chance}"
    at = {n: i for i, n in enumerate(names)}

    def marg(keep):
        t = {}
        for w, p in joint.items():
            k = tuple(w[at[n]] for n in keep)
            t[k] = t.get(k, 0) + p
        return t
    out = {}
    for i, v in enumerate(order):
        before = order[:i]
        full, base = marg([*before, v]), marg(before)
        for size in range(i + 1):
            hit = None
            for pa in combinations(before, size):
                a, b = marg([*pa, v]), marg(pa)
                part = lambda w: tuple(w[before.index(x)] for x in pa)
                if all(full[(*w, 1)] * b[part(w)] == a[(*part(w), 1)] * base[w] for w in base):
                    hit = pa
                    break
            if hit is not None:
                out[v] = (hit, None)
                break
    return out


def full(net):
    names = list(net)
    return {tuple(w[n] for n in names): B.joint(net, w) for w in B.worlds(names)}, names


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    road = B.nets(PAGE, '<div className="lesson">')[0]
    # --- the text ---
    assert abs(B.joint(road, on("R ~W J L U")) - F("0.104")) < F("0.0005") and B.numbers(road) == 10
    assert sum(full(road)[0].values()) == 1 and P(road, on("J")) == F("0.296") and P(road, on("R J")) == F("0.198") and P(road, on("~R J")) == F("0.098")
    assert round(float(P(road, on("R"), on("J"))), 3) == .669 and round(float(P(road, on("R"), on("L"))), 2) == .55
    assert F(".3") < P(road, on("R"), on("L W")) < P(road, on("R"), on("L")) and P(road, on("R"), on("W")) == F(".3")
    back = build(*full(road), list("LJUWR"))
    drawn = B.parse(re.search(r'net="(L; [^"]+)"', page)[1])
    same = lambda a, b: {v: set(pa) for v, (pa, _) in a.items()} == {v: set(pa) for v, (pa, _) in b.items()}
    assert same(back, drawn) and B.numbers(drawn) == 17 and sum(len(pa) for pa, _ in drawn.values()) == 7
    assert same(build(*full(road), list("RWJLU")), road)
    small = {v: road[v] for v in "RWJ"}                              # crossing out L and U changes nothing
    assert P(small, on("J")) == P(road, on("J"))

    # --- worked examples ---
    out["b-w1"] = [q(B.joint(road, on("~R W J ~L ~U"))), q(P(road, on("J U")))]
    assert round(float(P(road, on("J")) * P(road, on("U"))), 3) == .121
    out["b-w2"] = [q(P(road, on("L"))), q(P(road, on("W"), on("L")))]
    assert P(road, on("J"), on("W")) == F(".62") and P(road, on("J"), on("~W")) == F(".215") and P(road, on("L"), on("W")) == F(".534") and P(road, on("L"), on("~W")) == F(".2505")
    words = "ABDE"
    nb = {"C": ((), None), **{w: (("C",), None) for w in words}}
    extra = {**nb, "B": (("C", "A"), None)}
    turned = {**{w: ((), None) for w in words}, "C": (tuple(words), None)}
    out["b-w3"] = [q(B.numbers(n, {"C": 3})) for n in (nb, extra, turned)]
    out["b-w4"] = [q(P(road, on("U"))), q(P(road, on("R"), on("U"))), q(P(road, on("R"), on("~U")))]

    # --- band 1 ---
    N = lambda i: B.nets(MOD, f'id: "by-{i}"')
    n = N("a1")[1]
    out["by-a1"] = [q(B.joint(n, on("A ~B C"))), q(B.joint(n, on("~A B ~C")))]
    n = N("a2")[0]
    out["by-a2"] = [q(B.numbers(n)), q(2 ** len(n) - 1)]
    n = N("a3")[0]
    t = (mc.ROOT / MOD).read_text(encoding="utf-8")
    says = [re.findall(r"P\((\w)(?: \\mid ([\w, ]+))?\)", o) for o in re.findall(r"<M>\{r`(P\(\w\)[^`]*)`\}</M>", t[t.index('id: "by-a3"'):t.index('id: "by-a4"')])[:4]]
    mine = sorted((v.lower(), sorted(x.lower() for x in pa)) for v, (pa, _) in n.items())
    out["by-a3"] = mc.letters(*(sorted((v, sorted(re.findall(r"\w", pa))) for v, pa in s) == mine for s in says))
    n = N("a4")[0]
    out["by-a4"] = [q(P(n, on("B"))), q(P(n, on("A"), on("B")))]
    J = road["J"][1]
    out["by-a5"] = mc.letters(True, sum(J.values()) == 1, all(p + (1 - p) == 1 for p in J.values()), False)

    # --- band 2 ---
    n = N("b1")[1]
    out["by-b1"] = [q(P(n, on("S"), on("A B"))), q(P(n, on("B"), on("A")))]
    n = N("b2")[1]
    out["by-b2"] = [q(P(n, on("X"), on("Z"))), q(P(n, on("X"), on("Z Y")))]
    rnd = random.Random(1)

    def reaches(net):                                                # can the arrows describe a random distribution over three variables?
        ps = [F(rnd.randint(1, 50)) for _ in range(8)]
        joint = {w: p / sum(ps) for w, p in zip(product((1, 0), repeat=3), ps)}
        got = build(joint, list("ABC"), list(net))
        return all(set(pa) <= set(net[v][0]) for v, (pa, _) in got.items())
    out["by-b3"] = mc.letters(*(reaches(n) for n in N("b3")[:4]))
    n = N("b4")[0]
    k = dict(A=3, B=2, C=4, D=2, E=3)
    out["by-b4"] = [q(B.numbers(n, k)), q(len(list(product(*map(range, k.values())))) - 1)]
    s = B.fill({"R": ((), None), "A": (("R",), None), "B": (("R",), None), "C": (("R",), None)}, rnd)
    out["by-b5"] = [q(B.numbers(build(*full(s), list(o)))) for o in ("RABC", "ABCR")]
    n = N("b6")[1]
    out["by-b6"] = [q(P(n, on("C"))), q(P(n, on("A"), on("C")))]
    p = (F(".46") - F(".6") * F(".7")) / F(".4")
    n = {"X": ((), {(): F(".6")}), "Z": (("X",), {(1,): F(".7"), (0,): p})}
    assert P(n, on("Z")) == F(".46")
    out["by-b7"] = [q(p), q(P(n, on("X"), on("~Z")))]
    n = N("b8")[0]
    base = B.fill(n, rnd)

    def matters(v):
        other = {**base, v: B.fill(n, rnd)[v]}
        return P(base, on("C"), on("D")) != P(other, on("C"), on("D"))
    out["by-b8"] = mc.letters(*(matters(v) for v in "ADEB"))
    assert matters("C")

    # --- band 3 ---
    same_end = clean = F(0)
    for w in product((0, 1), repeat=4):                              # the four steps, 1 = mistake
        p = F(1)
        for m in w:
            p *= F(1, 4) if m else F(3, 4)
        if sum(w) % 2 == 0:
            same_end += p
            clean += p if not any(w) else 0
    out["by-c1"] = [q(same_end), q(clean / same_end)]
    three = {**{v: ((), {(): F(1, 5)}) for v in "ABC"}, "S": (tuple("ABC"), {w: F(int(any(w))) for w in product((1, 0), repeat=3)})}
    out["by-c2"] = [q(P(three, on("A"), on("S"))), q(P(three, on("A"), on("S ~B")))]
    pairs = list(combinations(range(5), 2))
    seen, best = [True] * 3, {}
    for mask in range(2 ** 10):                                      # arrows that go forward in an order: every network, up to its names
        arrows = [p for i, p in enumerate(pairs) if mask >> i & 1]
        inn = [sum(b == v for _, b in arrows) for v in range(5)]
        cost = sum(2 ** m for m in inn)
        seen[0] &= len(arrows) <= 10
        seen[1] &= 0 in inn
        seen[2] &= len(arrows) != 10 or cost == 31
        lo, hi = best.get(len(arrows), (99, 0))
        best[len(arrows)] = (min(lo, cost), max(hi, cost))
    fewer = all(best[a][1] <= best[b][0] for a in best for b in best if a < b)
    assert best[4][1] == 20 and best[6][0] <= 13
    out["by-c3"] = mc.letters(*seen, fewer)
    n = {"S": ((), {(): F(".2")}), "K": ((), {(): F(1, 2)}), "T": (("S", "K"), {(1, 1): F(0), (1, 0): F(1), (0, 1): F(1), (0, 0): F(0)})}
    out["by-c4"] = [q(P(n, on("S"), on("T"))), q(P(n, on("S"), on("T K")))]
    return out
