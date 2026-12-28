"""Answers for /learn/databases/finding-keys. The dependencies are read out of the page. Keys come from trying every set of columns
on tables of two rows, never from the sorting or the swap that the page teaches. Those two are tested here on random rules."""
import random
import re
from itertools import combinations, permutations

import sympy as sp

import depend as D
import math_cases as mc

N = sp.Integer
S = frozenset
PAGE, SET, LAB = "src/app/learn/databases/finding-keys/page.tsx", "src/content/databases/candidateKeys.tsx", "src/components/labs/KeyHuntLab.tsx"


def supers(R, F, part=None):
    """The sets X (of the columns in `part`) that determine the whole part. Two rows that agree on X and obey the rules must agree
    on the part: checked over every set of columns on which two rows can agree."""
    part = S(part or R)
    agree = [A for A in D.subsets(R) if all(b <= A for a, b in F if a <= A)]
    return [X for X in D.subsets(part) if all(part <= A for A in agree if X <= A)]


def keys(R, F, part=None):
    s = supers(R, F, part)
    return [X for X in s if not any(Y < X for Y in s)]


def short(K):
    return sorted("".join(sorted(k)) for k in K)


def kinds(R, F):
    right, left = S().union(*(b - a for a, b in F)), S().union(*(a for a, _ in F))
    return S(R) - right, right - left, right & left


def shorten(R, F, X):
    X = set(X)
    for c in sorted(X):
        if D.closure(X - {c}, F) >= S(R):
            X.discard(c)
    return S(X)


def swaps(R, F):
    "the second method of the page: from one key, follow every rule"
    found = [shorten(R, F, R)]
    for K in found:
        for a, b in F:
            new = (K - b) | a
            assert D.closure(new, F) >= S(R)
            if not any(k <= new for k in found):
                found.append(shorten(R, F, new))
    return found


def rand(rnd, R, n):
    F = []
    for _ in range(n):
        a = S(rnd.sample(R, rnd.randint(1, 2)))
        rest = [c for c in R if c not in a]
        F.append((a, S(rnd.sample(rest, min(len(rest), rnd.randint(1, 2))))))
    return F


