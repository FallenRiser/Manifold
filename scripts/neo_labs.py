"""Every number behind the interactive parts of the asteroid-hazard capstone.

Writes src/data/neo/*.json (one small file per lab) and public/capstone/neo_test.bin (the 22,660 test
flybys, for the two labs that score rules live). Deterministic. About two minutes.

    python scripts/neo_labs.py            # rebuild everything
    python scripts/neo_labs.py --check    # rebuild in memory, fail if a file differs
    python scripts/neo_labs.py map cutoff # only these

Two units of measurement, and the difference is the point of the capstone:
  a FLYBY is one row of neo_v2.csv, split so that no asteroid is on both sides (seed 0);
  an ASTEROID is one row per id, tested on exactly the same held-out asteroids.
"""
import json
import pathlib
import sys

import numpy as np
import pandas as pd
from joblib import Parallel, delayed
from sklearn.ensemble import HistGradientBoostingClassifier, RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score as ap, roc_auc_score as roc
from sklearn.model_selection import GroupKFold, GroupShuffleSplit, StratifiedKFold, cross_val_predict
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "data" / "neo"
BIN = ROOT / "public" / "capstone" / "neo_test.bin"
AU = 149_597_870.7
LIMIT = 0.05 * AU                                            # NASA's distance limit, 7.48 million km

df = pd.read_csv(ROOT / "public" / "capstone" / "neo_v2.csv")
FEATURES = ["absolute_magnitude", "relative_velocity", "miss_distance"]
X, y, ids = df[FEATURES].to_numpy(), df["hazardous"].astype(int).to_numpy(), df["id"].to_numpy()
tr, te = next(GroupShuffleSplit(test_size=0.25, random_state=0).split(X, y, ids))

ROCKS = df.groupby("id").agg(name=("name", "first"), H=("absolute_magnitude", "first"),
                             closest=("miss_distance", "min"), speed=("relative_velocity", "median"),
                             flybys=("id", "size"), y=("hazardous", "first"))
ROCKS["y"] = ROCKS["y"].astype(int)
COLS = ["H", "closest", "speed"]
HELD = ROCKS.index.isin(set(ids[te]))
A, B, ya, yb = ROCKS.loc[~HELD, COLS].to_numpy(), ROCKS.loc[HELD, COLS].to_numpy(), ROCKS.y[~HELD].to_numpy(), ROCKS.y[HELD].to_numpy()

DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"


def forest(n=300, **k):
    return RandomForestClassifier(n, class_weight="balanced", n_jobs=k.pop("n_jobs", -1), random_state=0, **k)


def boost():
    return HistGradientBoostingClassifier(random_state=0)


def tree(d):
    return DecisionTreeClassifier(max_depth=d, class_weight="balanced", random_state=0)


def line():
    return make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000, class_weight="balanced"))


def prob(m, Z):
    return m.predict_proba(Z)[:, 1]


def r3(v):
    return [round(float(a), 3) for a in v]


def grid(m, nx, ny, x1, y0, y1, speed, order):
    "A model's score over distance (across) and size (down, big rocks first), one character a cell."
    xs, ys = (np.arange(nx) + 0.5) / nx * x1 * 1e6, y0 + (np.arange(ny) + 0.5) / ny * (y1 - y0)
    d, h = np.meshgrid(xs, ys)
    cell = {"H": h.ravel(), "d": d.ravel(), "v": np.full(d.size, speed)}
    p = prob(m, np.column_stack([cell[c] for c in order]))
    return "".join(DIGITS[int(round(v * 61))] for v in p)


# ------------------------------------------------------------------ act 1 and 2: look at real rocks
def metres(h):
    return 1329 / 0.14 ** 0.5 * 10 ** (-h / 5) * 1000         # 14% reflective: NASA's 140 m at H = 22


