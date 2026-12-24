"""Answers for math-foundations/eigenvectors. The matrices are read from the page. Eigenvalues are the numbers for which A - x I loses rank,
found from the full determinant with a symbol in it, never from the trace or from a pattern. "Always" is tried on random matrices."""
import re
from itertools import permutations, product
import random

import numpy as np
import sympy as sp

import math_cases as mc

M, N, R, I = sp.Matrix, sp.Integer, sp.Rational, sp.eye
x, k = sp.symbols("x k")
rnd = random.Random(5)
rand = lambda n, m=None, lo=-3, hi=3: M(n, m or n, lambda i, j: rnd.randint(lo, hi))
MOD, PAGE = "src/content/math/eigenvalues.tsx", "src/app/learn/math-foundations/eigenvectors/page.tsx"


def mats(path, start, stop=r"\n    id: |<Worked|<Proof"):
    "every pmatrix on the page after a marker, up to the next problem or example"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    one = lambda v: sp.sympify(re.sub(r"\\tfrac(\d)(\d)", r"(\1)/(\2)", v), locals={"k": k})
    out = []
    for m in re.findall(r"\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}", part[:end.start()] if end else part):
        try:
            out.append(M([[one(v) for v in row.split("&")] for row in m.split(r"\\")]))
        except (sp.SympifyError, SyntaxError, TypeError):
            out.append(None)                                 # letters such as a, b, d
    return out


def det(A):
    "from the definition: all permutations"
    n, total = A.rows, 0
    for s in permutations(range(n)):
        sign = (-1) ** sum(s[i] > s[j] for i in range(n) for j in range(i + 1, n))
        total += sign * sp.prod(A[i, s[i]] for i in range(n))
    return sp.expand(total)


def values(A):
    "eigenvalues with repeats, sorted if they are real"
    rs = sp.roots(sp.Poly(det(A - x * I(A.rows)), x))
    assert sum(rs.values()) == A.rows
    vals = [v for v, c in rs.items() for _ in range(c)]
    for v in rs:
        assert sp.simplify(det(A - v * I(A.rows))) == 0
    return sorted(vals) if all(v.is_real for v in vals) else vals


dirs = lambda A, v: A.rows - (A - v * I(A.rows)).rank()     # number of independent eigenvectors
one = lambda A, v: (lambda w: w / w[0])((A - v * I(A.rows)).nullspace()[0])    # the eigenvector that starts with 1
stretch = lambda A, v: not v.is_zero_matrix and M.hstack(A * v, v).rank() == 1
near = lambda A, B: np.allclose(np.sort_complex(np.round(A, 6)), np.sort_complex(np.round(B, 6)), atol=1e-4)


