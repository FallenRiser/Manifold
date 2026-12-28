"""The arithmetic inside worked examples and solutions.

    python scripts/steps_check.py            # every page and problem set
    python scripts/steps_check.py vectors    # files whose path contains this

math_check.py recomputes final answers. This reads every formula on the way there, and wherever both sides of an = or ≈ are plain
numbers, works both out. An ≈, or a rounded decimal, must be right to the last place that's printed. Formulas with letters are
left alone: only a reader can check those. Reports how many it could read, so a silent hole would show."""
import ast
import glob
import math
import os
import re
import sys

import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FORMULA = re.compile(r"(?:\br|String\.raw)`([^`]*)`")
OPEN = {"\\binom": "binom", "\\sqrt": "root", "\\tfrac": "frac", "\\frac": "frac", "\\dfrac": "frac"}
WORDS = {"\\cdot": "*", "\\times": "*", "\\div": "/", "\\pi": "pi", "\\ln": "ln", "\\log": "ln", "\\sin": "sin", "\\cos": "cos", "\\tan": "tan", "\\left": "", "\\right": "",
         "\\big": "", "\\Big": "", "\\bigl": "", "\\bigr": "", "\\bigg": "", "\\,": "", "\\;": "", "\\!": "", "\\:": "", "\\quad": "", "\\displaystyle": "", "\\exp": "exp"}
FUN = {"ln": math.log, "lg": math.log10, "sin": math.sin, "cos": math.cos, "tan": math.tan, "exp": math.exp, "root": lambda a, n=2: math.copysign(abs(a) ** (1 / n), a) if n % 2 else a ** (1 / n),
       "frac": lambda a, b: a / b, "binom": lambda n, k: math.comb(round(n), round(k)), "fact": lambda n: math.factorial(round(n)), "pi": math.pi, "e": math.e, "abs": abs, "vec": lambda *v: Arr(v), "det": lambda m: round(float(np.linalg.det(np.array(m, float))), 9),
       "mat": lambda m: Arr(m) if len(m[0]) > 1 else Arr([r[0] for r in m])}


# contradictions that a page shows because they're false, and lines read by hand: "8" with "million" behind the formula, a
# prior called \\pi, a last digit carried from more places than are printed
FALSE_ON_PURPOSE = {("(20, 22, 19, 23)", "(21, 21, 21, 21)"), (r"\begin{vmatrix}0¦0¦2‖0¦3¦0‖4¦0¦0\end{vmatrix}", "24"), (r"\begin{vmatrix}2¦4‖6¦8\end{vmatrix}", r"2\begin{vmatrix}1¦2‖3¦4\end{vmatrix}"),
                    (r"\tfrac{\ln 20}{\ln 3}", r"\ln\tfrac{20}{3}"), ("0", "4"), ("0", "5"), ("0", "-9"), ("0", "2"), ("0", "3"), ("5", "7"), ("625", "337"), (r"\tfrac12", "1"), ("1", "1 - 1"),
                    ("200^3", "8"), (r"\tfrac{5000 \cdot 4999}2", "12.5"), ("12/800", "1.5"), (r"\tfrac49", "4"), (r"0.3\pi", r"0.2(1 - \pi)"), (r"\pi", "0.4"), (r"6\pi", r"2 + 2\pi"),
                    (r"0.25^{10}", "10^{-6}"), ("2^{10}", "1000"), (r"\log 10^{-3}", "-6.9"), ("50 / 1.565", "32.0"), ("3.28^2", "10.75"), (r"0.0059 \times 3966", r"\sqrt{3966 \times 0.83485 \times 0.16515}"),
                    (r"0.0056/(0.0050/\sqrt5)", "2.49"), (r"1.96^2 \times 0.118/0.01^2", "4{,}500"), ("0.0200/0.00762", "2.63"), (r"29^2\left(\frac{2}{29} + \frac{22.6}{30}\right)", "58 + 633.6"),
                    (r"2 \times 0.0179", "0.0357."), (r"(0.9 - 0.97)/\sqrt{0.97 \times 0.03/50}", "-0.07/0.0241"), (r"\frac{50}{0.387}", "129."), ("500/4.485", "111"),
                    (r"\sqrt{\ln 2000/\ln 20}", r"\sqrt{7.6/3.0}"), (r"\frac{0.840 - 0.810}{0.0354\sqrt{1/12 + 1/12}}", r"\frac{0.030}{0.01443}"),
                    (r"\frac{0.1015 + 256 \times 0.0104 + 242 \times 0.0476}{257 \times 243}", r"\frac{14.31}{62{,}451}"), (r"4\sqrt{\frac{0.785 \cdot 0.215}{10{,}000}}", r"4 \cdot 0.0041")}


