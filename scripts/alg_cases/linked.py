"""Answers for programming-and-algorithms/linked-lists, worked out from the questions on real lists."""
import re
from itertools import product

import math_cases as mc

PAGE = mc.ALG + "linked-lists/page.tsx"
CONTENT = "src/content/algorithms/linked.tsx"
hops = 0                                                    # every `next` that is read


class Node:
    def __init__(self, value, nxt=None):
        self.value, self.link = value, nxt

    @property
    def next(self):
        global hops
        hops += 1
        return self.link

    @next.setter
    def next(self, v):
        self.link = v


def build(values):
    head = None
    for v in reversed(list(values)):
        head = Node(v, head)
    return head


def read(p, most=60):
    "the values from p on, or None if it never ends"
    out = []
    while p:
        out.append(p.value)
        p = p.link
        if len(out) > most:
            return None
    return out


def fixed(job):
    "is the number of hops the same for a short and a long list? `job` gets the head and the sixth node"
    global hops
    seen = []
    for n in (12, 1200):
        head = build(range(n))
        mid = head
        for _ in range(5):
            mid = mid.link
        hops = 0
        job(head, mid)
        seen.append(hops)
    return seen[0] == seen[1]


def last(head, mid):
    p = head
    while p.next:
        p = p.next
    return p.value


def add_first(head, mid):
    return Node(-1, head)


def add_after(head, p):
    x = Node(-1)
    x.next = p.next
    p.next = x


def drop_next(head, p):
    p.next = p.next.next


def drop_self(head, p):
    n = p.next
    p.value, p.next = n.value, n.next


def after(job):
    "what the list 0..11 reads after a job done at the node holding 5"
    head = build(range(12))
    p = head
    while p.value != 5:
        p = p.link
    job(head, p)
    return read(head)


def halve(head, mid):
    "binary search for the last item, walking to each middle. Counts hops only"
    n, q = 0, head
    while q:
        n, q = n + 1, q.link
    lo, hi, at = 0, n - 1, head
    while lo < hi:
        m, q = (lo + hi + 1) // 2, at
        for _ in range(m - lo):
            q = q.next
        lo, at = m, q


def meet(lead, loop, speed):
    "turns until slow (1) and fast (speed) stand on the same node"
    step = lambda v, k: v + k if v + k < lead else lead + (v + k - lead) % loop
    slow = fast = 0
    for t in range(1, 10_000):
        slow, fast = step(slow, 1), step(fast, speed)
        if slow == fast:
            return t


def follow(nxt, start, turns):
    for _ in range(turns):
        start = nxt[start]
    return start


class Two:
    "a doubly linked node that notes every time one of its fields is assigned"
    writes = []

    def __init__(self, v):
        self.__dict__.update(v=v, next=None, prev=None)

    def __setattr__(self, k, v):
        Two.writes.append(self.v)
        self.__dict__[k] = v


def surgery():
    "delete 3 from 1..5, insert 9 between 4 and 5: fields written, and how many of them in old nodes"
    n = [Two(v) for v in range(1, 6)]
    for a, b in zip(n, n[1:]):
        a.__dict__["next"], b.__dict__["prev"] = b, a
    Two.writes = []
    n[1].next, n[3].prev = n[3], n[1]
    x = Two(9)
    x.prev, x.next, n[3].next, n[4].prev = n[3], n[4], x, x
    fwd, back, p, q = [], [], n[0], n[4]
    while p:
        fwd, p = fwd + [p.v], p.next
    while q:
        back, q = back + [q.v], q.prev
    assert fwd == [1, 2, 4, 9, 5] == back[::-1]
    return [len(Two.writes), sum(v != 9 for v in Two.writes)]