def page():
    out = {}
    f = lambda start, stop=r"\n    id: |<Worked": D.fds(PAGE, start, stop)
    rnd = random.Random(7)
    worlds = [(R, rand(rnd, R, rnd.randint(1, 5))) for R in ("ABC", "ABCD", "ABCDE") for _ in range(150)]
    # the three kinds of columns, the only key, by size, and the swap
    for R, F in worlds:
        K, (every, none, _) = keys(R, F), kinds(R, F)
        assert S.intersection(*K) == every and not none & S().union(*K)
        assert (len(K) == 1) == (D.closure(every, F) == S(R)) and (len(K) > 1 or K == [every])
        assert set(swaps(R, F)) == set(K)
        G = F + rand(rnd, R, 1)                                                 # one more rule
        assert set(supers(R, F)) <= set(supers(R, G))

    trip = [(a, b) for a, b in f("Three kinds of columns")[0]]
    R = ["shift", "van", "route", "driver", "garage"]
    cols, rows = mc.tables(PAGE, "Three kinds of columns")["Trip"]
    at = lambda X: [cols.index(c) for c in X]
    assert cols == R and all(D.holds(rows, at(a), at(b)) for a, b in trip)
    assert len({tuple(r) for r in rows}) == len(rows)
    assert {X for X in D.subsets(R) if len({tuple(r[i] for i in at(X)) for r in rows}) == len(rows)} == set(supers(R, trip))
    every, none, both = kinds(R, trip)
    assert (every, none, both) == ({"shift"}, {"garage"}, {"van", "route", "driver"}) and D.closure(every, trip) == every
    K = keys(R, trip)
    assert set(K) == {S(["shift", c]) for c in both} and len(supers(R, trip)) == 14
    swap = f("Start with shift and van")
    assert [s[0] for s in swap[:3]] == [trip[2], trip[1], trip[0]]
    walk = [S(["shift", "van"])]
    for a, b in (s[0] for s in swap[:3]):
        assert b <= walk[-1]
        walk.append((walk[-1] - b) | a)
    assert walk[1] == {"driver", "shift"} and walk[2] == {"route", "shift"} and walk[3] == walk[0]
    part = ["shift", "driver", "garage"]
    assert keys(R, trip, part) == [S(["shift", "driver"])]

    # the lab
    lab = (mc.ROOT / LAB).read_text(encoding="utf-8")
    T = re.findall(r'name: "([^"]+)", all: "(\w+)", start: "(\w+)", rules: "([^"]+)"', lab)
    L = [(all_, D.parse(r)) for _, all_, _, r in T]
    assert len(L) == 4 and L[0][1] == f("Four columns, and the rules")[0]
    assert short(keys(*L[0])) == ["A", "BD", "CD"] and not kinds(*L[0])[0]
    word = dict(re.findall(r'(\w): "(\w+)"', re.search(r"words: \{([^}]*)\} \}", lab)[1]))
    assert {(S(word[c] for c in a), S(word[c] for c in b)) for a, b in L[1][1]} == set(trip)
    assert kinds(*L[2])[2] == {"C"} and short(keys(*L[2])) == ["AB"] and short(keys(*L[3])) == ["AB", "BC", "BE", "F"]
    assert all(len(supers(*x)) > len(keys(*x)) for x in L)                      # a superkey that isn't minimal exists in each

    # what changes the keys
    assert short(keys("ABCD", [])) == ["ABCD"] and short(keys("ABC", f("<strong>A ring</strong>")[0])) == ["A", "B", "C"]
    for n, most in ((4, 6), (5, 10)):
        R = "ABCDE"[:n]
        assert len(keys(R, [(S(c), S(R)) for c in combinations(R, 2)])) == most
    assert 2 ** 10 - 1 == 1023

    # worked examples
    F = f('verify="1, 3, 8"')[0]
    K = keys("ABCDEF", F)
    out["c-w1"] = [N(len(K)), N(len(K[0])), N(len(supers("ABCDEF", F)))]
    assert short(K) == ["ADF"] and kinds("ABCDEF", F) == (S("ADF"), S("BE"), S("C"))
    F = f('title="Don\'t stop at the first size"')[0]
    K = keys("ABCDE", F)
    out["c-w2"] = [N(len(K)), N(sum(len(k) == 3 for k in K))]
    C = lambda X: "".join(sorted(D.closure(X, F)))
    assert short(K) == ["AD", "BDE", "CDE"] and kinds("ABCDE", F)[0] == S("D") and not kinds("ABCDE", F)[1]
    assert [C(x) for x in ("D", "BD", "DE", "CD", "BCD")] == ["D", "BD", "DE", "BCD", "BCD"]
    F = f('verify="3, 1, 22"')[0]
    K, sup = keys("ABCDE", F), supers("ABCDE", F)
    prime = S().union(*K)
    out["c-w3"] = [N(len(K)), N(5 - len(prime)), N(len(sup))]
    assert short(K) == ["A", "BE", "DE"] and prime == S("ABDE") and not kinds("ABCDE", F)[0] and kinds("ABCDE", F)[1] == S("C")
    assert all(D.closure(x, F) == S(x) for x in "BDE")
    assert sum("A" in x for x in sup) == 16 and sum("A" not in x and "E" not in x for x in D.subsets("ABCDE")) == 8
    assert sum("A" not in x and "E" in x and not x & S("BD") for x in D.subsets("ABCDE")) == 2 and not any("E" not in x and "A" not in x for x in sup)
    assert [sum(k <= S(x) for k in K) for x in ("BDE", "ABE")] == [2, 2]
    F = f('title="A column has gone')[0]
    out["c-w4"] = [N(len(keys("ABCD", F))), N(len(keys("ABCD", F, "ACD")))]
    assert short(keys("ABCD", F, "ACD")) == ["AC", "CD"] and short(keys("ACD", [d for d in F if d[0] | d[1] <= S("ACD")])) == ["CD"]
    return out


