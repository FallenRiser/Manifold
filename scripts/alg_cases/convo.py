"""Answers for convolutional-networks/edges-by-hand. Every window is slid over its picture, place by place."""
import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/images/edges.tsx", "src/app/learn/convolutional-networks/edges-by-hand/page.tsx"
q, R = mc.q, sp.Rational


def slide(row, w, pad=0, stride=1):
    row = [0] * pad + list(row) + [0] * pad
    return [sum(a * b for a, b in zip(row[i:i + len(w)], w)) for i in range(0, len(row) - len(w) + 1, stride)]


def over(P, W, pad=0, stride=1):
    P, W = [list(r) for r in P], [list(r) for r in W]
    n = len(P[0]) + 2 * pad
    P = [[0] * n for _ in range(pad)] + [[0] * pad + r + [0] * pad for r in P] + [[0] * n for _ in range(pad)]
    a, b = len(W), len(W[0])
    return [[sum(P[i + y][j + x] * W[y][x] for y in range(a) for x in range(b)) for j in range(0, n - b + 1, stride)] for i in range(0, len(P) - a + 1, stride)]


flat = lambda M: [v for r in M for v in r]


def compute():
    out = {}
    out["c-w1"] = slide([2, 2, 2, 8, 8, 8], [-1, 0, 1])
    out["c-w2"] = flat(over([[0, 0, 5, 5]] * 4, [[-1, 0, 1]] * 3))
    out["c-w3"] = flat(over([[0, 0, 0, 0], [0, 9, 0, 0], [0, 0, 0, 0], [0, 0, 0, 18]], [[R(1, 9)] * 3] * 3))
    P = [[0, 0, 0], [0, 0, 0], [0, 1, 2]]
    gx, gy = over(P, [[-1, 0, 1]] * 3)[0][0], over(P, [[-1] * 3, [0] * 3, [1] * 3])[0][0]
    out["c-w4"] = [q(gx), q(gy), sp.sqrt(gx ** 2 + gy ** 2)]

    out["ed-a1"] = slide([1, 4, 4, 2], [-1, 1])
    out["ed-a2"] = slide([3, 6, 9, 0], [R(1, 3)] * 3)
    c = 7
    out["ed-a3"] = mc.letters(True, slide([c] * 4, [2, -3, 1]) == [0, 0], slide([c] * 4, [2, -3, 2]) == [c, c], len(slide([c] * 9, [1, 1, 1])) == 9)
    v = over([[1, 2, 0], [0, 1, 3], [2, 1, 0]], [[0, 1, 0], [1, -4, 1], [0, 1, 0]])[0][0]
    out["ed-a4"] = [q(v), q(max(0, v - 3))]
    out["ed-a5"] = [q(len(flat(over([[0] * 5] * 6, [[1] * 3] * 3)))), q(len(slide([0] * 10, [1] * 4)))]
    out["ed-b1"] = flat(over([[3, 3, 0]] * 3, [[1, -1]] * 2))
    out["ed-b2"] = slide([4, 4, 4], [1, 1, 1], pad=1) + [slide([4] * 5, [1, 1, 1])[1]]
    out["ed-b3"] = slide([1, 0, 2, 3, 1, 1, 4], [1, 1, 1], stride=2)
    a, b = slide([0, 1, 5, 1, 0, 0, 0], [1, 2, 1]), slide([0, 0, 1, 5, 1, 0, 0], [1, 2, 1])
    out["ed-b4"] = [q(max(a)), q(a.index(max(a)) + 1), q(b.index(max(b)) + 1)]
    assert max(a) == max(b) and a == [7, 12, 7, 1, 0]
    E = [[0, 1, 1]] * 3
    W = [[[-1, 0, 1]] * 3, [[-1] * 3, [0] * 3, [1] * 3], [[0, 1, 0], [1, -4, 1], [0, 1, 0]], [[0] * 3, [0, 1, 0], [0] * 3]]
    out["ed-b5"] = mc.letters(*(over(E, w)[0][0] != 0 for w in W))
    k = [R(1, 4), R(2, 4), R(1, 4)]
    B = [[a * b for b in k] for a in k]
    assert sum(flat(B)) == 1
    out["ed-c1"] = [B[1][1], B[0][0], q(9), q(6)]
    s = [q(1)]
    for _ in range(3):
        s = slide([0] + s + [0], [1, 1])
    out["ed-c2"] = s
    b, c = sp.symbols("b c")
    z = sp.solve([1 + b + c, -1 + c], [b, c])
    w = [1, z[b], z[c]]
    assert slide([2, 4, 6, 8], w) == [0, 0]
    out["ed-c3"] = [w[1], w[2], *slide([0, 0, 3, 3], w)]
    w = [1, 3, 1]
    u = [x - R(sum(w), 3) for x in w]
    out["ed-c4"] = [q(slide(p, w)[0]) for p in ([1, 3, 1], [4, 4, 4])] + [slide(p, u)[0] for p in ([1, 3, 1], [4, 4, 4])]
    return out
