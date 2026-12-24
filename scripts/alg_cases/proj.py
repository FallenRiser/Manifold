"""Answers for math-foundations/projections. A nearest point is found by making the squared distance smallest (derivatives, or
Lagrange for a plane), and a projection matrix is built column by column from the nearest points of the axes, never from the
formulas of the page. Claims about all idempotent matrices are tried on random slanted ones."""
import random
from itertools import product

import numpy as np
import sympy as sp

import math_cases as mc

M, N, R = sp.Matrix, sp.Integer, sp.Rational
ID, ZERO = sp.eye, sp.zeros
rnd = random.Random(12)
rng = np.random.default_rng(12)


def nearest(A, b):
    "(x, Ax) with Ax closest to b, from setting the derivatives of |b - Ax|² to 0"
    A, b = M(A), M(b)
    xs = M(sp.symbols(f"u0:{A.cols}"))
    d = b - A * xs
    s = sp.solve([sp.diff(d.dot(d), v) for v in xs], list(xs), dict=True)[0]
    x = xs.subs(s)
    return x, A * x


def nearest_in_plane(n, d, b):
    "the point of nᵀx = d closest to b, with a Lagrange multiplier"
    n, b = M(n), M(b)
    xs, t = M(sp.symbols("u0:3")), sp.Symbol("t")
    f = (xs - b).dot(xs - b) - t * (n.dot(xs) - d)
    s = sp.solve([sp.diff(f, v) for v in (*xs, t)], [*xs, t], dict=True)[0]
    return xs.subs(s)


def drop(A):
    "the projection matrix on the span of the columns: the nearest points of the axes, side by side"
    A = M(A)
    return M.hstack(*[nearest(A, ID(A.rows).col(i))[1] for i in range(A.rows)])


cols = lambda *c: M(c).T
idem = lambda P: P * P == P
is_proj = lambda P: idem(P) and P == P.T
size = lambda v: sp.sqrt(v.dot(v))
vec = lambda n, k=5: M([rnd.randint(-k, k) for _ in range(n)])


def slanted(n, rank):
    "a random idempotent matrix of this rank, in general not symmetric"
    while True:
        S = M(n, n, lambda i, j: rnd.randint(-2, 2))
        if S.det():
            return S * sp.diag(*[1] * rank, *[0] * (n - rank)) * S.inv()


def tall(n, k):
    while True:
        A = M(n, k, lambda i, j: rnd.randint(-3, 3))
        if A.rank() == k:
            return A