class Arr:
    "a vector or a matrix: * is the matrix product, and = compares every entry"
    def __init__(self, v):
        self.v = np.asarray(v, float)

    def __add__(self, o):
        return Arr(self.v + same(self, o))

    def __sub__(self, o):
        return Arr(self.v - same(self, o))

    def __mul__(self, o):
        if isinstance(o, Arr):
            if self.v.ndim == o.v.ndim == 1 or self.v.shape[-1] != o.v.shape[0]:
                raise TypeError
            return Arr(self.v @ o.v)
        return Arr(self.v * o)

    __rmul__ = lambda self, k: Arr(self.v * k)
    __neg__ = lambda self: Arr(-self.v)
    __truediv__ = lambda self, k: Arr(self.v / k)


def same(a, b):
    if not isinstance(b, Arr) or a.v.shape != b.v.shape:
        raise TypeError
    return b.v


class No(Exception):
    "not plain arithmetic"


def group(t, i):
    "the {...} or single sign at i, and where it ends"
    while i < len(t) and t[i] == " ":
        i += 1
    if i >= len(t):
        raise No
    if t[i] != "{":
        m = re.match(r"\\[a-zA-Z]+|.", t[i:])
        return m[0], i + len(m[0])
    d = 0
    for j in range(i, len(t)):
        d += (t[j] == "{") - (t[j] == "}")
        if d == 0:
            return t[i + 1:j], j + 1
    raise No


def python(t):
    "a LaTeX expression as Python, or No"
    out, i = "", 0
    while i < len(t):
        c = t[i]
        if c == "\\":
            m = re.match(r"\\([a-zA-Z]+|.)", t[i:])
            if not m:
                raise No
            w = m[0]
            i += len(w)
            if w == "\\begin":
                m = re.match(r"\{([pv])matrix\}(.*?)\\end\{\1matrix\}", t[i:])
                if not m:
                    raise No
                rows = "],[".join(",".join(python(v.strip()) for v in row.split("¦")) for row in m[2].split("‖"))
                out += ("mat" if m[1] == "p" else "det") + f"([[{rows}]])"
                i += len(m[0])
            elif w in OPEN:
                n = ""
                if w == "\\sqrt" and i < len(t) and t[i] == "[":
                    j = t.index("]", i)
                    n, i = "," + python(t[i + 1:j]), j + 1
                a, i = group(t, i)
                if w == "\\sqrt":
                    out += f"root({python(a)}{n})"
                else:
                    b, i = group(t, i)
                    out += f"{OPEN[w]}({python(a)},{python(b)})"
            elif w in ("\\ln", "\\log", "\\sin", "\\cos", "\\tan"):
                if i < len(t) and t[i] in "_^":
                    raise No
                rest = t[i:].lstrip()
                if rest.startswith(("(", "\\left(")):
                    out += WORDS[w]
                else:                                            # ln 2, sin 0.5, ln\tfrac12: takes the next number only
                    m = re.match(r"\d+(\.\d+)?|\\t?d?frac", rest)
                    if not m:
                        raise No
                    i = len(t) - len(rest)
                    if m[0][0] == "\\":
                        i += len(m[0])
                        a, i = group(t, i)
                        b, i = group(t, i)
                        out += f"{WORDS[w]}(frac({python(a)},{python(b)}))"
                    else:
                        i += len(m[0])
                        out += f"{WORDS[w]}({m[0]})"
            elif w in WORDS:
                out += WORDS[w]
            else:
                raise No
        elif c == "^":
            a, i = group(t, i + 1)
            out += f"**({python(a)})"
        elif c == "{":
            a, i = group(t, i)
            out += f"({python(a)})"
        elif c == "(" and "," in t[i:]:                          # (4, 7, 5) is a vector, (4 + 7) a bracket
            d = 0
            for j in range(i, len(t)):
                d += (t[j] == "(") - (t[j] == ")")
                if d == 0:
                    break
            parts, last, depth = [], i + 1, 0
            for q in range(i + 1, j):
                depth += (t[q] in "({") - (t[q] in ")}")
                if t[q] == "," and depth == 0:
                    parts.append(t[last:q])
                    last = q + 1
            if not parts or d:
                out += c
                i += 1
                continue
            out += "vec(" + ",".join(python(v.replace("\\ ", " ").strip()) for v in [*parts, t[last:j]]) + ")"
            i = j + 1
        elif c in "0123456789.+-*/() ":
            out += c
            i += 1
        elif c == "e" and not out[-1:].isalpha() and not re.match(r"e[a-z]", t[i:]):
            out += "e"
            i += 1
        elif c == "!":
            m = re.search(r"(\d+|\([^()]*\))\s*$", out)
            if not m:
                raise No
            out = out[:m.start()] + f"fact({m[1]})"
            i += 1
        else:
            raise No
    return out


