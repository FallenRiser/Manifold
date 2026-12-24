"""Answers for math-foundations/four-subspaces. Ranks and null spaces come from sympy on the matrices the page shows, or from many
random matrices with the sizes and ranks a problem names. Bounds are shown to be reached by examples."""
import random
import re
from itertools import product

import sympy as sp

import math_cases as mc
from alg_cases.det import equations

M, N, R = sp.Matrix, sp.Integer, sp.Rational
PAGE, SET = "src/app/learn/math-foundations/four-subspaces/page.tsx", "src/content/math/fourSpaces.tsx"
k = sp.Symbol("k")
rnd = random.Random(5)


def grids(path, marker):
    "matrices of whole numbers and letters after a marker, up to the next problem or example"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    t = t[t.index(marker) + len(marker):]
    t = t[:re.search(r"\n    id: |<Worked|<Proof|$(?![\s\S])", t).start()]
    cell = lambda v: sp.sympify(v.replace("^", "**"), locals={"k": k, "a": sp.Symbol("a"), "b": sp.Symbol("b")})
    return [M([[cell(v) for v in row.split("&")] for row in g.split(r"\\")])
            for g in re.findall(r"\\begin\{(?:[pv]matrix|array)\}(?:\{[^}]*\})?([\s\S]*?)\\end\{", t)]


def rows(path, marker):
    "the row vectors written as (1\\;\\;2\\;\\;3) after a marker"
    t = (mc.ROOT / path).read_text(encoding="utf-8")
    t = t[t.index(marker):][:1200]
    return [M([[N(v) for v in g.split(r"\;\;")]]) for g in re.findall(r"\((-?\d+(?:\\;\\;-?\d+)+)\)", t)]


def some(m, n, lo=-3, hi=3):
    return M(m, n, lambda i, j: rnd.randint(lo, hi))


def ranked(m, n, r):
    "a random m by n matrix of rank r"
    while True:
        A = some(m, r) * some(r, n) if r else sp.zeros(m, n)
        if A.rank() == r:
            return A


def one(values):
    values = list(values)
    assert len(set(values)) == 1, values
    return values[0]


null = lambda A: N(len(A.nullspace()))
rank = lambda A: N(A.rank())
dot = lambda a, b: sum(p * q for p, q in zip(a, b))
span = lambda *v: M.hstack(*[M(list(w)) for w in v])
same = lambda U, V: rank(U) == rank(V) == rank(M.hstack(U, V))          # do the columns span the same space?


def split(A, x):
    "x as row space part and null space part, by solving for the coefficients in both bases together"
    row, nul = [v.T for v in A.rowspace()], A.nullspace()
    c = M.hstack(*row, *nul).LUsolve(M(x))
    part = sum((c[i] * v for i, v in enumerate(row)), sp.zeros(A.cols, 1))
    return part, M(x) - part