def compute():
    out = page()
    f = lambda i: D.fds(SET, f'id: "ck-{i}"')
    is_key = lambda R, F, *sets: mc.letters(*[S(x) in keys(R, F) for x in sets])

    F = f("a1")[0]
    out["ck-a1"] = mc.letters(*[all(c in k for k in keys("ABCD", F)) for c in "ABCD"])
    assert short(keys("ABCD", F)) == ["ABD", "BCD"]
    F = f("a2")[0]
    out["ck-a2"] = [N(len(keys("ABCDE", F))), N(len(supers("ABCDE", F)))]
    assert short(keys("ABCDE", F)) == ["AC"] and D.closure("A", F) == S("AB") and D.closure("C", F) == S("C")
    K = keys("ABCD", [])
    out["ck-a3"] = [N(len(K)), N(len(K[0])), N(len(supers("ABCD", [])))]
    F = f("a4")[0]
    out["ck-a4"] = is_key("ABCD", F, "AD", "ABD", "CD", "BC")
    assert short(keys("ABCD", F)) == ["AD", "BD", "CD"]
    K = keys("ABCDE", f("a5")[0])
    assert len({len(k) for k in K}) == 1 and short(K) == ["AE", "BE", "CE", "DE"]
    out["ck-a5"] = [N(len(K)), N(len(K[0]))]

    F = f("b1")[0]
    K, sup = keys("ABCDE", F), supers("ABCDE", F)
    out["ck-b1"] = [N(len(K)), N(len(sup))]
    assert short(K) == ["ABD", "ABE", "AC"] and short(x for x in D.subsets("ABCDE") if "A" in x and x not in sup) == ["A", "AB", "AD", "ADE", "AE"]
    F = f("b2")[0]
    prime = S().union(*keys("ABCDE", F))
    out["ck-b2"] = mc.letters(*[c in prime for c in "ABCD"])
    assert short(keys("ABCDE", F)) == ["AB", "AC"] and D.closure("ADE", F) == S("ADE")
    rnd, seen = random.Random(3), [True] * 4
    for _ in range(600):                                                       # a column that no rule mentions happens often enough
        R = "ABCDE"[:rnd.randint(3, 5)]
        F = rand(rnd, R, rnd.randint(1, 4))
        K, (every, _, both) = keys(R, F), kinds(R, F)
        idle = S(R) - S().union(*(a | b for a, b in F))
        for i, t in enumerate((all(every <= k for k in K), len(K) > 1 or K == [every], both <= S().union(*K), not idle & S().union(*K))):
            seen[i] = seen[i] and t
    out["ck-b3"] = mc.letters(*seen)
    b4 = f("b4")
    out["ck-b4"] = mc.letters(*[S("A") in keys("ABCD", b4[0] + new) for new in b4[1:5]])
    for a in D.subsets("ABCD", 1):                                             # only a rule with C on the right can help
        for c in "ABD":
            assert S("A") not in keys("ABCD", b4[0] + [(a, S(c))])
    F = f("b5")[0]
    out["ck-b5"] = [N(len(keys("ABCDE", F))), N(len(keys("ABCDE", F, "ABE")))]
    assert keys("ABCDE", F, "ABE") == [S("E")] and short(keys("ABE", [d for d in F if d[0] | d[1] <= S("ABE")])) == ["BE"]
    b6 = f("b6")
    R = ["guest", "room", "night", "phone"]
    out["ck-b6"] = is_key(R, b6[0] + b6[1], ["room", "night"], ["guest", "night"], ["phone", "night"], ["room", "phone"])
    F = f("b7")[0]
    K = keys("ABCDE", F)
    out["ck-b7"] = [N(sum(len(k) == n for k in K)) for n in (2, 3)]
    assert short(K) == ["AB", "ADE", "BC", "CD"] and not kinds("ABCDE", F)[0]
    assert [D.text(D.closure(x, F)) for x in ("A", "B", "C", "D", "E", "ACE", "BDE")] == ["A", "BDE", "AC", "D", "E", "ACE", "BDE"]
    left = [S(c) for c in combinations("ABCDE", 3) if not any(S(k) <= S(c) for k in ("CD", "BC", "AB"))]
    assert short(left) == ["ACE", "ADE", "BDE"]
    known, sure, hits = f("b8")[0], [True] * 4, 0
    sets = [S(x) for x in ("ACDE", "ABCF", "ABDE", "CDE")]
    for _ in range(3000):
        F = known + [(S("ABC"), S("DEF"))] + rand(rnd, "ABCDEF", rnd.randint(0, 2))
        full = lambda X: D.closure(X, F) == S("ABCDEF")
        if any(full(S("ABC") - {c}) for c in "ABC"):
            continue
        hits += 1
        sure = [s and full(x) for s, x in zip(sure, sets)]
    assert hits > 500
    out["ck-b8"] = mc.letters(*sure)
    F = known + D.parse("ABC -> DEF")
    assert S("ABC") in keys("ABCDEF", F) and D.closure("ABDE", F) == S("ABDE") and D.closure("CDE", F) == S("BCDE")

    F, R = f("c1")[0], "ABCDEFGHIJ"
    s = {X for X in D.subsets(R) if D.closure(X, F) == S(R)}
    K = [X for X in s if not any(X - {c} in s for c in X)]
    prime = S().union(*K)
    out["ck-c1"] = [N(len(K)), N(len(prime))]
    assert len(F) == 8 and {len(k) for k in K} == {4} and prime == S("ABEFGHI") and D.closure("AB", F) == S("ABCD")

    def most(R, forced):
        "over every family of sets with none inside another, on the columns that aren't forced: give each the whole table, count the keys"
        free, best = [c for c in R if c not in forced], 0
        pool = D.subsets(free, 1)

        def go(i, fam):
            nonlocal best
            if fam:
                F = [(a | S(forced), S(R) - a - S(forced)) for a in fam]
                K = keys(R, F) if len(fam) > best else ()
                if K:
                    assert set(K) == {a | S(forced) for a in fam} and all(S(forced) <= k for k in K)
                    best = max(best, len(K))
            for j in range(i, len(pool)):
                if not any(pool[j] <= x or x <= pool[j] for x in fam):
                    go(j + 1, fam + [pool[j]])
        go(0, [])
        return N(best)
    out["ck-c2"] = [most("ABCDE", "A"), most("ABCDE", "AB")]
    assert len(keys("ABCDE", [(S(c), S("ABCDE")) for c in combinations("ABCDE", 2)])) == 10
    up = down = lost = gone = False
    for R, F in [("ABC", rand(rnd, "ABC", rnd.randint(1, 3))) for _ in range(500)] + [("AB", D.parse("A -> B"))]:
        for a, c in permutations(R, 2):
            G = F + [(S(a), S(c))]
            K, L = keys(R, F), keys(R, G)
            up |= len(L) > len(K)
            down |= len(L) < len(K)
            gone |= not set(supers(R, F)) <= set(supers(R, G))
            lost |= not set(K) <= set(L)
    out["ck-c3"] = mc.letters(up, down, gone, lost)
    F = D.parse("AB -> C, C -> A")
    assert F in f("c3")                                      # the example of the solution
    G = F + D.parse("B -> A")
    assert short(keys("ABC", F)) == ["AB", "BC"] and short(keys("ABC", G)) == ["B"] and (len(supers("ABC", F)), len(supers("ABC", G))) == (3, 4)
    assert short(keys("AB", D.parse("A -> B"))) == ["A"] and short(keys("AB", D.parse("A -> B, B -> A"))) == ["A", "B"]
    ring = [(S({R[i], R[(i + 1) % 8]}), S(R[(i + 2) % 8])) for R in ["ABCDEFGH"] for i in range(8)]
    c4 = f("c4")
    assert all(d in ring for d in c4[0] + c4[1])
    s = {X for X in D.subsets("ABCDEFGH") if D.closure(X, ring) == S("ABCDEFGH")}
    K = [X for X in s if not any(X - {c} in s for c in X)]
    assert set(K) == {a for a, _ in ring}
    out["ck-c4"] = [N(len(K)), N(max(len(X) for X in D.subsets("ABCDEFGH") if X not in s))]
    return out
