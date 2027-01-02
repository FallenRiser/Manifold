"""Answers for text-as-numbers/counting-by-hand: every row is counted from the text on the page, every angle from the rows."""
import re
from collections import Counter

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/counting.tsx", "src/app/learn/text-as-numbers/counting-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def row(text, cols):
    c = Counter(text.split())
    return [c[w] for w in cols]


def rarity(texts, w):
    return sp.log(R(len(texts), sum(w in t.split() for t in texts)), 2)


def length(a):
    return sp.sqrt(sum(sp.Integer(1) * x * x for x in a))


def cos(a, b):
    return sp.simplify(sum(x * y for x, y in zip(a, b)) / length(a) / length(b))


def runs(words, n):
    return [tuple(words[i:i + n]) for i in range(len(words) - n + 1)]


def compute():
    out = {}
    page, mod = (mc.ROOT / PAGE).read_text(encoding="utf-8"), (mc.ROOT / MOD).read_text(encoding="utf-8")
    # the four texts at the top of the page
    four = [t.split("  ")[1] for t in re.findall(r'name: "(\d  [^"]+)"', page)]
    cols = sorted({w for t in four for w in t.split()})
    assert [row(t, cols) for t in four] == [eval(c) for c in re.findall(r"cells: (\[[^\]]+\])", page)]
    w = {c: rarity(four, c) for c in cols}
    assert abs(float(w["hot"]) - .42) < .005 and all(w[c] == 1 for c in cols if c != "hot")
    v = [[n * w[c] for n, c in zip(row(t, cols), cols)] for t in four]
    assert abs(float(cos(v[0], v[2])) - .65) < .005

    text = re.search(r"score of &ldquo;([^&]+)&rdquo;\?", page)[1]
    s = R(1, 5) + sum(n * k for n, k in zip(row(text, ["good", "cold", "slow"]), [R(3, 2), -2, R(-6, 5)]))
    out["c-w1"] = [s, 1 / (1 + sp.exp(-s))]
    out["c-w2"] = [c * sp.log(R(64, n), 2) for c, n in ((3, 4), (2, 32), (5, 64))]
    a, A, B = (1, 2, 0), (3, 6, 0), (0, 2, 1)
    d = lambda x, y: length([i - j for i, j in zip(x, y)])
    out["c-w3"] = [d(a, A), d(a, B), cos(a, A), cos(a, B)]
    out["c-w4"] = [R(50_000 * 80_000 * 8, 10 ** 9), R(50_000 * 60 * 12, 10 ** 6)]

    t1 = re.search(r"What row do you get for &ldquo;([^&]+)&rdquo;", mod)[1]
    out["cnt-a1"] = [q(x) for x in row(t1, ["cake", "coffee", "good", "not"])]
    out["cnt-a2"] = [3 * sp.log(R(1024, 16), 2), next(q(n) for n in range(1, 1025) if sp.log(R(1024, n), 2) == 1)]
    out["cnt-a3"] = [cos((3, 4), (4, 3))]
    vocab = [f"v{i}" for i in range(8000)]
    t = "v1 v2 v2 v3 new".split() + [f"v{i}" for i in range(100, 125)]
    r4 = row(" ".join(t), vocab)
    out["cnt-a4"] = mc.letters(len(r4) == 8000, sum(x > 0 for x in r4) <= 30, sum(r4) == len(t), False)
    assert len(t) == 30
    words = list(range(20))
    out["cnt-a5"] = [q(len(runs(words, 2))), q(len(runs(words, 3))), q(1000 * 1000)]

    tab = [x.split()[1].replace("_", " ") for x in re.search(r'cols="number text" rows="([^"]+)"', mod)[1].split(" | ")]
    c3 = ["cake", "bread", "soup", "tea"]
    wt = {c: rarity(tab, c) for c in c3}
    vec = [[n * wt[c] for n, c in zip(row(x, c3), c3)] for x in tab]
    assert [wt[c] for c in c3] == [1, 1, 2, 0]
    out["cnt-b1"] = [vec[0][3], vec[1][2], cos(vec[0], vec[3])]
    a, b = (2, 1, 2), (1, 2, 2)
    b3 = [3 * x for x in b]
    out["cnt-b2"] = [cos(a, b3), q(sum(x * y for x, y in zip(a, b3)))]
    assert cos(a, b) == cos(a, b3)
    # statements about rarity, tried on the four texts of B1
    two = [cos([sp.log(2) * x for x in vec[i]], [sp.log(2) * x for x in vec[j]]) == cos(vec[i], vec[j]) for i in range(1, 4) for j in range(1, 4)]
    out["cnt-b3"] = mc.letters(wt["tea"] == 0, vec[1][2] == wt["soup"], all(two), rarity(tab + ["milk"] * 4, "cake") > wt["cake"])
    out["cnt-b4"] = [R(3, 2) - R(8, 10), R(3, 2) - R(8, 10) - R(5, 2)]
    out["cnt-b5"] = [R(80, 10_000), q(2 * 80 * 2000)]

    x = [4] + [1] * 9 + [0] * 9
    y = [4] + [0] * 9 + [1] * 9
    out["cnt-c1"] = [cos(x, y), sp.log(1, 2) * 16]
    k = sp.Symbol("k")
    out["cnt-c2"] = [sp.solve(2 - 2 * k - 1, k)[0], sp.sqrt(2 - 2 * 0)]
    # a walk through all pairs of 10 words exists: in and out degree are equal, so an Euler circuit does
    out["cnt-c3"] = [q(min(499, 10 ** 2)), q(min(499, 1000 ** 2))]
    N, n = 32, 1
    assert sp.log(R(N, n), 2) == 5
    out["cnt-c4"] = [sp.log(R(2 * N, 2 * n), 2), sp.log(R(2 * N, n), 2)]
    return out
