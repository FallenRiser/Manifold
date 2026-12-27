"""Answers for math-foundations/svd. Matrices are read from the page. Singular values come from the eigenvalues of A^T A in exact
arithmetic, or from the longest and shortest image of many unit vectors. "Closest of rank 1" is tried against many others."""
import itertools
import math
import random

import numpy as np
import sympy as sp

import math_cases as mc

M, N, R, I = sp.Matrix, sp.Integer, sp.Rational, sp.eye
MOD, PAGE = "src/content/math/singular.tsx", "src/app/learn/math-foundations/svd/page.tsx"
rnd = random.Random(15)


def sq(A):
    "squared singular values, largest first, one for each row or column, whichever is fewer"
    G = A.T * A if A.cols <= A.rows else A * A.T
    out = []
    for v, k in G.eigenvals().items():
        out += [sp.nsimplify(sp.simplify(v))] * k
    return sorted(out, key=lambda v: -float(v))


num = lambda A: np.array(A.tolist(), float)
sv = lambda A: np.linalg.svd(np.array(A, float), compute_uv=False)
squares = lambda A: sum(v * v for v in A)


def layer(A, k=1):
    "the first k layers, exactly, as A times the projection on the first k right vectors"
    G = A.T * A
    vecs = [(v, w) for v, _, ws in G.eigenvects() for w in sp.GramSchmidt(ws)]
    vecs.sort(key=lambda t: -float(t[0]))
    return sum((A * w * w.T / w.dot(w) for _, w in vecs[:k]), sp.zeros(*A.shape)).applyfunc(sp.nsimplify)


def closest(A, B):
    "is no matrix p q^T closer to A than B? Tried on many directions q with the best p, and on a fine grid for two columns."
    A, best = num(A), float(squares(A - B))
    for t in np.linspace(0, math.pi, 3601) if A.shape[1] == 2 else []:
        q = np.array([math.cos(t), math.sin(t)])
        assert ((A - np.outer(A @ q, q)) ** 2).sum() >= best - 1e-9
    return True