def card(row):
    return [row["name"].strip(), round(float(row["H"]), 2), int(round(metres(row["H"]), -1) if row["H"] < 24 else round(metres(row["H"]))),
            int(round(row["speed"] / 1000)), round(float(row["miss"]) / 1e6, 1), int(row["y"])]


def triage():
    "Deals of twelve asteroids, three of them hazardous, drawn blindly: one flyby each."
    one = df.sample(frac=1, random_state=0).drop_duplicates("id").rename(
        columns={"absolute_magnitude": "H", "relative_velocity": "speed", "miss_distance": "miss"})
    one["y"] = one["hazardous"].astype(int)
    final = prob(boost().fit(A, ya), ROCKS[COLS].to_numpy())
    one["p"] = one["id"].map(dict(zip(ROCKS.index, final)))
    one["held"] = one["id"].isin(set(ids[te]))
    out, hits = {}, {}
    for key, pool in (("all", one[one.held]), ("big", one[one.held & (one.H <= 22)])):
        bad, good = pool[pool.y == 1], pool[pool.y == 0]
        deals = []
        for s in range(8):
            d = pd.concat([bad.sample(3, random_state=s), good.sample(9, random_state=s)]).sample(frac=1, random_state=s)
            deals.append([card(r) for _, r in d.iterrows()])
        rng, rule, model = np.random.default_rng(0), [], []
        bi, gi = np.arange(len(bad)), np.arange(len(good))
        for _ in range(4000):                                 # what two ways of choosing find on average
            d = pd.concat([bad.iloc[rng.choice(bi, 3, False)], good.iloc[rng.choice(gi, 9, False)]])
            rule.append(d.nsmallest(3, "H").y.sum()); model.append(d.nlargest(3, "p").y.sum())
        out[key] = deals
        hits[key] = {"size": round(float(np.mean(rule)), 2), "model": round(float(np.mean(model)), 2), "blind": 0.75}
    return {"deals": out, "hits": hits}


def rows():
    "Thirteen rows of the file: three asteroids, shuffled."
    n = ROCKS[(ROCKS.flybys.isin([4, 5])) & (ROCKS.H < 23)]
    pick = [n[(n.y == 1) & (n.flybys == 4)].sample(1, random_state=1).index[0],
            *n[(n.y == 0) & (n.flybys == 5)].sample(1, random_state=2).index, *n[(n.y == 0) & (n.flybys == 4)].sample(1, random_state=3).index]
    d = df[df.id.isin(pick)].sample(frac=1, random_state=4)
    return [[int(r.id), r["name"].strip(), round(float(r.absolute_magnitude), 2), int(round(r.relative_velocity)), round(r.miss_distance / 1e6, 2), int(r.hazardous)]
            for _, r in d.iterrows()]


def audit():
    seen = df["id"].map(df["id"].value_counts())
    first = df.iloc[0]
    return {"rows": len(df), "distinct": {c: int(df[c].nunique()) for c in df.columns}, "first": {c: str(first[c]).strip() for c in df.columns},
            "asteroids": int(df.id.nunique()), "extra": int(len(df) - df.id.nunique()), "shared": int((seen > 1).sum()), "once": int((seen == 1).sum()), "most": int(seen.max())}


# ------------------------------------------------------------------ act 3: shapes and separation
def pairs():
    cols = ["absolute_magnitude", "est_diameter_min", "est_diameter_max", "relative_velocity", "miss_distance"]
    raw, log = df[cols], df[cols].copy()
    log[cols[1:]] = np.log10(log[cols[1:]])                   # H already is a logarithm
    s = df[cols].sample(220, random_state=0)
    pts = [[round(float(r.iloc[0]), 2), *(float(f"{v:.4g}") for v in r.iloc[1:])] for _, r in s.iterrows()]
    return {"cols": cols, "raw": [[round(float(v), 4) for v in r] for r in raw.corr().to_numpy()], "log": [[round(float(v), 4) for v in r] for r in log.corr().to_numpy()], "points": pts}