def product(p):
    "2(3) and 2 root(3) are products"
    p = re.sub(r"(?<=[\d)])\s*(?=\()|(?<=[\d)])\s*(?=(?:frac|root|binom|fact|ln|lg|sin|cos|tan|exp|pi|e|vec|mat|det)\b)|(?<=\))\s*(?=\d)|(?<=\bpi)\s*(?=[\d(])|(?<=\be)\s*(?=\()", "*", p)
    return p


def value(t):
    t = re.sub(r"(\d)\\,(?=\d{3}(?!\d))|(\d)\{,\}(?=\d{3})", lambda m: m[1] or m[2], t.strip().strip(".,;").strip())
    if not re.search(r"\d|\\pi|e", t):
        raise No
    p = product(python(t)).strip()
    if re.search(r"\d\s+\d", p) or not p:
        raise No
    try:
        tree = ast.parse(p, mode="eval")
    except SyntaxError:
        raise No from None
    if any(isinstance(n, ast.Name) and n.id not in FUN for n in ast.walk(tree)):
        raise No
    try:
        v = eval(compile(tree, "", "eval"), {"__builtins__": {}}, FUN)      # noqa: S307 — only numbers and the functions above
    except (ZeroDivisionError, ValueError, OverflowError, TypeError):
        raise No from None
    if isinstance(v, (complex, tuple)) or callable(v):
        raise No
    return v if isinstance(v, Arr) else float(v)


def decimals(t):
    "places of a side that's only a printed decimal"
    m = re.fullmatch(r"-?\d+(?:\\,\d{3}|\{,\}\d{3})*(?:\.(\d+))?", t.strip().strip(".,;").strip())
    return None if not m else len(m[1] or "")