def compute():
    out = {}
    ask = lambda pid: mc.mats(MOD, f'id: "{pid}"')
    ex = lambda n: mc.mats(PAGE, f"n={{{n}}}")
    rng = np.random.default_rng(3)

    # --- the text ---
    for _ in range(200):
        m, n = rng.integers(1, 5, 2)
        A = rng.integers(-4, 5, (m, n)).astype(float)
        U, s, Vt = np.linalg.svd(A)
        S = np.zeros((m, n))
        S[: len(s), : len(s)] = np.diag(s)
        r = int((s > 1e-9).sum())
        assert U.shape == (m, m) and Vt.shape == (n, n) and np.allclose(U @ S @ Vt, A) and r == np.linalg.matrix_rank(A)
        assert np.allclose(A @ Vt[r:].T, 0) and np.isclose((A ** 2).sum(), (s ** 2).sum())
        w = np.sort(np.linalg.eigvalsh(A.T @ A))[::-1]
        w2 = np.sort(np.linalg.eigvalsh(A @ A.T))[::-1]
        assert np.allclose(w[:len(s)], s ** 2) and np.allclose(w2[:len(s)], s ** 2) and w.min() > -1e-9
        x = rng.normal(size=(n, 50))
        x /= np.linalg.norm(x, axis=0)
        stretch = np.linalg.norm(A @ x, axis=0)
        assert stretch.max() <= s[0] + 1e-9 and (r < n or stretch.min() >= s[n - 1] - 1e-9)
        P = np.linalg.pinv(A)
        assert np.allclose(P, sum((np.outer(Vt[i], U[:, i]) / s[i] for i in range(r)), np.zeros((n, m))))
        if r == n:
            assert np.allclose(P, np.linalg.inv(A.T @ A) @ A.T) and np.allclose(P @ A, np.eye(n))
        if r == m:
            assert np.allclose(P, A.T @ np.linalg.inv(A @ A.T))
        assert np.allclose(A @ P @ A @ P, A @ P) and np.allclose(A @ P, (A @ P).T) and np.linalg.matrix_rank(A @ P) == r
        b = rng.integers(-3, 4, m)
        best = P @ b
        for z in rng.normal(size=(20, n)):
            assert np.linalg.norm(b - A @ best) <= np.linalg.norm(b - A @ z) + 1e-9
            other = best + z - P @ A @ z                         # the same image: only a null vector is added
            assert np.allclose(A @ other, A @ best) and np.linalg.norm(other) >= np.linalg.norm(best) - 1e-9
        for k in range(r):                                       # the theorem, against random matrices of rank k
            Ak = (U[:, :k] * s[:k]) @ Vt[:k]
            assert np.isclose(sv(A - Ak)[0], s[k]) and np.isclose(((A - Ak) ** 2).sum(), (s[k:] ** 2).sum())
            for _ in range(5):
                B = rng.normal(size=(m, k)) @ rng.normal(size=(k, n)) if k else np.zeros((m, n))
                B = Ak + 0.3 * B if rng.random() < .5 and k == 0 else B
                assert sv(A - B)[0] >= s[k] - 1e-9 and ((A - B) ** 2).sum() >= (s[k:] ** 2).sum() - 1e-9
        if m == n:
            lam = np.abs(np.linalg.eigvals(A))
            assert lam.max() <= s[0] + 1e-9 and lam.min() >= s[-1] - 1e-9 and np.isclose(s.prod(), abs(np.linalg.det(A)))
            Q = np.linalg.qr(rng.normal(size=(n, n)))[0]
            assert np.allclose(sv(Q @ A), s) and np.allclose(sv(A @ Q), s) and np.allclose(sv(-3 * A), 3 * s) and np.allclose(sv(A.T @ A), s ** 2)
            if s[-1] > 1e-6:
                assert np.allclose(sv(np.linalg.inv(A)), 1 / s[::-1]) and np.isclose(np.linalg.cond(A.T @ A), (s[0] / s[-1]) ** 2)
                e, b = 0.01 * s[0] * U[:, -1], s[0] * U[:, 0]     # the worst case for an error of 1%
                assert np.isclose(np.linalg.norm(np.linalg.solve(A, e)) / np.linalg.norm(np.linalg.solve(A, b)), .01 * s[0] / s[-1])
            sym = A + A.T
            assert np.allclose(sv(sym), np.sort(np.abs(np.linalg.eigvalsh(sym)))[::-1])
    assert np.isclose(np.linalg.det(.1 * np.eye(10)), 1e-10) and np.isclose(np.linalg.cond(.1 * np.eye(10)), 1)
    shift = M([[0, 1], [0, 0]])
    assert sq(shift) == [1, 0] and shift.eigenvals() == {0: 2} and shift * M([0, 1]) == M([1, 0])
    assert 20 * (1 + 1000 + 800) == 36020 and sv(M([[2, 1], [0, 1]]) ** 2)[0] < sv(M([[2, 1], [0, 1]]))[0] ** 2 - .1

    # --- the lab: its matrices, its right angle, and the reading there ---
    src = (mc.ROOT / "src/components/labs/CircleToEllipseLab.tsx").read_text(encoding="utf-8")
    lab = [[float(v) for v in m.split(",")] for m in mc.re.findall(r"mat: \[([^\]]+)\]", src)]
    assert len(lab) == 4
    for i, (a, b, c, d) in enumerate(lab):
        A, s = np.array([[a, b], [c, d]]), sv([[a, b], [c, d]])
        t = math.atan2(2 * (a * b + c * d), a * a + c * c - b * b - d * d) / 2
        v, w = A @ [math.cos(t), math.sin(t)], A @ [-math.sin(t), math.cos(t)]
        assert abs(v @ w) < 1e-9 and np.allclose(sorted([np.linalg.norm(v), np.linalg.norm(w)])[::-1], s)
        assert (s[1] < 1e-9) == (i == 2) and np.isclose(s[0], s[1]) == (i == 3) and s[0] < 2.9

    # --- worked examples ---
    A, G = ex(1)[0], ex(1)[3]                                  # G is what the product A^T A gives
    assert G == A.T * A and sorted(A.eigenvals()) == [4, 5] and A.det() == 20 and squares(A) == 50
    u1, u2 = A * M([1, 1]), A * M([1, -1])
    assert u1 == M([4, 8]) and u2 == M([4, -2]) and u1.dot(u2) == 0 and 5 < 2 * math.sqrt(10) < 6.33
    unit = lambda u: list((u * sp.sqrt(5) / sp.sqrt(u.dot(u))).applyfunc(sp.simplify))
    out["s-w1"] = [*sq(A), *unit(u1), *unit(u2)]
    A, G = ex(2)[:2]
    z = A.nullspace()[0]
    assert G == A * A.T and A.T * M([1, 1]) == M([3, 3, 0]) and A.T * M([1, -1]) == M([-1, 1, 2]) and sorted((A.T * A).eigenvals()) == [0, 3, 9]
    out["s-w2"] = [*sq(A), z[1] / z[0], z[2] / z[0]]
    A = ex(3)[0]
    B = layer(A)
    assert closest(A, B) and B.rank() == 1 and A - B == ex(3)[-1] and (A - B).rank() == 1 and squares(M([[4, 0], [0, 0]])) == 16
    out["s-w3"] = [*B, squares(A - B), R(squares(A - B), squares(A))]
    A, b = ex(4)[0], M([3, 6, 15])
    x, y = sp.symbols("x y")
    e = (b - A * M([x, y])).dot(b - A * M([x, y]))
    line = sp.solve([sp.diff(e, x), sp.diff(e, y)], [x])       # every best x lies on a line
    d2 = (line[x] ** 2 + y ** 2)
    y0 = sp.solve(sp.diff(d2, y), y)[0]
    best = M([line[x].subs(y, y0), y0])
    assert A.pinv() * b == best and A * M([5, 0]) == A * best == M([5, 10, 10]) and (b - A * best) == M([-2, -4, 5]) and (A.T * A).det() == 0
    out["s-w4"] = [*best, best.dot(best)]

    # --- band 1 ---
    root = lambda A: [sp.sqrt(v) for v in sq(A)]
    out["sv-a1"] = root(ask("sv-a1")[0])
    A = ask("sv-a2")[0]
    out["sv-a2"] = root(A)
    assert A.trace() == 0 and A.det() == -8 and squares(A) == 20
    A = rng.integers(-3, 4, (4, 3)) @ rng.integers(-3, 4, (3, 7))
    U, s, Vt = np.linalg.svd(A.astype(float))
    assert np.linalg.matrix_rank(A) == 3
    out["sv-a3"] = mc.letters(U.shape == (4, 4), len(s) == 4, int((np.linalg.norm(A @ Vt.T, axis=0) < 1e-9).sum()) == 4, bool((s > 1e-9).all()))
    out["sv-a4"] = [N(7), sp.sqrt(50 - 49)]
    assert np.isclose((np.array([[7, 0, 0], [0, 1, 0]]) ** 2).sum(), 50)
    ok = [True] * 4
    for _ in range(50):
        A = rng.normal(size=(3, 3))
        Q = np.linalg.qr(rng.normal(size=(3, 3)))[0]
        for i, B in enumerate((A.T, -A, np.linalg.inv(A), Q @ A)):
            ok[i] &= np.allclose(sv(B), sv(A))
    out["sv-a5"] = mc.letters(*ok)

    # --- band 2 ---
    A = ask("sv-b1")[0]
    z = A.T.nullspace()[0]
    out["sv-b1"] = [*sq(A), z[1] / z[0], z[2] / z[0]]
    assert len(A.T.nullspace()) == 1 and sorted((A * A.T).eigenvals()) == [0, 1, 3]
    A = ask("sv-b2")[0]
    B = layer(A)
    assert closest(A, B) and sq(A) == [17, 1]
    out["sv-b2"] = [*B.col(0), squares(A - B)]
    ok = [True] * 4
    for _ in range(300):
        A = rng.integers(-3, 4, (3, 3)).astype(float)
        S, lam = A + A.T, np.linalg.eigvals(A)
        ok[0] &= np.allclose(sv(S), np.sort(np.abs(np.linalg.eigvalsh(S)))[::-1])
        ok[1] &= (sv(A)[-1] < 1e-9) == (round(np.linalg.det(A)) == 0)
        ok[2] &= all(l.real <= sv(A)[0] + 1e-9 for l in lam if abs(l.imag) < 1e-9)
        ok[3] &= np.allclose(sv(A + np.eye(3)), sv(A) + 1)
    out["sv-b3"] = mc.letters(*ok)
    A = ask("sv-b4")[0]
    cond = lambda A: sp.sqrt(sq(A)[0] / sq(A)[-1])
    out["sv-b4"] = [cond(A), cond(A.T * A), cond(10 * A)]
    A, b = ask("sv-b5")[0], M([3, 5])
    x = A.pinv() * b
    err = b - A * x
    assert all(squares(b - A * M([p, q])) >= squares(err) for p, q in itertools.product(range(-5, 9), repeat=2)) and min(p * p + (4 - p) ** 2 for p in range(-5, 9)) == x.dot(x)
    out["sv-b5"] = [*x, squares(err)]
    ok = [True] * 4
    for _ in range(300):
        m, n = rng.integers(1, 4, 2)
        A = rng.integers(-2, 3, (m, n)).astype(float)
        if not A.any():
            continue
        P, rk = np.linalg.pinv(A), np.linalg.matrix_rank(A)
        ok[0] &= np.linalg.matrix_rank(P) == rk
        ok[1] &= np.allclose(A @ P @ A @ P, A @ P) and np.linalg.matrix_rank(A @ P) == rk and np.allclose(A @ P @ A, A)
        ok[2] &= np.allclose(np.linalg.pinv(2 * A), 2 * P)
        ok[3] &= rk < n or np.allclose(P @ A, np.eye(n))
    out["sv-b6"] = mc.letters(*ok)
    near = min(((18 - 2 * y - 2 * z) ** 2 + y * y + z * z, 18 - 2 * y - 2 * z, y, z) for y in range(-10, 11) for z in range(-10, 11))
    y, z = sp.symbols("y z")
    d2 = (18 - 2 * y - 2 * z) ** 2 + y ** 2 + z ** 2
    s = sp.solve([sp.diff(d2, y), sp.diff(d2, z)], [y, z])
    assert (s[y], s[z]) == near[2:]
    out["sv-b7"] = [N(near[1]), N(near[2]), N(near[3]), sp.sqrt(near[0])]
    cost = lambda k: k * (1 + 1000 + 800)
    out["sv-b8"] = [N(cost(50)), N(max(k for k in range(1, 801) if cost(k) < 800 * 1000))]
    assert cost(444) == 799644 and cost(445) == 801445

    # --- band 3 ---
    A = ask("sv-c1")[0]
    assert (A.T * A).is_diagonal()
    out["sv-c1"] = root(A)
    A = ask("sv-c2")[0]
    B = layer(A)
    best = min(((num(A) - np.outer(num(A) @ q, q)) ** 2).sum() for q in ([math.cos(t), math.sin(t)] for t in np.linspace(0, math.pi, 7201)))
    assert abs(best - 10) < 1e-4 and closest(A, B) and B.det() == 0 and sorted(A - B) == [-2, -1, 1, 2]
    out["sv-c2"] = [squares(A - B), *B]
    hits = [(p, q, t) for p in range(1, 12) for q in range(-12, 13) for t in range(-12, 13) if np.allclose(sv([[3, p], [q, t]]), 5) and 3 * t - p * q < 0]
    assert len(hits) == 1
    out["sv-c3"] = [N(v) for v in hits[0]]
    can = []
    for s1, s2 in ((4, 1), (8, .5), (2, 2), (5, 1)):             # upper triangular with 1 and 4 covers every such matrix, up to turning
        t2 = s1 ** 2 + s2 ** 2 - 17
        can.append(abs(s1 * s2 - 4) < 1e-12 and t2 >= 0 and np.allclose(sv([[1, math.sqrt(max(t2, 0))], [0, 4]]), [s1, s2]))
    out["sv-c4"] = mc.letters(*can)
    assert 64 + .25 - 17 == 47.25
    return out
