"""Answers for math-foundations/partitioned-matrices. The matrices are read from the page, put together, and then worked on as a whole:
the answer to a question about blocks comes from the big matrix. The rules are tried on hundreds of random matrices."""
import random
import re
from itertools import product

import numpy as np
import sympy as sp

import math_cases as mc

PAGE, MOD = "src/app/learn/math-foundations/partitioned-matrices/page.tsx", "src/content/math/partitioned.tsx"
M, R, N = sp.Matrix, sp.Rational, sp.Integer
t = sp.Symbol("t")
lam = sp.Symbol("L")
rnd = random.Random(5)


def tex(path, start):
    "every piece of maths after a marker, up to the next problem or example"
    s = (mc.ROOT / path).read_text(encoding="utf-8")
    part = s[s.index(start) + len(start):]
    end = re.search(r"\n    id: |<Worked|<Proof", part)
    return re.findall(r"r`([^`]*)`", part[:end.start()] if end else part)


def mats(path, start):
    "every matrix of plain numbers after a marker, in order"
    out = []
    for s in tex(path, start):
        for body in re.findall(r"\\begin\{(?:pmatrix|array)\}(?:\{[clr|]+\})?(.*?)\\end\{(?:pmatrix|array)\}", s):
            rows = [[e.strip() for e in row.split("&")] for row in body.replace(r"\hline", "").split(r"\\")]
            if all(re.fullmatch(r"-?\d+", e) for row in rows for e in row):
                out.append(M([[int(e) for e in row] for row in rows]))
    return out


def rand(m, n, a=3):
    return M(m, n, lambda i, j: rnd.randint(-a, a))


def reg(n, a=3):
    "a random matrix with an inverse"
    while True:
        A = rand(n, n, a)
        if A.det() != 0:
            return A


def glue(rows):
    return sp.Matrix(sp.BlockMatrix(rows).as_explicit())


def pair(rows, cols):
    "cuts of the left columns and of the right rows: does every block product exist, and do they add up to the product?"
    n = sum(rows)
    if n != sum(cols):
        return False
    A, B = rand(3, n), rand(n, 2)
    if len(rows) != len(cols) or any(a != b for a, b in zip(rows, cols)):
        return False
    at = [sum(cols[:i]) for i in range(len(cols) + 1)]
    return sum((A[:, p:q] * B[p:q, :] for p, q in zip(at, at[1:])), sp.zeros(3, 2)) == A * B


def same_roots(A, *parts):
    "are the eigenvalues of A those of the parts together?"
    f = 1
    for p in parts:
        f *= p.charpoly(lam).as_expr()
    return sp.expand(A.charpoly(lam).as_expr() - f) == 0


