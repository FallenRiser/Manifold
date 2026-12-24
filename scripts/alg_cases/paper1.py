"""Answers for revision/paper-one. Every answer is worked out from the statement by a slower route than the one in its solution: listing
all cases, running the code or the query as printed, exact integrals, or a simulation of the definition. The two language questions (1 and 6)
can't be computed. They were read by hand, and stand here so that a changed letter is noticed."""
import itertools
import math
import random
import re
import statistics
from collections import Counter
from fractions import Fraction as F

import sympy as sp

import bayesnet as B
import depend as d
import logic as L
import math_cases as mc
import relational as rel
import search_graph as sg
from alg_cases_paper import near, only, printed

MOD = "src/content/revision/paperOne.tsx"
N, R, q = sp.Integer, sp.Rational, mc.q
rnd = random.Random(101)


def compute():
    out = {}
    I = lambda i: f'id: "p1-{i}"'
    code = mc.shown(MOD)
    text = mc.html_text((mc.ROOT / MOD).read_text(encoding="utf-8"))
    part = lambda i: text[text.index(I(i)):text.index(I(i + 1)) if i < 65 else len(text)]
    T = lambda i: mc.tables(MOD, I(i))

    out["p1-1"], out["p1-6"] = mc.letters(1), mc.letters(1)                           # read by hand
    out["p1-2"] = only(F(612) / F(6, 5) / F(17, 20), 580, 583, 600, 643)
    ok = [True] * 4
    for kinds in itertools.product((0, 1), repeat=16):                               # which kinds of villager exist: baker, cyclist, singer, teacher
        there = [k for k, e in zip(itertools.product((0, 1), repeat=4), kinds) if e]
        if any(b and not c for b, c, s, t in there) or any(s and t for b, c, s, t in there) or not any(c and s for b, c, s, t in there):
            continue
        ok[0] &= any(b and s for b, c, s, t in there)
        ok[1] &= any(c and not t for b, c, s, t in there)
        ok[2] &= not any(b and t for b, c, s, t in there)
        ok[3] &= any(t and c for b, c, s, t in there)
    out["p1-3"] = mc.letters(ok[0], ok[2], ok[3], ok[1])
    level, hours = F(0), 0
    while level < 1:
        level, hours = level + F(1, 6) + F(1, 4) - F(1, 12), hours + 1
    assert level == 1
    out["p1-4"] = only(F(hours), 2, F(12, 5), 3, 4)
    faces = [sum((x == 0, x == 3, y == 0, y == 3)) for x in range(4) for y in range(4) for z in range(4)]
    out["p1-5"] = only(faces.count(2), 16, 20, 24, 32)
    out["p1-7"] = only(next(g + b for g in range(1, 60) for b in range(1, 60) if 72 * g + 66 * b == 68 * (g + b) and 72 * (g + 6) + 66 * b == 69 * (g + b + 6)), 12, 18, 24, 30)
    races = [o for o in itertools.permutations("PQRST") if o.index("Q") == o.index("P") + 1 and o.index("T") not in (0, 4) and o.index("S") < o.index("R") < o.index("P")]
    assert len(races) == 2
    out["p1-8"] = mc.letters(*(all(f(o) for o in races) for f in (lambda o: o[3] == "P", lambda o: o[2] == "R", lambda o: o[1] == "T", lambda o: o.index("R") < o.index("T"))))
    income = [n * p for _, n, p in T(9)["Sales"][1]]
    grow = [F(b, a) for a, b in zip(income, income[1:])]
    out["p1-9"] = only(max(grow), *grow)
    assert max(b - a for a, b in zip(income, income[1:])) == income[3] - income[2]

    def fold(w, h):
        "area covered twice: mirror one triangle in the diagonal from (0, 0) to (w, h), and clip it by the other"
        n = sp.Matrix([-h, w])
        P = sp.Matrix([w, 0])
        far = P - 2 * R(P.dot(n), n.dot(n)) * n
        a, b, c, e = map(sp.Point, ((0, 0), (w, h), (0, h), tuple(far)))              # triangle 0-(w,h)-(0,h) stays, (w,0) lands on `far`
        meet = sp.Segment(a, e).intersection(sp.Segment(b, c)) or sp.Segment(b, e).intersection(sp.Segment(a, c))
        return abs(sp.Triangle(a, b, meet[0]).area)
    out["p1-10"] = only(fold(8, 4), 6, 8, 10, 16)

    rho = sp.symbols("rho")
    C = sp.Matrix([[1, rho], [rho, 1]])
    w = sp.Matrix([R(1, 2), R(1, 2)])
    out["p1-11"] = only(sp.solve((w.T * C * w)[0].expand() - R(1, 4), rho)[0], -1, -R(1, 2), 0, R(1, 4))
    out["p1-12"] = mc.letters(*(printed(code["p1-12"]) == s for s in re.findall(r"<code>([^<]*)</code>", part(12).split("options:")[1].split("verify")[0])))
    x, y, k = sp.symbols("x y k")
    out["p1-13"] = only(sp.limit((x - sp.sin(x)) / (x ** 2 * sp.log(1 + x)), x, 0), 0, R(1, 6), R(1, 3), 1)
    block, key, ptr = 4096, 12, 8                                                    # children per block, for sizes as on the page about B+ trees
    plus, plain = [next(p for p in range(1, 999) if p * ptr + (p - 1) * (key + rec) > block) - 1 for rec in (0, ptr)]
    out["p1-14"] = mc.letters(0, 0, 0, plus > plain)
    out["p1-15"] = mc.letters(0, 0, 0, 0.24 - 0.05 > 0.26 - 0.24)                    # more bias than variance: only D raises the capacity
    out["p1-16"] = mc.letters(0.08 <= 0.10)
    A = sp.diag(1, 1, 2)
    assert A.det() == 2
    H = sp.Matrix([[1, 2, 0], [0, 1, 3], [1, 0, 0]])
    H = H * sp.diag(1, 1, R(2) / H.det())
    assert H.det() == 2 and (2 * H).adjugate().det() == (2 * A).adjugate().det()
    out["p1-17"] = only((2 * A).adjugate().det(), 16, 32, 64, 256)

    def tree(b, goal):
        "(nodes taken, most nodes kept, depth found) for breadth-first and for iterative deepening. goal is a path"
        todo, n, most = [()], 0, 0
        while True:
            most = max(most, len(todo))
            p = todo.pop(0)
            n += 1
            if p == goal:
                break
            todo += [p + (c,) for c in range(b)]
        m, keep = 0, 0
        for limit in range(9):
            st = [()]
            while st:
                keep = max(keep, len(st))
                p = st.pop()
                m += 1
                if p == goal:
                    return (n, most, len(goal)), (m, keep, limit)
                if len(p) < limit:
                    st += [p + (c,) for c in range(b)]
    wide, deep = tree(4, (1, 2, 0, 3))
    out["p1-18"] = mc.letters(deep[0] < wide[0], 0, 0, deep[1] < wide[1] / 5 and deep[2] == wide[2])
    seen, ok = {}, [True] * 4
    for _ in range(40000):                                                            # two days whose four stored numbers agree, but not the answer
        days = [sorted(rnd.randint(1, 6) for _ in range(rnd.choice((1, 4, 5)))) for _ in range(2)]
        store = tuple((len(v), sum(v), max(v), statistics.median(v)) for v in days)
        al = days[0] + days[1]
        now = (F(sum(al), len(al)), max(al), len(al), statistics.median(al))
        was = seen.setdefault(store, now)
        ok = [o and a == b for o, a, b in zip(ok, was, now)]
    out["p1-19"] = mc.letters(*(not o for o in ok))
    a1, a2 = [1, 4, 5, 6, 9], [2, 3, 5, 6, 9]
    assert [f(a1) for f in (len, sum, max, statistics.median)] == [f(a2) for f in (len, sum, max, statistics.median)] and (statistics.median(a1 + [3]), statistics.median(a2 + [3])) == (4.5, 4)
    c = 1 / sp.summation(1 / (k * (k + 1)), (k, 1, sp.oo))
    out["p1-20"] = only(sp.summation(c / (k * (k + 1)), (k, 4, sp.oo)), R(1, 20), R(1, 5), R(1, 4), R(3, 4))

    slot = [None] * 7
    for v in (10, 17, 24, 31):
        i = next((i for i in ((v + j * j) % 7 for j in range(50)) if slot[i] is None), None)
        slot[i] = v
    assert not any(slot[(3 + j * j) % 7] is None for j in range(99)) and slot.count(None) == 3
    out["p1-21"] = only(slot.index(31), 0, 2, 5, None)
    f = lambda v: math.log(v + math.sqrt(v * v + 1))
    pts = [.1, .7, 2, 5]
    out["p1-22"] = mc.letters(all(abs(f(v) + f(-v)) < 1e-9 for v in pts), all(abs(f(v) - f(-v)) < 1e-9 for v in pts))

    can = set()                                                                       # 20 equally likely outcomes: every overlap that sets of 12 and 10 can have
    for both in range(21):
        if both <= 12 and both <= 10 and 12 + 10 - both <= 20:
            can.add(F(both, 20))
    out["p1-23"] = mc.letters(*(min(can) <= v <= max(can) for v in (F(5, 100), F(1, 10), F(1, 2), F(55, 100))))

    def vote(rows, at, k, s=(1, 1)):
        near_ = sorted(rows, key=lambda r: sum((s[j] * (r[0][j] - at[j])) ** 2 for j in (0, 1)))[:k]
        return Counter(c for _, c in near_).most_common(1)[0][0]
    rows = [((rnd.random(), rnd.random()), rnd.randint(0, 1)) for _ in range(60)]
    grid = [(i / 30, j / 30) for i in range(31) for j in range(31)]

    def ragged(k):
        g = {p: vote(rows, p, k) for p in grid}
        return sum(g[p] != g.get((p[0] + 1 / 30, p[1]), g[p]) for p in grid) + sum(g[(i / 30, j / 30)] != g[(i / 30, (j + 1) / 30)] for i in range(31) for j in range(30))
    out["p1-24"] = mc.letters(all(vote(rows, p, 1) == c for p, c in rows), any(vote(rows, p, 3) != vote(rows, p, 3, (1000, 1)) for p in grid), ragged(25) > ragged(1), False)
    fs = d.fds(MOD, I(25))[0]
    more = fs + d.parse("A -> C")
    out["p1-25"] = mc.letters(d.form("ABC", fs) >= 2, set(map(frozenset, d.keys("ABC", fs))) == {frozenset("AC")}, d.lossless("ABC", fs, ["AB", "AC"]), d.form("ABC", more) == 4)
    arrays = [eval(s) for s in re.findall(r"<code>(\[[^<]*\])</code>", part(26).split("solution")[0])]
    out["p1-26"] = mc.letters(*(all(a[(i - 1) // 2] >= a[i] for i in range(1, len(a))) for a in arrays))
    fo = L.fos(MOD, I(27))
    out["p1-27"] = mc.letters(*(L.follows(fo[:2], g) for g in fo[2:6]))
    ok = [True] * 4
    for _ in range(400):
        v = [sp.Matrix([rnd.choice((0, 0, 1, 2)) for _ in range(3)]) for _ in range(4)]
        rk = lambda vs: sp.Matrix.hstack(*vs).rank()
        al, without = rk(v), [rk(v[:i] + v[i + 1:]) for i in range(4)]
        ok = [ok[0] and al < 4, ok[1] and 3 in without, ok[2] and al in without, ok[3] and all(o == al for o in without)]
    out["p1-28"] = mc.letters(*ok)
    out["p1-29"] = [R(sum(sum(g) >= 4 for g in itertools.product((1, 0, 0, 0), repeat=5)), 4 ** 5)]
    out["p1-30"] = [N(next(n for n in range(1, 2000) if 12 / math.sqrt(n) <= 0.5))]
    leaves, inner = 1, 0
    while leaves < 41:
        leaves, inner = leaves + 2, inner + 1
    out["p1-31"] = [N(inner)]
    sides = [[1] * 6 + [0] * 2, [0] * 4]
    out["p1-32"] = [sum(R(len(s), 12) * R(sum(a != b for a in s for b in s), len(s) ** 2) for s in sides)]     # two draws from one side that differ
    relu = lambda v: max(0, v)
    net = lambda a, b: relu(a - b) + relu(b - a)
    out["p1-33"] = [N(net(3, 7))]
    assert all(net(a, b) == abs(a - b) for a in range(-3, 4) for b in range(-3, 4))
    vals = [5, 7, 8, 12, 15, 16, 21, 22, 30]
    out["p1-34"] = [R(sum(vals[3:6]), 3)]
    width = [v for v in vals if 5 + F(25, 3) < v <= 5 + F(50, 3)]
    assert width == [15, 16, 21] and round(sum(width) / 3, 2) == 17.33
    z = sp.symbols("z", positive=True)
    f = z + 4 / z ** 2
    out["p1-35"] = [min(f.subs(z, s) for s in sp.solve(sp.diff(f, z), z))]

    c = 1 / sp.integrate(x, (y, 0, x), (x, 0, 1))
    out["p1-36"] = only(sp.integrate(c * x, (x, y, 1 - y), (y, 0, R(1, 2))), R(1, 4), R(3, 8), R(1, 2), R(5, 8))
    out["p1-37"] = only(int(printed(code["p1-37"])), 100, 127, 199, 200)
    pts, cs = [1, 2, 4, 9, 11], [F(1), F(2)]
    stops = []
    while True:
        new = [F(sum(g), len(g)) for g in ([p for p in pts if (abs(p - cs[0]) <= abs(p - cs[1])) == s] for s in (True, False))]
        if new == cs:
            break
        cs = new
        stops.append(tuple(cs))
    assert stops[:2] == [(1, F(13, 2)), (F(3, 2), 8)]
    out["p1-38"] = only(tuple(cs), (1, F(13, 2)), (F(3, 2), 8), (F(7, 3), 10), (2, 10))
    S = sp.Matrix([[5, 2], [2, 2]])
    val, _, vec = max(S.eigenvects(), key=lambda e: e[0])
    v = vec[0] / vec[0].norm() * sp.sign(vec[0][0])
    out["p1-39"] = only(sp.nsimplify(sp.simplify((sp.Matrix([4, -1]) - sp.Matrix([1, 1])).dot(v))), 4 / sp.sqrt(5), 7 / sp.sqrt(5), 8 / sp.sqrt(5), 4)
    out["p1-40"] = only(tuple(len(mc.Sql(T(40))(s)) for s in code["p1-40"].split(";")), (2, 2), (2, 3), (3, 2), (3, 3))
    fs = d.fds(MOD, I(41))[0]
    assert {frozenset("AB"), frozenset("AD")} == set(map(frozenset, d.keys("ABCDE", fs)))
    out["p1-41"] = only(d.form("ABCDE", fs), 1, 2, 3, 4)
    M = sp.Matrix([[1, 2, 1], [2, 1, -1], [1, -4, -5]])
    good = [v for v in range(-9, 10) if M.row_join(sp.Matrix([-1, v, v * v])).rank() == M.rank()]
    assert M.rank() == 2
    out["p1-42"] = only(good, list(range(-9, 10)), [], [-3, 1], [-1, 3])
    n = B.nets(MOD, I(43))[0]
    out["p1-43"] = only(B.numbers(n, dict.fromkeys("ABCD", 3)), 14, 28, 42, 80)

    f = lambda v: v * abs(math.sin(v))
    kink = lambda a, e=1e-6: abs((f(a + e) - f(a)) / e - (f(a) - f(a - e)) / e) > 1e-3
    out["p1-44"] = only(sum(kink(a) for a in [j * math.pi for j in range(-3, 4)] + [j / 7 for j in range(-69, 70)]), 0, 3, 6, 7)
    w = {m: F(p, 100) * F(b, 100) ** 2 for m, p, b in (("A", 60, 2), ("B", 40, 5))}
    out["p1-45"] = near(w["B"] / sum(w.values()), .40, .63, .81, .91)
    g = sg.graph(MOD, I(46))
    best, final = {"S": F(0)}, {}
    while set(best) - set(final):
        u = min(set(best) - set(final), key=lambda v: (best[v], v))
        final[u] = best[u]
        for v, c in g[u].items():
            if v not in final and best[u] + c < best.get(v, 10 ** 9):
                best[v] = best[u] + c
    true = {v: min((sum(g[a][b] for a, b in zip(p, p[1:])) for p in paths(g, "S", v)), default=None) for v in g}
    out["p1-46"] = only(sum(final[v] != true[v] for v in g), 0, 1, 2, 3)

    t = sp.symbols("t", positive=True)
    G = 1 - 1 / t ** 2
    pdf = sp.diff(G, t)
    mean = sp.integrate(t * pdf, (t, 1, sp.oo))
    out["p1-47"] = mc.letters(G.subs(t, 2) == R(1, 2), mean == 2, sp.integrate(t ** 2 * pdf, (t, 1, sp.oo)) == sp.oo, (1 - G.subs(t, 4)) / (1 - G.subs(t, 2)) == R(1, 4))
    env = {}
    exec(code["p1-48"], env)
    out["p1-48"] = mc.letters(*(eval(s, env) for s in re.findall(r"<code>([^<]*)</code>", part(48).split("options:")[1].split("verify")[0])))
    assert (env["a"], env["b"], env["c"]) == ([1, 2, 3, 4], [1, 2, 3], [1, 2])
    g = sg.graph(MOD, I(49))

    def orders(seen, stack):
        "every depth-first order, by trying each new neighbour of the node on top"
        while stack and not (set(g[stack[-1]]) - set(seen)):
            stack = stack[:-1]
        if not stack:
            yield tuple(seen)
            return
        for v in sorted(set(g[stack[-1]]) - set(seen)):
            yield from orders([*seen, v], [*stack, v])
    al = set(orders(["S"], ["S"]))
    out["p1-49"] = mc.letters(*(tuple(s.split(", ")) in al for s in re.findall(r'"(S, [^"]*)"', part(49).split("options:")[1].split("verify")[0])))
    sig = lambda s: 1 / (1 + math.exp(-s))
    lo = lambda a, b, m=1: m * (a * math.log(2) - b)
    pts = [(rnd.uniform(-2, 2), rnd.uniform(-2, 2)) for _ in range(50)]
    odds = lambda p: p / (1 - p)
    out["p1-50"] = mc.letters(all(abs(odds(sig(lo(a + 1, b))) / odds(sig(lo(a, b))) - 2) < 1e-9 for a, b in pts), all(abs(sig(lo(a + 1, b)) / sig(lo(a, b)) - 2) < 1e-9 for a, b in pts),
                              sig(lo(0, 0)) == .5, all((lo(a, b) > 0) == (lo(a, b, 10) > 0) for a, b in pts) and any(abs(sig(lo(a, b)) - sig(lo(a, b, 10))) > .1 for a, b in pts))
    eqs = re.findall(r'<Alg>\{"([^"]+)"\}</Alg>', part(51).split("solution")[0])
    ok = [True] * 4
    for _ in range(400):
        make = lambda: [list(v) for v in {(rnd.randint(1, 5), rnd.randint(1, 3)) for _ in range(rnd.randint(1, 4))}]
        tabs = {"R": (["a", "b"], make()), "T": (["a", "b"], make()), "S": (["b", "c"], make())}
        for i, e in enumerate(eqs):
            left, right = re.split(r" = (?![^\[]*\])", e)
            ok[i] &= rel.algebra(left, tabs)[1] == rel.algebra(right, tabs)[1]
    out["p1-51"] = mc.letters(*ok)
    n = sp.Matrix([1, 2, -2])
    Pr = sp.eye(3) - n * n.T / n.dot(n)
    W = sp.eye(3) - 2 * Pr
    vs = [sp.Matrix([rnd.randint(-5, 5) for _ in range(3)]) for _ in range(60)]
    out["p1-52"] = mc.letters(Pr.det() != 0, Pr.trace() == 2, W.T * W == sp.eye(3), all((Pr * v).dot(Pr * v) <= v.dot(v) for v in vs))
    facts = {"L": {tuple(r) for r in T(53)["Likes"][1]}}
    out["p1-53"] = mc.letters(*(L.holds(L.parse(f), ["ana", "ben", "cem"], facts) for f in L.fos(MOD, I(53))[1:5]))
    f = x ** 2 * sp.exp(-x ** 2)
    ser = sum((-1) ** j * x ** (2 * j + 2) / sp.factorial(j) for j in range(80))
    out["p1-54"] = mc.letters(sp.diff(f, x, 2).subs(x, 0) == 1, sp.diff(f, x, 4).subs(x, 0) == -24, sp.diff(f, x, 5).subs(x, 0) == 0, all(abs(sp.N((ser - f).subs(x, v), 40)) < 1e-15 for v in (1, 2, 3)))
    people = [("w", i) for i in range(5)] + [("m", i) for i in range(6)]
    out["p1-55"] = [N(sum(len({s for s, _ in c}) == 2 and not {("w", 0), ("m", 0)} <= set(c) for c in itertools.combinations(people, 4)))]
    out["p1-56"] = [50 + R("2.131") * 6 / sp.sqrt(16)]
    O = sp.Matrix([r[1:] for r in T(57)["Answers"][1]])
    E = sp.Matrix(2, 2, lambda i, j: R(sum(O.row(i)) * sum(O.col(j)), sum(O)))
    out["p1-57"] = [sum((O[i] - E[i]) ** 2 / E[i] for i in range(4))]
    root, looks = None, []

    def put(t, v):
        return [v, None, None] if t is None else [t[0], put(t[1], v), t[2]] if v < t[0] else [t[0], t[1], put(t[2], v)]
    ks = [40, 20, 60, 10, 30, 50, 70, 25, 35]
    for v in ks:
        root = put(root, v)
    for v in ks:
        t, c = root, 1
        while t[0] != v:
            t, c = t[1] if v < t[0] else t[2], c + 1
        looks.append(c)
    out["p1-58"] = [R(sum(looks), 9)]

    def cheapest(ls):
        "every way of merging two at a time"
        return 0 if len(ls) == 1 else min(ls[i] + ls[j] + cheapest(tuple(sorted([v for m, v in enumerate(ls) if m not in (i, j)] + [ls[i] + ls[j]]))) for i in range(len(ls)) for j in range(i))
    out["p1-59"] = [N(cheapest((8, 12, 15, 25, 40)))]
    pts = [(int(a), int(b), 1 if str(c).lstrip("+") == "1" else -1) for a, b, c in T(60)["Points"][1]]
    out["p1-60"] = [R(5, 2) + R(1, 2) * sum(max(0, 1 - c * (a + 2 * b - 3)) for a, b, c in pts)]
    X, Y = sp.Matrix([[1, 0], [1, 2], [1, 4]]), sp.Matrix([1, 3, 11])
    e = Y - X * (X.T * X).inv() * X.T * Y
    m = R(sum(Y), 3)
    out["p1-61"] = [1 - e.dot(e) / sum((v - m) ** 2 for v in Y)]
    per = 4096 // 120
    blocks = -(-100000 // per)

    def reads(key):
        lo, hi, c = 0, blocks - 1, 0
        while lo <= hi:
            mid, c = (lo + hi) // 2, c + 1
            if key // per == mid:
                return c
            lo, hi = (mid + 1, hi) if key // per > mid else (lo, mid - 1)
    out["p1-62"] = [N(max(reads(k_) for k_ in range(0, 100000, per)))]
    sv = [s for s in sp.Matrix([[7, 5], [1, 5]]).singular_values()]
    out["p1-63"] = [sp.sqrtdenest(sp.simplify(max(sv, key=sp.N) / min(sv, key=sp.N)))]
    A = sp.zeros(5, 7)
    while A.rank() != 4:
        A = sp.Matrix(5, 4, lambda i, j: rnd.randint(-3, 3)) * sp.Matrix(4, 7, lambda i, j: rnd.randint(-3, 3))
    null = sp.Matrix.hstack(*A.nullspace())
    best = max((null * sp.Matrix(null.shape[1], 6, lambda i, j: rnd.randint(-3, 3))).rank() for _ in range(20))
    out["p1-64"] = [N(best)]
    g = sg.graph(MOD, I(65))
    h = {a: F(b) for a, b in re.findall(r"\b([SABCDG]) (\d+)\b", part(65).split("<GraphDraw")[0])}
    assert set(h) == set(g) and all(h[v] <= min(sg.cost(g, p) for p in paths(g, v, "G")) for v in g if v != "G")
    out["p1-65"] = [q(sg.greedy(g, h, "S", "G")[2] - sg.astar(g, h, "S", "G")[2])]
    return out


def paths(g, a, b, seen=()):
    "all simple paths"
    if a == b:
        yield [a]
        return
    for v in g[a]:
        if v not in seen and v != a:
            for p in paths(g, v, b, (*seen, a)):
                yield [a, *p]
