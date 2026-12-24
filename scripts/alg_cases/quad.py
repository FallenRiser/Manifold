"""Answers for math-foundations/spd-matrices (Quadratic forms). The forms and matrices are read from the page. The matrix of a form
comes from its second derivatives, signs from the eigenvalues, extremes from the critical points on a circle, and the rules are tried
on hundreds of random matrices."""
import random
import re

import numpy as np
import sympy as sp

import math_cases as mc

PAGE, MOD = "src/app/learn/math-foundations/spd-matrices/page.tsx", "src/content/math/quadraticForms.tsx"
M, R, N = sp.Matrix, sp.Rational, sp.Integer
x, y, z, c, k, m, t = sp.symbols("x y z c k m t", real=True)
rnd = random.Random(11)


def tex(path, start):
    "every piece of maths after a marker, up to the next problem or example"
    s = (mc.ROOT / path).read_text(encoding="utf-8")
    part = s[s.index(start) + len(start):]
    end = re.search(r"\n    id: |<Worked|<Proof", part)
    return re.findall(r"r`([^`]*)`", part[:end.start()] if end else part)


def poly(s):
    "a formula such as 6x^2 + 4xy - \\tfrac12y^2 as sympy reads it"
    s = re.sub(r"\\d?t?frac(\d)(\d)", r"(\1/\2)", s.replace(r"\left", "").replace(r"\right", ""))
    s = re.sub(r"\\d?t?frac\{([^{}]*)\}\{([^{}]*)\}", r"((\1)/(\2))", s).replace(r"\cdot", "*").replace("^", "**")
    s = re.sub(r"(?<=[\w)])\s*(?=[a-z(])", "*", s.strip().rstrip("."))
    return sp.sympify(s, locals={v.name: v for v in (x, y, z, c, k, m, t)}, rational=True)


def mats(s):
    "the matrices in a piece of maths, entries as numbers or letters"
    out = []
    for body in re.findall(r"\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}", s):
        out.append(M([[poly(re.sub(r"\\d?t?frac([1-9])([1-9])", r"\\tfrac\1\2", e)) for e in row.split("&")] for row in body.split(r"\\")]))
    return out


def matrix(q, xs):
    "the symmetric matrix of a form"
    return sp.hessian(sp.expand(q), xs) / 2


def value(A, v):
    return (M([v]) * A * M(v))[0]


def signs(A):
    e = np.linalg.eigvalsh(np.array(A.tolist(), float))
    return int((e > 1e-9).sum()), int((e < -1e-9).sum()), int((abs(e) <= 1e-9).sum())


def kind(A):
    p, n, zero = signs(A)
    return "zero" if not p and not n else ("pd" if not zero else "psd") if not n else ("nd" if not zero else "nsd") if not p else "ind"


def spin(q):
    "values and slopes at the critical points of q(x, y)/(x^2 + y^2), from the slope of the line instead of the eigenvalues"
    f = sp.together(q.subs({x: 1, y: m}))/(1 + m**2)
    return sorted((sp.nsimplify(f.subs(m, s)), s) for s in sp.solve(sp.diff(f, m), m))


def sym(n, lo=-4, hi=4):
    A = sp.zeros(n)
    for i in range(n):
        for j in range(i, n):
            A[i, j] = A[j, i] = N(rnd.randint(lo, hi))
    return A


def bowl(n):
    "a random positive definite matrix"
    while True:
        B = M(n, n, lambda i, j: rnd.randint(-3, 3))
        if B.det() != 0:
            return B.T * B


def minors(A):
    return [A[:i, :i].det() for i in range(1, A.rows + 1)]


def principal(A):
    n = A.rows
    return [A.extract(s, s).det() for b in range(1, 2 ** n) for s in [[i for i in range(n) if b >> i & 1]]]