def page_claims():
    I, Z = sp.eye, sp.zeros
    for i in range(60):
        a, d = rnd.choice(((1, 2), (2, 1), (2, 2), (3, 2)))
        # products, transposes and powers in blocks
        A, B, C, D = rand(a, a), rand(a, d), rand(d, a), rand(d, d)
        E, F, G, H = rand(a, a), rand(a, d), rand(d, a), rand(d, d)
        W = glue([[A, B], [C, D]])
        assert W * glue([[E, F], [G, H]]) == glue([[A*E + B*G, A*F + B*H], [C*E + D*G, C*F + D*H]])
        assert W.T == glue([[A.T, C.T], [B.T, D.T]])
        T = glue([[A, B], [Z(d, a), D]])
        assert T**2 == glue([[A**2, A*B + B*D], [Z(d, a), D**2]]) and (T**3)[:a, :a] == A**3 and (T**3)[a:, a:] == D**3
        assert T.det() == A.det() * D.det() and same_roots(T, A, D) and T.rank() >= A.rank() + D.rank()
        assert T == glue([[I(a), Z(a, d)], [Z(d, a), D]]) * glue([[A, B], [Z(d, a), I(d)]])
        P = glue([[A, Z(a, d)], [Z(d, a), D]])
        assert P.rank() == A.rank() + D.rank() and same_roots(P, A, D)
        # the inverses, and everything about the Schur complement
        A, D = reg(a), reg(d)
        T = glue([[A, B], [Z(d, a), D]])
        assert T.inv() == glue([[A.inv(), -A.inv()*B*D.inv()], [Z(d, a), D.inv()]])
        assert glue([[A, Z(a, d)], [C, D]]).inv() == glue([[A.inv(), Z(a, d)], [-D.inv()*C*A.inv(), D.inv()]])
        W, S = glue([[A, B], [C, D]]), D - C*A.inv()*B
        assert W.det() == A.det() * S.det() and W.rank() == A.rank() + S.rank() and (W.det() != 0) == (S.det() != 0)
        if S.det() != 0:
            V = W.inv()
            assert V == glue([[A.inv() + A.inv()*B*S.inv()*C*A.inv(), -A.inv()*B*S.inv()], [-S.inv()*C*A.inv(), S.inv()]])
            assert V[:a, :a] == (A - B*D.inv()*C).inv()
            f, g = rand(a, 1), rand(d, 1)
            y = S.inv() * (g - C*A.inv()*f)
            assert W * M.vstack(A.inv() * (f - B*y), y) == M.vstack(f, g)
            if d == 1:
                assert V[a, a] == 1 / S[0, 0] == A.det() / W.det()
        # zeros on the diagonal, and the doubled pattern
        n = 1 + i % 3
        B, C, A = rand(n, n), rand(n, n), rand(n, n)
        assert glue([[Z(n, n), B], [C, Z(n, n)]]).det() == (-1)**n * B.det() * C.det()
        W = glue([[A, B], [B, A]])
        assert W.det() == (A + B).det() * (A - B).det() and same_roots(W, A + B, A - B)
        # rank-one changes
        m, n = rnd.choice(((3, 1), (3, 2), (2, 2)))
        A, B = rand(m, n), rand(n, m)
        assert (I(m) + A*B).det() == (I(n) + B*A).det()
        A, u, v = reg(3), rand(3, 1), rand(3, 1)
        k = 1 + (v.T * A.inv() * u)[0]
        assert (A + u*v.T).det() == k * A.det() and (I(3) + u*v.T).det() == 1 + (v.T*u)[0]
        if k != 0:
            assert (A + u*v.T).inv() == A.inv() - (A.inv()*u)*(v.T*A.inv())/k
        # batches
        X = rand(7, 2)
        assert X.T*X == X[:3, :].T*X[:3, :] + X[3:6, :].T*X[3:6, :] + X[6:, :].T*X[6:, :]
        # a symmetric matrix is a bowl exactly when A and S are, tested on the corners' determinants
        bowl = lambda K: all(K[:j, :j].det() > 0 for j in range(1, K.rows + 1))
        A = reg(3)
        W = A.T * A if i % 2 else A + A.T
        if W[:2, :2].det() != 0:
            assert bowl(W) == (bowl(W[:2, :2]) and W[2, 2] - (W[2:, :2] * W[:2, :2].inv() * W[:2, 2:])[0] > 0) == (min(np.linalg.eigvalsh(np.array(W.tolist(), float))) > 1e-9)
    assert M([[0, 1], [0, 0]]).rank() == 1 and all(k * R(1, k)**3 == R(1, k**2) for k in range(1, 20)) and R(1, 10**2) == R(1, 100)
    wrong = [w for w in mats(PAGE, "Blocks aren&rsquo;t numbers") if w.shape == (4, 4)][0]
    assert all(wrong[i:i + 2, j:j + 2].det() == 0 for i in (0, 2) for j in (0, 2)) and wrong.det() == -1
    swap = sp.eye(4)
    swap.row_swap(1, 2)
    assert swap == wrong


