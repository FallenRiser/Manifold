"""Answers for attention-and-transformers/heads-by-hand. Whole tables of scores, covered and uncovered."""
import json

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/language/heads.tsx", "src/app/learn/attention-and-transformers/heads-by-hand/page.tsx"
q, R, ln = mc.q, sp.Rational, sp.log


def rows(S, cover=False):
    out = []
    for i in range(S.rows):
        e = [0 if cover and j > i else sp.exp(S[i, j]) for j in range(S.cols)]
        out.append([sp.simplify(x / sum(e)) for x in e])
    return sp.Matrix(out)


def compute():
    out = {}
    I = sp.eye(2)
    X = sp.Matrix([[1, 0], [0, 1], [1, 1]])
    W = rows(X * X.T * ln(2), True)
    out["h-w1"] = list(W.row(2)) + list((W * sp.Matrix([6, 3, 9])).row(2))
    out["h-w2"] = [q(768 // 12), q(4 * 768 * 768), q(4 * 64 * 64 * 0 + 768 * 64 * 3)]
    W = rows(sp.Matrix([[0, ln(3), 0], [0, 0, ln(2)], [ln(4), 0, 0]]), True)
    out["h-w3"] = list(W.row(1)) + list(W.row(2))
    a, b = sp.Matrix([[1, 0]]), sp.Matrix([[0, 1]])
    v = sp.Matrix([[2], [9]])
    out["h-w4"] = [(a * v)[0], (b * v)[0], (b * v)[0] - (a * v)[0], ((a + b) / 2 * v)[0]]

    out["hd-a1"] = list(rows(sp.Matrix([[0] * 4, [1, 1, 9, 9], [0] * 4, [0] * 4]), True).row(1))
    assert float(sum(list(rows(sp.Matrix([[1, 1, 9, 9]])).row(0))[:2])) < .0004
    out["hd-a2"] = [q(512 // 8), q(4 * 512 ** 2)]
    out["hd-a3"] = mc.letters(4 * (8 * 64) * 512 == 4 * 512 * 512, False, True, False)
    n = sum(1 for i in range(6) for j in range(6) if j <= i)
    out["hd-a4"] = [q(n), q(36 - n)]
    out["hd-a5"] = list(sp.Matrix([[1, 2, 0, -1]]) * sp.Matrix([[1, 0], [0, 1], [1, 0], [0, 1]]))
    out["hd-b1"] = list(rows(ln(3) * I) * I)
    out["hd-b2"] = list(rows(ln(3) * I, True) * I)
    Z, v = sp.zeros(3, 3), sp.Matrix([2, 5, 8])
    out["hd-b3"] = [(rows(Z) * v)[0], *(rows(Z, True) * v)]
    A = sp.Matrix([[1, 2], [0, 1], [3, 1]])
    S = A * A.T
    out["hd-b4"] = mc.letters(True, S == S.T, False, False)
    out["hd-b5"] = [q(3 - 7), R(3 + 7, 2), R(7 + 3, 2)]
    out["hd-c1"] = [q(2 * 1000 ** 2 * 64), R(2000 ** 2, 1000 ** 2)]
    Q, K = sp.randMatrix(9, 3, -5, 5, seed=1), sp.randMatrix(9, 3, -5, 5, seed=2)
    assert (Q * K.T).rank() == 3
    out["hd-c2"] = [q(min(1000, 512 // 8))]
    W = rows(Z, True)
    out["hd-c3"] = [(W * sp.Matrix([4, 8, 0]))[2], sum(W.col(0))]
    m = json.loads((mc.ROOT / "src/data/attnFacts.json").read_text(encoding="utf-8"))["maps"]["2 layers"]
    top = {max(range(len(a[1])), key=lambda i: a[1][i]) for a, ok in zip(m["maps"], m["right"]) if ok > .99}
    out["hd-c4"] = mc.letters(True, False, len(top) < 2, True)
    return out
