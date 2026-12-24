"""Answers for programming-and-algorithms/stacks, worked out from the questions."""
import ast
import re
from itertools import permutations

import math_cases as mc

PAGE = mc.ALG + "stacks/page.tsx"
CONTENT = "src/content/algorithms/stacks.tsx"


def choices(pid):
    "the four options of a problem, as plain text"
    t = (mc.ROOT / CONTENT).read_text(encoding="utf-8")
    line = re.search(r'id: "' + pid + r'"[\s\S]*?options: opts\((.*)\),\n', t)[1]
    got = re.findall(r'<code>(?:\{"(.*?)"\}|(.*?))</code>|"([^"]+)"', line)
    return [a or b or c for a, b, c in got]


def leaves(order):
    "act it out with a real siding: the largest number inside, or None when the order cannot be made"
    pile, todo, most = [], list(range(1, len(order) + 1)), 0
    for want in order:
        while want not in pile:
            pile.append(todo.pop(0))
            most = max(most, len(pile))
        if pile.pop() != want:
            return None
    return most


def every_order(n):
    "all output orders, by trying push and pop at every moment"
    out = set()

    def go(nxt, pile, gone):
        if len(gone) == n:
            out.add(gone)
        if nxt <= n:
            go(nxt + 1, pile + (nxt,), gone)
        if pile:
            go(nxt, pile[:-1], gone + (pile[-1],))
    go(1, (), ())
    return out


def value(text):
    "a postfix expression turned back into a bracketed one, and then given to Python"
    pile = []
    for t in text.split():
        if t in "+-*/":
            b = pile.pop()
            pile.append(f"({pile.pop()} {t} {b})")
        else:
            pile.append(t)
    assert len(pile) == 1
    return int(eval(pile[0]))


def to_postfix(text):
    "from Python's own parse tree, so precedence is Python's"
    sign = {ast.Add: "+", ast.Sub: "-", ast.Mult: "*", ast.Div: "/"}

    def go(n):
        if isinstance(n, ast.BinOp):
            return go(n.left) + go(n.right) + [sign[type(n.op)]]
        return [n.id if isinstance(n, ast.Name) else str(n.value)]
    return " ".join(go(ast.parse(text, mode="eval").body))


def shunt(text):
    "the operator-stack method: its output, and the tallest the stack gets"
    power, ops, out, most = {"+": 1, "-": 1, "*": 2, "/": 2}, [], [], 0
    for t in re.findall(r"\w+|[-+*/()]", text):
        if t == "(":
            ops.append(t)
        elif t == ")":
            while ops[-1] != "(":
                out.append(ops.pop())
            ops.pop()
        elif t in power:
            while ops and ops[-1] != "(" and power[ops[-1]] >= power[t]:
                out.append(ops.pop())
            ops.append(t)
        else:
            out.append(t)
        most = max(most, len(ops))
    return " ".join(out + ops[::-1]), most


def balanced(s):
    "by crossing out neighbouring pairs, not with a stack"
    while any(p in s for p in ("()", "[]", "{}")):
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return not s


class Counted(list):
    "a list that counts how many of its items are read or moved"
    seen = 0

    def __getitem__(self, i):
        self.seen += 1
        return super().__getitem__(i)

    def __iter__(self):
        for i in range(len(self)):
            yield self[i]

    def pop(self, i=-1):
        self.seen += 1 if i == -1 else len(self) - i
        return super().pop(i)


def fixed(job):
    cost = []
    for n in (10, 1000):
        s = Counted(range(n))
        job(s)
        cost.append(s.seen)
    return cost[0] == cost[1]


def heights():
    "postfix expressions over one symbol with n operators, as strings of +1 and -1: peak heights"
    def go(numbers, ops, h, peak):
        if not numbers and not ops:
            return {peak}
        out = set()
        if numbers:
            out |= go(numbers - 1, ops, h + 1, max(peak, h + 1))
        if ops and h >= 2:
            out |= go(numbers, ops - 1, h - 1, peak)
        return out
    from functools import lru_cache
    go = lru_cache(None)(go)
    n = next(k for k in range(1, 25) if k + (k + 1) == 25)      # each operator turns two values into one
    peaks = go(n + 1, n, 0, 0)
    return [n, max(peaks), min(peaks)]


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    row = lambda s: tuple(int(v) for v in re.findall(r"\d+", s))
    out = {}
    orders = [row(s) for s in w["w1"].split(",")]
    five = every_order(5)
    out["s-w1"] = [sum(o in five for o in orders), leaves(orders[0])]
    out["s-w2"] = [value(w["w2"])]
    out["s-w3"] = mc.ints(mc.run(w["w3"]))
    post, most = shunt(w["w4"])
    assert post == to_postfix(w["w4"]) == "2 3 7 4 - * + 6 2 / -"
    out["s-w4"] = [value(post), most]

    for k in ("a1", "b3", "b5", "c3"):
        out[f"st-{k}"] = mc.ints(mc.run(c[f"st-{k}"]))
    out["st-a2"] = [value(c["stA2"])]
    out["st-a3"] = mc.letters(fixed(lambda s: s[-1]), fixed(lambda s: s.pop()), fixed(lambda s: max(s)), fixed(lambda s: len(s) == 0))
    out["st-a4"] = mc.letters(*map(balanced, choices("st-a4")))
    s = c["stA5"]
    out["st-a5"] = [max(sum(1 if ch in "([{" else -1 for ch in s[:i]) for i in range(len(s) + 1))]
    four = every_order(4)
    out["st-b1"] = mc.letters(*[row(o) in four for o in choices("st-b1")])
    out["st-b2"] = mc.letters(*[o == to_postfix(c["stB2"]) for o in choices("st-b2")])
    v = row(c["stB4"])
    bigger = [next((j for j in range(i + 1, len(v)) if v[j] > v[i]), len(v)) for i in range(len(v))]
    out["st-b4"] = [bigger.count(len(v)), max(sum(j <= t < bigger[j] for j in range(len(v))) for t in range(len(v)))]
    out["st-c1"] = [sum(o[0] == 3 for o in five)]
    out["st-c2"] = heights()
    seven = [o for o in every_order(10) if o[0] == 7]
    at = lambda o, x: o.index(x)
    out["st-c4"] = mc.letters(all(at(o, 3) > at(o, 5) for o in seven), all(o[-1] == 1 for o in seven),
                              all(at(o, 2) >= 5 for o in seven), all(at(o, 8) > at(o, 6) for o in seven))

    # claims made in the text: the pattern is exactly what fails, 14 of 24, and the lab's two impossible orders
    def pattern(o):
        n = range(len(o))
        return any(o[j] < o[k] < o[i] for i in n for j in n if i < j for k in n if j < k)
    for n in (3, 4, 5, 6):
        assert {p for p in permutations(range(1, n + 1)) if not pattern(p)} == every_order(n)
    assert [len(every_order(n)) for n in range(1, 6)] == [1, 2, 5, 14, 42]
    assert [sum(o[0] == k for o in five) for k in range(1, 6)] == [14, 14, 9, 4, 1]
    assert (7, 8, 6, 5, 4, 3, 2, 1, 9, 10) in seven and set(permutations((1, 2, 3))) - every_order(3) == {(3, 1, 2)}
    assert [o in four for o in ((2, 1, 4, 3), (3, 1, 4, 2), (3, 4, 2, 1), (2, 4, 1, 3), (4, 3, 2, 1))] == [True, False, True, False, True]
    return out
