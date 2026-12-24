"""Answers for linear-regression/a-line-by-hand. Lines are found by solving "both derivatives are 0" with sympy, never with the
slope formula of the page. "Always true" is tried on random points."""
import random
import re

import sympy as sp

import math_cases as mc

MOD, PAGE = "src/content/learning/line.tsx", "src/app/learn/linear-regression/a-line-by-hand/page.tsx"
R, N = sp.Rational, sp.Integer
W, B = sp.symbols("w b")
rnd = random.Random(1)
mean = lambda v: sp.nsimplify(sum(v)) / len(v)


def sse(pts, w, b=0):
    return sp.expand(sum((sp.sympify(y) - b - w * x) ** 2 for x, y in pts))


def fit(pts):
    "(slope, intercept) where both derivatives of the squared error vanish"
    s = sse(pts, W, B)
    sol = sp.solve([sp.diff(s, W), sp.diff(s, B)], [W, B], dict=True)[0]
    return sol[W], sol[B]


def origin(pts):
    return sp.solve(sp.diff(sse(pts, W), W), W)[0]


res = lambda pts, w, b=0: [sp.sympify(y) - b - w * x for x, y in pts]
r2 = lambda pts, w, b: 1 - sse(pts, w, b) / sse(pts, 0, mean([y for _, y in pts]))
var = lambda v: mean([x * x for x in v]) - mean(v) ** 2
cov = lambda p: mean([x * y for x, y in p]) - mean([x for x, _ in p]) * mean([y for _, y in p])
rand = lambda n=5: [(rnd.randint(-5, 9), rnd.randint(-9, 9)) for _ in range(n)]


def spread(p):
    return len({x for x, _ in p}) > 1 and len({y for _, y in p}) > 1


