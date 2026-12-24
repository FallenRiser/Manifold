"""Answers for programming-and-algorithms/mixed-programming. The code is run as printed, and everything else is counted by brute force."""
import math
from collections import deque
from fractions import Fraction
from itertools import combinations, permutations, product

import math_cases as mc

MOD, q = "src/content/algorithms/mixedProgramming.tsx", mc.q


def hands(n, k):
    "can n people shake hands with exactly k others each? (tried: join each to the nearest ones in a ring, then check the counts)"
    if k >= n or n * k % 2:
        return False
    e = {frozenset((i, (i + s) % n)) for i in range(n) for s in range(1, k // 2 + 1)} | ({frozenset((i, (i + n // 2) % n)) for i in range(n)} if k % 2 else set())
    return all(sum(i in p for p in e) == k for i in range(n))


def rings(start, moves):
    dist, line = {start: 0}, deque([start])
    while line:
        u = line.popleft()
        for v in moves(u):
            if v not in dist:
                dist[v] = dist[u] + 1
                line.append(v)
    return dist


def paths(g, u, goal):
    return 1 if u == goal else sum(paths(g, v, goal) for v in g[u])


def height(order):
    if not order:
        return -1
    r = order[0]
    return 1 + max(height([x for x in order if x < r]), height([x for x in order if x > r]))


def cyclic(n, arrows):
    left = set(range(n))
    while True:
        out = {u for u in left if not any(a == u and b in left for a, b in arrows)}
        if not out:
            return bool(left)
        left -= out


def compute():
    out = {}
    code = mc.shown(MOD)
    for i, src in code.items():
        if i.startswith("xp-"):
            out[i] = [q(v) for v in mc.ints(mc.run(src))]
    assert len(out) == 10
    T = lambda n: 0 if n == 1 else 2 * T(n // 2) + n
    S = lambda n: 0 if n == 1 else S(n // 2) + n
    out["xp-2"] = [q(T(64)), q(S(64))]
    out["xp-3"] = mc.letters(hands(7, 3), hands(8, 3), hands(6, 5), hands(5, 5))
    d = rings(12, lambda h: [(h + 4) % 12 + 1, (h - 4) % 12 + 1])
    far = max(d.values())
    assert len(d) == 12 and list(d.values()).count(far) == 1 and [sum(v == k for v in d.values()) for k in range(6)] == [1, 2, 3, 3, 2, 1]
    out["xp-5"] = [q(next(h for h in d if d[h] == far)), q(far)]

    # 7: a sorted list, for several lengths
    ok = [True] * 4
    for n in range(3, 40):
        v = list(range(n))
        ok[0] &= all(v[(i - 1) // 2] < v[i] for i in range(1, n))
        cmp = lambda w: 0 if len(w) < 2 else len(w) - 1 + cmp([x for x in w[:-1] if x < w[-1]]) + cmp([x for x in w[:-1] if x >= w[-1]])
        ok[1] &= cmp(v) == n * (n - 1) // 2
        ins = 0
        for i in range(1, n):
            j = i
            while j > 0:
                ins += 1
                if v[j - 1] <= v[i]:
                    break
                j -= 1
        ok[2] &= ins == n - 1
        ok[3] &= height(v) <= math.log2(n) + 1
    out["xp-7"] = mc.letters(*ok)

    g = mc.graph(mc.re.search(r"const g8 = `([^`]+)`", (mc.ROOT / MOD).read_text(encoding="utf-8"))[1])
    less = {u: {v: w for v, w in vs.items() if (u, v) != ("3", "4")} for u, vs in g.items()}
    out["xp-8"] = [q(paths(g, "1", "6")), q(paths(less, "1", "6"))]
    st, line = [1, 2, 3, 4, 5, 6], deque()
    for _ in range(3):
        line.append(st.pop())
    while line:
        st.append(line.popleft())
    out["xp-10"] = [q(v) for v in st]
    out["xp-11"] = [q(next(k for k in range(30) if b ** k >= 1000)) for b in (2, 3)]
    # 13: what BFS says against the true distances, on random small networks
    import random
    rnd, good = random.Random(4), [True] * 4
    for _ in range(300):
        n = rnd.randint(4, 7)
        E = [e for e in combinations(range(n), 2) if rnd.random() < .6]
        for k, L in enumerate(([1], [3], [1, 2, 5], [1, 2])):
            w = {e: rnd.choice(L) for e in E}
            true = [[0 if i == j else w.get((min(i, j), max(i, j)), 10 ** 6) for j in range(n)] for i in range(n)]
            for c in range(n):
                for i in range(n):
                    for j in range(n):
                        true[i][j] = min(true[i][j], true[i][c] + true[c][j])
            nb = lambda u: [v for e in E if u in e for v in e if v != u]
            if k == 3:
                ends = [(e, m) for e in E for m in range(1, w[e])]
                nb = lambda u: ([v for e in E if u in e for v in ([x for x in e if x != u] if w[e] == 1 else [(e, 1)])] if isinstance(u, int) else list(u[0]))
            got = rings(0, nb)
            # a rule may multiply by the common length, but it may know nothing else
            unit = 3 if k == 1 else 1
            if k == 2:                                        # follow the tree BFS leaves and add up its real lengths
                up, line, seen = {0: 0}, deque([0]), {0}
                while line:
                    u = line.popleft()
                    for v in nb(u):
                        if v not in seen:
                            seen.add(v)
                            up[v] = up[u] + w[min(u, v), max(u, v)]
                            line.append(v)
                good[k] &= all(up[v] == true[0][v] for v in up)
            else:
                good[k] &= all(got[v] * unit == true[0][v] for v in got if isinstance(v, int))
    out["xp-13"] = mc.letters(*good)
    slots = [k % 7 for k in (10, 22, 31, 4, 15, 28, 17, 88, 59)]
    out["xp-15"] = [q(max(slots.count(s) for s in range(7))), q(Fraction(sum(slots.count(s) for s in range(7)), 7))]
    opts = mc.re.findall(r"<code>(?:\{`)?([^<`]+?)(?:`\})?</code>", (mc.ROOT / MOD).read_text(encoding="utf-8").split('id: "xp-16"')[1].split("verify")[0])
    assert len(opts) == 4
    out["xp-16"] = mc.letters(*(not mc.works(o) for o in opts))
    # 18: play the tournament, and let the second place be decided among those who lost to the winner
    need, games = [], 0
    ps = random.Random(1).sample(range(64), 64)
    lost, rnd_ = {}, ps
    while len(rnd_) > 1:
        nxt = []
        for a, b in zip(rnd_[::2], rnd_[1::2]):
            games += 1
            hi, lo = max(a, b), min(a, b)
            lost[lo] = hi
            nxt.append(hi)
        rnd_ = nxt
    cand = [p for p, w in lost.items() if w == 63]
    assert 62 in cand and len(cand) == 6
    out["xp-18"] = [q(games), q(len(cand) - 1)]
    # 20: which of the four observations can occur without a cycle?
    ok = [True] * 4
    every = list(permutations(range(4), 2))
    for w in range(2 ** len(every)):
        A = [e for i, e in enumerate(every) if w >> i & 1]
        cyc, state, seen = cyclic(4, A), {}, set()

        def go(u):
            state[u] = "open"
            for a, b in A:
                if a == u:
                    if b in state:
                        seen.add(state[b])
                    else:
                        go(b)
            state[u] = "done"
        for u in range(4):
            if u not in state:
                go(u)
        facts = ("open" in seen, "done" in seen, all(any(a == u for a, _ in A) for u in range(4)), len(A) > 4)
        for i, f in enumerate(facts):
            ok[i] &= cyc or not f
    out["xp-20"] = mc.letters(*ok)
    # 22: after k rounds, are k numbers in place, for every order of six?
    ok = [True] * 4
    for p in permutations(range(6)):
        for k in range(1, 6):
            a, b, c = list(p), list(p), list(p)
            for i in range(k):
                j = min(range(i, 6), key=a.__getitem__)
                a[i], a[j] = a[j], a[i]
                b[:i + 2] = sorted(b[:i + 2])
                for j in range(5):
                    if c[j] > c[j + 1]:
                        c[j], c[j + 1] = c[j + 1], c[j]
            fixed = lambda v: sum(v[i] == i for i in range(6))
            ok[0] &= a[:k] == list(range(k))
            ok[1] &= fixed(b) >= k
            ok[2] &= c[6 - k:] == list(range(6 - k, 6))
    out["xp-22"] = mc.letters(*ok)
    out["xp-24"] = [q(sum(1 for a, b in combinations(range(100), 2) if (a < 30) != (b < 30))), q(min(sum(1 for a, b in combinations(range(100), 2) if (a < k) != (b < k)) for k in range(1, 100)))]
    hs = [height(p) for p in permutations(range(1, 8))]
    assert hs.count(6) == 64
    out["xp-25"] = [q(hs.count(2))]
    return out
