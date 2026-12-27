"""Answers for math-foundations/diagonalisation. The matrices are read from the page. Powers come from repeated multiplication, sequences from
their recursion, and "can be diagonalised" from counting independent eigenvectors. "Always" is tried on random matrices."""
import random
import re
from fractions import Fraction as F
from itertools import permutations, product

import numpy as np
import sympy as sp

import math_cases as mc

M, N, R, I = sp.Matrix, sp.Integer, sp.Rational, sp.eye
x, k = sp.symbols("x k")
rnd = random.Random(8)
rand = lambda n, lo=-3, hi=3: M(n, n, lambda i, j: rnd.randint(lo, hi))
MOD, PAGE = "src/content/math/diagonalise.tsx", "src/app/learn/math-foundations/diagonalisation/page.tsx"


def mats(path, start, stop=r"\n    id: |<Worked|<Proof"):
    "every pmatrix on the page after a marker, up to the next problem or example. None where one holds other letters."
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    one = lambda v: sp.nsimplify(sp.sympify(re.sub(r"(\d)k", r"\1*k", v), locals={"k": k}), rational=True)
    out = []
    for m in re.findall(r"\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}", part[:end.start()] if end else part):
        try:
            out.append(M([[one(v) for v in row.split("&")] for row in m.split(r"\\")]))
        except (sp.SympifyError, SyntaxError, TypeError, AttributeError):
            out.append(None)
    return out


def det(A):
    "from the definition: all permutations"
    n, total = A.rows, 0
    for s in permutations(range(n)):
        total += (-1) ** sum(s[i] > s[j] for i in range(n) for j in range(i + 1, n)) * sp.prod(A[i, s[i]] for i in range(n))
    return sp.expand(total)


def values(A):
    "eigenvalues with repeats, from the full determinant"
    rs = sp.roots(sp.Poly(det(A - x * I(A.rows)), x))
    assert sum(rs.values()) == A.rows
    vals = [v for v, c in rs.items() for _ in range(c)]
    return sorted(vals) if all(v.is_real for v in vals) else vals


dirs = lambda A, v: A.rows - (A - v * I(A.rows)).rank()
enough = lambda A: sum(dirs(A, v) for v in set(values(A))) == A.rows          # over the complex numbers


def power(A, n):
    "n multiplications, with plain fractions because they are much faster"
    B = [[F(int(sp.numer(v)), int(sp.denom(v))) for v in row] for row in A.tolist()]
    out = [[F(int(i == j)) for j in range(len(B))] for i in range(len(B))]
    for _ in range(n):
        out = [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in out]
    return M([[mc.q(v) for v in row] for row in out])


