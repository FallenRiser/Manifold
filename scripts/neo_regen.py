"""Re-run every code cell of the asteroid capstone, compare it with the output shown, and build the notebook.

    python scripts/neo_regen.py              # rewrite drifted outputs, then the notebook
    python scripts/neo_regen.py --check      # compare only; fails if a page or the notebook has drifted
    python scripts/neo_regen.py the-plateau  # one page (no notebook)

A page pairs a `codeX` template literal with an `outX` one, and says which preamble the Run button puts in
front (setup={NEO_...}). The preambles are read from src/lib/neoSetup.ts, the same text the browser runs.
Each cell gets a fresh start, so a cell that leans on an earlier one fails here and on the page alike.
"""
import ast
import asyncio
import contextlib
import io
import json
import os
import pathlib
import re
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
PAGES, DATA = ROOT / "src/app/learn/asteroid-hazard-capstone", ROOT / "public/capstone"
BOOK = DATA / "neo-hazard-capstone.ipynb"


def setups():
    s = (ROOT / "src/lib/neoSetup.ts").read_text(encoding="utf-8")
    out = {}
    for name, body in re.findall(r"export const (NEO_\w+) = `(.*?)`;", s, re.S):
        body = re.sub(r"\$\{(NEO_\w+)\}", lambda m: out[m.group(1)], body)
        out[name] = re.sub(r"\$\{asset\([^)]*\)\}", "unused", body)       # only fetched when the file is missing
    return out


def order():
    s = (ROOT / "src/lib/neoCapstoneTrack.ts").read_text(encoding="utf-8")
    return [h.split("/")[-1] if h.count("/") == 3 else "index" for h in re.findall(r'href: "(/learn/asteroid-hazard-capstone[^"]*)"', s)]


SETUPS = setups()


def run(setup, code):
    os.chdir(DATA)
    ns, buf, t0 = {}, io.StringIO(), time.time()
    exec(compile(SETUPS[setup], "<setup>", "exec", ast.PyCF_ALLOW_TOP_LEVEL_AWAIT), ns) if "await" not in SETUPS[setup] else asyncio.run(_start(SETUPS[setup], ns))
    with contextlib.redirect_stdout(buf):
        exec(compile(code, "<cell>", "exec"), ns)
    return buf.getvalue().rstrip("\n"), time.time() - t0


async def _start(text, ns):                                        # the preamble may await, as Pyodide allows
    got = eval(compile(text, "<setup>", "exec", ast.PyCF_ALLOW_TOP_LEVEL_AWAIT), ns)
    if got is not None:
        await got


def cells(slug):
    path = PAGES / "page.tsx" if slug == "index" else PAGES / slug / "page.tsx"
    return path, path.read_bytes().decode("utf-8").replace("\r\n", "\n")


def regen(slug, check, book):
    path, s = cells(slug)
    title = re.search(r'title: "(.*?) — Manifold"', s).group(1)
    drift = 0
    for name in re.findall(r"const code(\w+) = `", s):
        code = re.search(r"const code" + name + r" = `(.*?)`;", s, re.S).group(1)
        setup = re.search(r"<CodeBlock fromScratch=\{code" + name + r"\} setup=\{(\w+)\}", s)
        if "\\" in code or "${" in code or not setup:
            raise SystemExit(f"{slug}: code{name} holds a backslash or ${{, or has no setup")
        pat = re.compile(r"(const out" + name + r" = `)(.*?)(`;)", re.S)
        got, secs = run(setup.group(1), code)
        if any(c in got for c in ("`", "${", "\\")):
            raise SystemExit(f"{slug}: out{name} would break the template literal")
        same = pat.search(s).group(2) == got
        drift += not same
        if not same and not check:
            s = pat.sub(lambda m: m.group(1) + got + m.group(3), s, count=1)
        print(f"  {slug:<22} {name:<8} {'ok' if same else 'DRIFTED' if check else 'updated':<8} {secs:5.1f}s", flush=True)
        book.append((slug, title, setup.group(1), code, got))
    if drift and not check:
        path.write_bytes(s.encode("utf-8"))
    return drift


def notebook(book):
    md = lambda t: {"cell_type": "markdown", "metadata": {}, "source": t.splitlines(True)}
    def py(code, out, n):
        o = [{"output_type": "stream", "name": "stdout", "text": (out + "\n").splitlines(True)}] if out else []
        return {"cell_type": "code", "execution_count": n, "metadata": {}, "outputs": o, "source": code.splitlines(True)}
    base = "import numpy as np\nimport pandas as pd\n\ndf = pd.read_csv(\"neo_v2.csv\")\ndf.shape"
    strip = lambda name, before: SETUPS[name][len(SETUPS[before]):].strip("\n")
    out = [md("# Asteroid hazard, start to finish\n\nEvery cell from the capstone's pages, in order, with what it printed. Put `neo_v2.csv` beside this notebook and run it from the top.\nNeeds pandas, numpy and scikit-learn."), py(base, "", 1)]
    seen, last, n = {"NEO_SETUP"}, None, 1
    for slug, title, setup, code, got in book:
        if slug != last:
            out.append(md(f"## {title}")); last = slug
        for need, before in (("NEO_MODEL_SETUP", "NEO_SETUP"), ("NEO_ROCK_SETUP", "NEO_MODEL_SETUP")):
            if need not in seen and (setup == need or setup == "NEO_ROCK_SETUP"):
                n += 1; seen.add(need)
                out.append(md("The features and the split by asteroid, used from here on." if need == "NEO_MODEL_SETUP" else "One row per asteroid, tested on the same asteroids."))
                out.append(py(strip(need, before), "", n))
        n += 1
        out.append(py(code, got, n))
    nb = {"cells": out, "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}
    for i, c in enumerate(nb["cells"]):
        c["id"] = f"neo-{i:02d}"
    return json.dumps(nb, ensure_ascii=False, indent=1) + "\n"


def main(argv):
    check, only = "--check" in argv, [a for a in argv if not a.startswith("--")]
    book, drift = [], 0
    for slug in only or order():
        drift += regen(slug, check, book)
    if not only:
        text = notebook(book)
        same = BOOK.exists() and BOOK.read_text(encoding="utf-8") == text
        if not check:
            BOOK.write_text(text, encoding="utf-8", newline="\n")
        drift += check and not same
        print(f"  notebook: {len(book)} cells  {'ok' if same else 'DRIFTED' if check else 'written'}")
    print("clean" if not drift else f"{drift} block(s) {'no longer match' if check else 'rewritten'}")
    return 1 if check and drift else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
