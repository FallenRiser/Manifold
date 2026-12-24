"""Record real Python runs, step by step, for the code-tracing lab (src/components/labs/TraceLab.tsx).

Each case is a short program. It runs under sys.settrace, and before every line the state is stored: the
call stack with its names, the objects those names point to, and what has been printed. Nothing in the
lab is drawn by hand, so the picture is what Python did.

    python scripts/trace_cases.py           # rewrite src/data/algorithms/traces.json
    python scripts/trace_cases.py --check   # fail if the file does not match a fresh run
"""
import contextlib
import io
import json
import os
import pathlib
import sys
import types

OUT = pathlib.Path(__file__).resolve().parents[1] / "src" / "data" / "algorithms" / "traces.json"

# key: (title for the picker, source)
CASES = {
    "alias": ("Two names, one list", """a = [1, 2]
b = a
c = a[:]
b.append(3)
c.append(9)
print(a, b, c)"""),
    "argument": ("Changing or replacing?", """def update(n, items):
    n = n + 1
    items.append(n)
    items = ["new"]

score = 5
box = []
update(score, box)
print(score, box)"""),
    "default": ("A default that remembers", """def count(word, seen={}):
    seen[word] = seen.get(word, 0) + 1
    return seen

first = count("cat")
second = count("dog")
print(first, first is second)"""),
    "grid": ("The copied row", """row = [0, 0]
bad = [row] * 2
good = [row[:] for _ in range(2)]
bad[0][1] = 7
good[0][1] = 7
print(bad, good)"""),
    "running": ("A running total in place", """nums = [3, 1, 4, 2]
for i in range(1, len(nums)):
    nums[i] = nums[i] + nums[i - 1]
print(nums)"""),
    "remove": ("Deleting while looping", """nums = [2, 4, 5, 6]
for x in nums:
    if x % 2 == 0:
        nums.remove(x)
print(nums)"""),
    "swap": ("Both sides at once", """a, b = 1, 1
seen = []
while b < 9:
    seen.append(b)
    a, b = b, a + b
print(seen, a, b)"""),
    "counter": ("Two counters", """def make():
    total = 0
    def add(k):
        nonlocal total
        total += k
        return total
    return add

x = make()
y = make()
x(5)
x(2)
print(x(1), y(1))"""),
    "late": ("Functions made in a loop", """fs = []
for i in range(3):
    fs.append(lambda: i)
i = 9
for f in fs:
    print(f(), end=" ")"""),
    "shadow": ("Same name, two scopes", """x = 10
def show():
    x = 3
    x = x + 1
    return x

y = show()
print(x, y)"""),
    "factorial": ("Going down, coming back", """def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)

print(fact(3))"""),
    "caught": ("The error is caught", """def share(n):
    try:
        x = 12 // n
        print("fine", end=" ")
    except ZeroDivisionError:
        x = -1
    finally:
        print("done", end=" ")
    return x

print(share(0))"""),
    "smooth": ("Nothing goes wrong", """def share(n):
    try:
        x = 12 // n
        print("fine", end=" ")
    except ZeroDivisionError:
        x = -1
    finally:
        print("done", end=" ")
    return x

print(share(4))"""),
    "escapes": ("Nobody here catches it", """def inner(n):
    try:
        return 12 // n
    except ValueError:
        return -1

def outer(n):
    y = inner(n)
    return y + 1

try:
    print(outer(0))
except ZeroDivisionError:
    print("caught at the top")"""),
    "reverse": ("Work on the way back", """def show(n):
    if n == 0:
        return
    show(n // 2)
    print(n % 2, end="")

show(6)"""),
}

ATOMS = (int, float, str, bool, type(None))


