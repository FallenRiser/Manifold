"""Answers for programming-and-algorithms/loops-and-comprehensions: the shown code is run, and the lazy versions
are given a list that counts how often it is read."""
import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/loops.tsx", mc.ALG + "loops-and-comprehensions/page.tsx"


class Counted(list):
    looks = 0

    def __iter__(self):
        for x in super().__iter__():
            Counted.looks += 1
            yield x


def looks(src):
    Counted.looks = 0
    eval(src, {"v": Counted([5] + [-1] * 5000)})
    return Counted.looks


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {f"l-w{i}": mc.ints(mc.run(w[f"w{i}"])) for i in range(1, 5)}
    for k in ("a1", "a2", "a4", "b1", "b2", "b3", "b5", "c1", "c2", "c3", "c4"):
        out[f"lo-{k}"] = mc.ints(mc.run(c[f"lo-{k}"]))
    want = [0, 2, 4, 6, 8]
    out["lo-a3"] = mc.letters([x for x in range(10) if x % 2 == 0] == want, [2 * x for x in range(5)] == want,
                              [x * 2 for x in range(10)] == want, list(range(0, 10, 2)) == want)
    make = "g = (x for x in [3, 1, 2])\n"
    says = lambda src: mc.works(make + "assert " + src)
    out["lo-a5"] = mc.letters(says("len(g) == 3"), says("(sum(g), sum(g)) == (6, 0)"), says("g[0] == 3"), says("next(g) == 3"))
    out["lo-b4"] = mc.letters(*[looks(s) < 5 for s in ("any(x > 0 for x in v)", "any([x > 0 for x in v])",
                                                       "max(iter(v)) > 0", "next(x for x in v if x > 0)")])
    # the claims about the prediction and the lab
    assert mc.run("g = (x * x for x in range(4))\nprint(sum(g), sum(g))") == ["14 0"]
    return out
