"""Answers for math-foundations/vectors. A set is called a subspace here if thousands of random combinations of its members, drawn
exactly from its own equations, stay inside. Each set that fails must show an escape."""
import random

import sympy as sp

import math_cases as mc

x, y, z, k, a, b, c, d, t = sp.symbols("x y z k a b c d t", real=True)
R, M = sp.Rational, sp.Matrix
rnd = random.Random(5)
num = lambda: R(rnd.randint(-9, 9), rnd.randint(1, 3))


def closed(member, inside, tries=400):
    "no escape by sums or multiples, and 0 is a member"
    zero = [0 * v for v in member()]
    if not inside(zero):
        return False
    for _ in range(tries):
        u, v, s = member(), member(), num()
        if not inside([p + q for p, q in zip(u, v)]) or not inside([s * p for p in u]):
            return False
    return True


def solve(eqs, *un):
    s = sp.solve(eqs, un, dict=True)
    assert len(s) == 1
    return [s[0][u] for u in un]


def coin(*choices):
    return rnd.choice(choices)()


def compute():
    out = {}
    ab = lambda u, v, w: solve([a * p + b * q_ - r_ for p, q_, r_ in zip(u, v, w)], a, b)
    s = sp.solve([a + 2 * b - 1, a - b - 4, 2 * a + b - k], [a, b, k])
    out["s-w1"] = [*ab((1, 1, 2), (2, -1, 1), (7, 1, 8)), s[k]]
    m4 = lambda: [num() for _ in range(4)]                   # entries a11 a12 a21 a22
    det = lambda v: v[0] * v[3] - v[1] * v[2]
    sets = [(lambda: (lambda p, q_, r_: [p, q_, q_, r_])(num(), num(), num()), lambda v: v[1] == v[2]),
            (lambda: (lambda p, q_, s_: [p, q_, s_ * p, s_ * q_])(num(), num(), num()), lambda v: det(v) == 0),
            (lambda: (lambda p, q_, r_: [p, q_, r_, -p])(num(), num(), num()), lambda v: v[0] + v[3] == 0),
            (lambda: next(v for v in iter(m4, None) if det(v) != 0), lambda v: det(v) != 0),
            (lambda: [abs(v) for v in m4()], lambda v: min(v) >= 0),
            (lambda: [num(), 0, 0, num()], lambda v: v[1] == v[2] == 0)]
    out["s-w2"] = [sp.Integer(sum(closed(*s_) for s_ in sets))]
    out["s-w3"] = solve([2 * p[0] + b * p[1] + c * p[2] - d for p in ((1, 1, 0), (2, 0, 1), (0, 1, 2))], b, c, d)
    out["s-w4"] = solve([3 + y + z, 3 - y + 2 * z], y, z)

    out["vs-a1"] = list(2 * M([1, -3]) + 3 * M([2, 1]))
    out["vs-a2"] = mc.letters(closed(lambda: (lambda p: [p, 3 * p])(num()), lambda v: v[1] == 3 * v[0]), closed(lambda: (lambda p: [p, 3 * p + 1])(num()), lambda v: v[1] == 3 * v[0] + 1),
                              closed(lambda: [R(0), R(0)], lambda v: v == [0, 0]), closed(lambda: coin(lambda: [num(), 0], lambda: [0, num()]), lambda v: v[0] * v[1] == 0))
    out["vs-a3"] = ab((1, 2), (3, 0), (5, 4))
    out["vs-a4"] = [M([2, -1, 4]).dot(M([1, 2, 3]))]
    S = M([[1, 0], [0, 1], [0, 0]])
    reach = lambda A, v: A.rank() == A.row_join(M(v)).rank()
    out["vs-a5"] = mc.letters(reach(S, [3, -2, 0]), reach(S, [0, 0, 1]), reach(S, [0, 0, 0]), all(reach(S, [num(), num(), 0]) and not reach(S, [num(), num(), 1]) for _ in range(20)))

    span3 = lambda u, v, w: M([u, v, w]).det()               # 0 exactly when w lies in the plane of u and v
    out["vs-b1"] = sp.solve(span3((1, 1, 0), (0, 1, 1), (2, k, 1)), k)
    p = lambda v, at: v[0] + v[1] * at + v[2] * at ** 2
    out["vs-b2"] = mc.letters(closed(lambda: (lambda q_, r_: [-2 * q_ - 4 * r_, q_, r_])(num(), num()), lambda v: p(v, 2) == 0), closed(lambda: [R(1), num(), num()], lambda v: v[0] == 1),
                              closed(lambda: (lambda p_, r_: [p_, -2 * r_, r_])(num(), num()), lambda v: v[1] + 2 * v[2] == 0), closed(lambda: [sp.Integer(rnd.randint(-9, 9)) for _ in range(3)], lambda v: all(w.is_integer for w in v)))
    B = M([[1, 2], [3, 4]])
    mat = lambda v: M(2, 2, v)
    nil = lambda: (lambda p_, q_: [p_ * q_, -p_ ** 2, q_ ** 2, -p_ * q_])(num(), num())        # every such matrix has square 0
    comm = lambda: list(num() * sp.eye(2) + num() * B)
    one = mat(comm())
    assert mat(nil()) ** 2 == sp.zeros(2) and one * B == B * one
    out["vs-b3"] = mc.letters(closed(*sets[2]), closed(nil, lambda v: mat(v) ** 2 == sp.zeros(2)), closed(comm, lambda v: mat(v) * B == B * mat(v)), closed(*sets[1]))
    good = []
    for t_ in range(-6, 7):
        f = lambda v: v[0] + v[1] == t_ ** 2 - 4 and v[2] == (t_ - 2) * v[1] ** 2
        if closed(lambda: (lambda q_: [t_ ** 2 - 4 - q_, q_, (t_ - 2) * q_ ** 2])(num()), f):
            good.append(sp.Integer(t_))
    out["vs-b4"] = good
    out["vs-b5"] = solve([x + 2 * y - 3, 2 * x + y + 3], x, y)
    out["vs-b6"] = [solve([1 + c], c)[0], *sp.solve(span3((1, 0, 1), (0, 1, 1), (2, 3, k)), k)]
    # two different lines, and a line inside a plane, in space
    U, V = M([1, 2, 0]), M([0, 1, 1])
    onU, onV = (lambda w: M.hstack(U, M(w)).rank() < 2), (lambda w: M.hstack(V, M(w)).rank() < 2)
    out["vs-b7"] = mc.letters(True, closed(lambda: list(num() * rnd.choice([U, V])), lambda w: onU(w) or onV(w)), closed(lambda: list(num() * U + num() * V), lambda w: M.hstack(U, V, M(w)).rank() == 2),
                              closed(lambda: list(U + num() * V + M([0, 0, 1])), lambda w: not onU(w)))
    assert closed(lambda: list(num() * V), onV)              # the plane of U and V meets the line of V in a line
    s = sp.solve((1 + 2 * t) + (2 - 2 * t) + 4 * t - 9, t)[0]
    out["vs-b8"] = [1 + 2 * s, 2 - 2 * s, 4 * s]

    e = (x + y - 2 * z) ** 2 + (y - z) ** 2
    s = sp.solve([sp.diff(e.subs(z, 1), v) for v in (x, y)], [x, y])                          # its smallest value, which is 0
    assert e.subs(z, 1).subs(s) == 0
    out["vs-c1"] = [s[x], s[y]]
    m9 = lambda: [num() for _ in range(9)]
    rows = lambda v: [sum(v[3 * i:3 * i + 3]) for i in range(3)]
    cols = lambda v: [sum(v[i::3]) for i in range(3)]

    def fixed(target):
        v = m9()
        for i in range(3):
            v[3 * i + 2] += target - rows(v)[i]
        return v

    def magic():
        f = sum((num() * M(3, 3, lambda i, j: int(p_[i] == j)) for p_ in ([0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0])), sp.zeros(3))
        return list(f)
    same = lambda v: len(set(v)) == 1
    out["vs-c2"] = mc.letters(closed(lambda: fixed(0), lambda v: not any(rows(v)), 60), closed(lambda: fixed(num()), lambda v: same(rows(v)), 60), closed(lambda: fixed(1), lambda v: rows(v) == [1, 1, 1], 60),
                              closed(magic, lambda v: same(rows(v) + cols(v)), 60))
    A = M([[1, 1, 0], [0, 1, 1], [1, 0, 1]])
    out["vs-c3"] = list((A.inv() * M([[1, 2, 3], [3, 2, 1], [2, 2, 2]])).row(0))
    p1, p2 = [M(solve([x + y + z - 1, 2 * x - y + z - 3, z - v], x, y, z)) for v in (0, 1)]
    out["vs-c4"] = solve([p1[0] + b * p1[1] + c * p1[2], p2[0] + b * p2[1] + c * p2[2]], b, c)
    return out