def split(tex):
    "the separate equations of a formula, each as its sides and the signs between them"
    tex = re.sub(r"\\begin\{([pv])matrix\}.*?\\end\{\1matrix\}", lambda m: m[0].replace("\\\\", "‖").replace("&", "¦"), tex)
    tex = re.sub(r"\\begin\{(aligned|gathered|cases|array)\}(\{[^}]*\})?|\\end\{(aligned|gathered|cases|array)\}|\\underbrace|\\qquad|\\\\|\\(?:Long)?[Rr]ightarrow|\\iff|\\to\b|\\quad\s*\(\d\)", "\n", re.sub(r"\\(text|operatorname|mathrm|dots|ldots|cdots)\b(\{[^}]*\})?", "§", tex)).replace("&", " ")
    for line in re.sub(r"^\s*\\quad\s*|\s*\\quad\s*$", "", tex, flags=re.M).split("\n"):
        for eq in re.split(r",\s*(?:\\quad|\\;|\\ )|,\\ |;", line):
            parts = re.split(r"(=|\\approx)", eq)
            if len(parts) >= 3:
                yield [p.strip() for p in parts[::2]], parts[1::2]


def check(tex):
    read, wrong, last = 0, [], None
    for sides, signs in split(tex):
        vals = []
        for s in sides:
            try:
                vals.append(value(s))
            except (No, ValueError, IndexError, RecursionError, SyntaxError):
                vals.append(None)
        for i, sign in enumerate(signs):
            a, b = vals[i], vals[i + 1]
            if a is None or b is None:
                continue
            read += 1
            if (sides[i].strip(), sides[i + 1].strip(" .,")) in FALSE_ON_PURPOSE:
                continue
            if isinstance(a, Arr) or isinstance(b, Arr):
                if not (isinstance(a, Arr) and isinstance(b, Arr) and a.v.shape == b.v.shape and np.allclose(a.v, b.v, atol=6e-3 if "." in sides[i] + sides[i + 1] else 1e-9)):
                    wrong.append(f"{sides[i]} {sign} {sides[i + 1]}".replace("‖", "; ").replace("¦", ", "))
                continue
            tol = 1e-9 * max(1, abs(a), abs(b))
            if any(s[:1] in "+*" or s.startswith(("\\times", "\\cdot")) for s in (sides[i], sides[i + 1])) or (sides[i], sides[i + 1]) in FALSE_ON_PURPOSE:
                continue                                          # the rest of a line that was broken, or a contradiction the text is about
            for s in (sides[i], sides[i + 1]):
                m = re.fullmatch(r"-?\d+(?:\.(\d+))?\s*\\(?:times|cdot)\s*10\^\{?(-?\d+)\}?", s.strip(" .,"))
                if m:
                    tol = max(tol, 0.5001 * 10.0 ** (int(m[2]) - len(m[1] or "")))
                d = decimals(s)
                if d is not None and (d > 0 or sign != "="):
                    tol = max(tol, 0.5001 * 10 ** -d)
            # a rounded number may have been carried on: 4.5 · 0.0498 = 0.2240
            inner = [len(m) for s in (sides[i], sides[i + 1]) if decimals(s) is None for m in re.findall(r"\d\.(\d+)", s)]
            if inner and max(inner) >= 2:
                tol = max(tol, 6e-4 * abs(a) + (0.0011 if max(inner) >= 3 else 0) * min(1, abs(a)))
            if abs(a - b) > tol:
                wrong.append(f"{sides[i]} {sign} {sides[i + 1]}      {a:.6g} against {b:.6g}")
    return read, wrong


def main(argv):
    files = sorted(set(glob.glob(os.path.join(ROOT, "src/app/learn/**/page.tsx"), recursive=True) + glob.glob(os.path.join(ROOT, "src/content/**/*.tsx"), recursive=True)))
    total = bad = 0
    for f in files:
        name = os.path.relpath(f, ROOT).replace("\\", "/")
        if argv and not any(a in name for a in argv):
            continue
        src = open(f, encoding="utf-8").read()
        for m in FORMULA.finditer(src):
            n, wrong = check(m[1])
            total += n
            for w in wrong:
                bad += 1
                print(f"{name}:{src.count(chr(10), 0, m.start()) + 1}  {w}")
    print(f"{'clean' if not bad else f'{bad} wrong'}: worked out {total} equalities between numbers")
    return bool(bad)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    raise SystemExit(main(sys.argv[1:]))
