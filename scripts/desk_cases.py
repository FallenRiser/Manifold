"""Every number behind the capstone "It worked on my desk".

    python scripts/desk_cases.py split nets      # run these parts and store their numbers
    python scripts/desk_cases.py --check split   # run them and compare with what is stored

They write src/data/deskFacts.json and, for the labs, src/data/deskNets.json. The desk: the 1,797 digits that come with scikit-learn,
8 by 8, written by 13 people and prepared by a recipe of 1994. The first day: digits drawn with a simulated pen, by 40 made-up
writers, on a canvas of 160 by 160. The pen is a simulation and the pages say so; the reader's own drawings are the real test.
"""
import json
import os
import sys
import time
import warnings
from pathlib import Path

os.environ.setdefault("OMP_NUM_THREADS", "2")
import numpy as np

warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parents[1]
OUT, NETS = ROOT / "src" / "data" / "deskFacts.json", ROOT / "src" / "data" / "deskNets.json"
facts, nets = {}, {}
r3, r4 = (lambda v: round(float(v), 3)), (lambda v: round(float(v), 4))
INK = .305                                                   # share of ink in the training digits
many = lambda a: {"mean": r3(np.mean(a)), "starts": [r3(v) for v in a]}


# ---------------------------------------------------------------- the desk
def digits():
    from sklearn.datasets import load_digits
    return load_digits(return_X_y=True)


X, y = digits(); X = X / 16
_p = np.random.default_rng(0).permutation(len(X)); TR, TE = np.sort(np.r_[0:1198]), np.sort(np.r_[1198:1797])      # by place in the file: whole writers


def fit(A, b, seed=0, h=64, it=150):
    from sklearn.neural_network import MLPClassifier
    return MLPClassifier((h,), max_iter=it, random_state=seed, alpha=.01).fit(A, b)


# ---------------------------------------------------------------- the pen
def arc(cx, cy, rx, ry, a, b, n=14):
    t = np.radians(np.linspace(a, b, n)); return [(cx + rx * np.cos(v), cy + ry * np.sin(v)) for v in t]


HOOK, FOOT = [(.25, .25), (.55, 0), (.55, 1)], [(.25, 1), (.85, 1)]
SHAPES = {0: [("plain", [arc(.5, .5, .32, .48, -90, 270, 26)])],
          1: [("a stroke", [[(.5, 0), (.5, 1)]]), ("with a hook", [HOOK]), ("with hook and foot", [HOOK, FOOT])],
          2: [("plain", [arc(.5, .27, .32, .27, -170, 40) + [(.15, 1), (.88, 1)]])],
          3: [("plain", [arc(.45, .26, .32, .26, -150, 90) + arc(.45, .75, .37, .25, -90, 150)])],
          4: [("closed", [[(.6, 0), (.1, .65), (.95, .65)], [(.68, .35), (.68, 1)]]), ("open", [[(.2, 0), (.15, .5), (.85, .5)], [(.8, 0), (.75, 1)]])],
          5: [("plain", [[(.85, 0), (.25, 0), (.2, .45)] + arc(.45, .69, .38, .31, -120, 140, 16)])],
          6: [("plain", [[(.75, .02), (.35, .35)] + arc(.48, .7, .33, .3, -170, 190, 24)])],
          7: [("plain", [[(.1, 0), (.9, 0), (.4, 1)]]), ("with a bar", [[(.1, 0), (.9, 0), (.4, 1)], [(.3, .5), (.8, .5)]])],
          8: [("plain", [arc(.5, .25, .27, .25, 90, -270, 20) + arc(.5, .75, .34, .25, -90, 270, 20)])],
          9: [("plain", [arc(.48, .3, .33, .3, 20, -340, 22) + [(.8, .3), (.7, 1)]])]}
