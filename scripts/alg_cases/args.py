"""Answers for programming-and-algorithms/arguments-and-errors: the shown code is run and every call in an
option is made."""
import contextlib
import io

import math_cases as mc

CONTENT, PAGE = "src/content/algorithms/arguments.tsx", mc.ALG + "arguments-and-errors/page.tsx"


def raises(src, setup=""):
    space = {}
    exec(setup, space)
    try:
        exec(src, space)
        return ""
    except Exception as e:                                  # noqa: BLE001 — the name is the answer
        return type(e).__name__


def compute():
    c, w = mc.shown(CONTENT), mc.shown(PAGE)
    out = {f"a-w{i}": mc.ints(mc.run(w[f"w{i}"])) for i in range(1, 5)}
    for k in ("a1", "a3", "b1", "b2", "b4", "b5", "c1", "c2", "c4"):
        out[f"ar-{k}"] = mc.ints(mc.run(c[f"ar-{k}"]))
    d = "def f(a, b, c=0): pass"
    out["ar-a2"] = mc.letters(*[raises(s, d) == "TypeError" for s in ("f(1)", "f(1, c=2, b=3)", "f(1, 2, 3, 4)", "f(1, 2, b=3)")])

    def nothing(src):
        space = {}
        exec(src, space)
        with contextlib.redirect_stdout(io.StringIO()):
            return all(space["f"](list(v)) is None for v in ([], [1], [3, 1, 2]))
    out["ar-a4"] = mc.letters(*map(nothing, ("def f(v): v.sort()", "def f(v): return v.append(1)", "def f(v): return sorted(v)", "def f(v): print(v)")))
    e = raises('int("3.5")')
    out["ar-a5"] = mc.letters(False, e == "ValueError", e == "TypeError", False)

    def leaves():
        ran = []

        def f():
            try:
                return 1
            finally:
                ran.append(1)
        f()
        return bool(ran)

    def other():
        ran = []
        try:
            raise KeyError
        except KeyError:
            pass
        else:
            ran.append(1)
        return bool(ran)
    out["ar-b3"] = mc.letters(leaves(), other(), issubclass(KeyError, LookupError) and issubclass(IndexError, LookupError),
                              raises("f()", "def f():\n    try:\n        1 / 0\n    except KeyError:\n        pass") == "ZeroDivisionError")

    def f(a, b=2, *rest, **named):
        return a, b, rest, named
    out["ar-c3"] = mc.letters(f(1) == f(1, 2), f(b=2, a=1) == f(1, 2), f(*[1, 2]) == f(1, 2), f(1, 2, []) == f(1, 2))
    # the table of errors on the page
    for name, src in (("TypeError", '"2" + 2'), ("ValueError", 'int("cat")'), ("IndexError", "[1, 2][5]"), ("KeyError", '{"a": 1}["b"]'),
                      ("ZeroDivisionError", "1 % 0"), ("AttributeError", "(1, 2).append(3)"), ("NameError", "nobody")):
        assert raises(src) == name, name
    return out