def shapes():
    out = {}
    for c in FEATURES:
        out[c] = {}
        for k, f in (("raw", lambda s: s), ("root", np.sqrt), ("log", np.log10), ("square", np.square)):
            v = f(df[c].astype(float))
            h, _ = np.histogram(v, bins=26, range=(v.quantile(0.0005), v.quantile(0.9995)))
            out[c][k] = {"skew": round(float(v.skew()), 2), "bins": r3(h / h.max())}
    return out


def gate():
    g = [round(28 - 0.25 * i, 2) for i in range(37)]
    f = lambda v, lab: round(float(roc(lab, v)), 3)
    out = []
    for h in g:
        k = X[:, 0] <= h
        out.append([h, int(k.sum()), round(float(y[k].mean()), 3), f(X[k, 1], y[k]), f(-X[k, 2], y[k])])
    return out


# ------------------------------------------------------------------ act 4: the yardstick
def pebbles():
    "The size rule never changes. Only the number of small harmless rocks in the file does."
    small = (X[:, 0] > 22) & (y == 0)
    keep, extra = np.where(~small)[0], np.random.default_rng(0).permutation(np.where(small)[0])
    out = []
    for i in range(21):
        k = np.concatenate([keep, extra[: int(round(i / 20 * len(extra)))]])
        out.append([int(len(k) - len(keep)), round(float(y[k].mean()), 4), round(float(roc(y[k], -X[k, 0])), 3), round(float(ap(y[k], -X[k, 0])), 3)])
    return out


def bench():
    "Best straight-line score by hand, for the weights lab, and what the fitted line scores."
    sc = StandardScaler().fit(X[tr])
    Q = sc.transform(X[te])
    best = max((float(ap(y[te], -Q[:, 0] + a * Q[:, 1] + b * Q[:, 2])), round(a, 2), round(b, 2))
               for a in np.arange(-1, 1.01, 0.1) for b in np.arange(-1, 1.01, 0.1))
    lr = LogisticRegression(max_iter=1000, class_weight="balanced").fit(sc.transform(X[tr]), y[tr])
    return {"mean": [float(v) for v in sc.mean_], "sd": [float(v) for v in sc.scale_], "coef": r3(lr.coef_[0]), "fitted": round(float(ap(y[te], prob(lr, Q))), 3),
            "rule": round(float(ap(y[te], -Q[:, 0])), 3), "best": [round(best[0], 3), best[1], best[2]]}


def testbin():
    "Six bytes a flyby: H x 100 with the label in the top bit, speed / 4 km/h, distance / 1200 km."
    h = np.round(X[te, 0] * 100).astype(np.uint16) | (y[te].astype(np.uint16) << 15)
    return np.column_stack([h, np.round(X[te, 1] / 4), np.round(X[te, 2] / 1200)]).astype("<u2").tobytes()


# ------------------------------------------------------------------ act 5: the climb
MAP = dict(nx=50, ny=32, x1=75, y0=17, y1=25)
DEPTHS = [1, 2, 3, 4, 6, 8, 12, 20, None]


def depth():
    folds, out = list(GroupKFold(5).split(X[tr], y[tr], ids[tr])), []
    v = float(np.median(X[:, 1]))

    def one(d):
        t = tree(d).fit(X[tr], y[tr])
        cv = [ap(y[tr][b], prob(tree(d).fit(X[tr][a], y[tr][a]), X[tr][b])) for a, b in folds]
        return {"depth": d or 0, "leaves": int(t.get_n_leaves()), "train": round(float(ap(y[tr], prob(t, X[tr]))), 3), "cv": round(float(np.mean(cv)), 3),
                "test": round(float(ap(y[te], prob(t, X[te]))), 3), "map": grid(t, speed=v, order="Hvd", **MAP)}
    return {"axes": MAP, "speed": round(v), "steps": Parallel(4)(delayed(one)(d) for d in DEPTHS)}