def lab():
    "the two matrices of the lab: every pair of equal cuts gives the product, every other pair has blocks that don't fit"
    src = (mc.ROOT / "src/components/labs/BlockCutLab.tsx").read_text(encoding="utf-8")
    A, B = (M(eval(re.search(rf"const {n}: Mat = (\[\[.*?\]\]);", src)[1])) for n in "AB")
    assert A.shape == (3, 4) and B.shape == (4, 3)
    for c, d in product((1, 2, 3), repeat=2):
        try:
            whole = A[:, :c] * B[:d, :] + A[:, c:] * B[d:, :]
        except sp.matrices.exceptions.ShapeError:
            whole = None
        assert (whole == A * B) == (c == d)


def compute():
    page_claims()
    lab()
    out = {}
    # ---- worked examples
    A, B, D = mats(PAGE, "n={1}")[:3]
    W = glue([[A, B], [sp.zeros(2), D]])
    out["b-w1"] = list((W * W)[:2, 2:])
    assert list(W.row(0)) == [1, 1, 2, 0] and list(W.col(2)) == [2, 1, 0, 1] and D * B != B * D
    W = [w for w in mats(PAGE, "n={2}") if w.shape == (4, 4)][0]
    U = W.copy()                                           # clear the first two columns by ordinary row operations
    for p in range(2):
        for i in range(p + 1, 4):
            U[i, :] = U[i, :] - U[i, p] / U[p, p] * U[p, :]
    out["b-w2"] = [*U[2:, 2:], W.det()]
    q = lambda i, j: W[2*i:2*i + 2, 2*j:2*j + 2].det()
    assert q(0, 0) * q(1, 1) - q(0, 1) * q(1, 0) == 5 + 1
    A, B, C, D = W[:2, :2], W[:2, 2:], W[2:, :2], W[2:, 2:]
    shown = mats(PAGE, "n={2}")
    assert A.inv() in shown and C * A.inv() in shown and C * A.inv() * B in shown and C * A.inv() != A.inv() * C and B * A.inv() * C != C * A.inv() * B
    V = W.copy()                                           # the check: clear column 1 with row 2
    for i in (0, 2, 3):
        V[i, :] = V[i, :] - V[i, 0] * V[1, :]
    assert V.extract([0, 2, 3], [1, 2, 3]).det() == 1
    W = [w for w in mats(PAGE, "n={3}") if w.shape == (3, 3)][0]
    out["b-w3"] = list(W.inv().col(2))
    inv = [w for w in mats(PAGE, "n={4}") if w.shape == (3, 3)][0]
    A = inv.inv()
    assert A in mats(PAGE, "n={4}")
    new = A.copy()
    new[0, 1] += t
    out["b-w4"] = [new.subs(t, 2).det() / A.det(), new.subs(t, 2).inv()[0, 0], *sp.solve(new.det(), t)]
    assert new.subs(t, 2)[0, 1] == -1 and new.subs(t, -1)[0, 1] == -4 and new.subs(t, -1).row(0) == -2 * new.subs(t, -1).row(1) and A.det() == 1 and 1 + 2 * inv[0, 1] == 7 and sp.expand(new.det() - A.det() * (1 + t)) == 0

    # ---- band 1
    s = (mc.ROOT / MOD).read_text(encoding="utf-8")
    part = s[s.index('"bk-a1"'):s.index('"bk-a2"')]
    left = [int(v) for v in re.search(r"its columns into (\d) \+ (\d)", part).groups()]
    rows = [[int(v) for v in o] for o in re.findall(r"<>rows (\d) \+ (\d)", part)]
    assert len(rows) == 4
    out["bk-a1"] = mc.letters(*[pair(left, o) for o in rows])
    P, Q = mats(MOD, '"bk-a2"')[:2]
    out["bk-a2"] = list(P * Q)
    A = mats(MOD, '"bk-a3"')[0]
    out["bk-a3"] = sorted(A.eigenvals())
    assert A.trace() == 11
    good = [True] * 4
    for i in range(200):
        n = 1 + i % 3
        A, B, D = rand(n, n), rand(n, n), rand(n, n)
        for j, w in enumerate(([[0*A, B], [B.T, 0*A]], [[sp.eye(n), B], [B, sp.eye(n)]], [[A.T*A, A.T*B], [B.T*A, B.T*B]], [[A, B], [B.T, D]])):
            good[j] &= glue(w).is_symmetric()
    out["bk-a4"] = mc.letters(*good)
    A = mats(MOD, '"bk-a5"')[0]
    U = A.copy()
    for i in (1, 2):
        U[i, :] = U[i, :] - U[i, 0] / U[0, 0] * U[0, :]
    out["bk-a5"] = [U[1, 1], U[1, 2], U[2, 2], N(A.rank())]
    assert U[1:, 1:].det() == 0

    # ---- band 2
    out["bk-b1"] = list((mats(MOD, '"bk-b1"')[0] ** 10)[:2, 2])
    eqs, rhs = M([[2, 0, 0, 1], [0, 4, 0, 2], [0, 0, 5, 5], [1, 1, 1, 3]]), M([4, 12, 20, 11])
    names = "xyzw"
    for row, b, line in zip(eqs.tolist(), rhs, tex(MOD, '"bk-b2"')):          # the equations as printed
        want = " + ".join(f"{'' if c == 1 else c}{v}" for c, v in zip(row, names) if c) + f" = {b}"
        assert line == want, (line, want)
    # a Schur complement of a number is a ratio of determinants
    out["bk-b2"] = [eqs.det() / eqs[:3, :3].det(), eqs.LUsolve(rhs)[3]]
    assert list(eqs.LUsolve(rhs)) == [1, 2, 2, 2]
    good = [True] * 4
    six = sp.eye(6)
    six.row_swap(2, 3)
    cases = [[rand(3, 3, 2) for _ in range(4)] for _ in range(60)] + [[sp.eye(3)] * 4, [six[:3, :3], six[:3, 3:], six[3:, :3], six[3:, 3:]]]
    for A, B, C, D in cases:
        z = sp.zeros(3)
        good[0] &= glue([[A, B], [z, D]]).det() == A.det() * D.det()
        good[1] &= glue([[z, B], [C, z]]).det() == B.det() * C.det()
        good[2] &= glue([[A, B], [C, D]]).det() == A.det() * D.det() - B.det() * C.det()
        good[3] &= glue([[A, A], [A, A]]).det() == 0
    out["bk-b3"] = mc.letters(*good)
    assert six.det() == -1 and all(w.det() == 0 for w in cases[-1])
    # count: a call for each inverse and each product of 100 by 100 blocks
    cost = {"inv": lambda n: n**3, "mul": lambda n: n**3}
    out["bk-b4"] = [N(sum(cost[w](100) for w in ("inv", "inv", "mul", "mul")) // 10**6), N(cost["inv"](200) // 10**6)]
    good = [True] * 4
    for i in range(160):
        a, d = 1 + i % 2, 1 + i // 2 % 2
        A, B, D = rand(a, a, 1), rand(a, d, 1), rand(d, d, 1)
        W, W2 = glue([[A, B], [sp.zeros(d, a), D]]), glue([[A, rand(a, d)], [sp.zeros(d, a), D]])
        good[0] &= (W.det() != 0) == (A.det() != 0 and D.det() != 0)
        good[1] &= W.rank() == A.rank() + D.rank()
        good[2] &= W.charpoly(lam) == W2.charpoly(lam)
        if good[3] and A.is_diagonalizable() and D.is_diagonalizable():
            good[3] &= W.is_diagonalizable()
    out["bk-b5"] = mc.letters(*good)
    assert not M([[1, 1], [0, 1]]).is_diagonalizable()
    u, v = (M([int(w) for w in re.search(r"\((.*)\)", s).group(1).split(",")]) for s in tex(MOD, '"bk-b6"')[:2])
    big = sp.eye(4) + t * u * v.T
    out["bk-b6"] = [big.subs(t, 1).det(), *sp.solve(big.det(), t)]
    G1, h1, G2, h2 = mats(MOD, '"bk-b7"')[:4]
    out["bk-b7"] = list((G1 + G2).inv() * (h1 + h2))
    X, y = M([[1, 0], [1, 1], [1, 2], [1, 3]]), M([2, 1, 6, 7])        # such data exists
    assert X[:2, :].T * X[:2, :] == G1 and X[2:, :].T * X[2:, :] == G2 and X[:2, :].T * y[:2, :] == h1 and X[2:, :].T * y[2:, :] == h2
    assert list(G1.inv() * h1) == [2, -1] and list(G2.inv() * h2) == [4, 1]
    good, tried = [True] * 4, 0
    while tried < 100:
        a, d = 1 + tried % 2, 1 + tried // 2 % 2
        A, B, C, D = reg(a, 2), rand(a, d, 2), rand(d, a, 2), rand(d, d, 2)
        W = glue([[A, B], [C, D]])
        if W.det() == 0:
            continue
        tried += 1
        S, V = D - C * A.inv() * B, W.inv()
        good[0] &= W.det() == A.det() * S.det()
        good[3] &= S.det() != 0
        good[1] &= good[3] and V[a:, a:] == S.inv()
        good[2] &= V[:a, :a] == A.inv()
    out["bk-b8"] = mc.letters(*good)
    assert M([[2, 1], [1, 1]]).inv() == M([[1, -1], [-1, 2]])

    # ---- band 3
    A = mats(MOD, '"bk-c1"')[0]
    out["bk-c1"] = sorted(A.eigenvals())
    assert A.trace() == 20 and all(sum(A.row(i)) == 11 for i in range(4)) and A[:2, :2] == A[2:, 2:] and A[:2, 2:] == A[2:, :2]
    # a random matrix scaled to determinant 5 and to determinant 12 after adding ones: the third is then forced
    found, tried = set(), 0
    while tried < 12:
        A = reg(3)
        A[0, :] = A[0, :] * R(5) / A.det()
        z = sp.Symbol("z")
        W = A.copy()
        W[1, :] = W[1, :] + z * W[0, :]                    # keeps the determinant, and z steers the sum of the inverse
        sol = sp.solve((W + sp.ones(3)).det() - 12, z)
        if not sol:
            continue
        W = W.subs(z, sol[0])
        assert W.det() == 5 and (W + 2 * sp.ones(3)).det() == 19
        found.add((sum(W.inv()), (W + 3 * sp.ones(3)).det()))
        tried += 1
    assert len(found) == 1
    out["bk-c2"] = list(found.pop())
    # a real 50 by 2 matrix with that product: a Cholesky-like factor, turned and spread over the rows
    G = mats(MOD, '"bk-c3"')[0]
    X = sp.zeros(50, 2)
    X[3, 0], X[3, 1], X[17, 0], X[17, 1], X[40, 0], X[40, 1] = 1, 1, 1, 0, 1, 0
    X[22, 1] = 1
    assert X.T * X == G
    big = sp.eye(50) + X * X.T
    keep = [3, 17, 22, 40]                                 # the other rows and columns are those of I
    core = big.extract(keep, keep)
    assert all(big[i, j] == int(i == j) for i in range(50) for j in range(50) if i not in keep or j not in keep)
    out["bk-c3"] = [core.det(), N(46 + 4 - (core - sp.eye(4)).rank())]
    assert core.is_symmetric()
    seen = set()
    for _ in range(300):
        A, B = rand(4, 3, 1), rand(3, 4, 1)
        if (A * B).rank() == 2:
            seen.add(glue([[sp.eye(3), B], [A, sp.zeros(4)]]).rank())
    A, B = reg(3), reg(3)
    A[0, :], B[0, :] = A[0, :] * 2 / A.det(), B[0, :] * 5 / B.det()
    assert len(seen) == 1 and (A.det(), B.det()) == (2, 5)
    out["bk-c4"] = [N(seen.pop()), glue([[sp.eye(3), B], [A, sp.zeros(3)]]).det()]
    return out
