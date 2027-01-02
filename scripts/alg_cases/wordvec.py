"""Answers for text-as-numbers/vectors-by-hand. Steps are taken with exact fractions, best values are searched, never copied."""
import re

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/vectors.tsx", "src/app/learn/text-as-numbers/vectors-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def near(words, i, win):
    return [words[j] for j in range(max(0, i - win), min(len(words), i + win + 1)) if j != i]


def table(lines, win):
    t = {}
    for l in lines:
        w = l.split()
        for i in range(len(w)):
            for n in near(w, i, win):
                t[w[i], n] = t.get((w[i], n), 0) + 1
    return t


def surprise(k, a, b, N):
    return sp.log(R(k * N, a * b), 2)


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def cos(a, b):
    return sp.simplify(dot(a, b) / sp.sqrt(dot(a, a)) / sp.sqrt(dot(b, b)))


def softmax(z):
    e = [sp.exp(x) for x in z]
    return [sp.simplify(x / sum(e)) for x in e]


def compute():
    out = {}
    V = sp.Matrix
    out["w-w1"] = [R(64 * 32, 1024), surprise(16, 64, 32, 1024)]
    p = softmax([0, sp.log(2), sp.log(5)])
    out["w-w2"] = [p[1], -sp.log(p[1], 2)]
    c, o, n, eta = V([1, 0]), V([0, 1]), V([0, 2]), R(2, 5)
    sig = lambda x: 1 / (1 + sp.exp(-x))
    eo, en = sig(c.dot(o)) - 1, sig(c.dot(n))
    o2, c2 = o - eta * eo * c, c - eta * (eo * o + en * n)
    out["w-w3"] = [*o2, *c2]
    walk, walked, jump, jumped = (1, 1), (1, 3), (4, 1), (5, 4)
    s = [b - a + d for a, b, d in zip(walk, walked, jump)]
    out["w-w4"] = [*map(q, s), cos(s, jumped), cos(s, jump)]

    w = "the cook pours hot tea into a cup".split()
    out["wv-a1"] = [q(len(near(w, 4, 2))), q(len(near(w, 0, 2)))]
    assert [len(near(w, i, 2)) for i in range(8)] == [2, 3, 4, 4, 4, 4, 3, 2] and sum(len(near(w, i, 1)) for i in range(8)) == 14
    out["wv-a2"] = [R(200 * 500, 10_000), surprise(40, 200, 500, 10_000)]
    u, v, x = (2, -1), (-4, 2), (1, 2)
    out["wv-a3"] = [cos(u, v), cos(u, x)]
    # good and bad in the same places; a turn keeps cosines
    t = table(["the soup was good", "the soup was bad", "the tea was good", "the tea was bad"], 2)
    keys = sorted({k for _, k in t})
    row = lambda z: [t.get((z, k), 0) for k in keys]
    turn = lambda z: (R(3, 5) * z[0] - R(4, 5) * z[1], R(4, 5) * z[0] + R(3, 5) * z[1])
    out["wv-a4"] = mc.letters(cos(row("good"), row("bad")) == 1, cos(row("good"), row("bad")) < 0, cos(turn(u), turn((3, 5))) == cos(u, (3, 5)), False)
    out["wv-a5"] = [q(2 * 8000 * 100), q(20 * 100)]

    s1 = surprise(5, 400, 200, 8000)
    out["wv-b1"] = [s1, sp.Max(s1, 0), next(q(k) for k in range(1, 201) if surprise(k, 400, 200, 8000) == 3)]
    p = softmax([0, sp.log(3), sp.log(4)])
    out["wv-b2"] = [p[1], -sp.log(p[0], 2)]
    res = [b - a + d for a, b, d in zip((2, 1), (2, 4), (5, 1))]
    out["wv-b3"] = [*map(q, res), cos(res, (5, 1))]
    out["wv-b4"] = [q(50_000 * 300), q(6 * 300)]
    lab = (mc.ROOT / "src/components/labs/WindowLab.tsx").read_text(encoding="utf-8")
    lines = re.findall(r'"([^"]+)"', re.search(r"LINES = \[(.*?)\];", lab)[1])
    t2 = table(lines, 2)
    share = {b for a, b in t2 if a == "coffee"} & {b for a, b in t2 if a == "tea"}
    assert len(share) == 7 and not any("coffee" in l and "tea" in l.split() for l in lines)
    back = table([" ".join(reversed(l.split())) for l in lines], 2)
    out["wv-b5"] = mc.letters(sum(table(lines, 3).values()) > sum(t2.values()), True, not share, back == t2)       # the second was measured on the forum posts

    a, b = (1, 0), (3, 4)
    turn2 = lambda z: (-2 * z[1], 2 * z[0])
    assert dot(a, b) == 3 and cos(a, b) == R(3, 5)
    out["wv-c1"] = [cos(turn2(a), turn2(b)), q(dot(turn2(a), turn2(b)))]
    out["wv-c2"] = [surprise(k, k, k, 2 ** 20) for k in (2, 1024)]
    z = sp.Symbol("z", real=True)
    best = sp.solve(sp.diff(-30 * sp.log(sig(z)) - 10 * sp.log(1 - sig(z)), z), z)
    best = [sp.simplify(k) for k in best if sp.im(k) == 0]
    out["wv-c3"] = [sp.simplify(sig(best[0])), best[0]]
    out["wv-c4"] = [q(sp.eye(2).rank()), q(sp.eye(100).rank())]
    return out