def page_claims():
    q = 5*x**2 + 4*x*y + 2*y**2
    A = matrix(q, (x, y))
    assert A == M([[5, 2], [2, 2]]) and sorted(A.eigenvals()) == [1, 6]
    assert sp.expand(5*(x + R(2, 5)*y)**2 + R(6, 5)*y**2 - q) == 0
    assert sp.expand((x + y)**2/4 - (x - y)**2/4 - x*y) == 0
    assert matrix(-6*x*z, (x, y, z))[0, 2] == -3 == matrix(-6*x*z, (x, y, z))[2, 0]
    # the four matrices of the note
    assert value(M([[1, 2], [2, 1]]), (1, -1)) == -2 and value(M([[1, 4], [0, 1]]), (1, -1)) == -2 and M([[1, 4], [0, 1]]).eigenvals() == {1: 2}
    assert M([[-1, 0], [0, -1]]).det() == 1 and kind(-sp.eye(2)) == "nd" and kind(M([[2, -1], [-1, 2]])) == "pd"
    assert sp.expand(value(M([[1, 4], [0, 1]]), (x, y)) - value(M([[1, 2], [2, 1]]), (x, y))) == 0
    W = 7 * sp.eye(3) - 3 * sp.ones(3)                      # passes the two quick looks and is no bowl
    assert W[0, 0] == 4 and W[0, 1] == -3 and W[0, 1] ** 2 < 16 and value(W, (1, 1, 1)) == 12 - 18 == -6
    # half-axes: the distance along an eigenvector at which the height is h
    for S in (A, M([[2, 2], [2, 5]])):
        for e, _, vs in S.eigenvects():
            for h in (1, 7):
                w = vs[0] / vs[0].norm() * sp.sqrt(R(h) / e)
                assert sp.simplify(value(S, tuple(w))) == h
    # what the lab shows: a = 4, c = 1, and no bowl with a <= 0
    assert [kind(M([[4, b], [b, 1]])) for b in range(4)] == ["pd", "pd", "psd", "ind"]
    assert all(kind(M([[a, b], [b, d]])) != "pd" for a in range(-5, 1) for b in range(-5, 6) for d in range(-5, 6))
    assert kind(M([[1, 2], [2, 1]])) == "ind"
    # the rules, on every small 2 by 2 matrix and on random larger ones
    for a in range(-4, 5):
        for b in range(-4, 5):
            for d in range(-4, 5):
                S = M([[a, b], [b, d]])
                want = "ind" if S.det() < 0 else ("pd" if a > 0 else "nd") if S.det() > 0 else None
                assert want in (None, kind(S)) and (want or kind(S) in ("psd", "nsd", "zero"))
    seen = set()
    for i in range(500):
        n = 2 + i % 3
        S = sym(n) if i % 4 else (bowl(n) if i % 8 else -bowl(n))
        if i % 5 == 0:
            B = M(n - 1, n, lambda p, w: rnd.randint(-2, 2))
            S = B.T * B
        K, d = kind(S), minors(S)
        seen.add(K)
        assert (K == "pd") == all(v > 0 for v in d) and (K == "nd") == all(v * (-1) ** (j + 1) > 0 for j, v in enumerate(d))
        assert (K in ("pd", "psd", "zero")) == all(v >= 0 for v in principal(S))
        if K == "pd":
            assert all(S[p, p] > 0 for p in range(n)) and all(S[p, w] ** 2 < S[p, p] * S[w, w] for p in range(n) for w in range(p))
            assert kind(S.inv()) == "pd" and kind(S + bowl(n)) == "pd"
            B = M(n + 1, n, lambda p, w: rnd.randint(-2, 2))
            W = bowl(n + 1)
            assert kind(S + B.T * B) == "pd" and kind(B.T * W * B) == ("pd" if B.rank() == n else "psd" if B.rank() else "zero")
        if all(v != 0 for v in d):                          # pivots: quotients of minors, signs as for the eigenvalues
            piv = [d[0]] + [d[j] / d[j - 1] for j in range(1, n)]
            assert signs(S)[:2] == (sum(bool(p > 0) for p in piv), sum(bool(p < 0) for p in piv))
    assert seen >= {"pd", "nd", "psd", "ind"}
    D = M([[0, 0], [0, -1]])
    assert minors(D) == [0, 0] and kind(D) == "nsd" and sp.expand(value(D, (x, y))) == -y**2
    # second derivatives that can't decide
    for f, low in ((x**2 + y**4, True), (x**2 - y**4, False)):
        assert sp.hessian(f, (x, y)).subs({x: 0, y: 0}) == M([[2, 0], [0, 0]]) and (min(f.subs({x: i/R(10), y: j/R(10)}) for i in range(-3, 4) for j in range(-3, 4)) == 0) == low
    P, Q = M([[2, 1], [1, 2]]), M([[1, 0], [0, 3]])
    assert P * Q != (P * Q).T                               # a product that isn't symmetric