def crowd():
    v, out = float(np.median(X[:, 1])), []
    for n in (1, 3, 10, 30, 100, 300):
        m = forest(n).fit(X[tr], y[tr])
        out.append({"trees": n, "test": round(float(ap(y[te], prob(m, X[te]))), 3), "map": grid(m, speed=v, order="Hvd", **MAP)})
    return {"axes": MAP, "steps": out}


def rematch():
    "Twenty fresh deals of the asteroids into train and test. Every model meets the same ones."
    def one(s):
        a, b = next(GroupShuffleSplit(test_size=0.25, random_state=s).split(X, y, ids))
        f = lambda m: float(ap(y[b], prob(m.fit(X[a], y[a]), X[b])))
        rf = forest(n_jobs=3).fit(X[a], y[a])
        p = pd.Series(prob(rf, X[b]), index=ids[b]).groupby(level=0)
        fly = [ap(y[b], -X[b, 0]), f(line()), f(tree(8)), ap(y[b], prob(rf, X[b])), f(boost())]
        near = ROCKS.closest.reindex(ids).to_numpy()
        Z = np.column_stack([X, near])
        plus = [ap(y[b], prob(m.fit(Z[a], y[a]), Z[b])) for m in (forest(n_jobs=3), boost())]
        held = ROCKS.index.isin(set(ids[b]))
        P, Q, u, w = ROCKS.loc[~held, COLS].to_numpy(), ROCKS.loc[held, COLS].to_numpy(), ROCKS.y[~held].to_numpy(), ROCKS.y[held].to_numpy()
        g = lambda m: float(ap(w, prob(m.fit(P, u), Q)))
        rock = [w.mean(), ap(w, -Q[:, 0]), ap(w, p.mean().reindex(ROCKS.index[held])), ap(w, p.max().reindex(ROCKS.index[held])), g(line()), g(tree(8)), g(forest(n_jobs=3)), g(boost())]
        keep = lambda v: [round(float(a), 4) for a in v]            # three decimals would turn a narrow win into a tie
        return keep(fly), keep(plus), keep(rock)
    got = Parallel(4)(delayed(one)(s) for s in range(20))
    return {"flyby": {"models": ["size rule", "logistic", "tree", "forest", "boosting"], "deals": [g[0] for g in got]},
            "plus": {"models": ["forest", "boosting"], "deals": [g[1] for g in got]},
            "asteroid": {"models": ["chance", "size rule", "one-flyby forest, averaged", "one-flyby forest, its highest", "logistic", "tree", "forest", "boosting"], "deals": [g[2] for g in got]}}


def flybys():
    "Sixteen big asteroids and every pass on record, in no particular order: the file has no dates."
    pool = ROCKS[HELD & (ROCKS.H <= 21.8) & ROCKS.flybys.between(6, 14)]
    pick = pd.concat([pool[pool.y == 1].sample(8, random_state=0), pool[pool.y == 0].sample(8, random_state=0)]).sample(frac=1, random_state=0)
    m, out = boost().fit(A, ya), []
    for i, r in pick.iterrows():
        d = df[df.id == i].sample(frac=1, random_state=0)
        miss, v = d.miss_distance.to_numpy(), d.relative_velocity.to_numpy()
        p = [float(prob(m, [[r.H, miss[: k + 1].min(), np.median(v[: k + 1])]])[0]) for k in range(len(d))]
        out.append({"name": r["name"].strip(), "metres": int(round(metres(r.H), -1)), "hazard": int(r.y), "miss": [round(a / 1e6, 1) for a in miss], "score": [round(a, 2) for a in p]})
    return out


