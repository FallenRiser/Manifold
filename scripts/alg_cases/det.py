"""Answers for math-foundations/determinants. Every determinant is the sum over all permutations, so none of the page's shortcuts is
used to check itself. Matrices are read from the page. `equations` also evaluates every chain of equal numbers that stands in the formulas."""
import random
import re
from itertools import permutations, product
from math import gcd

import numpy as np
import sympy as sp
from sympy.parsing.sympy_parser import implicit_multiplication, parse_expr, split_symbols, standard_transformations

import math_cases as mc

M, N, R = sp.Matrix, sp.Integer, sp.Rational
PAGE, SET = "src/app/learn/math-foundations/determinants/page.tsx", "src/content/math/determinants.tsx"
SYM = {c: sp.Symbol(c) for c in "abcdkmnpqrstuvwxyzABCDEIJLMNOPQRSUVWXYZ"}
x, y, z, k = (SYM[c] for c in "xyzk")
rnd = random.Random(11)
# two options of a problem, which are wrong on purpose
WRONG = (r"\begin{vmatrix}0&0&2\\0&3&0\\4&0&0\end{vmatrix} = 24", r"\begin{vmatrix}2&4\\6&8\end{vmatrix} = 2\begin{vmatrix}1&2\\3&4\end{vmatrix}")


# ---- reading the formulas ----
def tex(s):
    "one formula without an equals sign, as a sympy expression. Raises when it holds words or anything else that isn't arithmetic."
    s = re.sub(r"(?<=\d)\\,(?=\d{3})", "", s)               # 15\,000
    s = re.sub(r"\\left|\\right|\\[;,!]", " ", s).replace(r"\cdot", "*").replace(r"\,", " ")
    s = re.sub(r"\\begin\{vmatrix\}([\s\S]*?)\\end\{vmatrix\}", lambda m: f"({det(grid(m[1]))})", s)
    for _ in range(4):
        s = re.sub(r"\\t?frac(?:\{([^{}]*)\}|(\w))\s*(?:\{([^{}]*)\}|(\w))", lambda m: f"(({m[1] or m[2]})/({m[3] or m[4]}))", s)
        s = re.sub(r"\^\{([^{}]*)\}", r"**(\1)", s)
    s = re.sub(r"\^(\w)", r"**\1", s).strip()
    if not s or re.search(r"[\\{}_&|,:]|\*\s*$|^\s*\*", s):
        raise ValueError(s)
    return parse_expr(s, local_dict=SYM, transformations=(*standard_transformations, split_symbols, implicit_multiplication))


def grid(s):
    return M([[tex(v) for v in row.split("&")] for row in s.split(r"\\")])


def grids(path, marker):
    "all matrices in one problem or worked example, in order"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    t = t[t.index(marker) + len(marker):]
    t = t[:re.search(r"\n    id: |<Worked|<Proof|$(?![\s\S])", t).start()]
    return [grid(m) for m in re.findall(r"\\begin\{[pv]matrix\}([\s\S]*?)\\end\{[pv]matrix\}", t)]


def equations(path, wrong=()):
    """Every chain a = b = c in the formulas of a file. Sides that are arithmetic must agree. Returns how many chains agreed, and
    those with a side that couldn't be read. `wrong` holds statements that are meant to be wrong, such as an option of a problem."""
    t, good, look = (mc.ROOT / path).read_text(encoding="utf-8"), 0, []
    for f in re.findall(r"r`([^`]*)`", t):
        f = re.sub(r"\\begin\{(gathered|aligned)\}|\\end\{(gathered|aligned)\}", "", f) if re.search(r"\\begin\{(gathered|aligned)\}", f) else f
        if "matrix}" not in f:                              # the rows of a gathered formula are equations of their own
            f = f.replace(r"\\", r"\qquad ")
        for piece in re.split(r"\\qquad(?:\\text\{\w+\}\\qquad)?|\\Rightarrow|\\[lg]e\b|\\ne\b|\\to\b", re.sub(r"\\qquad\s*=", "=", f)):
            piece, vals = piece.strip(), []
            sides = [s.strip(" .,") for s in re.split(r"(?<![<>!])=", piece)]
            if len(sides) < 2 or piece in wrong:
                continue
            for s in sides:
                try:
                    vals.append(tex(s))
                except Exception:                           # words, vectors, names of rows
                    pass
            same = all(sp.simplify(v - vals[0]) == 0 for v in vals)
            assert same or any(v.free_symbols for v in vals), f"wrong in {path}: {piece}"
            good += same and len(vals) > 1
            look += [] if same and len(vals) == len(sides) else [piece]
    return good, look


