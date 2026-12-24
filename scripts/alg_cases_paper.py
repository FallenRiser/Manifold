"""Shared by the checkers of the two timed papers (scripts/alg_cases/paper1.py and paper2.py): which choice is the right one."""
import contextlib
import io

import math_cases as mc


def only(value, *choices):
    "the letter of the one choice that equals the value"
    hit = [i for i, c in enumerate(choices) if (abs(c - value) < 1e-9 if isinstance(c, float) else c == value)]
    assert len(hit) == 1, (value, choices)
    return mc.letters(*(i == hit[0] for i in range(len(choices))))


def near(value, *choices):
    "the same for choices that are printed rounded to two places"
    return only(True, *(abs(float(c) - float(value)) <= 0.005 for c in choices))


def printed(code):
    s = io.StringIO()
    with contextlib.redirect_stdout(s):
        exec(code, {})
    return s.getvalue().strip()