def compute():
    out = {}
    ex = lambda n: mats(PAGE, f"n={{{n}}}")
    ask = lambda pid: mats(MOD, f'id: "{pid}"')

    # --- the text ---
    A = mats(PAGE, "Most directions turn")[0]
    assert A == M([[1, 2], [2, 1]]) and A * M([1, 0]) == M([1, 2]) and A * M([1, 1]) == M([3, 3]) and A * M([1, -1]) == M([-1, 1])
    assert values(A) == [-1, 3] and values(M([[1, 2], [0, -3]])) == [-3, 1] and M([[1, 0], [-2, 1]]) * A == M([[1, 2], [0, -3]])
    assert values(M([[1, 2, 7], [2, 1, 9], [0, 0, 5]])) == [-1, 3, 5]
    assert all(values(sp.ones(n)) == [0] * (n - 1) + [n] for n in (2, 3, 4))
    up, down = M([[0, 1], [0, 0]]), M([[0, 0], [1, 0]])
    assert values(up) == values(down) == [0, 0] and values(up + down) == [-1, 1]
    assert set(values(M([[1, -1], [1, 1]]))) == {1 + sp.I, 1 - sp.I}
    assert dirs(2 * I(2), 2) == 2 and dirs(M([[2, 1], [0, 2]]), 2) == 1 and stretch(M([[2, 1], [0, 2]]), M([1, 0]))
    for _ in range(25):                                      # the short equations and the shortcuts of the text
        A, B, u, v, c = rand(3), rand(3), rand(3, 1), rand(3, 1), rnd.randint(-3, 3)
        small = sum(A.extract(p, p).det() for p in ([0, 1], [0, 2], [1, 2]))
        assert sp.expand(det(x * I(3) - A) - (x ** 3 - A.trace() * x ** 2 + small * x - det(A))) == 0
        ev = np.linalg.eigvals(np.array(A, float))
        assert abs(ev[0] * ev[1] + ev[0] * ev[2] + ev[1] * ev[2] - float(small)) < 1e-6
        P = u * v.T
        assert sp.expand(det(x * I(3) - P - c * I(3)) - (x - c) ** 2 * (x - c - (v.T * u)[0])) == 0
        char = lambda X: sp.expand(det(X - x * I(X.rows)))
        assert char(A * B) == char(B * A) and char(A) == char(A.T)
        F, G = rand(4, 2), rand(2, 4)
        assert sp.expand(char(F * G) - x ** 2 * char(G * F)) == 0
        T = sp.Matrix(sp.BlockMatrix([[rand(2), rand(2)], [sp.zeros(2), rand(2)]]))
        assert sp.expand(char(T) - char(T[:2, :2]) * char(T[2:, 2:])) == 0
        S = A.copy()
        for i in range(3):
            S[i, i] += c - sum(A.row(i))                     # now each row adds up to c
        assert S * sp.ones(3, 1) == c * sp.ones(3, 1) and det(S - c * I(3)) == det(S.T - c * I(3)) == 0
        ev = np.linalg.eigvals(np.array(A, float))
        assert near(np.linalg.eigvals(np.array(A * A, float)), ev ** 2) and abs((ev ** 2).sum() - float((A * A).trace())) < 1e-6
        assert near(np.linalg.eigvals(np.array(A * A - 3 * A + 2 * I(3), float)), ev ** 2 - 3 * ev + 2)
        assert any(abs(e.imag) < 1e-9 for e in ev)
    for A in (rand(4) for _ in range(40)):                   # geometric multiplicity is never larger; whole roots divide the determinant
        f = sp.Poly(det(A - x * I(4)), x)
        for root, count in sp.roots(f, filter="Z").items():
            assert 1 <= dirs(A, root) <= count and (det(A) % root == 0 if root else det(A) == 0)

    # --- the lab: matrices from its source, what each one stretches ---
    src = (mc.ROOT / "src/components/labs/EigenHuntLab.tsx").read_text(encoding="utf-8")
    lab = [M(2, 2, [int(v) for v in m.split(",")]) for m in re.findall(r"\[([-\d, ]+)\]", re.search(r"const MATS: Mat\[\] = \[(.*)\];", src)[1])]
    real = [sorted(v for v in set(values(A)) if v.is_real) for A in lab]
    assert real == [[-1, 2], [1], [], [0, 3], [-2, 3], [2]] and [sum(dirs(A, v) for v in vs) for A, vs in zip(lab, real)] == [2, 1, 0, 2, 2, 2]
    assert lab[4] == lab[4].T and one(lab[4], 3).dot(one(lab[4], -2)) == 0 and lab[5] == 2 * I(2) and lab[2] == M([[1, -1], [1, 1]])
    # power iteration: the matrix of the other lab, its two factors, and how fast the angle shrinks
    S = np.array([[3.0, 1.3], [1.3, 1.2]])
    assert "[[3.0, 1.3], [1.3, 1.2]]" in (mc.ROOT / "src/components/labs/PowerIterationLab.tsx").read_text(encoding="utf-8")
    lo, hi = np.linalg.eigvalsh(S)
    assert 6.5 < hi / lo < 7.5
    top, a = np.linalg.eigh(S)[1][:, 1], []
    v = np.array([np.cos(1.15), np.sin(1.15)])
    for _ in range(6):
        a.append(np.arccos(min(1, abs(v @ top) / np.linalg.norm(v))))
        v = S @ v
    assert all(6 < p / q < 7.5 for p, q in zip(a[1:], a[2:]))

    # --- worked examples ---
    A = ex(1)[0]
    lo, hi = values(A)
    out["e-w1"] = [hi, lo, one(A, hi)[1], one(A, lo)[1]]
    assert ex(1)[1:3] == [A - 3 * I(2), A - I(2)] and A.trace() == 4 and det(A) == 3
    A = ex(2)[0]
    ev = values(A)
    out["e-w2"] = [*ev, *one(A, ev[1])[1:]]
    assert [A.extract(p, p).det() for p in ([0, 1], [0, 2], [1, 2])] == [5, 2, 12] and A.trace() == 8 and det(A) == 12 and ex(2)[1] == A - 3 * I(3)
    A = ex(3)[0]
    out["e-w3"] = values(A)[::-1]
    assert ex(3)[1] == A - 2 * I(4) and A.trace() == 15
    # a concrete matrix with these three numbers, searched for among all triples of eigenvalues, then hidden by a change of basis
    hit = [t for t in product(range(-12, 13), repeat=3) if t[0] >= t[1] >= t[2] and sum(t) == 2 and sum(v * v for v in t) == 26 and t[0] * t[1] * t[2] == -12]
    assert len(hit) == 1
    C = M([[1, 1, 0], [0, 1, 2], [1, 0, 1]])
    A = C * sp.diag(*hit[0]) * C.inv()
    assert A.trace() == 2 and (A * A).trace() == 26 and det(A) == -12
    out["e-w4"] = [*values(A)[::-1], det(A + 2 * I(3))]

    # --- band 1 ---
    A = ask("ev-a1")[0]
    out["ev-a1"] = mc.letters(*[stretch(A, M(v)) for v in ((4, 6), (1, 1), (-2, 2), (0, 0))])
    assert A * M([4, 6]) == M([16, 24]) and A * M([1, 1]) == M([3, 5]) and A * M([-2, 2]) == M([2, -2])
    A = ask("ev-a2")[0]
    lo, hi = values(A)
    out["ev-a2"] = [hi, lo, one(A, lo)[1]]
    assert ask("ev-a2")[1] == A + 2 * I(2)
    out["ev-a3"] = sorted(sp.solve([4 + x + k - 6, 4 * x * k], [x, k])[0], reverse=True)
    A = ask("ev-a4")[0]
    out["ev-a4"] = values(A.inv())
    ok = [True] * 4
    for _ in range(200):                                     # a random matrix that stretches a random v by 2
        P = rand(3)
        if not det(P):
            continue
        A = P * M([[2, *rand(1, 2)], [0, *rand(1, 2)], [0, *rand(1, 2)]]) * P.inv()
        v = P[:, 0]
        assert A * v == 2 * v
        ok[0] &= A * A * v == 4 * v
        ok[1] &= A * (-3 * v) == -6 * (-3 * v)
        ok[2] &= det(A - 2 * I(3)) == 0
        ok[3] &= stretch(A.T, v)
    out["ev-a5"] = mc.letters(*ok)
    assert M([[2, 1], [0, 1]]).T * M([1, 0]) == M([2, 1])

    # --- band 2 ---
    A = ask("ev-b1")[0]
    ev = values(A)
    out["ev-b1"] = [*ev, *one(A, ev[2])[1:]]
    assert [A.extract(p, p).det() for p in ([0, 1], [0, 2], [1, 2])] == [-4, 0, -1] and all(sum(A.col(j)) == 3 for j in range(3)) and det(A) == -6
    A = ask("ev-b2")[0]
    out["ev-b2"] = [[v for v in values(A) if v][0], N(dirs(A, 0)), det(A + 2 * I(3))]
    assert A == M([1, 2, 2]) * M([[3, 1, -1]])
    A = ask("ev-b3")[0]
    s = [v for v in values(A) if v.is_integer][0]
    q = [v for v in values(A) if v != s]
    assert sp.simplify(q[0] + q[1]) == 0 and det(A) == -360 and [det(A.extract(p, p)) for p in ([0, 1], [0, 2], [1, 2])] == [-53, -8, 37]
    assert [sum(L) for L in (*A.tolist(), *A.T.tolist())] == [15] * 6 and A.trace() == 15 == A[0, 2] + A[1, 1] + A[2, 0]
    out["ev-b3"] = [s, sp.simplify(q[0] ** 2)]
    ok = [True] * 4
    for _ in range(120):
        A, B = rand(2), rand(2)
        e = lambda X: np.linalg.eigvals(np.array(X, float)).astype(complex)
        ok[0] &= det(A * B - x * I(2)) == det(B * A - x * I(2))
        ok[1] &= all(stretch(A.T, w) for v, _, ws in A.eigenvects() if v.is_rational for w in ws)
        ok[2] &= all(min(abs(z - a - b) for a in e(A) for b in e(B)) < 1e-5 for z in e(A + B))
        ok[3] &= all(min(abs(z * z + 1 - a) for a in e(A * A + I(2))) < 1e-5 for z in e(A))
    out["ev-b4"] = mc.letters(*ok)
    assert not stretch(M([[1, 1], [0, 2]]).T, M([1, 0])) and stretch(M([[1, 1], [0, 2]]), M([1, 0]))
    A = ask("ev-b5")[0]
    out["ev-b5"] = values(A)
    assert A.trace() == 9 and [A[:2, :2], A[2:, 2:]] == ask("ev-b5")[1:3]
    A = ask("ev-b6")[0]
    disc = sp.discriminant(det(A - x * I(2)), x)
    bad = sp.solve(disc, k)
    assert sp.expand(disc - 4 - 8 * k) == 0 and len(bad) == 1
    z = [v for v in values(A.subs(k, -5)) if sp.im(v) > 0][0]
    out["ev-b6"] = [bad[0], values(A.subs(k, bad[0]))[0], sp.re(z), sp.im(z)]
    # a real matrix with these eigenvalues exists exactly when the polynomial has real coefficients (its companion matrix)
    i = sp.I
    sets = [(-1, 3, 3), (1 + i, 1 - i, 4), (1 + i, 2, 3), (i, 2 * i, -3 * i)]
    polys = [sp.Poly(sp.expand(sp.prod(x - v for v in s)), x) for s in sets]
    out["ev-b7"] = mc.letters(*[all(c.is_real for c in f.all_coeffs()) for f in polys])
    assert sum(sets[2]) == 6 + i and sum(sets[3]) == 0 and sp.expand(sp.prod(sets[3])) == 6 * i
    C = M([[1, 1, 0], [0, 1, 1], [1, 0, 2]])
    A = C * sp.diag(-1, 1, 2) * C.inv()
    out["ev-b8"] = mc.letters(*[det(X) != 0 for X in (A, A + I(3), A * A - 4 * I(3), A * A + I(3))])

    # --- band 3 ---
    A = ask("ev-c1")[0]
    ev = values(A)
    out["ev-c1"] = [ev[-1], ev[0], N(dirs(A, 0))]
    assert (A * A).trace() == 72 and A * M([1, 1, 3, 5, 6]) == M([6, 6, 18, 30, 36])
    P = ask("ev-c2")[0]
    assert P.rank() == 2
    C = P[:, :2]                                             # factor it: two independent columns times what builds the rest
    B = (C.T * C).inv() * C.T * P
    assert C * B == P
    got = set()
    for T in (I(2), M([[1, 1], [0, 1]]), M([[2, 1], [1, 3]])):    # the answer can't depend on which factors
        X, Y = C * T, T.inv() * B
        assert X * Y == P
        got.add(((Y * X).trace(), det(Y * X)))
    assert len(got) == 1
    out["ev-c2"] = list(got.pop())
    assert values(P) == [0, 2, 5]
    A = M(7, 7, lambda i, j: int(i + j == 6))
    out["ev-c3"] = [N(dirs(A, 1)), N(dirs(A, -1)), A.det()]
    assert A.trace() == 1
    V, W = M([[1, 1, 0], [1, 0, 1], [0, 1, 1]]), M([[2, -1, 0], [2, 0, 3], [0, -1, 3]])
    A = W * V.inv()
    out["ev-c4"] = [A.trace(), det(A), A.inv().trace()]
    return out