# ---- determinants from the definition ----
def sign(s):
    return (-1) ** sum(s[i] > s[j] for i in range(len(s)) for j in range(i + 1, len(s)))


def det(A):
    A, n = M(A), M(A).rows
    return sp.expand(sum(sign(s) * sp.prod([A[i, s[i]] for i in range(n)]) for s in permutations(range(n))))


def adj(A):
    n = A.rows
    return M(n, n, lambda i, j: (-1) ** (i + j) * det(A.extract([a for a in range(n) if a != j], [b for b in range(n) if b != i])) if n > 1 else 1)


def some(n, d=None, lo=-3, hi=3):
    "a random matrix of whole numbers, with determinant d if one is asked for"
    if d is None:
        return M(n, n, lambda i, j: rnd.randint(lo, hi))
    A = sp.eye(n)
    A[0, 0] = d
    for _ in range(3 * n):
        i, j = rnd.sample(range(n), 2)
        A = A.elementary_row_op("n->n+km", k=rnd.randint(-2, 2), row1=i, row2=j) if rnd.random() < 0.5 else A.elementary_col_op("n->n+km", k=rnd.randint(-2, 2), col1=i, col2=j)
    assert det(A) == d
    return A


shoe = lambda P: abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / N(2)
diag = lambda n, d, e: M(n, n, lambda i, j: d if i == j else e)
cols = lambda *c: M.hstack(*c)
always = lambda f, n=60: all(f() for _ in range(n))


def one(values):
    "a value that came out the same in every trial"
    values = list(values)
    assert len(set(values)) == 1, values
    return values[0]


