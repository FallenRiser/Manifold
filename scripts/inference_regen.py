"""Re-run every code cell on the statistical-inference pages and compare it with the output shown.

A page pairs a `codeX` template literal (what the reader runs) with an `outX` one (what the page
says it prints). This runs each cell natively against INFERENCE_SETUP -- the same preamble the Run
button prepends, read from the same source text -- and either rewrites the output block or, with
--check, fails if any block has drifted.

    python scripts/inference_regen.py --check        # every page, compare only
    python scripts/inference_regen.py                # every page, rewrite drifted blocks
    python scripts/inference_regen.py the-cdf        # one page (slug; "index" is the track root)

Cells are independent: each gets a fresh copy of the setup namespace, exactly as the browser gives it
one, so a cell that leans on a name from an earlier cell fails here and on the page alike.
A cell named `codeXLib` (the library tab) is compared with `outXLib` when the page has one, and
otherwise with `outX` itself -- which is how a page backs the claim that both tabs print the same thing.
"""
import contextlib
import copy
import io
import pathlib
import re
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from inference_cases import load_setup  # noqa: E402

PAGES = ROOT / "src" / "app" / "learn" / "statistical-inference"

_SETUP = None


def fresh():
    "A private copy of the setup namespace. Loading it costs ~3 s, so it is loaded once."
    global _SETUP
    if _SETUP is None:
        _SETUP = load_setup()
    ns = {}
    for k, v in _SETUP.items():
        try:
            ns[k] = copy.deepcopy(v)
        except Exception:                                   # noqa: BLE001 — modules, classes
            ns[k] = v
    return ns


def run(code):
    buf = io.StringIO()
    t0 = time.time()
    with contextlib.redirect_stdout(buf):
        exec(compile(code, "<cell>", "exec"), fresh())
    return buf.getvalue().rstrip("\n"), time.time() - t0


def pages(argv):
    slugs = [a for a in argv if not a.startswith("--")]
    if not slugs:
        found = [PAGES / "page.tsx"] + sorted(PAGES.glob("*/page.tsx"))
        return [p for p in found if p.exists()]
    return [PAGES / "page.tsx" if s == "index" else PAGES / s / "page.tsx" for s in slugs]


def regen(page, check):
    slug = "index" if page.parent == PAGES else page.parent.name
    raw = page.read_bytes().decode("utf-8")
    crlf = "\r\n" in raw
    s = raw.replace("\r\n", "\n")
    names = re.findall(r"const code([A-Za-z0-9]+) = `", s)
    if not names:
        print(f"  {slug:<36} no runnable cells")
        return 0
    drift = 0
    for name in names:
        code = re.search(r"const code" + name + r" = `(.*?)`;", s, re.S).group(1)
        if "\\" in code or "${" in code:
            raise SystemExit(f"{slug}: code{name} holds a backslash or ${{ -- the page's template "
                             f"literal would change it, so this script cannot run what the reader runs")
        target = name
        if not re.search(r"const out" + name + r" = `", s) and name.endswith("Lib"):
            target = name[:-3]                              # both tabs must print the same output
        pat = re.compile(r"(const out" + target + r" = `)(.*?)(`;)", re.S)
        m = pat.search(s)
        if not m:
            print(f"  {slug:<36} code{name:<14} (no out{name} on the page; not compared)")
            continue
        got, secs = run(code)
        for c in ("`", "${", "\\"):
            if c in got:
                raise SystemExit(f"{slug}: out{name} would break the template literal ({c!r})")
        same = m.group(2) == got
        if not same:
            drift += 1
            if target != name:
                # a library tab cannot rewrite the shared block; the two tabs genuinely disagree
                print(f"  {slug:<36} code{name} prints something other than out{target}:")
                print("    " + got.replace(chr(10), chr(10) + "    "))
            elif not check:
                s = pat.sub(lambda mm: mm.group(1) + got + mm.group(3), s, count=1)
        label = f"out{target}" + (" (lib)" if target != name else "")
        print(f"  {slug:<36} {label:<18} {'ok' if same else ('DRIFTED' if check or target != name else 'updated'):<8} {secs:5.1f}s")
    if drift and not check:
        page.write_bytes((s.replace("\n", "\r\n") if crlf else s).encode("utf-8"))
    return drift


def main(argv):
    check = "--check" in argv
    todo = pages(argv)
    print(f"{'checking' if check else 'regenerating'} {len(todo)} page(s) against INFERENCE_SETUP\n")
    drift = sum(regen(p, check) for p in todo)
    print()
    if check and drift:
        print(f"FAIL -- {drift} block(s) no longer match what their cell prints.")
        return 1
    print("clean -- every block matches its cell." if check
          else (f"{drift} block(s) rewritten." if drift else "nothing to do; all blocks current."))
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