def compute():
    page_claims()
    out = {}
    # ---- worked examples
    q = poly(tex(PAGE, "n={1}")[0].split("=")[1])
    A = matrix(q, (x, y))
    out["q-w1"] = [A[0, 1], *sorted(A.eigenvals())]
    assert sp.expand(6*(x + y/3)**2 + R(7, 3)*y**2 - q) == 0 and matrix(6*x**2 + 8*x*y + 3*y**2, (x, y))[0, 1] == 4
    # three unit vectors: the first and the third turn round the second at a fixed angle
    turn = [R(16, 25) + R(9, 25) * s for s in (-1, 1)]
    A = [w for s in tex(PAGE, "n={2}") for w in mats(s)][0]
    for v in range(-100, 101):
        ok = min(np.linalg.eigvalsh(np.array(A.subs(c, R(v, 100)).tolist(), float))) > -1e-9
        assert ok == (turn[0] <= R(v, 100) <= turn[1])
    assert sp.expand(A.det() * -25 - (25*c - 7)*(c - 1)) == 0
    out["q-w2"] = turn
    q = poly([s for s in tex(PAGE, "n={3}") if "xy" in s][0])
    lo, hi = spin(q)
    assert (lo[0], hi[0]) == (1, 6) and q.subs({x: 1, y: 2}) == 30
    out["q-w3"] = [9 * lo[0], 9 * hi[0], hi[1]]
    A = matrix(poly([s for s in tex(PAGE, "n={4}") if "zx" in s][0]), (x, y, z))
    u, v = (x + y)/2, (x - y)/2
    assert sp.expand((u + z)**2 - z**2 - v**2 - (x*y + y*z + z*x)) == 0 and A.eigenvals() == {1: 1, R(-1, 2): 2}
    assert sp.expand(((x + y + z)**2 - x**2 - y**2 - z**2)/2 - (x*y + y*z + z*x)) == 0
    out["q-w4"] = [N(v) for v in signs(A)[:2]]

    # ---- band 1
    q = poly(tex(MOD, '"qf-a1"')[0])
    A = matrix(q, (x, y, z))
    out["qf-a1"] = [A[0, 1], A[0, 2], A[1, 2]]
    assert q.subs({x: 1, y: 1, z: 1}) == 9 == sum(A) and [w for s in tex(MOD, '"qf-a1"') for w in mats(s)][0] == A
    B = mats(tex(MOD, '"qf-a2"')[0])[0]
    form = sp.expand(value(B, (x, y)))
    out["qf-a2"] = [matrix(form, (x, y))[0, 1], value(B, (2, -1))]
    assert form == x**2 + 4*x*y + 3*y**2 and B * M([2, -1]) == M([-3, -5])
    four = [w for s in tex(MOD, '"qf-a3"') for w in mats(s)]
    out["qf-a3"] = mc.letters(*[kind(w) == "pd" for w in four])
    assert [w.det() for w in four] == [2, -1, 5, 3] and value(four[1], (3, -2)) == 18 - 36 + 16 == -2
    num, den = re.search(r"dfrac\{(.*?)\}\{(.*?)\}", tex(MOD, '"qf-a4"')[0]).groups()
    assert poly(den) == x**2 + y**2
    s = spin(poly(num))
    out["qf-a4"] = [s[0][0], s[1][0]]
    # all forms with small numbers and height 3 at (1, 2)
    three = [(a, b, d) for a in range(-9, 10) for b in range(-9, 10) for d in range(-9, 10) if a + 2*b + 4*d == 3]
    h = lambda f, p, w: f[0]*p*p + f[1]*p*w + f[2]*w*w
    out["qf-a5"] = mc.letters(all(h(f, -1, -2) == 3 for f in three), all(h(f, 2, 4) == 6 for f in three), all(h(f, 0, 0) == 0 for f in three), all(kind(M([[f[0], R(f[1], 2)], [R(f[1], 2), f[2]]])) == "pd" for f in three))
    assert all(h(f, 2, 4) == 12 for f in three) and (7, 0, -1) in three

    # ---- band 2
    A = matrix(poly([s for s in tex(MOD, '"qf-b1"') if "xy" in s][0]), (x, y))
    grid = {R(i, 10): kind(A.subs(k, R(i, 10))) for i in range(-90, 91)}
    out["qf-b1"] = [max(v for v, w in grid.items() if w != "pd"), min(v for v, w in grid.items() if w != "nd")]
    assert all(grid[v] == "ind" for v in grid if -4 < v < 1) and [sum(A.subs(k, 0)), value(A.subs(k, 0), (1, -1))] == [7, -1]
    # the types of thousands of symmetric matrices, sorted by the pattern of their leading minors
    pat = {}
    for i in range(3000):
        S = sym(3, -2, 2)
        pat.setdefault(tuple(int(sp.sign(v)) for v in minors(S)), set()).add(kind(S))
    out["qf-b2"] = mc.letters(pat[1, 1, 1] == {"pd"}, pat[-1, 1, -1] == {"nd"}, pat[-1, -1, -1] == {"nd"}, pat[1, 0, 0] <= {"pd", "psd"})
    assert minors(sp.diag(-1, 2, R(3, 2))) == [-1, -2, -3] and minors(sp.diag(1, 0, -1)) == [1, 0, 0]
    pieces = tex(MOD, '"qf-b3"')
    q = poly(pieces[0])
    L, D = matrix(q, (x, y, z)).LDLdecomposition(hermitian=False)
    out["qf-b3"] = [L[1, 0], L[2, 0], L[2, 1], sp.simplify(c - D[2, 2])]
    assert D[0, 0] == D[1, 1] == 1 and sp.simplify(matrix(q, (x, y, z)).det() - (c - 2)) == 0
    good = [True] * 4
    for i in range(300):
        n = 1 + i % 3
        A, B, S = bowl(n), bowl(n), M(n, n, lambda i, j: rnd.randint(-1, 1))
        for j, w in enumerate((A.inv() + B, A - B, S.T * A * S, A ** 3)):
            good[j] &= kind(w) == "pd"
    out["qf-b4"] = mc.letters(*good)
    cols = [M([poly(v) for v in s.strip("()").split(",")]) for s in tex(MOD, '"qf-b5"')[:3] if s.startswith("(")]
    G = (M.hstack(*cols)).T * M.hstack(*cols)
    bad = [v for v in range(-30, 31) if kind(G.subs(k, v)) != "pd"]
    assert sp.expand(G - M([[6, 6 + 2*k], [6 + 2*k, 18 + k**2]])) == sp.zeros(2) and sp.expand(G.det() - 2*(k - 6)**2) == 0
    out["qf-b5"] = [N(bad[0]), *sp.solve(value(G.subs(k, bad[0]), (t, -1)), t)] if len(bad) == 1 else []
    left, right = tex(MOD, '"qf-b6"')[0].split("=")
    s = spin(poly(left))                                   # flattest direction first: the longest way to the curve
    out["qf-b6"] = [sp.sqrt(poly(right) / s[0][0]), sp.sqrt(poly(right) / s[1][0]), s[0][1]]
    assert (s[0][0], s[1][0]) == (10, 40) and poly(left).subs({x: 1, y: 3}) == 100
    four = [w for s in tex(MOD, '"qf-b7"') for w in mats(s)][:4]
    claim = ("pd", "pd", "nd", "nd")                       # a strict bowl or dome is needed: see the two functions below
    out["qf-b7"] = mc.letters(*[kind(w) == v for w, v in zip(four, claim)])
    assert value(four[1], (3, -2)) == 9 - 24 + 12 == -3 and [four[0].det(), four[1].det(), four[3].det()] == [5, -1, 1]
    assert all(sp.hessian(f, (x, y)).subs({x: 0, y: 0}) == four[2] for f in (-x**2 + y**4, -x**2 - y**4))
    p, w, s = sp.symbols("p q s", real=True)
    hit = [(a, b, R(d, 2)) for a in range(-3, 4) for b in range(-3, 4) for d in range(0, 40) if kind(M([[0, a, b], [a, 2, 3], [b, 3, R(d, 2)]])) in ("pd", "psd")]
    out["qf-b8"] = [N(v) if v == int(v) else v for v in min(hit, key=lambda v: v[2])]
    assert {(a, b) for a, b, _ in hit} == {(0, 0)} and sp.expand(2*(y + R(3, 2)*z)**2 - (2*y**2 + 6*y*z + R(9, 2)*z**2)) == 0

    # ---- band 3
    A = M(6, 6, lambda i, j: min(i, j) + 1)
    v = (1, -1, 1, -1, 1, -1)
    out["qf-c1"] = [value(A, v), A.det()]
    xs = sp.symbols("x1:7")
    assert sp.expand(value(A, xs) - sum(sum(xs[i:]) ** 2 for i in range(6))) == 0 and [sum(v[i:]) for i in range(6)] == [0, -1, 0, -1, 0, -1]
    A = lambda e, n=5: np.full((n, n), float(e)) + (1 - float(e)) * np.eye(n)
    fine = [R(i, 100) for i in range(-150, 151) if min(np.linalg.eigvalsh(A(R(i, 100)))) > -1e-9]
    out["qf-c2"] = [min(fine), max(fine)]
    two = [R(i, 100) for i in range(-150, 151) if min(np.linalg.eigvalsh(A(R(i, 100), 2))) > -1e-9]
    assert (min(two), max(two)) == (-1, 1)
    q = poly(tex(MOD, '"qf-c3"')[0])
    A = matrix(q, (x, y, z))
    out["qf-c3"] = [N(v) for v in signs(A)]
    assert A == M([[0, 1, 1], [1, 2, 1], [1, 1, 0]]) and A * M([1, -1, 1]) == sp.zeros(3, 1) and sp.expand(q - 2*(x + y)*(y + z)) == 0
    xs = sp.symbols("x1:5")
    A = matrix(sum(xs[i] * xs[(i + 1) % 4] for i in range(4)), xs)
    e = sorted(A.eigenvals())
    out["qf-c4"] = [e[-1], e[0]]
    assert value(A, (R(1, 2),) * 4) == 1 and all(sum(A.row(i)) == 1 for i in range(4))
    return out