def compute():
    out = {}
    assert equations(PAGE)[0] > 12 and equations(SET, WRONG)[0] > 40

    # ---- worked examples ----
    A = grids(PAGE, "n={1}")[0]
    out["d-w1"] = [det(A), det(2 * A)]
    row = lambda X, i, k, j: tuple(X[i, :] + k * X[j, :])
    assert row(A, 1, -2, 0) == (0, 1, 3) and row(A, 2, -3, 0) == (0, -4, -1) and row(M([[0, 1, 3], [0, -4, -1]]), 1, 4, 0) == (0, 0, 11)
    B, *steps = grids(PAGE, "n={2}")
    out["d-w2"] = [det(B)]
    assert [det(s) for s in steps[:2]] == [-97, -97] and min(B[0, a] * B[1, b] * B[2, c] for a, b, c in permutations(range(3))) > 10 ** 6
    assert (det(B) - det(B.applyfunc(lambda v: v % 10))) % 10 == 0 and det(B.applyfunc(lambda v: v % 10)) == 3
    c1, c2, c3 = B.col(0), B.col(1), B.col(2)
    assert det(cols(c1 - c2, c2 - c3, c3 - c1)) == 0 and steps[0] == cols(c1, c2 - c1, c3 - c2)
    trials = [(some(3, 2), some(3, -3)) for _ in range(12)]
    out["d-w3"] = [one(det(-2 * A.T * B.inv()) for A, B in trials), one(det(adj(A)) for A, _ in trials), one(det(M.vstack(A[0, :] + A[1, :], A[1, :], 5 * A[2, :])) for A, _ in trials)]
    assert (-2 * sp.diag(2, 1, 1) * sp.diag(-3, 1, 1).inv()) == sp.diag(R(4, 3), -2, -2)
    out["d-w4"] = [det(diag(4, 5, 2)), *sorted(set(sp.solve(det(diag(4, x, 2)), x)))]
    assert sp.expand(det(diag(4, x, 2)) - (x + 6) * (x - 2) ** 3) == 0

    # ---- rules and patterns the explanation states ----
    for n in (2, 3, 4):
        for _ in range(12):
            A, B, c = some(n), some(n), rnd.randint(-3, 3)
            i, j = rnd.sample(range(n), 2)
            assert det(A.T) == det(A) and det(A * B) == det(A) * det(B) and det(c * A) == c ** n * det(A) and det(A ** 3) == det(A) ** 3
            assert A * adj(A) == det(A) * sp.eye(n) and det(adj(A)) == det(A) ** (n - 1) and (det(A) == 0) == (A.rank() < n)
            assert det(A.elementary_col_op("n->n+km", k=c, col1=i, col2=j)) == det(A) == -det(A.elementary_col_op("n<->m", col1=i, col2=j))
            assert A * B + A == A * (B + sp.eye(n)) and A ** 2 - A == A * (A - sp.eye(n))
            r = rnd.randrange(n)                            # expansion along any row, with the signs of the page
            minor = lambda a, b: A.extract([u for u in range(n) if u != a], [v for v in range(n) if v != b])
            assert sum((-1) ** (r + v) * A[r, v] * det(minor(r, v)) for v in range(n)) == det(A)
            assert sum((-1) ** (u + r) * A[u, r] * det(minor(u, r)) for u in range(n)) == det(A)
        assert sp.expand(det(diag(n, x, y)) - (x - y) ** (n - 1) * (x + (n - 1) * y)) == 0
    assert always(lambda: (lambda S: det(S - S.T) == 0)(some(3)), 30) and always(lambda: (lambda S: det(S - S.T) == 0)(some(5)), 5)
    a, b, c = (SYM[s] for s in "abc")
    three = lambda n, a, b, c: M(n, n, lambda i, j: a if i == j else b if j == i + 1 else c if j == i - 1 else 0)
    D = [N(1)] + [det(three(n, a, b, c)) for n in range(1, 6)]
    assert D[1] == a and D[2] == a ** 2 - b * c and all(sp.expand(D[n] - a * D[n - 1] + b * c * D[n - 2]) == 0 for n in range(2, 6))
    V = M([[1, t, t ** 2] for t in (x, y, z)])
    assert sp.expand(det(V) - (y - x) * (z - x) * (z - y)) == 0
    for _ in range(12):
        P, Q, S = some(2), some(2), some(2)
        assert det(M(sp.BlockMatrix([[P, Q], [sp.zeros(2), S]]))) == det(P) * det(S)
    assert any(det(M(sp.BlockMatrix([[P, Q], [T, S]]))) != det(P) * det(S) - det(Q) * det(T) for P, Q, S, T in [[some(2) for _ in range(4)] for _ in range(5)])

    # ---- band 1 ----
    A = grids(SET, 'id: "dt-a1"')[0]
    shape = [(0, 0), (5, 0), (6, 1), (1, 1)]                # area 5
    assert shoe(shape) == 5
    out["dt-a1"] = [det(A), shoe([tuple(A * M(v)) for v in shape])]
    box = M([[4, 0, 3], [7, -2, 5], [1, 0, 2]]).T
    assert grids(SET, 'id: "dt-a2"')[0] == box
    out["dt-a2"] = [det(box), sp.sqrt(det(box.T * box))]    # the volume from lengths and angles alone
    ok = [True] * 4
    for _ in range(40):
        A = some(3, 6)
        p, q, r = (A.col(i) for i in range(3))
        ok = [o and det(X) == 6 for o, X in zip(ok, (cols(q, r, p), cols(r, q, p), cols(p, q, 2 * r), cols(p, q + 4 * p, r)))]
    out["dt-a3"] = mc.letters(*ok)
    assert sign((1, 2, 0)) == 1 and sign((1, 2, 3, 0)) == -1
    got = []
    for _ in range(12):
        A = some(3, 2)
        p, q, r = (A.col(i) for i in range(3))
        s = R(5, 2) * r + rnd.randint(-3, 3) * p + rnd.randint(-3, 3) * q
        assert det(cols(p, q, s)) == 5
        got.append((det(cols(p, q, r + s)), det(cols(p, q, 3 * r - s)), det(cols(s, q, p))))
    out["dt-a4"] = list(one(got))
    G = grids(SET, 'id: "dt-a5"')
    claims = (30, 24, 0, 2 * det(G[4]))
    out["dt-a5"] = mc.letters(*[det(g) == c for g, c in zip(G, claims)])
    assert det(G[1]) == -24 and [sign(tuple(range(n))[::-1]) for n in (2, 3, 4)] == [-1, -1, 1]

    # ---- band 2 ----
    G = grids(SET, 'id: "dt-b1"')
    out["dt-b1"] = [det(G[0])]
    assert G[1] == G[0].extract([1, 3, 2, 0], range(4)) and det(G[1]) == 26 and det(G[0].extract([1, 3, 0, 2], range(4))) == -26
    G = grids(SET, 'id: "dt-b2"')
    A = G[0].subs(k, 2)
    out["dt-b2"] = sorted(sp.solve(det(G[0]), k))
    assert det(G[0]) == det(G[1]) == det(G[2]) and A[3, :] == 7 * A[0, :] - 3 * A[1, :] + 2 * A[2, :]
    T, A = [(1, 2), (5, 3), (3, 8)], grids(SET, 'id: "dt-b3"')[0]
    out["dt-b3"] = [shoe(T), shoe([tuple(A * M(v)) for v in T])]
    assert det(A) == -2 and [shoe(t) for t in ([(1, 2), (5, 2), (5, 3)], [(5, 3), (5, 8), (3, 8)], [(3, 8), (1, 8), (1, 2)])] == [2, 5, 6]
    I = sp.eye(3)
    pairs = [(A, B) for A, B in [(I, I)] + [(some(3), some(3)) for _ in range(150)] if det(A) and det(B)]
    whole = all(all(v.is_integer for v in some(3, -1).inv()) for _ in range(60))
    out["dt-b4"] = mc.letters(all(det(-A) == det(A) for A, _ in pairs), all(det(A + B) == det(A) + det(B) for A, B in pairs), all(det(A.inv() * B * A) == det(B) for A, B in pairs), whole)
    assert det(-I) == -1 and det(I + I) == 8 and det(-some(4, 3)) == 3
    A = grids(SET, 'id: "dt-b5"')[0]
    inv = A.inv()
    out["dt-b5"] = [inv[1, 2], det(adj(A))]
    assert det(A) == -9 and inv.col(2) == -M([8, -4, -5]) / 9 and (-1) ** 5 * det(A.extract([0, 2], [0, 1])) / det(A) == R(1, 9)
    m = lambda v: diag(4, v, 1)
    out["dt-b6"] = mc.letters(det(m(0)) == 0, m(-3).rank() < 4, det(m(2)) == 5, m(1).rank() == 1)
    assert det(m(0)) == -3 and m(-3) * M([1, 1, 1, 1]) == sp.zeros(4, 1)
    G = grids(SET, 'id: "dt-b7"')
    out["dt-b7"] = mc.letters(*[det(g) == 0 for g in G[:4]])
    assert det(G[0].subs({a: 0, b: 1, c: 2})) == 2 and sp.expand(det(G[0]) - (b - a) * (c - a) * (c - b)) == 0 and det(G[3]) == a ** 2
    D = {n: det(three(n, 3, 1, 2)) for n in range(1, 7)}
    out["dt-b8"] = [D[2], D[3], D[6]]
    assert all(D[n] == 2 ** (n + 1) - 1 for n in D)

    # ---- band 3 ----
    count = lambda n, last: M(n, n, lambda i, j: last if i == j == n - 1 else i * n + j + 1)
    out["dt-c1"] = [det(count(3, 10)), det(count(4, 17))]
    assert det(count(3, 9)) == det(count(4, 16)) == 0
    got = []
    for _ in range(6):
        A = some(4, 2)
        P = some(4, 1)
        C = sp.diag(M([[0, R(3, 2)], [1, 2]]), 1, 1)        # det C = -3/2 and det(I + C) = 6
        B = A * P * C * P.inv()
        assert (det(B), det(A + B)) == (-3, 12)
        got.append((det(A.inv() + B.inv()), det(A * B.inv() + sp.eye(4))))
    out["dt-c2"] = list(one(got))
    pm = np.array(list(product((1, -1), repeat=9)), float).reshape(-1, 3, 3)
    # turning the sign of rows and columns changes only the sign, so the first row and column may be 1
    rest = np.array(list(product((1, -1), repeat=16)), float).reshape(-1, 4, 4)
    big = np.ones((len(rest), 5, 5))
    big[:, 1:, 1:] = rest
    vals = {int(v) for v in np.rint(np.linalg.det(big))}
    out["dt-c3"] = [N(int(np.rint(np.linalg.det(pm)).max())), N(gcd(*vals))]
    ones = lambda n: M(n, n, lambda i, j: -1 if i == j > 0 else 1)
    assert len(pm) == 512 and det(ones(3)) == 4 and det(ones(5)) == 16
    assert {p * s - q * r for p, q, r, s in product((1, -1), repeat=4)} == {-2, 0, 2}
    out["dt-c4"] = [shoe([(t, f(t)) for t in (101, 104, 110)]) for f in (lambda t: t * t, lambda t: 2 * t * t + 5 * t + 7)]
    assert [(t - 101, t * t - 101 ** 2) for t in (104, 110)] == [(3, 615), (9, 1899)]
    return out


if __name__ == "__main__":                                  # what the reader of this file still has to check by eye
    for f in (PAGE, SET):
        good, look = equations(f, WRONG)
        print(f, good, "chains are equal. Not decided by themselves:")
        for s in look:
            print("   ", s)
