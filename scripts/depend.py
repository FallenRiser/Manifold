"""Functional dependencies, worked out from the definitions. The pages on normal forms are checked with this.

A dependency is a pair of frozensets. `parse` reads what stands in <Fds>{"AB -> C, C -> D"}</Fds>: a run of capital letters
is one column per letter, anything else is a list of words, as in "course room -> teacher".

Everything here goes back to the closure or to rows, and nothing uses the shortcuts the pages teach. So a wrong shortcut
can't agree with itself:
  closure, implies, same            what follows from what
  keys, superkeys                   by trying every set of columns
  holds, model                      a dependency on real rows; and rows that obey exactly what follows from a set
  minimal_covers                    every one of them, for small sets
  project                           what a set of dependencies says about some of the columns
  violations, form                  which definition fails, for 2nd, 3rd and Boyce-Codd
  lossless, kept                    by the table method, and by the union of the projections
"""
import pathlib
import re
from itertools import combinations, product

ROOT = pathlib.Path(__file__).resolve().parents[1]


def cols(s):
    "a set of columns: 'ABD', 'A B D' or 'course room'"
    out = []
    for w in s.replace(",", " ").split():
        out += list(w) if re.fullmatch(r"[A-Z]+", w) else [w]
    return frozenset(out)


def parse(s):
    return [tuple(cols(x) for x in d.split("->")) for d in s.split(",") if d.strip()]


def text(S):
    S = sorted(S)
    return "".join(S) if all(len(c) == 1 for c in S) else " ".join(S)


def fds(path, start, stop=r"\n    id: |<Worked"):
    "every <Fds>{\"...\"}</Fds> after a marker and up to the next problem or example, parsed"
    t = (ROOT / path).read_text(encoding="utf-8")
    part = t[t.index(start) + len(start):]
    end = re.search(stop, part)
    return [parse(s) for s in re.findall(r'<Fds(?: block)?>\{"([^"]*)"\}</Fds>', part[:end.start()] if end else part)]


def subsets(R, least=0):
    R = sorted(R)
    return [frozenset(c) for n in range(least, len(R) + 1) for c in combinations(R, n)]


def closure(X, F):
    X = set(X)
    while True:
        more = {b for a, bs in F if a <= X for b in bs} - X
        if not more:
            return frozenset(X)
        X |= more


def implies(F, fd):
    return fd[1] <= closure(fd[0], F)


def same(F, G):
    return all(implies(F, g) for g in G) and all(implies(G, f) for f in F)


def superkeys(R, F):
    return [X for X in subsets(R) if closure(X, F) >= frozenset(R)]


def keys(R, F):
    S = superkeys(R, F)
    return [X for X in S if not any(Y < X for Y in S)]


def holds(rows, X, Y):
    "does X -> Y hold in these rows? X and Y are lists of positions"
    seen = {}
    return all(seen.setdefault(tuple(r[i] for i in X), tuple(r[i] for i in Y)) == tuple(r[i] for i in Y) for r in rows)


def model(R, F):
    """Rows (as dicts) in which exactly the dependencies that follow from F hold: one pair of rows for each closed set, agreeing
    there and nowhere else. Two rows of different pairs agree nowhere."""
    rows = []
    for i, C in enumerate({closure(X, F) for X in subsets(R)}):
        rows += [{c: (i, 0) for c in R}, {c: (i, 0 if c in C else 1) for c in R}]
    return rows


def project(F, S):
    "the dependencies that F forces on the columns S, as X -> everything it gives there"
    S = frozenset(S)
    return [(X, (closure(X, F) & S) - X) for X in subsets(S) if (closure(X, F) & S) - X]


def minimal_covers(F):
    """Every minimal cover: single columns on the right, nothing on the left that can go, no dependency that can go. Tries all
    sets of dependencies with a left side as small as possible, so keep F small."""
    R = frozenset().union(*(a | b for a, b in F))
    small = [(X, frozenset([b])) for b in sorted(R) for X in subsets(R - {b}) if b in closure(X, F) and not any(b in closure(X - {x}, F) for x in X)]
    out = []
    for n in range(len(small) + 1):
        for G in combinations(small, n):
            if same(F, G) and not any(same(F, [g for g in G if g is not d]) for d in G):
                out.append(frozenset(G))
        if out and n > max(map(len, out)) + 2:
            break
    return out


def violations(R, F, level):
    """The dependencies X -> b (b one column outside X) that break a normal form. level 2: b isn't in any key, and X is a proper part
    of a key. level 3: X is no superkey and b isn't in any key. level "bc": X is no superkey."""
    R = frozenset(R)
    K = keys(R, F)
    prime = frozenset().union(*K)
    out = []
    for X in subsets(R):
        C = closure(X, F)
        for b in sorted((C & R) - X):
            if level == 2:
                bad = b not in prime and any(X < k for k in K)
            elif level == 3:
                bad = b not in prime and not C >= R
            else:
                bad = not C >= R
            if bad:
                out.append((X, b))
    return out


def form(R, F):
    "the highest of 1, 2, 3 and 4, where 4 stands for Boyce-Codd"
    for level, n in (("bc", 4), (3, 3), (2, 2)):
        if not violations(R, F, level):
            return n
    return 1


def lossless(R, F, parts):
    "the table method: one row for each part, then make rows agree until one has no invented value left"
    R = sorted(R)
    T = [{c: ("a", c) if c in p else (i, c) for c in R} for i, p in enumerate(map(frozenset, parts))]
    while True:
        done = True
        for X, Y in F:
            for r, s in product(T, T):
                if all(r[c] == s[c] for c in X):
                    for c in Y:
                        if r[c] != s[c]:
                            new, old = (r[c], s[c]) if r[c][0] == "a" else (s[c], r[c])
                            for t in T:
                                if t[c] == old:
                                    t[c] = new
                            done = False
        if done:
            return any(all(r[c][0] == "a" for c in R) for r in T)


def kept(F, parts):
    "is every dependency still checkable inside the parts, taken together?"
    G = [d for p in parts for d in project(F, p)]
    return all(implies(G, f) for f in F)


def lost(F, parts):
    G = [d for p in parts for d in project(F, p)]
    return [f for f in F if not implies(G, f)]


if __name__ == "__main__":                                   # the pieces, checked against each other
    import random
    rnd = random.Random(3)
    for _ in range(300):
        R = "ABCDE"[:rnd.randint(3, 5)]
        F = [(frozenset(rnd.sample(R, rnd.randint(1, 2))), frozenset(rnd.sample(R, 1))) for _ in range(rnd.randint(1, 5))]
        M = model(R, F)
        for X in subsets(R):                                 # the closure against real rows
            for b in R:
                assert holds([[r[c] for c in R] for r in M], [R.index(c) for c in X], [R.index(b)]) == (b in closure(X, F)), (F, X, b)
        parts = [frozenset(rnd.sample(R, rnd.randint(1, len(R)))) for _ in range(2)]
        if parts[0] | parts[1] == frozenset(R):              # for two parts: the common columns must give one side
            C = closure(parts[0] & parts[1], F)
            assert lossless(R, F, parts) == (C >= parts[0] or C >= parts[1])
        G = minimal_covers(F)
        assert G and all(same(F, g) for g in G)
        if form(R, F) == 4:
            assert not violations(R, F, 3)
        if form(R, F) >= 3:
            assert not violations(R, F, 2)
    print("300 random sets of dependencies: closures match real rows, and the table method matches the rule for two parts")