def record(src):
    steps, ids, out, order = [], {}, io.StringIO(), []

    def ref(v):
        if isinstance(v, ATOMS):
            return repr(v)
        if id(v) not in ids:
            ids[id(v)] = len(ids) + 1
            order.append(v)                                 # keep it alive, so its id is never reused
        return {"ref": ids[id(v)]}

    def shape(v):
        if isinstance(v, (list, tuple, set)):
            return {"kind": type(v).__name__, "items": [ref(x) for x in v]}
        if isinstance(v, dict):
            return {"kind": "dict", "items": [[repr(k), ref(x)] for k, x in v.items()]}
        if isinstance(v, types.FunctionType):
            keeps = [[n, ref(c.cell_contents)] for n, c in zip(v.__code__.co_freevars, v.__closure__ or ())
                     if filled(c)]
            if v.__defaults__:
                names = v.__code__.co_varnames[:v.__code__.co_argcount][-len(v.__defaults__):]
                keeps += [[n, ref(d)] for n, d in zip(names, v.__defaults__)]
            return {"kind": "function", "name": "lambda" if v.__name__ == "<lambda>" else v.__name__, "items": keeps}
        return {"kind": "other", "name": type(v).__name__, "items": []}

    def filled(cell):
        try:
            cell.cell_contents
            return True
        except ValueError:
            return False

    def snap(frame, line, note):
        stack, f = [], frame
        while f is not None and f.f_code.co_filename == "<trace>":
            top = f.f_code.co_name == "<module>"
            names = [[k, ref(v)] for k, v in f.f_locals.items() if not k.startswith("__")
                     and not isinstance(v, types.ModuleType)]
            stack.append({"name": "main" if top else f.f_code.co_name, "vars": names})
            f = f.f_back
        heap, todo = {}, [v for fr in stack for _, v in fr["vars"]]
        while todo:
            v = todo.pop(0)
            if isinstance(v, dict) and v["ref"] not in heap:
                s = shape(order[v["ref"] - 1])
                heap[v["ref"]] = s
                todo += [x[1] if isinstance(x, list) else x for x in s["items"]]
        # a plain `def` with nothing to remember is only noise in the picture
        held = {x[1]["ref"] if isinstance(x, list) else x["ref"] for s in heap.values() for x in s["items"]
                if isinstance(x[1] if isinstance(x, list) else x, dict)}
        dull = {k for k, s in heap.items() if s["kind"] == "function" and not s["items"]
                and s["name"] != "lambda" and k not in held}
        for fr in stack:
            fr["vars"] = [x for x in fr["vars"] if not (isinstance(x[1], dict) and x[1]["ref"] in dull)]
        steps.append({"line": line, "note": note, "stack": stack[::-1],
                      "heap": {str(k): s for k, s in sorted(heap.items()) if k not in dull},
                      "out": out.getvalue()})

    left = []                                               # the step in which the last call ended

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<trace>" or frame.f_code.co_name in ("<listcomp>", "<genexpr>"):
            return None
        if event == "line":
            left.clear()
            snap(frame, frame.f_lineno, "")
        elif event == "exception" and left:                 # the call didn't return, an error left it
            steps[left.pop()]["note"] = f"is where the {arg[0].__name__} leaves this call"
            snap(frame, frame.f_lineno, f"receives the {arg[0].__name__}")
        elif event == "exception":
            snap(frame, frame.f_lineno, f"raises {arg[0].__name__}")
        elif event == "return" and frame.f_code.co_name != "<module>":
            snap(frame, frame.f_lineno, f"returns {arg!r}" if isinstance(arg, ATOMS) else "returns")
            left[:] = [len(steps) - 1]
        elif event == "return":
            snap(frame, 0, "finished")
        return tracer

    code = compile(src, "<trace>", "exec")
    with contextlib.redirect_stdout(out):
        sys.settrace(tracer)
        try:
            exec(code, {"__name__": "__main__"})
        finally:
            sys.settrace(None)
    return steps


def main():
    data = {}
    for key, (title, src) in CASES.items():
        steps = record(src)
        data[key] = {"title": title, "code": src, "steps": steps}
        print(f"  {key:<10} {len(steps):>3} steps  prints {steps[-1]['out'].strip()!r}")
    text = json.dumps(data, separators=(",", ":"), ensure_ascii=False) + "\n"
    if "--check" in sys.argv:
        same = OUT.exists() and OUT.read_text(encoding="utf-8") == text
        print("traces match" if same else "traces.json is out of date")
        return 0 if same else 1
    OUT.parent.mkdir(parents=True, exist_ok=True)
    tmp = str(OUT) + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
    os.replace(tmp, OUT)
    print(f"wrote {OUT.name}, {len(text) // 1024} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