def compute():
    out = {}
    assert equations(PAGE)[0] > 5 and equations(SET)[0] > 12
    # ---- worked examples ----
    A = grids(PAGE, "n={1}")[0]
    free = lambda A, b: sp.solve([dot(y, b) for y in A.T.nullspace()], k)[k]
    out["n-w1"] = [rank(A), null(A), null(A.T), free(A, (3, 4, k))]
    assert A.col(0) + 2 * A.col(1) == M([3, 4, 1]) and M([[1, -1, 1]]) * A == sp.zeros(1, 4)
    assert tuple(A[1, :] - 2 * A[0, :]) == tuple(A[2, :] - A[0, :]) == (0, -1, -1, 1)
    G, V = grids(PAGE, "n={2}"), rows(PAGE, "n={2}")
    A = G[0] * V[0] + G[1] * V[1]
    v = next(tuple(w) for w in A.nullspace() if w[2] == 1)
    assert (v[2], v[3]) == (1, 0) and A * M(v) == sp.zeros(4, 1) and tuple(A[3, :]) == (3, 5, 7, 9) and rank((G[0] + G[1]) * V[0]) == 1
    out["n-w2"] = [rank(A), null(A), v[0], v[1]]
    products = {rank(ranked(4, 6, 3) * ranked(6, 5, 4)) for _ in range(25)}
    keep = lambda m, n, at: M(m, n, lambda i, j: int((i, j) in at))
    P = keep(4, 6, {(0, 0), (1, 1), (2, 2)})
    low, high = keep(6, 5, {(i + 2, i) for i in range(4)}), keep(6, 5, {(i, i) for i in range(4)})
    assert low.rank() == high.rank() == 4 and all(1 <= v <= 3 for v in products)
    sums = {rank(P + s * keep(4, 6, {at})) for s in (1, -1) for at in product(range(4), range(6))}
    assert all(2 <= rank(ranked(4, 6, 3) + ranked(4, 6, 1)) <= 4 for _ in range(25))
    out["n-w3"] = [rank(P * low), rank(P * high), min(sums), max(sums)]
    A, x = grids(PAGE, "n={4}")[0], (4, 1, -1)
    used, lost = split(A, x)
    out["n-w4"] = list(used)
    assert tuple(lost) == (2, 2, -2) and tuple(A * M(x)) == tuple(A * used) == (3, 0) and (dot(used, used), dot(lost, lost), dot(x, x)) == (6, 12, 18)
    naive = sum((dot(x, A.row(i)) / dot(A.row(i), A.row(i)) * A.row(i).T for i in range(2)), sp.zeros(3, 1))
    assert naive != used

    # ---- the explanation ----
    T = M([[1, 1, 1, 1]]) / 4
    used, lost = split(T, (20, 22, 19, 23))
    assert tuple(used) == (21,) * 4 and tuple(lost) == (-1, 1, -2, 2) and T * used == M([21]) and (rank(T), null(T)) == (1, 3)
    before, after = grids(PAGE, "<h2>All four from one elimination</h2>")[:2]
    A, E = before[:, :4], after[:, 4:]
    assert before[:, 4:] == sp.eye(3) and E * A == after[:, :4] and rank(A) == 2 and A.rref()[1] == (0, 2)
    assert same(A.T, span((1, 2, 0, 1), (0, 0, 1, 2))) and same(A, span((1, 2, 3), (0, 1, 1)))
    assert same(span(*A.nullspace()), span((-2, 1, 0, 0), (-1, 0, -2, 1))) and same(span(*A.T.nullspace()), span((-1, -1, 1)))
    assert rank(M.hstack(after[:, :4], M([1, 2, 3]))) == 3                # (1, 2, 3) isn't in the span of the echelon columns
    pieces, layers = grids(PAGE, "never of fewer")[:3], rows(PAGE, "never of fewer")
    assert pieces[0] == A == pieces[1] * layers[0] + pieces[2] * layers[1]
    K, U = grids(PAGE, "count all pivots again")[:2]
    assert [rank(K.subs(k, v)) for v in (1, -1, 0, 2, 5)] == [1, 2, 3, 3, 3] == [rank(U.subs(k, v)) for v in (1, -1, 0, 2, 5)]
    Z = M([[0, 1], [0, 0]])
    assert same(span(*Z.nullspace()), M([1, 0])) and rank(Z) == 1 and Z ** 2 == sp.zeros(2)
    for _ in range(60):
        m, n, p = rnd.randint(1, 4), rnd.randint(1, 4), rnd.randint(1, 4)
        A, B, C = ranked(m, n, rnd.randint(0, min(m, n))), ranked(n, p, rnd.randint(0, min(n, p))), ranked(m, n, rnd.randint(0, min(m, n)))
        r = rank(A)
        assert r + null(A) == n and r + null(A.T) == m and r == rank(A.T) == rank(A.T * A) == rank(A * A.T)
        assert r + rank(B) - n <= rank(A * B) <= min(r, rank(B)) and abs(r - rank(C)) <= rank(A + C) <= r + rank(C)
        x = [rnd.randint(-4, 4) for _ in range(n)]
        used, lost = split(A, x)
        assert A * lost == sp.zeros(m, 1) and dot(used, lost) == 0 and dot(used, used) <= dot(x, x)
        assert all(dot(v, w) == 0 for v in A.nullspace() for w in A.rowspace()) and all(dot(v, w) == 0 for v in A.T.nullspace() for w in A.columnspace())
        b = M([rnd.randint(-2, 2) for _ in range(m)])
        assert (rank(M.hstack(A, b)) == r) == all(dot(y, b) == 0 for y in A.T.nullspace())
        if r == n:
            assert (A.T * A).det() != 0
        if r == m:
            assert (A * A.T).det() != 0
        if B.rows and A.nullspace():                        # columns from the null space give AB = 0
            Q = M.hstack(*A.nullspace())
            assert A * Q == sp.zeros(m, Q.cols) and r + rank(Q) <= n

    # ---- band 1 ----
    out["nu-a1"] = list(one((null(A), rank(A.T), null(A.T)) for A in (ranked(4, 7, 3) for _ in range(6))))
    many = [ranked(6, 4, r) for r in (0, 1, 2, 3, 4) for _ in range(6)]
    out["nu-a2"] = mc.letters(all(rank(A) + null(A) == 6 for A in many), all(null(A.T) >= 2 for A in many), all(rank(A) == 4 for A in many if null(A) == 0), all(A.col(0).rows == 4 for A in many))
    A = grids(SET, 'id: "nu-a3"')[0]
    s = sp.solve([A.extract(i, j).det() for i in ([0, 1], [0, 2]) for j in ([0, 1], [0, 2])], [sp.Symbol("a"), sp.Symbol("b")], dict=True)[0]
    A = A.subs(s)
    assert rank(A) == 1 and tuple(A.col(1)) == (4, 6, 2) and tuple(A.col(2)) == (6, 9, 3)
    out["nu-a3"] = [A[1, 1], A[2, 2], null(A)]
    A = grids(SET, 'id: "nu-a4"')[0]
    used, lost = split(A, (4, 3))
    assert tuple(A * used) == tuple(A * M([4, 3])) == (10, 30)
    out["nu-a4"] = [*used, *lost]
    many = [ranked(3, 3, r) for r in (0, 1, 2, 3) for _ in range(12)] + [Z, sp.zeros(2)]
    out["nu-a5"] = mc.letters(*[all(rank(f(A)) == rank(A) for A in many) for f in (lambda A: 2 * A.T, lambda A: A * A, lambda A: A.T * A, lambda A: A + sp.eye(A.rows))])
    assert Z.T * Z == M([[0, 0], [0, 1]])

    # ---- band 2 ----
    A = grids(SET, 'id: "nu-b1"')[0]
    y = A.T.nullspace()
    assert len(y) == 1 and A.col(0) + 2 * A.col(1) == M([5, 5, -5]) and tuple(A[1, :] - 3 * A[0, :]) == tuple(A[2, :] - A[0, :]) == (0, -5)
    y = y[0] / y[0][2]
    out["nu-b1"] = [y[0], y[1], free(A, (5, 5, k))]
    U = grids(SET, 'id: "nu-b2"')[0]
    cases = [M([[1, 0, 0], [a, 1, 0], [b, c, 1]]) * sp.diag(d, e, 1) * U for a, b, c in product((-1, 0, 1, 2), repeat=3) for d, e in ((1, 1), (2, -3))]
    out["nu-b2"] = mc.letters(all(same(A, A[:, [0, 2]]) for A in cases), all(same(A, U[:, [0, 2]]) for A in cases), all(same(A.T, U[:2, :].T) for A in cases), all(same(A.T, A[:2, :].T) for A in cases))
    assert all(A.rref()[0] == U.rref()[0] for A in cases) and tuple((M([[1, 0, 0], [0, 1, 0], [1, 0, 1]]) * U).col(0)) == (1, 0, 1)
    A, E = grids(SET, 'id: "nu-b3"')[:2]
    low = [v for v in map(N, range(-30, 31)) if rank(A.subs(k, v)) < 3]
    roots = set.intersection(*[set(sp.roots(sp.Poly(A.extract(range(3), j).det(), k))) if A.extract(range(3), j).det() != 0 else {N(2)} for j in ([0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3])])
    assert set(low) == roots and M([[1, 0, 0], [-2, 1, 0], [-3, 0, 1]]) * A == E
    out["nu-b3"] = [one(low), rank(A.subs(k, low[0]))]
    corner = lambda n: M(n, n, lambda i, j: int(j == i + n - n // 2))
    best = []
    for n in (5, 8):
        C = corner(n)
        assert C * C == sp.zeros(n)
        best.append(rank(C))
        assert all(rank(ranked(n, n, r) ** 2) > 0 for r in range(n // 2 + 1, n + 1) for _ in range(4))
    out["nu-b4"] = best                                     # reached. More is impossible by rank A + rank B <= n for AB = 0, tested above
    out["nu-b5"] = list(one((null(A.T * A), rank(A * A.T), null(A * A.T)) for A in (ranked(6, 4, 3) for _ in range(6))))
    ok = [True] * 4
    vec = lambda: next(v for v in iter(lambda: some(5, 1, -2, 2), None) if any(v))
    for i in range(80):
        u, v, w, z = vec(), vec(), vec(), vec()
        if i % 4 == 0:
            z = rnd.choice((1, 2, -1)) * v
        A = u * v.T + w * z.T
        nul = M.vstack(v.T, z.T).nullspace()
        ok = [o and t for o, t in zip(ok, (null(A) >= 3, rank(M.hstack(u, w)) < 2 or rank(A) == 2, rank(M.hstack(u, A)) == 1, all(A * x == sp.zeros(5, 1) for x in nul)))]
        assert (rank(A) == 2) == (rank(M.hstack(u, w)) == rank(M.hstack(v, z)) == 2)
    out["nu-b6"] = mc.letters(*ok)
    kept = N(10 * 1000 + 10 * 500)
    out["nu-b7"] = [kept, 100 * R(kept, 1000 * 500)]
    assert 500_000 // 1500 == 333
    ok = [True] * 4
    for _ in range(12):
        A, B = ranked(7, 3, 3), ranked(3, 4, rnd.randint(0, 3))
        pts = {tuple(A * M(x)) for x in product((-1, 0, 1), repeat=3)}
        ok = [o and t for o, t in zip(ok, (rank(A * A.T) == 7, rank(A.T * A) == 3, len(pts) == 27, rank(A * B) == rank(B)))]
    out["nu-b8"] = mc.letters(*ok)
    first = sp.eye(7)[:, :3]
    assert sum(not any((first * first.T).row(i)) for i in range(7)) == 4

    # ---- band 3 ----
    table = lambda f, n: M(n, n, lambda i, j: f(i + 1, j + 1))
    fs = (lambda i, j: i + j, lambda i, j: (i + j) ** 2, lambda i, j: 2 ** (i + j))
    out["nu-c1"] = [one(rank(table(f, n)) for n in (5, 8, 12)) for f in fs]
    assert grids(SET, 'id: "nu-c1"')[0] == table(fs[1], 3) and table(fs[1], 3).det() == -8
    push = M(6, 6, lambda i, j: int(j == i + 1 and i != 2))
    assert rank(push) == 4
    for _ in range(12):
        A = ranked(6, 6, 4)
        assert rank(A ** 2) >= rank(push ** 2) and rank(A * A) + 4 - 6 <= rank(A ** 3)
    out["nu-c2"] = [rank(push ** 2), rank(push ** 3)]
    got = []
    while len(got) < 8:
        A, B = some(3, 5), some(5, 3)
        if (A * B).det():
            B = B * (A * B).inv()
            assert A * B == sp.eye(3)
            got.append((rank(B * A), null(B * A), (B * A).trace()))
    out["nu-c3"] = list(one(got))
    ring = lambda n: M(n, n, lambda i, j: int(j == (i + 1) % n) - int(i == j))
    assert all(null(ring(n)) == 1 and same(span(*ring(n).T.nullspace()), sp.ones(n, 1)) for n in (3, 6, 9))
    ages = [N(0)]
    for d in range(1, 100):                                 # walk round the circle: person 1 is 0 days old, each says how much older the next is
        ages.append(ages[-1] + d)
    out["nu-c4"] = [null(ring(12)), ages[0] - ages[-1]]
    return out


if __name__ == "__main__":                                  # formulas with words or letters, to be checked by eye
    for f in (PAGE, SET):
        good, look = equations(f)
        print(f, good, "chains are equal. Not decided by themselves:")
        for s in look:
            print("   ", s)