def compute():
    out = {}
    rows = lambda path, start: [tuple(v) for v in mc.tables(path, start)[None][1]]

    # --- the text and the lab ---
    ice = [tuple(v) for v in mc.rowtable("20 30 | 24 50 | 28 50 | 32 90")]
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    assert "20 30 | 24 50 | 28 50 | 32 90" in page
    w, b = fit(ice)
    assert (w, b) == (R(9, 2), -62) and sse(ice, w, b) == 280 and sse(ice, 0, 55) == 1900 and w ** 2 * 80 == 1620 and round(float(r2(ice, w, b)), 2) == .85
    lab = (mc.ROOT / "src/components/labs/LineBalanceLab.tsx").read_text(encoding="utf-8")
    assert [tuple(map(int, m)) for m in re.findall(r"\[(\d+), (\d+)\]", re.search(r"PTS[^=]*= (\[\[.*?\]\])", lab)[1])] == ice
    for w1 in (-2, R(3, 2), 9):                                  # the slope never touches the first sum
        assert sum(res(ice, w1, 60 - w1 * 26)) == -20 and sum(res(ice, w1, 55 - w1 * 26)) == 0
    for _ in range(60):
        p = rand()
        if not spread(p):
            continue
        w, b = fit(p)
        e, xs, ys = res(p, w, b), [x for x, _ in p], [y for _, y in p]
        assert sum(e) == 0 == sum(v * x for v, x in zip(e, xs)) and mean(ys) == b + w * mean(xs) and w == cov(p) / var(xs)
        assert r2(p, w, b) == cov(p) ** 2 / var(xs) / var(ys) and 0 <= r2(p, w, b) <= 1 and w == sum((x - mean(xs)) * y for x, y in p) / (var(xs) * len(p))
        w2, b2 = R(rnd.randint(-9, 9), 3), R(rnd.randint(-9, 9), 3)
        assert sse(p, w2, b2) == sse(p, w, b) + sum((b2 - b + (w2 - w) * x) ** 2 for x in xs)
        assert fit([(100 * x, y) for x, y in p]) == (w / 100, b) and fit([(x, y + 5) for x, y in p]) == (w, b + 5)
        assert fit(p + [(3, b + 3 * w)]) == (w, b) and fit(p + [(mean(xs), 40)])[0] == w
        w0 = origin(p)
        assert w0 == R(sum(x * y for x, y in p), sum(x * x for x in xs)) and sum(v * x for v, x in zip(res(p, w0), xs)) == 0
        v, _ = fit([(y, x) for x, y in p])
        assert v * w == r2(p, w, b)

    # --- worked examples ---
    p = rows(PAGE, "n={1}")
    w, b = fit(p)
    out["l-w1"] = [w, b, r2(p, w, b)]
    assert [v ** 2 for v in res(p, w, b)] == [R(4, 100), R(1, 100), 1, R(81, 100), R(4, 100)]
    # build 4 points with exactly these means, spreads and correlation, and fit them
    c, s = R(3, 4), sp.sqrt(1 - R(9, 16))
    z = [(1, 1), (1, -1), (-1, 1), (-1, -1)]
    p = [(10 + 2 * u, 50 + 8 * (c * u + s * t)) for u, t in z]
    w, b = [sp.simplify(v) for v in fit(p)]
    assert sp.simplify(var([y for _, y in p])) == 64 and var([x for x, _ in p]) == 4
    out["l-w2"] = [w, b, b + 12 * w, sp.simplify(r2(p, w, b))]
    p = [(1, 3), (2, 4), (3, 5), (4, 6)]
    w0 = origin(p)
    out["l-w3"] = [*fit(p), w0, sum(res(p, w0))]
    assert "(1, 3), (2, 4), (3, 5) and (4, 6)" in page
    a = sp.Symbol("a")
    good = [v for v in range(-20, 40) if fit([(1, 2), (2, v), (3, 5), (4, 7)])[0] == R(8, 5)]
    p = [(1, 2), (2, good[0]), (3, 5), (4, 7)]
    out["l-w4"] = [*map(N, good), fit(p)[1]]
    assert res(p, *fit(p)) == [R(-1, 10), R(3, 10), R(-3, 10), R(1, 10)]

    # --- band 1 ---
    p = rows(MOD, 'id: "ln-a1"')
    out["ln-a1"] = list(fit(p))
    assert res(p, *fit(p)) == [R(-1, 5), R(3, 5), R(-3, 5), R(1, 5)]
    out["ln-a2"] = [N(4 + 3 * 5), N(8 * 19)]
    six = [(x, y) for x in (0, 1) for y in (0, 0, 0, 4)]
    e = res(six, *fit(six))
    below, above = sum(bool(v < 0) for v in e), sum(bool(v > 0) for v in e)
    assert fit(six) == (0, 1) and (below, above) == (6, 2)
    out["ln-a3"] = mc.letters(True, True, below == above, True)       # A, B, D were tried above
    out["ln-a4"] = [1 - R(36, 100), -sp.sqrt(1 - R(36, 100))]
    out["ln-a5"] = mc.letters(True, False, True, False)

    # --- band 2 ---
    n, sx, sy, sxy, sxx = 5, 15, 30, 104, 55
    s = sp.solve([sy - n * B - W * sx, sxy - B * sx - W * sxx], [W, B])
    out["ln-b1"] = [s[W], s[B]]
    c, s = R(3, 5), R(4, 5)
    p = [(20 + 3 * u, 100 + 10 * (c * u + s * t)) for u, t in z]
    w, b = fit(p)
    v, d = fit([(y, x) for x, y in p])
    out["ln-b2"] = [b + 26 * w, d + 120 * v]
    p = [(1, 2), (2, 7), (4, 3), (6, 9)]
    q = [(100 * x, y) for x, y in p]
    (w, b), (w2, b2) = fit(p), fit(q)
    out["ln-b3"] = mc.letters(w2 == w / 100, b2 == b, r2(p, w, b) == r2(q, w2, b2), res(q, w2, b2) == [v / 100 for v in res(p, w, b)])
    p = [(4 + d, 2 + 3 * (4 + d) + k) for d in (-3, -1, 0, 1, 3) for k in (-1, 1)]                    # ten points with this line and this mean
    assert fit(p) == (3, 2) and len(p) == 10 and mean([x for x, _ in p]) == 4
    out["ln-b4"] = list(fit(p + [(4, 25)]))
    good = [v for v in range(-30, 31) if origin([(1, 2), (2, 3), (3, v)]) == R(5, 2)]
    out["ln-b5"] = [*map(N, good), sum(res([(1, 2), (2, 3), (3, good[0])], R(5, 2)))]
    w, b = fit([(0, 0), (1, 1)])
    new = [(0, 1), (1, 0)]
    assert r2(new, w, b) == -3
    out["ln-b6"] = mc.letters(True, r2(new, w, b) < 0, False, True)                                    # A and D were tried above
    ys = [3, 3, 4, 8, 12]
    grid = [R(k, 10) for k in range(0, 151)]
    sq, ab = (lambda t: sum((y - t) ** 2 for y in ys)), (lambda t: sum(abs(y - t) for y in ys))
    m = min(grid, key=sq)
    out["ln-b7"] = [m, sq(m), min(grid, key=ab)]
    p = [(1, 2), (3, 6)]
    L = sse(p, W, B) / 2
    at0 = {W: 0, B: 0}
    w, b = -R(1, 20) * sp.diff(L, W).subs(at0), -R(1, 20) * sp.diff(L, B).subs(at0)
    out["ln-b8"] = [w, b]
    assert L.subs(at0) == 20 and L.subs({W: w, B: b}) == R(356, 100) and fit(p) == (2, 0)

    # --- band 3 ---
    p = [(0, 10 + k) for k in (-3, -1, 1, 3)] + [(1, 15 + k) for k in (-2, -2, 0, 0, 1, 3)]
    w, b = fit(p)
    out["ln-c1"] = [b, w]
    ys = [3, 1, 4, 1, 5]
    f = lambda ys: fit(list(zip(range(1, 6), ys)))
    (w, b), (w2, b2) = f(ys), f(ys[:-1] + [15])
    out["ln-c2"] = [w2 - w, b2 - b]
    assert f([3, 1, 14, 1, 5])[0] == w
    ok = [True] * 4
    for _ in range(60):
        p = rand()
        if not spread(p) or cov(p) == 0:
            continue
        (w, b), (v, d) = fit(p), fit([(y, x) for x, y in p])
        r = r2(p, w, b)
        if r == 1:
            continue
        mx, my = mean([x for x, _ in p]), mean([y for _, y in p])
        ok[0] &= b + w * mx == my and d + v * my == mx
        ok[1] &= 1 / v == w
        ok[2] &= w * v == r
        ok[3] &= abs(w) < abs(1 / v)
    out["ln-c3"] = mc.letters(*ok)
    # 8 points with S_xx = 10 and squared residuals 12, built from a line plus balanced residuals
    xs = [-2, -1, 0, 0, 0, 0, 1, 2]
    e = [0, 0, sp.sqrt(3), -sp.sqrt(3), sp.sqrt(3), -sp.sqrt(3), 0, 0]
    p = [(x, 5 + 2 * x + v) for x, v in zip(xs, e)]
    w, b = [sp.simplify(v) for v in fit(p)]
    assert (w, b) == (2, 5) and sum(x * x for x in xs) == 10 and sp.simplify(sse(p, w, b)) == 12
    out["ln-c4"] = [sp.simplify(sse(p, w + R(1, 2), b)), sp.simplify(sse(p, w, b + 1))]
    return out
