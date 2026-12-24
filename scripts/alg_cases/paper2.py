"""Answers for revision/paper-two. Every answer is worked out from the statement by a slower route than the one in its solution: listing
all cases, running the code or the query as printed, exact integrals, or a simulation of the definition. The word pairs in question 1
can't be computed. They were read by hand, and stand here so that a changed letter is noticed."""
import itertools
import math
import random
import re
from fractions import Fraction as F

import sympy as sp

import bayesnet as B
import depend as d
import logic as L
import math_cases as mc
import relational as rel
import search_graph as sg
from alg_cases_paper import only, printed

MOD = "src/content/revision/paperTwo.tsx"
N, R, q = sp.Integer, sp.Rational, mc.q
rnd = random.Random(202)


def compute():
    out = {}
    I = lambda i: f'id: "p2-{i}"'
    code = mc.shown(MOD)
    text = mc.html_text((mc.ROOT / MOD).read_text(encoding="utf-8"))
    part = lambda i: text[text.index(I(i)):text.index(I(i + 1)) if i < 65 else len(text)]
    T = lambda i: mc.tables(MOD, I(i))
    choices = lambda i: part(i).split("options:")[1].split("verify:")[0]

    out["p2-1"] = mc.letters(0, 0, 1)                                                # read by hand
    front, secs = F(0), 0
    while front < 360 + 240:                                                         # until the back of the train has passed the far end
        front, secs = front + F(240, 12), secs + 1
    out["p2-2"] = only(secs, 18, 24, 30, 36)
    s = [3]
    for k in range(1, 6):
        s.append(2 * s[-1] + k)
    assert s[:5] == [3, 7, 16, 35, 74]
    out["p2-3"] = only(s[5], 148, 150, 153, 155)
    out["p2-4"] = only(next(v for v in range(1, 9999) if F(56, 100) * v - F(44, 100) * v == 360), 818, 1500, 2800, 3000)
    die = dict(top=1, front=2, right=3, bottom=6, back=5, left=4)
    move = lambda x, ring: {**x, **{b: x[a] for a, b in zip(ring, ring[1:] + ring[:1])}}
    die = move(die, ["top", "right", "bottom", "left"])
    assert die["top"] == 4
    die = move(die, ["top", "back", "bottom", "front"])
    out["p2-5"] = only(die["top"], 2, 3, 4, 5)
    out["p2-6"] = mc.letters(F(13, 10) * F(1, 2) < 1)
    milk = F(40)
    for _ in range(2):
        milk -= 8 * milk / 40
    out["p2-7"] = only(milk, 24, F(256, 10), F(272, 10), 32)
    days = [o for o in itertools.permutations("PQRS") if o.index("R") in (1, 2) and o.index("P") < o.index("R") and o.index("S") == o.index("Q") + 1]
    assert len(days) == 1
    out["p2-8"] = only(days[0][2], *"PQRS")
    grow = [F(50000 * b, 40000 * a) for _, a, b in T(9)["Shares"][1]]
    out["p2-9"] = only(min(grow), *grow)
    rings = {F(k * k + 36) - k * k for k in range(1, 9)}                             # large radius from Pythagoras, for eight small radii
    out["p2-10"] = only(rings, {F(36)}, {F(72)}, {F(144)}, None)

    e = sp.E
    pois = lambda m, k: m ** k * sp.exp(-m) / sp.factorial(k)
    out["p2-11"] = only(sp.simplify(pois(R(2, 10) * 15, 1)), e ** -3, 2 * e ** -2, 3 * e ** -3, R(3, 2) * e ** R(-3, 2))
    out["p2-12"] = mc.letters(*(printed(code["p2-12"]) == v for v in re.findall(r'<code>\{"([^"]*)"\}</code>', choices(12))))
    ok = [True] * 4
    for _ in range(50):
        sym = lambda: (lambda m: m + m.T)(sp.Matrix(3, 3, lambda i, j: rnd.randint(-3, 3)))
        A, C = sym(), sym()
        ok = [o and m == m.T for o, m in zip(ok, (A * C, A * C - C * A, A * C + C * A, A * A * C))]
    out["p2-13"] = mc.letters(*ok)
    import statistics as st
    v = [rnd.gauss(50, 10) for _ in range(1000)]
    top = max(range(1000), key=v.__getitem__)
    w = [x * 1000 if i == top else x for i, x in enumerate(v)]

    def iqr(x):
        a, m, b = st.quantiles(x, n=4)
        return [(t - m) / (b - a) for t in x]
    ways = [iqr, lambda x: [(t - st.mean(x)) / st.stdev(x) for t in x], lambda x: [(t - min(x)) / (max(x) - min(x)) for t in x], lambda x: [t / max(x) for t in x]]
    shift = [max(abs(a - b) for i, (a, b) in enumerate(zip(f(v), f(w))) if i != top) for f in ways]
    assert shift[0] < 1e-9 and min(shift[1:]) > 0.5
    out["p2-14"] = only(min(shift), *shift)
    ds = [x for r in T(15)["Distances"][1] for x in r[1:]]
    out["p2-15"] = only((min(ds), max(ds), F(sum(ds), 4)), (7, 2, F(9, 2)), (2, 5, F(9, 2)), (2, 7, 4), (2, 7, F(9, 2)))
    above = lambda sd: 0.5 * math.erfc((178 - 170) / sd / math.sqrt(2))
    off = [abs(above(sd) - .16) for sd in (4, 5, 8, 16)]
    out["p2-16"] = only(min(off), *off)

    def steps(what, n):
        "pointers followed or set on a singly linked list with head and tail"
        nxt = {i: i + 1 if i + 1 < n else None for i in range(n)}
        if what == "last":
            i, c = 0, 0
            while nxt[i] != n - 1:
                i, c = nxt[i], c + 1
            return c + 2
        return 2
    out["p2-17"] = mc.letters(*(steps(x, 100) > steps(x, 10) for x in ("front", "first", "end", "last")))
    x, y = sp.symbols("x y", real=True)
    out["p2-18"] = only(sp.simplify(sp.integrate(x ** 3 * sp.cos(x) + x ** 2, (x, -1, 1))), 0, R(1, 3), R(2, 3), R(4, 3))
    t = {1: 1}
    for k in range(1, 40):
        t[2 ** k] = 3 * t[2 ** (k - 1)] + 2 ** k
    rate = math.log(t[2 ** 39] / t[2 ** 38], 2)                                      # the exponent
    out["p2-19"] = mc.letters(*(abs(rate - p) < 1e-5 for p in (1, math.log2(3), 2, math.log(2, 3))))
    late = {min(8, max(9, *rest)) for rest in itertools.product(range(21), repeat=2)}  # what min gets above, whatever the skipped children hold
    out["p2-20"] = mc.letters(late == {8})
    out["p2-21"] = only(len(mc.Sql(T(21))(code["p2-21"])), 0, 2, 3, 4)
    assert mc.Sql(T(21))(code["p2-21"].replace("FROM Staff)", "FROM Staff WHERE boss IS NOT NULL)")) == [(3,), (4,)]
    out["p2-22"] = only(sum(1 for _ in itertools.product(range(4), range(3), range(10))) + 1, 12, 13, 120, 121)
    U = sp.Matrix([[2, 5, 1], [0, 3, 4], [0, 0, -1]])
    Lo = sp.Matrix([[1, 0, 0], [2, 1, 0], [-1, 3, 1]])
    Pm = sp.Matrix([[0, 1, 0], [1, 0, 0], [0, 0, 1]])
    out["p2-23"] = only((Pm.inv() * Lo * U).det(), -6, -4, 4, 6)

    c975, c995 = 2.0227, 2.7079                                                       # t with 39 degrees of freedom
    m, half = (4.1 + 5.3) / 2, (5.3 - 4.1) / 2
    sd = half / c975 * math.sqrt(40)
    inside = math.erf((5.3 - m) / sd / math.sqrt(2))
    out["p2-24"] = mc.letters(abs(m - 4.7) < 1e-9, inside > .9, half * c995 / c975 > half, not 4.1 < 5 < 5.3)
    pairs = list(itertools.combinations(range(5), 2))
    degs = set()
    for bits in range(2 ** 10):
        g = [p for i, p in enumerate(pairs) if bits >> i & 1]
        degs.add(tuple(sorted((sum(a in p for p in g) for a in range(5)), reverse=True)))
    out["p2-25"] = mc.letters(*(tuple(map(int, s.split(", "))) in degs for s in re.findall(r'"([\d, ]+)"', choices(25))))
    # two days in each of 24 months, 3 cities in 2 countries: does the monthly table fix the total?
    seen, ok = {}, [True] * 4
    for _ in range(4000):
        z = {(mo, da, ci): rnd.randint(0, 1) for mo in range(2) for da in range(2) for ci in range(2)}
        key = tuple(sum(z[mo, da, ci] for da in range(2)) for mo in range(2) for ci in range(2))
        now = (tuple(sum(z[mo, da, ci] for mo in range(2) for da in range(2)) for ci in range(2)), tuple(sum(z[mo, da, ci] for da in range(2) for ci in range(2)) for mo in range(2)),
               tuple(sorted(z.items())), tuple(sum(z[mo, da, ci] for da in range(2) for ci in range(2)) for mo in range(2)))
        was = seen.setdefault(key, now)
        ok = [o and a == b for o, a, b in zip(ok, was, now)]
    out["p2-26"] = mc.letters(*ok)
    out["p2-27"] = mc.letters(*(min(sp.Matrix([[1, 2], [2, k]]).eigenvals(), key=sp.N) > 0 for k in (3, 4, 5, 8)))
    fo = L.fos(MOD, I(28))
    ok = [True] * 4
    for n in (1, 2, 3):
        for v_ in itertools.product((0, 1), repeat=2 * n):
            facts = {"Vote": {(i,) for i in range(n) if v_[i]}, "Member": {(i,) for i in range(n) if v_[n + i]}}
            says = facts["Vote"] <= facts["Member"]
            ok = [o and L.holds(L.parse(f), range(n), facts) == says for o, f in zip(ok, fo[:4])]
    out["p2-28"] = mc.letters(*ok)
    side = lambda f, s: (sp.limit(f, x, 0, s))
    fun = [(1 - sp.cos(x)) / x, sp.exp(1 / x), 1 / x - 1 / sp.sin(x)]
    fin = [side(f, "+") == side(f, "-") and side(f, "+").is_finite for f in fun]
    near0 = lambda s: (abs(1 + s * 1e-9) - 1) / 1e-9
    out["p2-29"] = mc.letters(*fin, abs(near0(1) - near0(-1)) < 1e-3)
    spots = list(itertools.permutations(range(8), 2))
    out["p2-30"] = [R(sum(abs(a - b) - 1 for a, b in spots), len(spots))]
    var = sp.integrate((x - R(1, 2)) ** 2, (x, 0, 1))
    zed = (26 - 48 * R(1, 2)) / sp.sqrt(48 * var)
    out["p2-31"] = [R(1, 2) * sp.erfc(zed / sp.sqrt(2))]
    cells, at = [None] * 8, 6
    for v_ in "abcde":
        cells[at % 8], at = v_, at + 1
    out["p2-32"] = [N(at % 8)]
    pr, re_ = R(30, 40), R(30, 50)
    out["p2-33"] = [2 / (1 / pr + 1 / re_)]

    out["p2-34"] = [N(mc.Sql(T(34))(code["p2-34"])[0][0])]
    A = sp.Matrix([[3, 2], [1, 4]])
    assert A.trace() == 7 and A.det() == 10
    out["p2-35"] = [(A * A).trace()]

    # the sum of a Poisson(6) number of amounts 6 or 14 (mean 10, sd 4), exactly from its first two moments
    n, k = sp.symbols("n k", integer=True, nonnegative=True)
    en = lambda f: sp.simplify(sp.summation(f * sp.exp(-6) * 6 ** n / sp.factorial(n), (n, 0, sp.oo)))
    second = en(n * (16 + 100) + n * (n - 1) * 100)
    out["p2-36"] = only(second - en(10 * n) ** 2, 96, 600, 616, 696)
    out["p2-37"] = mc.letters(*(printed(code["p2-37"]) == v for v in re.findall(r"<code>([^<]*)</code>", choices(37))))
    S, diff = sp.Matrix([[2, 1], [1, 1]]), sp.Matrix([3, 1])
    score = lambda v: (sp.Matrix(v).dot(diff)) ** 2 / (sp.Matrix(v).T * S * sp.Matrix(v))[0]
    dirs = [(2, -1), (3, 1), (7, 4), (4, 5)]
    grid = max(score((a, b)) for a in range(-9, 10) for b in range(-9, 10) if (a, b) != (0, 0))
    out["p2-38"] = mc.letters(*(score(v) == grid for v in dirs))
    fs = d.fds(MOD, I(39))[0]
    parts = ["ABC", "ACDE"]
    safe, keep = d.lossless("ABCDE", fs, parts), all(d.kept(fs, parts)) if isinstance(d.kept(fs, parts), (list, tuple)) else bool(d.kept(fs, parts))
    out["p2-39"] = only((bool(safe), keep), (True, True), (True, False), (False, True), (False, False))
    f = x ** 2 * sp.exp(-x)
    tops = [f.subs(x, a) for a in (-1, 3, *[s_ for s_ in sp.solve(sp.diff(f, x), x) if -1 <= s_ <= 3])]
    out["p2-40"] = only(max(tops, key=sp.N), 1, 9 / e ** 3, 4 / e ** 2, e)
    gini, err = {}, {}
    for name, a, b, c, g_ in T(41)["Splits"][1]:
        sides = [(a, b), (c, g_)]
        gini[name] = sum(F(sum(s_), 10) * (1 - sum(F(v_, sum(s_)) ** 2 for v_ in s_)) for s_ in sides)
        err[name] = sum(min(s_) for s_ in sides)
    say = lambda z: "X" if z["X"] < z["Y"] else "Y" if z["Y"] < z["X"] else "="
    out["p2-41"] = only(say(gini) + say(err), "XX", "X=", "Y=", "YY")
    g = sg.graph(MOD, I(42))

    def through(a, b, mids):
        "shortest way from a to b that only stops at mids"
        best = g[a].get(b, math.inf)
        for r_ in range(1, len(mids) + 1):
            for p in itertools.permutations(mids, r_):
                w_ = [a, *p, b]
                best = min(best, sum(g[u].get(v_, math.inf) for u, v_ in zip(w_, w_[1:])))
        return best
    out["p2-42"] = only((through("3", "4", "1"), through("3", "4", "12")), (12, 10), (12, 9), (10, 9), (10, 10))
    u, v_ = sp.symbols("u v", positive=True)
    f1, f2 = sp.exp(-u / 3) / 3, sp.exp(-v_ / 6) / 6
    first = sp.integrate(sp.integrate(f2, (v_, u, sp.oo)) * f1, (u, 0, sp.oo))
    wait = sp.integrate(sp.exp(-u / 3) * sp.exp(-u / 6), (u, 0, sp.oo))
    out["p2-43"] = only((first, wait), (R(1, 3), 2), (R(2, 3), 2), (R(2, 3), 3), (R(1, 2), R(9, 2)))
    w1, w2 = sp.symbols("w1 w2", real=True)
    loss, zero = (w2 * w1 * 1 - 1) ** 2 / 2, {w1: 0, w2: 0}
    flat = all(sp.diff(loss, w).subs(zero) == 0 for w in (w1, w2))
    signs = {sp.sign(e_) for e_ in sp.hessian(loss, (w1, w2)).subs(zero).eigenvals()}
    out["p2-44"] = mc.letters(flat and signs == {1}, flat and signs == {-1}, flat and signs == {1, -1}, not flat)
    net = B.nets(MOD, I(45))[0]

    def left(order):
        "entries of the tables that the summations leave behind"
        scopes, most = [set(pa) | {v} for v, (pa, _) in net.items()], 0
        for z_ in order:
            new = set().union(*[s_ for s_ in scopes if z_ in s_]) - {z_}
            scopes = [s_ for s_ in scopes if z_ not in s_] + [new]
            most = max(most, 2 ** len(new))
        return most
    out["p2-45"] = only((left("ABCD"), left("BCDA")), (2, 16), (16, 2), (16, 16), (2, 2))
    touched = [len({k_ // 50 for k_ in range(at_, at_ + 420)}) for at_ in range(500)]
    out["p2-46"] = only(2 + max(touched) + 420, 12, 422, 431, 432)
    assert min(touched) == 9
    A = sp.Matrix([[1, 2], [-1, 4]])
    A = sp.diag(A, 3)
    one = sp.eye(3)
    assert A * A == 5 * A - 6 * one
    out["p2-47"] = mc.letters(*(A.inv() == m_ for m_ in ((A - 5 * one) / 6, (5 * one - A) / 6, (5 * A - one) / 6, 5 * one - 6 * A)))

    Phi = lambda t_: 0.5 * math.erfc(-t_ / math.sqrt(2))
    miss = lambda n_, cut: Phi(cut - .3 * math.sqrt(n_)) - Phi(-cut - .3 * math.sqrt(n_))
    false = lambda n_: 2 * (1 - Phi(1.96))
    pval = lambda eff, n_: 2 * (1 - Phi(eff * math.sqrt(n_)))
    out["p2-48"] = mc.letters(miss(200, 1.96) < miss(50, 1.96), miss(50, 2.576) > miss(50, 1.96), false(500) < false(50), not (pval(.05, 10000) < pval(.5, 10)))

    def nearly(n_):
        "a list in which nobody is more than 5 places away from home: shuffle by keys that lie close together"
        a_ = sorted(range(n_), key=lambda v2: v2 + rnd.random() * 5.9)
        assert max(abs(i - v2) for i, v2 in enumerate(a_)) <= 5
        return a_

    def insertion(a):
        a, c_ = list(a), 0
        for i in range(1, len(a)):
            j = i
            while j and (c_ := c_ + 1) and a[j - 1] > a[j]:
                a[j - 1], a[j], j = a[j], a[j - 1], j - 1
        return c_

    def merging(a):
        if len(a) < 2:
            return list(a), 0
        (l_, x1), (r_, x2) = merging(a[:len(a) // 2]), merging(a[len(a) // 2:])
        return sorted(l_ + r_), x1 + x2 + len(a)                                      # every item is written once on every level

    def quick(a):
        todo, c_ = [list(a)], 0
        while todo:
            v2 = todo.pop()
            if len(v2) > 1:
                c_ += len(v2) - 1
                todo += [[w2 for w2 in v2[1:] if w2 < v2[0]], [w2 for w2 in v2[1:] if w2 >= v2[0]]]
        return c_

    def six(a):
        heap, out_ = list(a[:6]), []
        for v2 in a[6:]:
            out_.append(min(heap))
            heap[heap.index(min(heap))] = v2
        return out_ + sorted(heap)
    small, big = nearly(1000), nearly(4000)
    grows = lambda f: f(big) / f(small)                                               # 4 for linear time, 16 for quadratic
    out["p2-49"] = mc.letters(grows(insertion) < 4.3, grows(lambda v2: merging(v2)[1]) < 4.3, quick(big) > 4000 ** 2 / 2 / 6 and grows(quick) > 13, six(big) == list(range(4000)))
    X = sp.Matrix(20, 4, lambda i, j: 1 if j == 0 else rnd.randint(-4, 4))
    assert X.rank() == 4
    H = X * (X.T * X).inv() * X.T
    yy = sp.Matrix([rnd.randint(-9, 9) for _ in range(20)])
    out["p2-50"] = mc.letters(H.rank() == 20, H.trace() == 4, sum(yy - H * yy) == 0, H * (H * yy) == H * yy)
    ways = re.findall(r'<Alg>\{"([^"]+)"\}</Alg>', choices(51))
    ok = [True] * 4
    run = lambda e_, tabs: {tuple(r_) for r_ in (rel.calculus(e_, tabs) if e_.startswith("{") else rel.algebra(e_, tabs)[1])}
    trial = [T(51)] + [{"Supplies": (["s", "p"], [list(v2) for v2 in {(rnd.choice("abc"), rnd.randint(1, 3)) for _ in range(rnd.randint(1, 8))}]),
                        "Part": (["p", "colour"], [[i, rnd.choice(("red", "blue"))] for i in (1, 2, 3)])} for _ in range(300)]
    for tabs in trial:
        sup, red = tabs["Supplies"][1], {p for p, c_ in tabs["Part"][1] if c_ == "red"}
        want = {(s_,) for s_, _ in sup if all([s_, p] in sup for p in red)}
        ok = [o and run(e_, tabs) == want for o, e_ in zip(ok, ways)]
    assert [run(e_, T(51)) for e_ in ways] == [{("s1",)}, set(), {("s1",)}, {("s1",)}]
    out["p2-51"] = mc.letters(*ok)
    env = {}
    exec(code["p2-52"], env)
    out["p2-52"] = mc.letters(*(eval(s_, env) for s_ in re.findall(r"<code>([^<]*)</code>", choices(52))))
    ok, ends = [True, False, True], set()
    pts = [rnd.sample(range(40), 7) for _ in range(60)]
    for ps in pts:
        finals = set()
        for start in itertools.combinations(ps, 2):
            cs, last = [F(c_) for c_ in start], None
            while True:
                gr = [[p for p in ps if (abs(p - cs[0]) <= abs(p - cs[1])) == s_] for s_ in (True, False)]
                cost = sum(min((p - c_) ** 2 for c_ in cs) for p in ps)
                ok[2] &= last is None or cost <= last
                new = [F(sum(z_), len(z_)) if z_ else c_ for z_, c_ in zip(gr, cs)]
                if new == cs:
                    break
                cs, last = new, cost
            ok[0] &= all(c_ in ps for c_ in cs)
            finals.add(frozenset(map(tuple, map(sorted, gr))))
        ok[1] |= len(finals) > 1

    def medoids(D_, k_=2):
        "needs nothing but the table of distances"
        return min(itertools.combinations(range(len(D_)), k_), key=lambda m_: sum(min(row[i] for i in m_) for row in D_))
    out["p2-53"] = mc.letters(ok[0], ok[1], ok[2], len(medoids([[abs(a - b) for b in pts[0]] for a in pts[0]])) == 2)
    A = sp.zeros(3, 5)
    while A.rank() != 3:
        A = sp.Matrix(3, 5, lambda i, j: rnd.randint(-3, 3))
    every = all(A.row_join(sp.Matrix(b_)).rank() == A.rank() for b_ in itertools.product((-1, 0, 2), repeat=3))
    out["p2-54"] = mc.letters(every, not A.nullspace(), (A * A.T).det() != 0, (A.T * A).det() != 0)
    net = B.nets(MOD, I(55))[0]
    out["p2-55"] = mc.letters(*(B.promised(net, a, b, tuple(z_)) for a, b, z_ in B.inds(MOD, I(55))))
    fs = d.fds(MOD, I(56))[0]
    ks = set(map(frozenset, d.keys("ABCDE", fs)))
    assert ks == set(map(frozenset, ("ABE", "ACE", "ADE")))
    out["p2-56"] = mc.letters(*(frozenset(s_) in ks for s_ in re.findall(r'"([A-E]+)"', choices(56))))

    al = list(itertools.product(range(3), repeat=5))
    out["p2-57"] = [R(sum(len(set(a)) == 3 for a in al), len(al))]
    ds = [2, 0, 3, 1, 4]
    m = R(sum(ds), 5)
    out["p2-58"] = [m / sp.sqrt(sum((v2 - m) ** 2 for v2 in ds) / 4 / 5)]
    # variance of the sum of squares z'Mz with M the centring matrix: 2 sigma^4 tr(M^2)
    M = sp.eye(9) - sp.ones(9, 9) / 9
    out["p2-59"] = [sp.sqrt(2 * 5 ** 4 * (M * M).trace())]

    def shape(vs):
        if not vs:
            return ()
        return (vs[0], shape([v2 for v2 in vs if v2 < vs[0]]), shape([v2 for v2 in vs if v2 > vs[0]]))
    al = [shape(p) for p in itertools.permutations(range(1, 7))]
    assert len(set(al)) == 132
    out["p2-60"] = [N(al.count(shape([4, 2, 6, 1, 3, 5])))]
    lap = lambda yes, n_: F(yes + 1, n_ + 2)
    spam, ham = F(4, 10) * lap(3, 4) * lap(0, 4), F(6, 10) * lap(1, 6) * lap(3, 6)
    out["p2-61"] = [q(spam / (spam + ham))]
    tabs = {"R": (["i", "b"], [[1, 1], [2, 1], [3, 1], [4, 2], [5, 2], [6, None]]), "S": (["j", "b"], [[1, 1], [2, 1], [3, 3], [4, 3], [5, 3], [6, 3]])}
    db = mc.Sql(tabs)
    lft = db("SELECT i, j FROM R LEFT JOIN S ON R.b = S.b")
    rgt = db("SELECT i, j FROM S LEFT JOIN R ON R.b = S.b")
    assert (len(lft), len(rgt)) == (9, 10)
    out["p2-62"] = [N(len(lft) + sum(a is None for a, _ in rgt))]
    a, b = sp.symbols("a b")
    dist = (sp.Matrix([1, 0, 1]) - a * sp.Matrix([1, 1, 0]) - b * sp.Matrix([0, 1, 1]))
    sol = sp.solve([sp.diff(dist.dot(dist), z_) for z_ in (a, b)], (a, b))
    assert set(sol.values()) == {R(1, 3)}
    out["p2-63"] = [sp.sqrt(dist.dot(dist).subs(sol))]
    net = B.nets(MOD, I(64))[0]
    wet = {b_: net["W"][1][(b_,)] for b_ in (0, 1)}
    w_ = [wet[1]] * 3 + [wet[0]] * 7
    out["p2-64"] = [q(sum(w_[:3]) / sum(w_))]
    assert round(float(B.P(net, B.on("R"), B.on("W"))), 2) == .69
    out["p2-65"] = [sp.integrate(2 * x + 3 - x ** 2, (x, *sorted(sp.solve(x ** 2 - 2 * x - 3, x))))]
    return out
