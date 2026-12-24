"""Answers for databases/bins-samples-and-codes. Bins are filled value by value, entropy comes from its definition, and the best code is
searched over all possible lists of code lengths (Kraft), not built with Huffman's merges."""
import math
import re
from collections import Counter
from fractions import Fraction as F
from functools import lru_cache
from itertools import combinations, groupby, product

import math_cases as mc

MOD, PAGE = "src/content/databases/reduction.tsx", "src/app/learn/databases/bins-samples-and-codes/page.tsx"
q = mc.q
mean = lambda xs: F(sum(xs)) / len(xs)


def width_bins(xs, k):
    lo, hi = min(xs), max(xs)
    edges = [lo + F(hi - lo) / k * i for i in range(k + 1)]
    return [[x for x in xs if edges[i] <= x < edges[i + 1] or (i == k - 1 and x == hi)] for i in range(k)], edges


def depth_bins(xs, k):
    xs, d = sorted(xs), len(xs) // k
    assert len(xs) % k == 0
    return [xs[i * d:(i + 1) * d] for i in range(k)]


nearer = lambda x, b: min((abs(x - min(b)), min(b)), (abs(x - max(b)), max(b)))[1]
H = lambda *ps: sum(p * math.log2(1 / p) for p in map(float, ps) if p)