def known():
    "How good can the model be when only k flybys of each asteroid are on record?"
    K = [1, 2, 3, 4, 5, 6, 8, 10, 15]

    def one(s):
        d = df.sample(frac=1, random_state=s)
        d = d.assign(k=d.groupby("id").cumcount())
        out = []
        for k in K:
            q = d[d.k < k].groupby("id").agg(H=("absolute_magnitude", "first"), closest=("miss_distance", "min"), speed=("relative_velocity", "median"), y=("hazardous", "first"))
            h = q.index.isin(set(ids[te]))
            m = boost().fit(q.loc[~h, COLS].to_numpy(), q.y[~h].astype(int))
            out.append(ap(q.y[h].astype(int), prob(m, q.loc[h, COLS].to_numpy())))
        return out
    got = np.array(Parallel(4)(delayed(one)(s) for s in range(4)))
    m, n = prob(boost().fit(A, ya), B), ROCKS.flybys[HELD].to_numpy()
    groups = [(1, 1), (2, 2), (3, 4), (5, 9), (10, 99)]
    return {"k": K, "pr": r3(got.mean(0)), "low": r3(got.min(0)), "high": r3(got.max(0)),
            "groups": [[a, b, int(((n >= a) & (n <= b)).sum()), int(yb[(n >= a) & (n <= b)].sum()), round(float(ap(yb[(n >= a) & (n <= b)], m[(n >= a) & (n <= b)])), 3),
                        round(float(ap(yb[(n >= a) & (n <= b)], -B[(n >= a) & (n <= b), 0])), 3)] for a, b in groups]}


def cutoff():
    "Cut-offs are chosen on the training asteroids (out of fold) and then met once by the test ones."
    q = cross_val_predict(boost(), A, ya, cv=StratifiedKFold(5, shuffle=True, random_state=0), method="predict_proba")[:, 1]
    p = prob(boost().fit(A, ya), B)
    t = [round(i / 100, 2) for i in range(1, 100)]
    count = lambda s, lab: [[int(((s >= c) & (lab == 1)).sum()), int(((s >= c) & (lab == 0)).sum())] for c in t]
    size = -B[:, 0]
    order = np.sort(size[yb == 1])[::-1]
    same = lambda c: int(((size >= order[max(c, 1) - 1]) & (yb == 0)).sum())   # false alarms of the size rule when it finds as many
    test = count(p, yb)
    return {"cut": t, "train": count(q, ya), "test": test, "size": [same(c[0]) for c in test], "hazards": [int(ya.sum()), int(yb.sum())], "asteroids": [len(ya), len(yb)]}


# ------------------------------------------------------------------ act 6: what it learned
def learned():
    v = float(np.median(ROCKS.speed))
    m = boost().fit(A, ya)
    axes = dict(nx=60, ny=36, x1=40, y0=17, y1=24.2)
    fine = [round(0.5 * i, 1) for i in range(1, 81)]
    slide = {str(h): r3(prob(m, [[h, d * 1e6, v] for d in fine])) for h in (18.0, 20.0, 21.5, 22.5)}
    noise = np.random.default_rng(0).random(len(X))
    Z = np.column_stack([X, noise])
    imp = {}
    for leaf in (1, 100):
        f = forest(min_samples_leaf=leaf).fit(Z[tr], y[tr])
        r = permutation_importance(f, Z[te], y[te], scoring="average_precision", n_repeats=5, random_state=0)
        imp[str(leaf)] = {"builtin": r3(f.feature_importances_), "shuffle": r3(r.importances_mean), "score": round(float(ap(y[te], prob(f, Z[te]))), 3)}
    r = permutation_importance(m, B, yb, scoring="average_precision", n_repeats=10, random_state=0)
    p = prob(m, B)
    base = float(ap(yb, p))
    shuffled = []
    for j in range(3):
        rng, vals = np.random.default_rng(j), []
        for _ in range(10):
            W = B.copy(); W[:, j] = rng.permutation(W[:, j]); vals.append(ap(yb, prob(m, W)))
        shuffled.append(r3(vals))
    return {"axes": axes, "speed": round(v), "limit": round(LIMIT / 1e6, 2), "map": grid(m, speed=v, order="Hdv", **axes), "distance": fine, "slide": slide,
            "forest": imp, "final": {"score": round(base, 3), "roc": round(float(roc(yb, p)), 3), "drop": r3(r.importances_mean), "shuffled": shuffled}}