def middle(n, early):
    "where the slow pointer stops, for the loop condition on the page and for the other one"
    p = build(range(1, n + 1))
    slow = fast = p
    while (fast.link and fast.link.link) if early else (fast and fast.link):
        slow, fast = slow.link, fast.link.link
    return slow.value


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {"l-w1": mc.ints(mc.run(w["w1"])), "l-w2": surgery(), "l-w3": mc.ints(mc.run(w["w3"]))}
    g = {int(u): int(next(iter(v))) for u, v in mc.graph(w["gW4"]).items()}
    t = next(t for t in range(1, 99) if follow(g, 0, t) == follow(g, 0, 2 * t))
    at = follow(g, 0, t)
    s = next(s for s in range(99) if follow(g, 0, s) == follow(g, at, s))
    out["l-w4"] = [t, at, follow(g, 0, s)]

    for k in ("a1", "a5", "b4", "c2", "c3"):
        out[f"ll-{k}"] = mc.ints(mc.run(c[f"ll-{k}"]))
    out["ll-a2"] = mc.letters(fixed(add_first), fixed(last), fixed(lambda h, m: h.next), fixed(add_after))
    src = (mc.ROOT / CONTENT).read_text(encoding="utf-8")
    line = re.search(r'id: "ll-a3"[\s\S]*?options: opts\((.*)\),\n', src)[1]
    good = []
    for lines in re.findall(r"<code>(.*?)</code>", line):
        head = build([1, 2, 3, 4])
        exec(lines, {"p": head.link, "x": Node(9)})
        good.append(read(head) == [1, 2, 9, 3, 4])
    assert len(good) == 4
    out["ll-a3"] = mc.letters(*good)
    p, k, steps = build(range(1, 51)), 0, {}
    while p:
        steps[p.value], p, k = k, p.link, k + 1
    out["ll-a4"] = [steps[20], k]
    out["ll-b1"] = mc.pick(mc.run(c["ll-b1"]), "4 3 2 1 5 6", "4 3 2 1", "6 5 4 3 2 1", "1 2 6 5 4 3")
    first = second = build(range(1, 31))
    for _ in range(7):
        first = first.link
    k = 0
    while first:
        first, second, k = first.link, second.link, k + 1
    assert len(read(second)) == 7
    out["ll-b2"] = [k, second.value]

    global hops
    hops, p = 0, build(range(1200))
    for _ in range(499):
        p = p.next
    # an array slot is one reference; a node holds a value and a pointer
    out["ll-b3"] = mc.letters(hops == 499, fixed(halve), fixed(lambda h, m: h.next), 2 < 1)
    whole = list(range(12))
    p = build(whole)
    while p.value != 5:
        p = p.link
    out["ll-b5"] = mc.letters(fixed(add_after) and after(add_after) == whole[:6] + [-1] + whole[6:],
                              fixed(drop_next) and after(drop_next) == [v for v in whole if v != 6],
                              fixed(drop_self) and after(drop_self) == [v for v in whole if v != 5],
                              4 in read(p))                 # is the node before p anywhere ahead of p?
    out["ll-c1"] = [meet(21, 10, 2), meet(21, 10, 3)]
    a = b = l = d = True
    for m in range(1, 6):                                   # every way for m nodes to point at m nodes
        for nxt in product(range(m), repeat=m):
            for s in range(m):
                path = [follow(nxt, s, t) for t in range(m + 1)]
                a &= len(set(path)) < len(path)
                b &= len(set(path)) == m
                d &= len(set(nxt)) < m or s in path[1:]
            l &= any(follow(nxt, v, t) == v for v in range(m) for t in range(1, m + 1))
    out["ll-c4"] = mc.letters(a, b, l, d)

    # claims made in the text
    for lead in range(12):
        for loop in range(1, 9):
            assert meet(lead, loop, 2) == next(k * loop for k in range(1, 99) if k * loop >= lead) <= lead + loop
    assert [middle(n, False) for n in range(1, 12)] == [n // 2 + 1 for n in range(1, 12)]
    assert [middle(7, True), middle(8, True)] == [4, 4]
    return out