OTHER = {"A": [[(.1, 1), (.5, 0), (.9, 1)], [(.25, .6), (.75, .6)]], "E": [[(.85, 0), (.15, 0), (.15, 1), (.85, 1)], [(.15, .5), (.7, .5)]], "K": [[(.15, 0), (.15, 1)], [(.85, 0), (.15, .55), (.85, 1)]], "M": [[(.08, 1), (.15, 0), (.5, .6), (.85, 0), (.92, 1)]],
         "X": [[(.1, 0), (.9, 1)], [(.9, 0), (.1, 1)]], "W": [[(.05, 0), (.3, 1), (.5, .35), (.7, 1), (.95, 0)]], "N": [[(.12, 1), (.12, 0), (.88, 1), (.88, 0)]], "T": [[(.05, 0), (.95, 0)], [(.5, 0), (.5, 1)]]}
SIDE = 160


def ink(strokes, w, h, slant, turn, pen, at, wob, rng, side=SIDE):
    "polylines in a unit box become a picture: 1 is ink"
    P = np.zeros((side, side)); Y, Z = np.mgrid[0:side, 0:side]; W = rng.normal(0, wob, (4, 2)); f = rng.uniform(0, 6, 4); R = np.array([[np.cos(turn), -np.sin(turn)], [np.sin(turn), np.cos(turn)]])
    for s in strokes:
        p = np.array(s, float); p = p + np.sin(np.outer(np.linspace(0, 3, len(p)), [1, 2, 3, 4]) + f) @ W; p = (p - .5) * [w, h]; p[:, 0] -= slant * p[:, 1]; p = (p @ R.T + at) * side
        for u, v in zip(p[:-1], p[1:]):
            d = v - u; t = np.clip(((Z - u[0]) * d[0] + (Y - u[1]) * d[1]) / max(1e-6, d @ d), 0, 1); P = np.maximum(P, np.clip(pen / 2 + .5 - np.hypot(Z - u[0] - t * d[0], Y - u[1] - t * d[1]), 0, 1))
    return P


def writer(seed):
    r = np.random.default_rng(10_000 + seed); return {"size": r.uniform(.42, .75), "wide": r.uniform(.55, .82), "slant": r.normal(.05, .13), "turn": r.normal(0, .07), "pen": r.uniform(6, 12), "style": {c: int(r.integers(len(SHAPES[c]))) for c in range(10)}}


def write(c, who, rng):
    "one digit (or another sign) by one writer; returns the picture and the name of the style"
    w = writer(who); name, S = SHAPES[c][w["style"][c]] if c in SHAPES else (c, OTHER[c]); h = w["size"] * rng.uniform(.9, 1.1)
    return ink(S, h * w["wide"], h, w["slant"] + rng.normal(0, .04), w["turn"] + rng.normal(0, .04), w["pen"], (rng.uniform(.36, .64), rng.uniform(.42, .58)), .018, rng), name


_pens = {}


def pens(who, each=1, seed=0):
    "every digit `each` times from every writer: pictures, digits, styles, writers"
    key = (tuple(who), each, seed)
    if key not in _pens:
        rng = np.random.default_rng(500 + seed); L = [(*write(c, w, rng), c, w) for w in who for c in range(10) for _ in range(each)]; _pens[key] = [a[0] for a in L], np.array([a[2] for a in L]), [a[1] for a in L], np.array([a[3] for a in L])
    return _pens[key]


OFFICE, LABELLED = range(0, 30), range(30, 40)               # thirty writers to judge with, ten others whose digits may be labelled


# ---------------------------------------------------------------- the steps before the network
def crop(P):
    r, c = np.where(P.max(1) > .3)[0], np.where(P.max(0) > .3)[0]; return P[r[0]:r[-1] + 1, c[0]:c[-1] + 1] if len(r) else P[:1, :1]