def page_claims():
    "every other number and rule that the explanation, the lab and the proof state"
    P = drop([1, 2])
    assert P == M([[1, 2], [2, 4]]) / 5 == drop([2, 4])
    # the lab: straight light gives the nearest point, never longer than b and as long only on the line. Slanted light breaks both
    lines = [(1, 0), (3, 1), (2, 1), (1, 1), (1, 2), (1, 3), (0, 1), (-1, 3), (-1, 2), (-1, 1), (-2, 1), (-3, 1)]
    pts = [(R(i, 2), R(j, 2)) for i in range(-6, 7) for j in range(-6, 7) if i * i + j * j <= 42]
    long = 0
    for a in lines:
        a = M(a)
        A = a * a.T / a.dot(a)
        turned = M([a[0] - a[1], a[1] + a[0]])
        B = a * turned.T / a.dot(a)
        assert is_proj(A) and idem(B) and B != B.T and turned.dot(a) == a.dot(a)
        for b in map(M, pts):
            p, s = A * b, B * b
            assert p.dot(p) <= b.dot(b) and (p.dot(p) == b.dot(b)) == (b == p) and B * s == s
            long += bool(s.dot(s) > b.dot(b))
    assert long > 500
    assert M([1, 3]).dot(M([1, 3])) == 10 and nearest([2, 1], [1, 3])[1] == M([2, 1])       # the opening state
    for _ in range(12):
        A, b = tall(4, 2), vec(4)
        x, p = nearest(A, b)
        P, e = drop(A), b - p
        assert P * b == p and list(A.T * e) == [0, 0] and A.T * A * x == A.T * b and is_proj(P) and P == A * (A.T * A).inv() * A.T
        assert P == drop(A * M([[1, 2], [1, 3]])) and b.dot(b) == p.dot(p) + e.dot(e) and drop(M.hstack(*A.T.nullspace())) == ID(4) - P
        assert (P == drop(A[:, 0]) + drop(A[:, 1])) == (A[:, 0].dot(A[:, 1]) == 0) and P.trace() == 2 == P.rank()
        n, d = vec(3), rnd.randint(-5, 5)
        if any(n):
            b = vec(3)
            q = nearest_in_plane(n, d, b)
            assert size(b - q) == abs(n.dot(b) - d) / size(n) and q == b - (n.dot(b) - d) / sp.Integer(n.dot(n)) * n
            assert nearest_in_plane(n, 0, b) == (ID(3) - n * n.T / n.dot(n)) * b
    # the slanted matrix of the callout
    S = M([[1, 1], [0, 0]])
    assert idem(S) and S * M([1, 1]) == M([2, 0]) and nearest([1, 0], [1, 1])[1] == M([1, 0])
    # zeros and ones
    for _ in range(25):
        n = rnd.choice((2, 3, 4))
        k = rnd.randint(1, n - 1)
        P = slanted(n, k)
        assert idem(P) and P ** 5 == P and P.rank() == P.trace() == k and P.det() == 0 and (ID(n) - 2 * P) ** 2 == ID(n)
        assert (P - ID(n)).nullspace() and M.hstack(P, *(P - ID(n)).nullspace()).rank() == len((P - ID(n)).nullspace()) == k
        assert P.T * P != ID(n)                              # never an orthogonal matrix
    # two at once: projection matrices on many lines and planes in space, all pairs
    normals = [v for v in product((0, 1, -1), repeat=3) if any(v)][:9]
    pool = [M(v) * M(v).T / M(v).dot(M(v)) for v in normals]
    pool += [ID(3) - P for P in pool] + [ZERO(3), ID(3)]
    hits = [0, 0, 0]
    for P, Q in product(pool, repeat=2):
        for i, (B, when) in enumerate(((P + Q, P * Q == ZERO(3)), (P - Q, P * Q == Q), (P * Q, P * Q == Q * P))):
            assert is_proj(B) == when
            hits[i] += when
    assert min(hits) > 40
    small = [M(2, 2, v) for v in product(range(-2, 3), repeat=4) if idem(M(2, 2, v))]
    one_sided = 0
    for P, Q in product(small, repeat=2):
        assert idem(P + Q) == (P * Q == ZERO(2) and Q * P == ZERO(2))
        assert idem(P - Q) == (P * Q == Q and Q * P == Q)
        one_sided += P * Q == ZERO(2) != Q * P
    assert one_sided > 10                                    # so for these you do need both
    # taking away the mean
    for n in (2, 3, 5, 7):
        H = ID(n) - M([1] * n) * M([1] * n).T / n
        x = vec(n, 9)
        mean = R(sum(x), n)
        assert H * x == x - mean * M([1] * n) and H.rank() == n - 1 and is_proj(H) and sum(H * x) == 0
        assert (x.T * H * x)[0] == sum((v - mean) ** 2 for v in x)