def compute():
    out = {}
    ex = lambda n: mats(PAGE, f"n={{{n}}}")
    ask = lambda pid: mats(MOD, f'id: "{pid}"')

    # --- the text ---
    text = mats(PAGE, "Split the vector")
    A = text[0]
    assert A * M([3, 1]) == M([3, 1]) and A * M([1, -1]) == R(3, 5) * M([1, -1]) and A[1, 0] == R(1, 10) and A[0, 1] == R(3, 10)
    for n in (1, 2, 7):
        assert power(A, n) * M([4, 0]) == M([3, 1]) + R(3, 5) ** n * M([1, -1])
    assert abs(float((power(A, 50) * M([4, 0]))[0]) - 3) < 1e-10
    sh = M([[2, 1], [0, 2]])
    assert not enough(sh) and enough(2 * I(2)) and values(sh) == [2, 2] and not enough(M([[1, 1], [0, 1]])) and det(M([[1, 1], [0, 1]])) == 1 and det(M([[1, 0], [0, 0]])) == 0
    turn = M([[0, -1], [1, 0]])
    assert set(values(turn)) == {sp.I, -sp.I} and enough(turn)
    assert max(abs(v) for v in power(M([[R(9, 10), 1], [0, R(9, 10)]]), 300)) < 1e-10          # a shear whose factor is below 1
    fib, vec = [0, 1], M([1, 0])
    Fib = M([[1, 1], [1, 0]])
    for _ in range(12):
        fib.append(fib[-1] + fib[-2])
        vec = Fib * vec
        assert list(vec) == fib[:-3:-1]
    assert fib[:7] == [0, 1, 1, 2, 3, 5, 8] and [round(float(v), 3) for v in values(Fib)] == [-0.618, 1.618]
    ones, alt = sp.ones(2) / 2, M([[1, -1], [-1, 1]]) / 2
    assert 3 * ones + alt == M([[2, 1], [1, 2]])
    for _ in range(40):
        A, S = rand(3), rand(3)
        if det(S):
            B = S.inv() * A * S                              # similar matrices share all this
            assert det(B - x * I(3)) == det(A - x * I(3)) and B.rank() == A.rank() and S.inv() * power(A, 3) * S == power(B, 3)
            D = sp.diag(1, 2, 2)                             # (X - I)(X - 2I) = 0
            X = S * D * S.inv()
            assert X * X - 3 * X + 2 * I(3) == sp.zeros(3) and enough(X) and power(X, 4) == S * sp.diag(1, 16, 16) * S.inv()
            T = S * M([[0, 1, 2], [0, 0, 3], [0, 0, 0]]) * S.inv()
            assert power(T, 3) == sp.zeros(3) and not enough(T) and values(T) == [0, 0, 0]
            P = S * sp.diag(1, 1, -1) * S.inv()
            assert P * P == I(3) and P.trace() == 1
        A2 = rand(2)
        assert A2 * A2 - A2.trace() * A2 + det(A2) * I(2) == sp.zeros(2)
        f = sp.Poly(det(x * I(3) - A), x).all_coeffs()
        assert f[0] * power(A, 3) + f[1] * A * A + f[2] * A + f[3] * I(3) == sp.zeros(3)
        s = A + A.T                                          # symmetric: real, perpendicular, enough
        w, Q = np.linalg.eigh(np.array(s, float))
        assert all(abs(v.imag) < 1e-7 for v in np.linalg.eigvals(np.array(s, float))) and np.allclose(Q @ np.diag(w) @ Q.T, np.array(s, float)) and np.allclose(Q.T @ Q, np.eye(3))
        p, q = rnd.randint(-3, 3), rnd.randint(-3, 3)        # a recursion and its matrix
        assert det(M([[p, q], [1, 0]]) - x * I(2)) == sp.expand(x * x - p * x - q)
        c, u, v = rnd.choice((-2, 2, 3)), rnd.randint(-4, 4), rnd.randint(-4, 4)     # and one with a double solution
        seq = [(u + v * n) * c ** n for n in range(8)]
        assert all(seq[n + 1] == 2 * c * seq[n] - c * c * seq[n - 1] for n in range(1, 7))

    # --- the lab: matrices and starting points from its source ---
    src = (mc.ROOT / "src/components/labs/MatrixPowersLab.tsx").read_text(encoding="utf-8")
    lab = [M(2, 2, [R(v.strip()) for v in m.split(",")]) for m in re.findall(r"mat: \[([^\]]+)\]", src)]
    assert [sorted(set(values(A))) for A in lab] == [[R(3, 5), 1], [R(-4, 5), 1], [R(3, 5), R(6, 5)], [1]] and [enough(A) for A in lab] == [True, True, True, False]
    assert lab[0] == text[0] and lab[2] * M([2, -2]) == R(3, 5) * M([2, -2]) and lab[3] * M([-3, 2]) - M([-3, 2]) == M([1, 0])

    # --- worked examples ---
    A, P, D, Pi, PD5, last = ex(1)[:6]
    out["d-w1"] = list(power(A, 5))
    assert A * P == P * D and P * Pi == I(2) and P * power(D, 5) == PD5 and last == power(A, 5) and last.trace() == 244 == 3 ** 5 + 1
    A = ex(2)[0]
    good = [v for v in range(-20, 21) if enough(A.subs(k, v))]
    other = {dirs(A.subs(k, v), 2) for v in range(-20, 21) if v not in good}
    out["d-w2"] = [*map(N, good), N(dirs(A.subs(k, good[0]), 2)), *map(N, other)]
    B = A.subs(k, 4)
    assert ex(2)[1] == A - 2 * I(3) and B * M([1, 0, 0]) == M([2, 0, 0]) and B * M([0, -4, 1]) == M([0, -8, 2])
    A = ex(3)[0]
    rain = M([0, 1])
    far = (A - I(2)).nullspace()[0]
    far /= sum(far)
    out["d-w3"] = [far[0], (power(A, 3) * rain)[0]]
    assert values(A) == [R(1, 2), 1] and far == M([R(4, 5), R(1, 5)]) and [(power(A, n) * rain)[0] for n in (1, 2, 3)] == [R(2, 5), R(3, 5), R(7, 10)]
    assert A * M([-1, 1]) == R(1, 2) * M([-1, 1]) and abs(float((power(A, 60) * rain)[0]) - .8) < 1e-12
    A, NN, last = ex(4)[0], ex(4)[1], ex(4)[-1]
    out["d-w4"] = list(power(A, 100))
    assert NN == A - I(2) and NN * NN == sp.zeros(2) and values(A) == [1, 1] and not enough(A) and last == power(A, 100) and det(last) == 1

    # --- band 1 ---
    A, P = ask("dg-a1")[:2]
    D = P.inv() * A * P
    assert D.is_diagonal() and A.trace() == 2 and det(A) == -3
    out["dg-a1"] = [D[0, 0], D[1, 1]]
    a = sp.symbols("p q r s")
    U = M(2, 2, a)
    s = sp.solve([*(U * M([1, 0]) - 2 * M([1, 0])), *(U * M([1, 1]) - 5 * M([1, 1]))], a)
    out["dg-a2"] = [s[v] for v in a]
    out["dg-a3"] = mc.letters(*[enough(A) for A in ask("dg-a3")[:4]])
    A = ask("dg-a4")[0]
    far = [power(A, 80) * v for v in (M([1000, 0]), M([0, 1000]), M([700, 300]))]
    assert all(abs(float(f[0]) - 400) < 1e-9 for f in far) and R(3, 10) * 400 == R(1, 5) * 600 == 120
    gap = {((A * v)[0] - 400) / (v[0] - 400) for v in (M([1000, 0]), M([0, 1000]), M([700, 300]))}
    assert len(gap) == 1
    out["dg-a4"] = [N(round(float(far[0][0]))), *gap]
    ok = [True] * 4
    for _ in range(60):
        A = rand(2, -2, 2)
        A = A + A.T
        vs = values(A)
        ok[0] &= all(v.is_real for v in vs)
        ok[1] &= enough(A)
        ok[2] &= all(v > 0 for v in vs)
    ok[3] = not (I(2) * M([1, 1]) == M([1, 1]) and M([1, 0]).dot(M([1, 1])) != 0)
    out["dg-a5"] = mc.letters(*ok)
    assert values(M([[0, 1], [1, 0]])) == [-1, 1]

    # --- band 2 ---
    A = ask("dg-b1")[0]
    S = M([[2, 1], [5, 3]])
    out["dg-b1"] = [*power(A, 8).row(0), power(S.inv() * A * S, 8).trace()]
    P, Pi3, D8 = ask("dg-b1")[1:4]
    assert A * P == P * sp.diag(2, -1) and P * Pi3 == 3 * I(2) and D8 == sp.diag(256, 1)
    seq = [1, 4]
    while len(seq) < 12:
        seq.append(5 * seq[-1] - 6 * seq[-2])
    fits = [(p, q, a, b) for p in range(-6, 7) for q in range(p + 1, 7) for a in range(-6, 7) for b in range(-6, 7) if a and b and all(a * p ** n + b * q ** n == s for n, s in enumerate(seq))]
    assert len(fits) == 1 and seq[2] == 14
    out["dg-b2"] = [N(v) for v in fits[0]]
    num = [np.array(A, float) for A in ask("dg-b3")[:4]]
    big = [[np.linalg.matrix_power(A, n) for n in (400, 401, 800)] for A in num]
    out["dg-b3"] = mc.letters(*[np.allclose(p, q) and np.allclose(p, r, atol=1e-9) for p, q, r in big])
    assert np.allclose(big[1][0], 0) and np.allclose(big[3][0], np.diag([1, 0]))
    two = ask("dg-b4")[:8]
    small = [M(2, 2, v) for v in product(range(-6, 7), repeat=4) if v[0] * v[3] - v[1] * v[2] in (1, -1, 5, -5)]
    out["dg-b4"] = mc.letters(*[any(A * S == S * B for S in small) for A, B in zip(two[::2], two[1::2])])
    assert (two[0].trace(), det(two[0]), two[0].rank(), values(two[0])) == (two[1].trace(), det(two[1]), two[1].rank(), values(two[1]))
    A = ask("dg-b5")[0]
    bad = [v for v in range(-20, 21) if not enough(A.subs(k, v))]
    B = A.subs(k, bad[0])
    out["dg-b5"] = [*map(N, bad), N(sum(dirs(B, v) for v in set(values(B))))]
    assert A == M([1, 2, 1]) * M([[3, k, 1]]) and B * B == sp.zeros(3) and all(dirs(A.subs(k, v), 0) == 2 for v in range(-5, 6))
    a = sp.symbols("m0:6")
    U = M([[a[0], a[1], a[2]], [a[1], a[3], a[4]], [a[2], a[4], a[5]]])
    s = sp.solve([*(U * M([1, 1, 1]) - 6 * M([1, 1, 1])), *(U * M([1, -1, 0]) - 3 * M([1, -1, 0])), *(U * M([1, 0, -1]) - 3 * M([1, 0, -1]))], a)
    U = U.subs(s)
    out["dg-b6"] = [U[0, 0], U[0, 1], det(U)]
    assert U == 3 * I(3) + sp.ones(3)
    got = set()
    a, b = sp.symbols("a b")
    for A in (M([[4, -1], [1, 0]]), M([[1, 2], [1, 3]]), M([[0, -1], [1, 4]])):
        assert A.trace() == 4 and det(A) == 1
        s, t = sp.solve(list(A.inv() - a * I(2) - b * A), [a, b]), sp.solve(list(power(A, 3) - a * A - b * I(2)), [a, b])
        got.add((s[a], s[b], t[a], t[b]))
    assert len(got) == 1 and power(M([[4, -1], [1, 0]]), 3) == ask("dg-b7")[1] and ask("dg-b7")[1].trace() == 52
    out["dg-b7"] = list(got.pop())
    ok, seen = [True] * 4, 0
    for v in product((-1, 0, 1), repeat=9):                  # every such matrix with small entries
        a = v
        if not any(v) or a[0] + a[4] + a[8] or any(sum(a[3 * i + t] * a[3 * t + j] for t in range(3)) for i in range(3) for j in range(3)):
            continue
        seen += 1
        A = M(3, 3, v)
        ok[0] &= values(A) == [0, 0, 0]
        ok[1] &= enough(A)
        ok[2] &= (I(3) + A).inv() == I(3) - A
        ok[3] &= A.rank() == 1
    assert seen > 50
    out["dg-b8"] = mc.letters(*ok)
    big = M([[0, 0, 1, 0], [0, 0, 0, 1], [0, 0, 0, 0], [0, 0, 0, 0]])
    assert big * big == sp.zeros(4) and big.rank() == 2

    # --- band 3 ---
    S = M([[1, 1, 0, 0, 0], [0, 1, 1, 0, 0], [0, 0, 1, 1, 0], [0, 0, 0, 1, 1], [1, 0, 0, 0, 1]])
    hits = []
    for q in range(6):                                       # build one for every possible count, and keep the one with trace 7
        A = S * sp.diag(*[2] * q, *[1] * (5 - q)) * S.inv()
        assert A * A == 3 * A - 2 * I(5)
        if A.trace() == 7:
            hits.append([N(dirs(A, 1)), N(dirs(A, 2)), A.det()])
            assert (A - I(5)).rank() == 2 and (A - I(5)).trace() == 2
    assert len(hits) == 1
    out["dg-c1"] = hits[0]
    lim = []
    for u, v in ((0, 9), (9, 0)):
        inv = u + 2 * v
        for _ in range(80):
            u, v = v, R(u + v, 2)
            assert u + 2 * v == inv
        lim.append(N(round(float(v))))
        assert abs(float(v) - lim[-1]) < 1e-12 and inv == 3 * lim[-1]
    out["dg-c2"] = lim
    A, y = ask("dg-c3")[0], M([2, 2, -1])
    for _ in range(99):
        y = A * y
    out["dg-c3"] = list(y)
    assert values(A) == [-1, 1, 2] and A * M([2, 1, 0]) == M([2, 1, 0]) and A * M([0, 1, -1]) == -M([0, 1, -1])
    sq = ask("dg-c4")[0]
    pairs = [(a, d) for a in range(-20, 21) for d in range(-20, 21) if a + d]     # the corners of B^2 give the other two entries
    roots = [M([[a, sq[0, 1] / N(a + d)], [sq[1, 0] / N(a + d), d]]) for a, d in pairs]
    roots = [B for B in roots if B * B == sq]
    roots = [B for B in roots if all(v > 0 for v in values(B))]
    assert len(roots) == 1 and values(sq) == [4, 9]
    out["dg-c4"] = list(roots[0])
    return out
