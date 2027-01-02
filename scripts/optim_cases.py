"""Every number behind the "Optimisers" track.

    python scripts/optim_cases.py land fade     # run these parts and store their numbers
    python scripts/optim_cases.py --check land  # run them and compare with what is stored

They write src/data/optimFacts.json, and the pages read their numbers from there. Processor only, three threads.
Training runs are batched: many starts and step sizes go through one stack of matrices at the same time.
"""
import json
import math
import os
import pathlib
import sys
import time

os.environ["CUDA_VISIBLE_DEVICES"] = ""
os.environ.setdefault("OMP_NUM_THREADS", "3")
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "data" / "optimFacts.json"
facts = {}

# ---------------------------------------------------------------- five landscapes in two dimensions
LAND = {
    "bowl": (lambda p: (p[0] ** 2 + p[1] ** 2) / 2, lambda p: np.array([p[0], p[1]]), (-2.6, 1.6), 0.0),
    "valley": (lambda p: (p[0] ** 2 + 25 * p[1] ** 2) / 2, lambda p: np.array([p[0], 25 * p[1]]), (-2.6, 1.0), 0.0),
    "plateau": (lambda p: 2 - 2 * math.exp(-(p[0] ** 2 + p[1] ** 2) / 2), lambda p: 2 * math.exp(-(p[0] ** 2 + p[1] ** 2) / 2) * np.array([p[0], p[1]]), (-2.6, 1.4), 0.0),
    "saddle": (lambda p: p[0] ** 4 / 4 - p[0] ** 2 / 2 + p[1] ** 2 / 2 + 0.25, lambda p: np.array([p[0] ** 3 - p[0], p[1]]), (-0.01, 1.8), 0.0),
}


class Opt:
    "one optimiser from its four parts: which gradient, what it remembers, how it scales, how big the step is"

    def __init__(s, name, lr, **k):
        s.name, s.lr, s.t = name, lr, 0
        s.m = s.v = s.d = 0.0
        s.top = 0.0
        s.b1, s.b2, s.eps = k.get("b1", .9), k.get("b2", .99), 1e-8

    def step(s, p, slope):
        s.t += 1
        n, lr = s.name, s.lr
        if n == "nesterov":
            g = slope(p + s.b1 * s.m)
            s.m = s.b1 * s.m - lr * g
            return p + s.m
        g = slope(p)
        if n == "sgd":
            return p - lr * g
        if n == "momentum":
            s.m = s.b1 * s.m - lr * g
            return p + s.m
        if n == "adagrad":
            s.v = s.v + g * g
            return p - lr * g / (np.sqrt(s.v) + s.eps)
        if n == "rmsprop":
            s.v = s.b2 * s.v + (1 - s.b2) * g * g
            return p - lr * g / (np.sqrt(s.v) + s.eps)
        if n in ("adam", "amsgrad"):
            s.m = s.b1 * s.m + (1 - s.b1) * g
            s.v = s.b2 * s.v + (1 - s.b2) * g * g
            v = s.v / (1 - s.b2 ** s.t)
            if n == "amsgrad":
                v = s.top = np.maximum(s.top, v)
            return p - lr * (s.m / (1 - s.b1 ** s.t)) / (np.sqrt(v) + s.eps)
        if n == "sign":
            return p - lr * np.sign(g)
        if n == "lion":
            u = np.sign(s.b1 * s.m + (1 - s.b1) * g)
            s.m = s.b2 * s.m + (1 - s.b2) * g
            return p - lr * u
        raise KeyError(n)


NAMES = ["sgd", "momentum", "nesterov", "adagrad", "rmsprop", "adam", "sign"]
RATES = [round(m * 10 ** e, 6) for e in (-3, -2, -1, 0) for m in (1, 2, 3, 5, 7)] + [1.5, 1.9]


def walk(name, lr, land, steps, **k):
    f, slope, start, _ = LAND[land]
    o, p = Opt(name, lr, **k), np.array(start, float)
    path = [p.copy()]
    for _ in range(steps):
        p = o.step(p, slope)
        if not np.isfinite(p).all() or np.abs(p).max() > 1e6:
            break
        path.append(p.copy())
    return path, [f(q) if np.abs(q).max() < 1e3 else 1e9 for q in path]


def land():
    "steps until the height is below 0.001 and stays there, with the best of 22 step sizes"
    out = {}
    for l in LAND:
        out[l] = {}
        for n in NAMES:
            best = [9999, None]
            for lr in RATES:
                _, h = walk(n, lr, l, 1500)
                bad = [i for i, v in enumerate(h) if v > 1e-3]
                k = (bad[-1] + 1) if len(h) == 1501 and bad and bad[-1] < 1450 else 9999
                if k < best[0]:
                    best = [k, lr]
            out[l][n] = best
        print(l, out[l], flush=True)
    facts["land"] = out


def short():
    "one step size for all four landscapes: who survives without tuning?"
    grid = {}
    for n in NAMES:
        rows = []
        for lr in (0.01, 0.03, 0.1, 0.3):
            row = []
            for l in LAND:
                _, h = walk(n, lr, l, 1500)
                bad = [i for i, v in enumerate(h) if v > 1e-2]
                row.append(bad[-1] + 1 if len(h) == 1501 and bad and bad[-1] < 1450 else None)
            rows.append([lr, row])
        grid[n] = rows
        print(n, rows, flush=True)
    facts["short"] = grid


PARTS = {"land": land, "short": short}


def main():
    sys.path.insert(0, str(ROOT / "scripts"))
    try:
        import optim_nets
        PARTS.update(optim_nets.parts(facts))
    except ImportError:
        pass
    args = [a for a in sys.argv[1:] if a != "--check"]
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    bad = 0
    for p in args or list(PARTS):
        t = time.time()
        PARTS[p]()
        new = json.loads(json.dumps(facts[p]))
        if "--check" in sys.argv:
            for k, v in new.items():
                if old.get(p, {}).get(k) != v:
                    bad += 1
                    print(f"{p}.{k}: stored {old.get(p, {}).get(k)}, now {v}")
        else:
            old[p] = new
        print(f"{p}: {time.time() - t:.0f}s", flush=True)
    if "--check" not in sys.argv:
        tmp = OUT.with_suffix(".tmp")
        tmp.write_text(json.dumps(old, indent=1) + "\n", encoding="utf-8", newline="\n")
        os.replace(tmp, OUT)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