def compute():
    page_claims()
    out = {}
    # worked examples
    a, b = M([1, 2, 2]), M([4, 2, 5])
    x, p = nearest(a, b)
    assert x[0] == 2 and list(b - p) == [2, -2, 1] and b.dot(b) == 45 == p.dot(p) + 9
    out["p-w1"] = [*p, size(b - p)]
    b = M([4, 1, 1])
    p, q = nearest_in_plane([2, -1, 2], 0, b), nearest_in_plane([2, -1, 2], -3, b)
    assert size(nearest_in_plane([2, -1, 2], -3, [0, 0, 0])) == 1 and size(b - p) == 3
    out["p-w2"] = [*p, size(b - q)]
    seen = set()
    for _ in range(12):                                      # 10 rows, 3 columns, whatever A is
        A = rng.integers(-4, 5, size=(10, 3)).astype(float)
        P = np.column_stack([A @ np.linalg.lstsq(A, e, rcond=None)[0] for e in np.eye(10)])
        seen.add((np.linalg.matrix_rank(P), np.linalg.matrix_rank(np.eye(10) - P), round(np.linalg.det(np.eye(10) + P), 6)))
    assert len(seen) == 1
    out["p-w3"] = [N(round(float(v))) for v in seen.pop()]
    x, p = nearest(cols([1, 1, 1], [1, 2, 3]), [1, 5, 3])
    e = M([1, 5, 3]) - p
    assert list(x) == [1, 1] and list(e) == [-1, 2, -1]
    out["p-w4"] = [*p, e.dot(e)]

    # band 1
    a, b = M([1, -1, 1, 1]), M([4, -2, 4, 2])
    x, p = nearest(a, b)
    assert list(b - p) == [1, 1, 1, -1]
    out["pj-a1"] = [x[0], size(b - p)]

    def shadows(B):
        "is Bx the nearest point of its own column space, for a basis and some random x?"
        A = M.hstack(*B.columnspace())
        return all(nearest(A, v)[1] == B * v for v in [ID(B.cols).col(i) for i in range(B.cols)] + [vec(B.cols) for _ in range(4)])
    four = [M([[1, 1], [1, 1]]) / 2, M([[1, 1], [0, 0]]), M([[0, 1], [1, 0]]), sp.diag(1, 0, 1)]
    assert four[2] ** 2 == ID(2) and four[0].trace() == 1 and four[3].trace() == 2
    out["pj-a2"] = mc.letters(*map(shadows, four))
    b = M([4, 1, 0])
    d1 = size(b - nearest_in_plane([2, -3, 6], -9, b))
    t = sp.Symbol("t")
    way = M([9, -6, 2]) - M([1, 1, 0]) - t * M([2, -1, 2])
    best = sp.solve(sp.diff(way.dot(way), t), t)[0]
    assert best == 3 and list(way.subs(t, best)) == [2, -4, -4] and 8 ** 2 + 7 ** 2 + 2 ** 2 == 117 == 9 ** 2 + 6 ** 2
    out["pj-a3"] = [d1, size(way.subs(t, best))]
    seen = set()
    for _ in range(20):
        P = slanted(5, 3)
        assert P.trace() == 3
        seen.add((P.rank(), (ID(5) - P).rank(), (2 * ID(5) - P).det()))
    assert len(seen) == 1
    out["pj-a4"] = [N(v) for v in seen.pop()]
    ok = [True] * 4
    for P in [slanted(n, k) for n in (2, 3, 4) for k in range(n + 1) for _ in range(12)]:
        n = P.rows
        ok[0] &= idem(ID(n) - P)
        ok[1] &= P == P.T
        ok[2] &= (ID(n) - 2 * P) ** 2 == ID(n)
        ok[3] &= P.det() == 0 or P == ID(n)
    out["pj-a5"] = mc.letters(*ok)

    # band 2
    A, b = cols([1, 1, 0], [1, -1, 1]), M([4, 0, 5])
    x, p = nearest(A, b)
    assert list(x) == [2, 3] and list(b - p) == [-1, 1, 2]
    out["pj-b1"] = list(p)
    A, b = cols([1, 2, 0], [0, 1, 1]), M([3, 4, 4])
    x, p = nearest(A, b)
    e = b - p
    assert A.T * A == M([[5, 2], [2, 2]]) and list(A.T * b) == [11, 8] and list(x) == [1, 3] and list(e) == [2, -1, 1]
    out["pj-b2"] = [*p, e.dot(e)]
    ok = [True] * 4
    for _ in range(40):
        n = rnd.choice((2, 3, 4))
        C = tall(n, n)
        B = sp.GramSchmidt([C.col(i) for i in range(n)])     # perpendicular directions, shared out between the two subspaces
        i = rnd.randint(1, n - 1)
        j = rnd.randint(i + 1, n)
        P, Q = drop(M.hstack(*B[:i])), drop(M.hstack(*B[i:j]))
        for t_, W in enumerate((P + Q, P - Q, ID(n) - P - Q, P * Q)):
            ok[t_] &= is_proj(W)
        assert P * Q == ZERO(n) == Q * P
    out["pj-b3"] = mc.letters(*ok)
    x, H = M([2, 5, 8, 1]), ID(4) - M([1] * 4) * M([1] * 4).T / 4
    assert list(H * x) == [-2, 1, 4, -3] and x.dot(x) == 94
    out["pj-b4"] = [(H * x)[3], (x.T * H * x)[0], (x.T * (ID(4) - H) * x)[0]]
    k, m = sp.Symbol("k", positive=True), sp.Symbol("m", real=True)
    P = M([[R(1, 5), k], [k, m]])
    s = sp.solve(list(P * P - P), [k, m], dict=True)
    assert len(s) == 1
    P = P.subs(s[0])
    stay = (P - ID(2)).nullspace()[0]
    assert shadows(P)
    out["pj-b5"] = [P[0, 1], P[1, 1], stay[1] / stay[0]]
    ok = [True] * 4
    for _ in range(6):
        A = tall(5, 2)
        P = A * (A.T * A).inv() * A.T
        assert P == drop(A)
        for i, v in enumerate((P * A == A, P == drop(2 * A), P == ID(5), P.trace() == 2)):
            ok[i] &= v
    out["pj-b6"] = mc.letters(*ok)
    # a real data set with these residuals: x values perpendicular to them, scaled so that the fitted squares add up to 100
    fifth = sp.Symbol("f")
    fifth = sp.solve(2 - 1 + 3 - 5 + fifth, fifth)[0]
    e = np.array([2, -1, 3, -5, float(fifth)])
    xs = np.array([0., 1, 2, 3, 0])
    xs[4] = -(e[:4] @ xs[:4]) / e[4]
    fit = 10 * xs / np.linalg.norm(xs)
    y = fit + e
    A = np.column_stack([np.ones(5), xs])
    c = np.linalg.lstsq(A, y, rcond=None)[0]
    assert np.allclose(y - A @ c, e) and np.isclose((A @ c) @ (A @ c), 100) and len(set(xs)) > 2
    free = np.array([1., 2, 3, 4, 5])                       # without the constant the residuals needn't add up to 0
    assert abs((y - free * (free @ y) / (free @ free)).sum()) > 0.1
    out["pj-b7"] = [fifth, N(round(y @ y))]
    ok = [True] * 4
    for E in [slanted(n, k) for n in (2, 3) for k in range(1, n) for _ in range(25)] + [M([[1, 1], [0, 0]])]:
        if E == E.T:
            continue
        ok[0] &= set(E.eigenvals()) == {0, 1}
        ok[1] &= E.rank() == E.trace()
        ok[2] &= shadows(E)
        ok[3] &= all((E * v).dot(E * v) <= v.dot(v) for v in (vec(E.rows) for _ in range(10)))
    assert M([[1, 1], [0, 0]]) * M([1, 1]) == M([2, 0])
    out["pj-b8"] = mc.letters(*ok)

    # band 3
    seen = set()
    for _ in range(12):
        P = slanted(3, rnd.randint(1, 2))
        top = [(i, j) for i in range(3) for j in range(3) if P[i, j] != 0][0]
        W, V = (ID(3) + P) ** 10 - ID(3), (ID(3) + P).inv() - ID(3)
        c, d = W[top] / P[top], V[top] / P[top]
        assert W == c * P and V == d * P
        seen.add((c, d))
    assert len(seen) == 1
    out["pj-c1"] = list(seen.pop())
    seen = set()
    for _ in range(12):                                      # two subspaces of a common orthonormal basis, sharing 4 directions
        B = np.linalg.qr(rng.normal(size=(10, 10)))[0]
        P, Q = B[:, :6] @ B[:, :6].T, B[:, 2:9] @ B[:, 2:9].T
        assert np.allclose(P @ Q, Q @ P) and np.allclose([np.trace(P), np.trace(Q), np.trace(P @ Q)], [6, 7, 4])
        seen.add((np.linalg.matrix_rank(P + Q - P @ Q), round(np.linalg.det(np.eye(10) + P @ Q), 6)))
    assert len(seen) == 1
    out["pj-c2"] = [N(round(float(v))) for v in seen.pop()]
    T = ZERO(9)
    for i, j in product(range(3), repeat=2):                 # the image of each unit matrix is a column of T
        X = ZERO(3)
        X[i, j] = 1
        T[:, 3 * i + j] = M([v for v in (X + X.T) / 2])
    assert idem(T) and sorted(T.diagonal()) == [R(1, 2)] * 6 + [1] * 3
    out["pj-c3"] = [T.trace(), (ID(9) + T).det()]
    x, y = sp.symbols("x y", real=True)
    f = (x - 2) ** 2 + (y - 1) ** 2 + (x + y - 6) ** 2
    s = sp.solve([sp.diff(f, x), sp.diff(f, y)], [x, y])
    assert all(f.subs({x: s[x] + R(i, 5), y: s[y] + R(j, 5)}) >= f.subs(s) for i, j in product(range(-9, 10), repeat=2))
    assert nearest_in_plane([1, 1, -1], 0, [2, 1, 6]) == M([3, 2, 5])
    out["pj-c4"] = [s[x], s[y], f.subs(s)]
    return out