def fit_box(P, keep=True, centre=True, n=32):
    h, w = P.shape; k = n / max(h, w); H, W = (max(1, round(h * k)), max(1, round(w * k))) if keep else (n, n)
    Q = P[np.minimum(h - 1, ((np.arange(H) + .5) * h / H).astype(int))][:, np.minimum(w - 1, ((np.arange(W) + .5) * w / W).astype(int))] > .5
    B = np.zeros((n, n), bool); a, b = ((n - H) // 2, (n - W) // 2) if centre else (0, 0); B[a:a + H, b:b + W] = Q; return B


def far(B):
    "for each pixel, the distance to the nearest True"
    from scipy.ndimage import distance_transform_edt
    return distance_transform_edt(~B) if B.any() else np.full(B.shape, 99.)


def match_ink(B, target=INK):
    "grow or shrink the strokes until the share of ink is as in training"
    if not B.any():
        return B
    d = far(B) if B.mean() < target else far(~B); best, n = B, B.size
    for r in np.arange(1., 7.1, .25):
        Q = d <= r if B.mean() < target else d > r
        if abs(Q.sum() - target * n) < abs(best.sum() - target * n):
            best = Q
    return best


count = lambda B: B.reshape(8, 4, 8, 4).sum((1, 3)) / 16
def whole(P):                                                # the canvas as it is, squeezed to 8 by 8
    k = P.shape[0] // 8; return P.reshape(8, k, 8, k).mean((1, 3))


def prepare(P, cropped=True, keep=True, centre=True, matched=True):
    B = fit_box(crop(P) if cropped else P, keep, centre); return count(match_ink(B) if matched else B)


STEPS = {"the whole canvas": whole, "cropped and stretched": lambda P: prepare(P, keep=False, matched=False), "cropped, shape kept": lambda P: prepare(P, matched=False), "and the ink matched": prepare}
_ready = {}


def ready(name, who, each=1, seed=0):
    key = (name, tuple(who), each, seed)
    if key not in _ready:
        _ready[key] = np.array([STEPS[name](P).ravel() for P in pens(who, each, seed)[0]])
    return _ready[key]


def bend(v, r):
    "a training digit, turned, slanted, stretched, thicker or thinner, and prepared again"
    from scipy.ndimage import affine_transform, zoom
    q = np.pad(zoom(v.reshape(8, 8), 4, order=1), 6); t, s, a, b = r.normal(0, .14), r.normal(0, .18), r.uniform(.85, 1.1), r.uniform(.8, 1.1); M = np.array([[np.cos(t) * a, -np.sin(t)], [np.sin(t) + s, np.cos(t) * b]]); c = np.array(q.shape) / 2 - .5
    g = affine_transform(q, M, c - M @ c, order=1); g = crop((g > r.uniform(.35, .6)).astype(float)); return count(match_ink(fit_box(g), INK * r.uniform(.8, 1.25))).ravel()


_bent = None


def bent(times=4):
    global _bent
    if _bent is None:
        r = np.random.default_rng(3); _bent = np.array([bend(X[i], r) for i in TR for _ in range(times)]), np.repeat(y[TR], times)
    return _bent


_nets = {}


def team(kind, n=5):
    "five starts of a network. kind: 'desk', 'bent', or 'office' (the desk digits and 100 labelled drawings of ten writers)"
    if kind not in _nets:
        A, b = X[TR], y[TR]
        if kind == "bent":
            Z, z = bent(); A, b = np.r_[A, Z], np.r_[b, z]
        if kind == "office":
            Q, q = ready("and the ink matched", LABELLED), pens(LABELLED)[1]; A, b = np.r_[A, np.repeat(Q, 6, 0)], np.r_[b, np.repeat(q, 6)]
        _nets[kind] = [fit(A, b, s, it={"desk": 150, "bent": 50, "office": 100}[kind]) for s in range(n)]
    return _nets[kind]


right = lambda M, A, b: [float(m.score(A, b)) for m in M]


# ---------------------------------------------------------------- the parts
def part_split():
    "shuffled, or cut by place in the file, so by writer? Three methods, five splits each"
    from sklearn.linear_model import LogisticRegression
    from sklearn.neighbors import KNeighborsClassifier
    n, k, res = len(X), 599, {}
    for name, L in (("shuffled", [np.random.default_rng(s).permutation(n) for s in range(5)]), ("whole writers", [np.r_[np.r_[0:a], np.r_[a + k:n], np.r_[a:a + k]] for a in (0, 300, 599, 900, 1198)])):
        q = [[fit(X[p[:-k]], y[p[:-k]], s).score(X[p[-k:]], y[p[-k:]]), LogisticRegression(max_iter=400).fit(X[p[:-k]], y[p[:-k]]).score(X[p[-k:]], y[p[-k:]]), KNeighborsClassifier(3).fit(X[p[:-k]], y[p[:-k]]).score(X[p[-k:]], y[p[-k:]])] for s, p in enumerate(L)]
        res[name] = {a: many([v[i] for v in q]) for i, a in enumerate(("network", "straight", "three nearest"))}; print(name, {a: v["mean"] for a, v in res[name].items()})
    mid = np.array([X[y == c].mean(0) for c in range(10)]); res["nearest mean digit"] = r3((((X[TE][:, None] - mid) ** 2).sum(2).argmin(1) == y[TE]).mean()); res["most frequent digit"] = r3(np.bincount(y[TE]).max() / len(TE))
    res["counts"] = np.bincount(y).tolist(); res["columns"] = [r3(v) for v in X.reshape(-1, 8, 8).mean((0, 1))]; res["rows"] = [r3(v) for v in X.reshape(-1, 8, 8).mean((0, 2))]; res["ink"] = r4(X.mean()); facts["split"] = res


def part_ladder():
    "the first day, step by step"
    D, q = team("desk"), pens(OFFICE)[1]; res = {"desk": many(right(D, X[TE], y[TE])), "drawings": len(q), "writers": len(OFFICE)}
    for k in STEPS:
        Z = ready(k, OFFICE); P = np.mean([m.predict_proba(Z) for m in D], 0); res[k] = {**many(right(D, Z, q)), "ink": r3(Z.mean()), "how sure": r3(np.mean([m.predict_proba(Z).max(1).mean() for m in D])), "says": np.bincount(np.concatenate([m.predict(Z) for m in D]), minlength=10).tolist()}; print(k, res[k])
    res["how sure on the desk"] = r3(np.mean([m.predict_proba(X[TE]).max(1).mean() for m in D])); facts["ladder"] = res


def part_slips():
    "one single slip in an otherwise right chain"
    D, (P, q) = team("desk"), pens(OFFICE)[:2]; full = ready("and the ink matched", OFFICE); sq = full.reshape(-1, 8, 8)
    L = {"nothing wrong": full, "not cropped": np.array([prepare(p, cropped=False).ravel() for p in P]), "stretched to fill the square": np.array([prepare(p, keep=False).ravel() for p in P]), "pushed into the corner": np.array([prepare(p, centre=False).ravel() for p in P]), "ink as it was drawn": ready("cropped, shape kept", OFFICE),
         "numbers divided by 16 twice": full / 16, "black and white swapped": 1 - full, "rows and columns swapped": sq.transpose(0, 2, 1).reshape(len(sq), -1), "upside down": sq[:, ::-1].reshape(len(sq), -1), "mirrored": sq[:, :, ::-1].reshape(len(sq), -1)}
    res = {k: {"right": r3(np.mean(right(D, Z, q))), "how sure": r3(np.mean([m.predict_proba(Z).max(1).mean() for m in D]))} for k, Z in L.items()}
    for k, v in res.items():
        print(k, v)
    facts["slips"] = res


def part_hands():
    "whose digits go wrong, and in which style? 60 writers, three of each digit"
    who = range(100, 160); P, q, st, w = pens(who, 1, 5); Z = np.array([prepare(p).ravel() for p in P]); res = {}
    for kind in ("desk", "bent", "office"):
        ok = np.mean([m.predict(Z) == q for m in team(kind)], 0); res[kind] = {"all": r3(ok.mean()), "by digit": [r3(ok[q == c].mean()) for c in range(10)], "by style": {f"{c} {s}": [r3(ok[[a == c and b == s for a, b in zip(q, st)]].mean()), int(sum(a == c and b == s for a, b in zip(q, st)))] for c in (1, 4, 7) for s, _ in SHAPES[c]}, "by writer": sorted(r3(ok[w == i].mean()) for i in who)}; print(kind, res[kind]["all"], res[kind]["by digit"], res[kind]["by style"])
    D = np.mean([m.predict_proba(Z) for m in team("desk")], 0).argmax(1); T = np.zeros((10, 10), int); np.add.at(T, (q, D), 1); res["mixed up"] = T.tolist(); facts["hands"] = res


def part_repair():
    "bending the training digits, and adding labelled drawings from the office. And what happens to the old ones?"
    A, b = X[TR], y[TR]; Z, z = bent(); Q, q = ready("and the ink matched", LABELLED), pens(LABELLED)[1]; T, t = ready("and the ink matched", OFFICE), pens(OFFICE)[1]; res = {}
    def note(name, M):
        res[name] = {"office": many(right(M, T, t)), "desk": many(right(M, X[TE], y[TE]))}; print(name, res[name]["office"]["mean"], res[name]["desk"]["mean"], flush=True)
    note("as it was", team("desk")[:3]); note("training digits bent", team("bent")[:3])
    for k in (1, 3, 10):
        A2, b2 = Q[:10 * k], q[:10 * k]; f = 60 // k; note(f"bent, and {10 * k} drawings", [fit(np.r_[A, Z, np.repeat(A2, f, 0)], np.r_[b, z, np.repeat(b2, f)], s, it=50) for s in range(3)])
    note("not bent, and 100 drawings", [fit(np.r_[A, np.repeat(Q, 6, 0)], np.r_[b, np.repeat(q, 6)], s, it=100) for s in range(3)])
    note("only the 100 drawings", [fit(Q, q, s, it=300) for s in range(3)])
    M = []                                                   # go on training the finished network on the new drawings only
    for m in team("desk")[:3]:
        import copy
        m = copy.deepcopy(m); g = np.random.default_rng(0)
        for _ in range(40):
            j = g.permutation(len(Q)); m.partial_fit(Q[j], q[j])
        M.append(m)
    note("trained on with the 100 drawings", M); facts["repair"] = res


def part_sure():
    "how sure is it, and is it right then? For the desk, the first day, and after the repairs"
    res = {}; old, new, q = X[TE], ready("and the ink matched", OFFICE), pens(OFFICE)[1]; E = [0, .5, .6, .7, .8, .9, .95, 1.0001]
    for name, M, A, b in (("desk", team("desk"), old, y[TE]), ("first day", team("desk"), ready("the whole canvas", OFFICE), q), ("prepared", team("desk"), new, q), ("repaired", team("office"), new, q)):
        p = np.concatenate([m.predict_proba(A) for m in M]); t = np.tile(b, len(M)); s, ok = p.max(1), p.argmax(1) == t; rows = []
        for a, c in zip(E, E[1:]):
            j = (s >= a) & (s < c); rows.append([a, min(1, c), r3(j.mean()), r3(ok[j].mean()) if j.any() else None])
        res[name] = {"right": r3(ok.mean()), "how sure": r3(s.mean()), "bins": rows, "sure over 90 and wrong": r3(((s > .9) & ~ok).mean())}; print(name, res[name])
    facts["sure"] = res


def scribble(rng, side=SIDE):
    p = rng.uniform(.2, .8, 2); q = [p]
    for _ in range(int(rng.integers(6, 16))):
        p = np.clip(p + rng.normal(0, .17, 2), .12, .88); q.append(p)
    return ink([[tuple(v) for v in q]], 1., 1., 0, 0, rng.uniform(6, 12), (.5, .5), 0, rng, side)


def oddities(seed=0):
    rng = np.random.default_rng(900 + seed); return {"letters": [write(c, 200 + i, rng)[0] for i in range(20) for c in OTHER], "scribbles": [scribble(rng) for _ in range(160)], "two digits at once": [np.maximum(ink(SHAPES[a][0][1], .24, .5, 0, 0, 8, (.33, .5), .015, rng), ink(SHAPES[b][0][1], .24, .5, 0, 0, 8, (.67, .5), .015, rng)) for a, b in rng.integers(0, 10, (100, 2))]}


def part_nothing():
    "things that aren't digits. How sure is it, and what else could notice?"
    from sklearn.metrics import roc_auc_score
    M = team("office"); Z, q = ready("and the ink matched", OFFICE), pens(OFFICE)[1]; known = np.r_[X[TR], ready("and the ink matched", LABELLED)]; res = {}
    near = lambda A: np.sqrt(((A[:, None] - known[None]) ** 2).sum(2)).min(1)
    def looks(A):
        P = np.array([m.predict_proba(A) for m in M]); one = P[0].max(1); return {"one network": one, "five together": P.mean(0).max(1), "five agree": np.array([np.bincount(v, minlength=10).max() / len(M) for v in P.argmax(2).T]), "distance to a known digit": -near(A)}
    base = looks(Z); O = {k: np.array([prepare(p).ravel() for p in v]) for k, v in oddities().items()}; cut = {k: np.quantile(v, .05) for k, v in base.items()}      # 5% of the real digits go to a person
    res["real digits"] = {"sure over 90": r3((base["one network"] > .9).mean()), "farther than": r3(-cut["distance to a known digit"])}
    for k, A in O.items():
        s = looks(A); res[k] = {"n": len(A), "sure over 90": r3((s["one network"] > .9).mean()), "noticed": {a: r3((s[a] < cut[a] - 1e-9).mean()) for a in s}, "auc": {a: r3(roc_auc_score(np.r_[np.ones(len(Z)), np.zeros(len(A))], np.r_[base[a], s[a]])) for a in s}}; print(k, res[k])
    facts["nothing"] = res


def part_codes():
    "six digits make a code. How many letters go to the wrong town, and how many does a person have to read?"
    rng = np.random.default_rng(77); who = rng.integers(300, 380, 500); C = rng.integers(0, 10, (500, 6)); Z = np.array([[prepare(write(int(c), int(w), rng)[0]).ravel() for c in row] for w, row in zip(who, C)]).reshape(3000, 64); res = {}
    for kind in ("desk", "office"):
        P = np.array([m.predict_proba(Z) for m in team(kind)]).mean(0) if kind == "office" else team(kind)[0].predict_proba(Z); ok = (P.argmax(1).reshape(500, 6) == C); s = P.max(1).reshape(500, 6).min(1); rows = []
        for t in (0, .5, .6, .7, .8, .9, .95, .98, .99, .995):
            j = s >= t; rows.append([t, r3(1 - j.mean()), r4((j & ~ok.all(1)).mean()), r4((~ok.all(1))[j].mean()) if j.any() else None])
        res[kind] = {"digits right": r3(ok.mean()), "codes right": r3(ok.all(1).mean()), "if mistakes were spread evenly": r3(ok.mean() ** 6), "by certainty": rows}; print(kind, res[kind])
    facts["codes"] = res


def framed(P):
    "the same drawing on the new form: a printed frame around the place for the digit"
    n = P.shape[0]; Q = P.copy(); a, b = round(.06 * n), round(.94 * n); Q[a:a + 2, a:b] = Q[b - 2:b, a:b] = 1; Q[a:b, a:a + 2] = Q[a:b, b - 2:b] = 1; return Q


def part_watch():
    "thirty days, 60 digits a day. From day 16 on, the office uses new forms, with a printed frame. Which number notices first?"
    M = team("office"); rng = np.random.default_rng(5); rows = []; ends = None
    for day in range(1, 31):
        a, b, size_ = [], [], []
        for _ in range(60):
            c, w = int(rng.integers(10)), int(rng.integers(400, 480)); P = write(c, w, rng)[0]; P = framed(P) if day > 15 else P; Q = crop(P); a.append(prepare(P).ravel()); b.append(c); size_.append(max(Q.shape) / P.shape[0])
        A = np.array(a); p = np.mean([m.predict_proba(A) for m in M], 0); rows.append([day, r3(np.mean(size_)), r3((p.max(1) < .8).mean()), r3((p.argmax(1) == b).mean()), np.bincount(p.argmax(1), minlength=10).tolist()])
    res = {"days": rows}
    for i, k in ((1, "size"), (2, "unsure"), (3, "right")):
        v = np.array([q[i] for q in rows[:15]]); lo, hi = v.mean() - 3 * v.std(ddof=1), v.mean() + 3 * v.std(ddof=1); res[k] = {"from": r3(lo), "to": r3(hi), "alarm": next((q[0] for q in rows if not lo <= q[i] <= hi), None)}
    q = pens(OFFICE)[1]; F = np.array([prepare(framed(P)).ravel() for P in pens(OFFICE)[0]]); C = np.array([prepare(P[12:-12, 12:-12]).ravel() for P in map(framed, pens(OFFICE)[0])]); res["with the frame"], res["frame cut away"] = r3(np.mean(right(M, F, q))), r3(np.mean(right(M, C, q)))
    print([q_[:4] for q_ in rows[12:19]], {k: res[k] for k in res if k != "days"}); facts["watch"] = res


def photo(P, rng):
    "the same drawing as a photo: grey paper, a shadow from one side, faint pencil, noise. 1 is white here"
    n = P.shape[0]; Y, Z = np.mgrid[0:n, 0:n] / n; a = rng.uniform(0, 6.28); light = .72 + .28 * np.cos(a) * (Z - .5) * 2 * .8 + .28 * np.sin(a) * (Y - .5) * 2 * .8; return np.clip(light * (1 - rng.uniform(.3, .5) * P) + rng.normal(0, .025, P.shape), 0, 1)


def block_mean(F, k):
    "mean over a square of 2k + 1 pixels, with running sums"
    n = F.shape[0]; Q = np.pad(F, k + 1, mode="edge").cumsum(0).cumsum(1); w = 2 * k + 1; return (Q[w:w + n, w:w + n] - Q[:n, w:w + n] - Q[w:w + n, :n] + Q[:n, :n]) / w ** 2


def part_camera():
    "near: the digits come as photos. One threshold for all, one for each photo, or one for each place?"
    M = team("office"); rng = np.random.default_rng(8); P, q = pens(OFFICE)[:2]; F = [photo(p, rng) for p in P]; res = {}
    def otsu(f):
        h, e = np.histogram(f, 64, (0, 1)); c = (e[1:] + e[:-1]) / 2; w = h.cumsum(); m = (h * c).cumsum(); b = (m[-1] * w / w[-1] - m) ** 2 / np.maximum(1, w * (w[-1] - w)); return c[b[:-1].argmax()]
    def clean(B, least=25):
        "specks: pieces of fewer than 25 pixels go"
        from scipy.ndimage import label
        g, n = label(B, np.ones((3, 3))); return np.isin(g, np.flatnonzero(np.bincount(g.ravel()) >= least)[1:])
    L = {"one threshold for all photos": lambda f: f < .5, "one for each photo": lambda f: f < otsu(f), "one for each place": lambda f: f < block_mean(f, 20) - .08, "one for each place, specks removed": lambda f: clean(f < block_mean(f, 20) - .08)}
    for k, g in L.items():
        Z = np.array([prepare(g(f).astype(float)).ravel() for f in F]); res[k] = r3(np.mean(right(M, Z, q))); print(k, res[k])
    res["drawn directly"] = r3(np.mean(right(M, ready("and the ink matched", OFFICE), q))); facts["camera"] = res
    nets["photos"] = [["".join("0123456789abcdefghijklmnopqrstuvwxyz"[int(v * 35)] for v in r) for r in F[i][::2, ::2]] for i in (3, 17, 28, 42)]


def part_cells():
    "far: no pictures at all. 569 tumours, 30 measurements. In training, each column was scaled with the mean of all patients; in use, with whatever is at hand"
    from sklearn.datasets import load_breast_cancer
    from sklearn.linear_model import LogisticRegression
    A, b = load_breast_cancer(return_X_y=True); b = 1 - b; res = {"patients": len(b), "sick": r3(b.mean())}; R = []
    for s in range(10):
        g = np.random.default_rng(s); p = g.permutation(len(b)); tr, te = p[:380], p[380:]; mu, sd = A[tr].mean(0), A[tr].std(0); m = LogisticRegression(max_iter=1000).fit((A[tr] - mu) / sd, b[tr]); row = {"scaled with the stored numbers": m.score((A[te] - mu) / sd, b[te])}
        for name, k in (("each batch by itself, mixed patients", None), ("each batch by itself, a ward with 90% sick", .9), ("each batch by itself, a screening with 5% sick", .05)):
            ok = []
            for _ in range(40):
                j = g.choice(te, 20, replace=False) if k is None else np.r_[g.choice(te[b[te] == 1], round(20 * k), replace=False), g.choice(te[b[te] == 0], 20 - round(20 * k), replace=False)]; Z = A[j]; ok.append(m.score((Z - Z.mean(0)) / (Z.std(0) + 1e-9), b[j]))
            row[name] = np.mean(ok)
        Z = A[te].copy(); Z[:, [0, 2, 10, 12, 20, 22]] /= 10; row["lengths in centimetres instead of millimetres"] = m.score((Z - mu) / sd, b[te]); R.append(row)
    for k in R[0]:
        res[k] = r3(np.mean([v[k] for v in R])); print(k, res[k])
    facts["cells"] = res


def part_nets():
    "what the labs run live, and some drawings to begin with"
    pack = lambda m: [[[round(float(v), 3) for v in r] for r in W.T] + [[round(float(v), 3) for v in b]] for W, b in zip(m.coefs_, m.intercepts_)]
    nets["desk"], nets["office"] = pack(team("desk")[0]), [pack(m) for m in team("office")[:3]]; j = [int(TE[np.where(y[TE] == c)[0][k]]) for c in range(10) for k in range(3)]; nets["digits"] = [["".join("0123456789abcdefg"[int(v)] for v in X[i] * 16), int(y[i])] for i in j]
    nets["known"] = ["".join("0123456789abcdefg"[int(round(v * 16))] for v in q) for q in np.r_[X[TR], ready("and the ink matched", LABELLED)]]
    nets["mean"] = [r3(v) for v in X[TR].mean(0)]; nets["mean of each"] = [["".join("0123456789abcdefg"[int(round(v * 16))] for v in X[TR][y[TR] == c].mean(0))] for c in range(10)]
    print({k: len(json.dumps(v)) for k, v in nets.items()})


def main():
    names, check = [a for a in sys.argv[1:] if not a.startswith("-")], "--check" in sys.argv; P = {k[5:]: f for k, f in globals().items() if k.startswith("part_")}
    for a in names or P:
        t = time.time(); P[a](); print(f"{a}: {time.time() - t:.0f} s", flush=True)
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    if check:
        bad = [k for k in facts if json.loads(json.dumps(facts[k])) != old.get(k)]; print("different: " + ", ".join(bad) if bad else "the same as stored"); return bool(bad)
    for path, new in ((OUT, facts), (NETS, nets)):
        if new:
            have = json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}; have.update(new); tmp = path.with_suffix(f".{os.getpid()}"); tmp.write_text(json.dumps(have, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n"); os.replace(tmp, path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