def literal():
    "NASA's own two conditions, read word for word against the file."
    rock = (ROCKS.H <= 22) & (ROCKS.closest <= LIMIT)
    fly = (X[:, 0] <= 22) & (X[:, 2] <= LIMIT)
    return {"asteroids": [int(rock.sum()), int((rock & (ROCKS.y == 1)).sum()), int(ROCKS.y.sum())], "flybys": [int(fly.sum()), int(y[fly].sum()), int(y.sum())],
            "test": [int(((X[te, 0] <= 22) & (X[te, 2] <= LIMIT)).sum()), int(y[te][(X[te, 0] <= 22) & (X[te, 2] <= LIMIT)].sum()), int(y[te].sum())], "hazardousBig": round(float((X[y == 1, 0] <= 22).mean()), 3),
            "bigClosest": round(float(roc(ROCKS.y[ROCKS.H <= 22], -ROCKS.closest[ROCKS.H <= 22])), 3), "big": [int((ROCKS.H <= 22).sum()), round(float(ROCKS.y[ROCKS.H <= 22].mean()), 3)]}


def tune():
    "Would a longer search have broken the plateau? Twelve settings of boosting, one flyby at a time, and what each model weighs."
    import pickle
    from itertools import product
    grid_ = [dict(learning_rate=l, max_iter=n, max_leaf_nodes=k) for l, n, k in product((0.03, 0.1), (100, 300), (15, 31, 63))]
    folds = list(GroupKFold(3).split(X[tr], y[tr], ids[tr]))

    def one(c):
        m = lambda: HistGradientBoostingClassifier(random_state=0, early_stopping=False, **c)
        cv = np.mean([ap(y[tr][b], prob(m().fit(X[tr][a], y[tr][a]), X[tr][b])) for a, b in folds])
        return [round(float(cv), 3), round(float(ap(y[te], prob(m().fit(X[tr], y[tr]), X[te]))), 3)]
    size = {n: round(len(pickle.dumps(m.fit(A, ya))) / 1e6, 1) for n, m in (("tree", tree(8)), ("forest", forest()), ("boosting", boost()))}
    return {"settings": Parallel(4)(delayed(one)(c) for c in grid_), "megabytes": size}


PARTS = {"tune": tune, "triage": triage, "rows": rows, "audit": audit, "pairs": pairs, "shapes": shapes, "gate": gate, "pebbles": pebbles, "bench": bench, "depth": depth, "crowd": crowd,
         "rematch": rematch, "flybys": flybys, "known": known, "cutoff": cutoff, "learned": learned, "literal": literal}


def main(argv):
    check, only = "--check" in argv, [a for a in argv if not a.startswith("--")]
    OUT.mkdir(parents=True, exist_ok=True)
    bad = 0
    for name, make in PARTS.items():
        if only and name not in only:
            continue
        text, path = json.dumps(make(), ensure_ascii=False, separators=(",", ":")) + "\n", OUT / f"{name}.json"
        same = path.exists() and path.read_text(encoding="utf-8") == text
        bad += check and not same
        if not check and not same:
            path.write_text(text, encoding="utf-8", newline="\n")
        print(f"  {name:<10} {len(text) / 1000:6.1f} kB  {'ok' if same else 'DIFFERS' if check else 'written'}", flush=True)
    if not only or "bin" in only:
        blob = testbin()
        same = BIN.exists() and BIN.read_bytes() == blob
        bad += check and not same
        if not check and not same:
            BIN.write_bytes(blob)
        print(f"  test.bin   {len(blob) / 1000:6.1f} kB  {'ok' if same else 'DIFFERS' if check else 'written'}")
    if check:
        print("clean" if not bad else f"FAIL -- {bad} file(s) differ")
    return 1 if bad else 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
