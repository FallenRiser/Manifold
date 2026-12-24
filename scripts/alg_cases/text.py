"""Answers for programming-and-algorithms/strings-and-slices: the shown code is run, the table of methods is
checked, and "always" is tried on random strings."""
import random
import re

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/strings.tsx", mc.ALG + "strings-and-slices/page.tsx"


def breaks(line):
    try:
        exec(line, {"s": "data"})
        return False
    except Exception:                                       # noqa: BLE001 — raising is the answer
        return True


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {f"t-w{i}": mc.ints(mc.run(w[f"w{i}"])) for i in (1, 2, 3)}
    cuts = [(i, j) for i in range(11) for j in range(i + 1, 11)]
    out["t-w4"] = [len(cuts), len({("A" * 10)[i:j] for i, j in cuts})]
    # the table of methods on the page says what Python says
    page = (mc.ROOT / PAGE).read_text(encoding="utf-8")
    rows = re.findall(r'^  \["((?:[^"\\]|\\.)*)", "((?:[^"\\]|\\.)*)", ', page, re.M)
    assert len(rows) == 7
    for a, b in rows:
        a, b = a.replace('\\"', '"'), b.replace('\\"', '"')
        assert eval(a) == eval(b), (a, b)
    for k in ("a1", "a3", "a5", "b1", "b2", "b4", "b5", "c1", "c2", "c3"):
        out[f"tx-{k}"] = mc.ints(mc.run(c[f"tx-{k}"]))
    out["tx-a2"] = mc.letters(*map(breaks, ('s[0] = "D"', "s[1:99]", "s[4]", "s.upper()[0]")))
    out["tx-a4"] = mc.letters("Z" < "a", "apple" < "app", "2" < "10", "" < "a")
    rng = random.Random(1)
    many = ["".join(rng.choice("ab c") for _ in range(rng.randint(2, 9))) for _ in range(400)]
    out["tx-b3"] = mc.letters(all(s[::-1][::-1] == s for s in many), all(s[:3] + s[3:] == s for s in many),
                              all(s[-1] == s[len(s) - 1] for s in many), all(s.strip() == s for s in many))
    out["tx-c4"] = mc.letters(*[x + y == y + x for x, y in (("ab", "abab"), ("aa", "a"), ("ab", "ba"), ("", "q"))])
    return out
