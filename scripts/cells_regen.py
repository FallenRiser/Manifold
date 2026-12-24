"""Re-run the code cells on a page and compare them with the output the page shows.

For pages outside the statistical inference track, which has its own (inference_regen.py). A page pairs
a `codeX` template literal with an `outX` one. Each cell runs in a fresh namespace after the setup its
<CodeBlock> names, read from src/lib/runtimeSetup.ts, exactly as the Run button does it.

    python scripts/cells_regen.py           # rewrite any block that has drifted
    python scripts/cells_regen.py --check   # compare only, exit 1 on a difference
    python scripts/cells_regen.py heaps     # only the page whose address ends in this
"""
import contextlib
import io
import os
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
LEARN = ROOT / "src" / "app" / "learn"
PAGES = [
    "math-foundations/counting",
    "math-foundations/shares-and-overlaps",
    "math-foundations/events-and-conditioning",
    "math-foundations/bayes",
    "math-foundations/random-variables",
    "math-foundations/expectation-and-variance",
    "math-foundations/binomial",
    "math-foundations/poisson",
    "math-foundations/integrals",
    "math-foundations/densities",
    "math-foundations/uniform-and-exponential",
    "math-foundations/joint-distributions",
    "math-foundations/conditional-expectation",
    "math-foundations/independence",
    "math-foundations/lln-and-clt",
    "math-foundations/functions-and-growth",
    "math-foundations/limits",
    "math-foundations/continuity-and-differentiability",
    "math-foundations/taylor-series",
    "math-foundations/maxima-and-minima",
    "math-foundations/optimising-on-an-interval",
    "databases",
    "databases/from-diagram-to-tables",
    "databases/keys-and-null",
    "databases/relational-algebra",
    "databases/sets-and-division",
    "databases/tuple-calculus",
    "databases/sql-one-table",
    "databases/joins-and-groups",
    "databases/nested-queries",
    "math-foundations/vectors",
    "math-foundations/basis-and-dimension",
    "math-foundations/matrix-multiplication",
    "math-foundations/gaussian-elimination",
    "math-foundations/rank-and-systems",
    "math-foundations/lu-decomposition",
    "math-foundations/determinants",
    "math-foundations/four-subspaces",
    "math-foundations/eigenvectors",
    "math-foundations/diagonalisation",
    "math-foundations/orthogonal-matrices",
    "math-foundations/projections",
    "math-foundations/spd-matrices",
    "math-foundations/partitioned-matrices",
    "databases/functional-dependencies",
    "databases/finding-keys",
    "databases/normal-forms",
    "databases/splitting-tables",
    "databases/file-organisation",
    "databases/indexes",
    "databases/b-plus-trees",
    "programming-and-algorithms",
    "programming-and-algorithms/lists-sets-and-dictionaries",
    "programming-and-algorithms/scope-and-closures",
    "programming-and-algorithms/reading-recursion",
    "programming-and-algorithms/growth-rates-and-recurrences",
    "programming-and-algorithms/operators-and-truth",
    "programming-and-algorithms/strings-and-slices",
    "programming-and-algorithms/loops-and-comprehensions",
    "programming-and-algorithms/arguments-and-errors",
    "programming-and-algorithms/classes-and-objects",
    "programming-and-algorithms/euler-trails",
    "programming-and-algorithms/bridges-and-strong-pieces",
    "programming-and-algorithms/all-pairs-shortest-paths",
    "programming-and-algorithms/stacks",
    "programming-and-algorithms/queues-and-deques",
    "programming-and-algorithms/linked-lists",
    "programming-and-algorithms/binary-trees",
    "programming-and-algorithms/tree-traversals",
    "programming-and-algorithms/binary-search-trees",
    "programming-and-algorithms/heaps",
    "programming-and-algorithms/hash-tables",
    "programming-and-algorithms/linear-and-binary-search",
    "programming-and-algorithms/simple-sorts",
    "programming-and-algorithms/merge-sort",
    "programming-and-algorithms/quicksort",
    "programming-and-algorithms/graphs-and-paths",
    "programming-and-algorithms/breadth-first-search",
    "programming-and-algorithms/depth-first-search",
    "programming-and-algorithms/topological-order",
    "programming-and-algorithms/shortest-paths-with-weights",
]

SETUPS = dict(re.findall(r"export const (\w+_SETUP) = `([^`]*)`", (ROOT / "src/lib/runtimeSetup.ts").read_text(encoding="utf-8")))
for _k, _v in SETUPS.items():                               # a setup may start with another one, written ${NAME}
    SETUPS[_k] = re.sub(r"\$\{(\w+_SETUP)\}", lambda m: SETUPS[m[1]], _v)
un = lambda s: s.replace("\\`", "`").replace("\\$", "$").replace("\\\\", "\\")
esc = lambda s: s.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")


def run(src):
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(compile(src, "<cell>", "exec"), {"__name__": "__main__"})
    return buf.getvalue().rstrip("\n")


def main():
    check, bad, n = "--check" in sys.argv, 0, 0
    only = [a for a in sys.argv[1:] if not a.startswith("-")]
    for slug in PAGES:
        if only and slug.split("/")[-1] not in only:
            continue
        path = LEARN / slug / "page.tsx"
        t = path.read_text(encoding="utf-8")
        blocks = dict(re.findall(r"const (code\w+|out\w+) = `([^`]*)`", t))
        for name, src in [(k, v) for k, v in blocks.items() if k.startswith("code")]:
            out = "out" + name[4:]
            if out not in blocks:
                print(f"  {slug}: {name} has no {out}")
                bad += 1
                continue
            setup = re.search(r"<CodeBlock setup=\{(\w+)\}[^>]*\{" + name + r"\}", t)
            got = run((SETUPS[setup[1]] if setup else "") + "\n" + un(src))
            n += 1
            if got != un(blocks[out]):
                bad += 1
                print(f"  {slug}: {out} {'differs' if check else 'rewritten'}\n{got}\n")
                t = t.replace(f"const {out} = `{blocks[out]}`", f"const {out} = `{esc(got)}`")
        if not check and t != path.read_text(encoding="utf-8"):
            tmp = str(path) + ".tmp"
            with open(tmp, "w", encoding="utf-8", newline="\n") as f:
                f.write(t)
            os.replace(tmp, path)
    print(f"{n} cells run, {bad} {'differ' if check else 'changed'}")
    return 1 if check and bad else 0


if __name__ == "__main__":
    raise SystemExit(main())