@lru_cache(None)
def lengths(n):
    "every list of code lengths (longest last) that a full binary tree with n leaves can have"
    if n == 1:
        return frozenset({(0,)})
    out = set()
    for a in range(1, n // 2 + 1):
        for s, t in product(lengths(a), lengths(n - a)):
            out.add(tuple(sorted(v + 1 for v in s + t)))
    return frozenset(out)


def best_code(counts):
    "smallest total of count times length over every possible tree, and the longest word in the best one"
    cs = sorted(counts, reverse=True)
    return min((sum(c * v for c, v in zip(cs, ls)), max(ls)) for ls in lengths(len(cs)))


runs = lambda s: len([1 for _ in groupby(s)])


def compute():
    out = {}
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")

    # --- the text ---
    text = [3, 5, 6, 8, 9, 11, 12, 14, 17, 20, 23, 60]
    lab = (mc.ROOT / "src/components/labs/BinningLab.tsx").read_text(encoding="utf-8")
    assert [int(v) for v in re.search(r"VALUES = \[([^\]]+)\]", lab)[1].split(",")] == text and "3, 5, 6, 8, 9, 11, 12, 14, 17, 20, 23 and 60" in page
    wb, edges = width_bins(text, 3)
    assert [len(b) for b in wb] == [10, 1, 1] and edges[1] - edges[0] == 19
    err = lambda bs: sum((x - mean(b)) ** 2 for b in bs if b for x in b)
    assert depth_bins(text, 3)[-1] == [17, 20, 23, 60] and all(err(width_bins(text, k)[0]) < err(depth_bins(text, k)) for k in (2, 3, 4, 6))
    assert any(not b for b in width_bins(text, 4)[0]) and all(depth_bins(text, 6))
    assert (round(H(F(1, 4), F(3, 4)), 3), round(H(F(1, 3), F(2, 3)), 3)) == (.811, .918)
    tree = re.search(r'TreeDraw t="([^"]+)"', page)[1]                        # the drawn tree: weights add up, leaves are the counts

    def grow(s):
        "(weight, [(letter, count, code)], sum of inner weights)"
        m = re.match(r"([A-Z]?)(\d+)", s)
        if m[1]:
            return int(m[2]), [(m[1], int(m[2]), "")], 0, s[m.end():]
        a = grow(s[m.end() + 1:])
        b = grow(a[3][1:])
        assert a[0] + b[0] == int(m[2])
        return int(m[2]), [(x, c, "0" + w) for x, c, w in a[1]] + [(x, c, "1" + w) for x, c, w in b[1]], a[2] + b[2] + int(m[2]), b[3][1:]
    _, leaves, total, rest = grow(tree)
    assert not rest and {x: w for x, _, w in leaves} == {"C": "00", "A": "010", "B": "011", "D": "10", "E": "11"} and {x: c for x, c, _ in leaves} == dict(A=4, B=5, C=7, D=10, E=14)
    assert total == 89 == sum(c * len(w) for _, c, w in leaves) == best_code([4, 5, 7, 10, 14])[0]
    for name, on in re.findall(r'\["([\w ]+)", "[^"]+", \[([\d, ]+)\]\]', page):   # the four small pictures
        on = [int(v) for v in on.split(",")]
        groups = Counter(v // 4 for v in on)
        if name == "systematic":
            assert {b - a for a, b in zip(on, on[1:])} == {4} and len(on) == 6
        elif name == "stratified":
            assert sorted(groups.values()) == [1] * 6
        elif name == "cluster":
            assert sorted(groups.values()) == [4, 4]
        else:
            assert len(on) == 6 and len(groups) < 6

    # --- worked examples ---
    xs = [2, 4, 6, 7, 8, 12, 13, 15, 32]
    out["r-w1"] = [q(len(b)) for b in width_bins(xs, 3)[0]] + [q(mean(b)) for b in depth_bins(xs, 3)]
    assert width_bins(xs, 3)[1] == [2, 12, 22, 32] and mean(xs) == 11
    buys = "NNYNYYYY"
    ent = lambda s: H(*[F(c, len(s)) for c in Counter(s).values()])
    cut = lambda i: i / 8 * ent(buys[:i]) + (8 - i) / 8 * ent(buys[i:])
    best = min(range(1, 8), key=cut)
    assert best == 4 and [round(cut(i), 3) for i in (2, 3, 4)] == [.488, .796, .406] and round(ent(buys), 4) == .9544 and round(cut(4), 4) == .4056
    assert (round(H(F(1, 6), F(5, 6)), 3), round(H(F(1, 5), F(4, 5)), 3), round(H(F(3, 8), F(5, 8)), 3)) == (.65, .722, .954)
    sp = lambda v: mc.sp.Float(v, 15)
    out["r-w2"] = [sp(cut(best)), sp(ent(buys) - cut(best))]
    size, mins = [300, 200, 100], [60, 75, 90]
    out["r-w3"] = [q(F(s * 60, 600)) for s in size] + [q(F(sum(s * m for s, m in zip(size, mins)), 600)), q(mean(mins))]
    counts = [3, 5, 6, 12, 24]
    assert best_code([10] * 4)[0] == 80 and 10 * (3 + 3 + 2 + 1) == 90
    out["r-w4"] = [q(best_code(counts)[0]), q(3 * sum(counts)), q(F(best_code(counts)[0], sum(counts)))]

    # --- band 1 ---
    edges = [5 + F(40, 4) * i for i in range(5)]
    out["rd-a1"] = [q(edges[1] - edges[0]), q(sum(e <= 27 for e in edges))]
    b = depth_bins([1, 2, 6, 8, 9, 10, 12, 15, 18, 20, 26, 29], 4)
    out["rd-a2"] = [q(mean(b[1])), q(nearer(26, b[3]))]

    def lossless(f, inputs):
        seen = {}
        return all(seen.setdefault(f(x), x) == x for x in inputs)
    words = ["".join(p) for n in range(1, 6) for p in product("AB", repeat=n)]
    rle = lambda s: tuple((c, len(list(g))) for c, g in groupby(s))
    dic = lambda s: (tuple(dict.fromkeys(s)), tuple(list(dict.fromkeys(s)).index(c) for c in s))
    rows = list(product(range(3), repeat=3))
    out["rd-a3"] = mc.letters(lossless(rle, words), lossless(lambda v: round(v), [19.8, 20.3, 21]), lossless(dic, words), lossless(lambda v: v[:2], rows))
    cols = re.findall(r"<code>([A-C]{15})</code>", (mc.ROOT / MOD).read_text(encoding="utf-8"))
    assert len(cols) == 2
    out["rd-a4"] = [q(2 * runs(c)) for c in cols]
    kinds = {"some of every group": "stratified", "all of some groups": "cluster", "fixed step": "systematic"}
    out["rd-a5"] = mc.letters(kinds["fixed step"] == "systematic", kinds["all of some groups"] == "stratified", kinds["some of every group"] == "stratified", True)

    # --- band 2 ---
    total, longest = best_code([1, 2, 4, 8, 16, 32])
    out["rd-b1"] = [q(total), q(longest)]
    assert 3 * 63 == 189
    bits = next(b for b in range(30) if 2 ** b >= 300)
    out["rd-b2"] = [q(bits), q(F(1_000_000 * bits, 8) + 300 * 20)]
    assert 17 < 20e6 / 1131000 < 18
    out["rd-b3"] = [q(F(800, 40)), q(F(150, 40)), q(F(50, 20))]
    big = list(range(1, 12)) + [1000]
    same = [1, 7, 7, 7, 7, 9]
    metres = [F(v, 10) for v in (11, 13, 18, 25, 26, 40)]
    group = lambda xs: [len(b) for b in width_bins(xs, 3)[0]]
    out["rd-b4"] = mc.letters(max(group(big)) == 11, any(7 in a and 7 in b for a, b in combinations(depth_bins(same, 2), 2)), len(set(len(b) for b in width_bins([1, 2, 3, 100], 2)[0])) == 1,
                              group(metres) != group([100 * v for v in metres]))
    assert group(big) != group([math.log(v) for v in big])
    P, Q = ("YYYY", "YYYNNN"), ("YYYYY", "YYNNN")
    w = lambda c: sum(len(s) / 10 * round(ent(s), 3) for s in c)
    out["rd-b5"] = [sp(w(P)), sp(w(Q))]
    bs = [[2, 4, 9], [10, 10, 13]]
    out["rd-b6"] = [q(err(bs)), q(sum((x - nearer(x, b)) ** 2 for b in bs for x in b))]
    days = list(range(3650))
    starts = [days[s::7] for s in range(7)]
    out["rd-b7"] = mc.letters(sorted(d for s in starts for d in s) == days, all(len({d % 7 for d in s}) == 7 for s in starts), False, all(len({d % 7 for d in days[s::10]}) == 7 for s in range(10)))
    assert all(len({d % 7 for d in s}) == 1 and len(s) > 500 for s in starts) and [10 * i % 7 for i in range(7)] == [0, 3, 6, 2, 5, 1, 4]
    code = {"0": "A", "10": "B", "110": "C", "111": "D"}
    got, w = "", ""
    for bit in "0110100111":
        w += bit
        if w in code:
            got, w = got + code[w], ""
    assert got == "ACBAD" and not w and best_code([50, 25, 15, 10])[0] == 175
    out["rd-b8"] = [q(len(got)), q(50 * 1 + 25 * 2 + 15 * 3 + 10 * 3)]

    # --- band 3 ---
    ways = {ls for ls in lengths(10) if sum(ls) == min(map(sum, lengths(10)))}
    assert len(ways) == 1
    ls = ways.pop()
    out["rd-c1"] = [q(ls.count(4)), q(F(sum(ls), 10))]
    assert 3.32 < math.log2(10) < 3.33
    # small version of the runs question by brute force, then the same formula at full size
    for a, b in ((4, 2), (5, 3), (3, 3)):
        most = max(runs(s) for s in {p for p in __import__("itertools").permutations("X" * a + "YZW"[:b])})
        assert most == min(2 * b + 1, a + b)
    column = ("X", "o") * 400 + ("X",) * 200
    out["rd-c2"] = [q(5), q(runs(column))]
    p2 = (.5, .25, .125, .125)
    ok_c = True
    for cs in product(range(1, 9), repeat=4):
        n = sum(cs)
        avg, e = best_code(cs)[0] / n, H(*[c / n for c in cs])
        ok_c &= e - 1e-9 <= avg < e + 1
    out["rd-c3"] = mc.letters(ok_c, abs(best_code([4, 2, 1, 1])[0] / 8 - H(*p2)) < 1e-12, ok_c, abs(best_code([99, 1])[0] / 100 - H(.99, .01)) < .1)
    assert round(H(.99, .01), 2) == .08 and H(*p2) == 1.75
    town = [10] * 4 + [30] * 4
    var = lambda es: sum(p * (v - 20) ** 2 for v, p in es)
    strat = [(F(a + b, 2), F(1, 16)) for a in town[:4] for b in town[4:]]
    two = [(F(a + b, 2), F(1, 64)) for a in town for b in town]
    clus = [(mean(town[:4]), F(1, 2)), (mean(town[4:]), F(1, 2))]
    out["rd-c4"] = [q(var(e)) for e in (strat, two, clus)]
    return out
