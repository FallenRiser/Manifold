"""Measurements behind the statistical-inference track (docs/statistical-inference-plan.md).

The track's running world is INFERENCE_SETUP in src/lib/runtimeSetup.ts: 100,000 future cases and
two models trained on 2,000 other rows. This file loads that exact preamble (so the browser and this
script can never disagree about what the world is) and writes the data the labs draw from.

    python scripts/inference_cases.py world        # the fixture's facts, printed
    python scripts/inference_cases.py sampling     # page 1: src/data/inference/sampling.json
    python scripts/inference_cases.py describe     # page 2: src/data/inference/describe.json
    python scripts/inference_cases.py estimators   # page 3: src/data/inference/bessel.json
    python scripts/inference_cases.py cdf          # page 4: src/data/inference/cdf.json
    python scripts/inference_cases.py normal       # page 5: src/data/inference/normal.json
    python scripts/inference_cases.py chisq        # page 6: src/data/inference/chisq.json
    python scripts/inference_cases.py studentt     # page 7: src/data/inference/studentt.json
    python scripts/inference_cases.py coverage     # page 8: src/data/inference/coverage.json
    python scripts/inference_cases.py tinterval    # page 9: src/data/inference/tinterval.json
    python scripts/inference_cases.py accuracy     # page 10: src/data/inference/wilson.json
    python scripts/inference_cases.py logic        # page 11: src/data/inference/logic.json
    python scripts/inference_cases.py ztests       # page 12: src/data/inference/ztests.json
    python scripts/inference_cases.py ttests       # page 13: src/data/inference/pairing.json
    python scripts/inference_cases.py chitests     # page 14: src/data/inference/slices.json
    python scripts/inference_cases.py power        # page 15: src/data/inference/power.json
    python scripts/inference_cases.py mcnemar      # page 16: src/data/inference/mcnemar.json
    python scripts/inference_cases.py folds        # page 17: src/data/inference/folds.json (~10 min, all cores)
    python scripts/inference_cases.py resample     # page 18: src/data/inference/resample.json (~4 min)
    python scripts/inference_cases.py selection    # page 19: src/data/inference/selection.json (~1 min)
    python scripts/inference_cases.py checklist    # page 20: src/data/inference/finder.json (~2 min; reads the files above)

Every section that writes a file prints what it wrote, so a diff of the output is a diff of the data.
The cells printed ON the pages are checked separately, by scripts/inference_regen.py.
"""
import json
import pathlib
import re
import sys
import time

import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "src" / "data" / "inference"


def load_setup(name="INFERENCE_SETUP"):
    "Run the browser's preamble here, from the same source text, and hand back its namespace."
    src = (ROOT / "src" / "lib" / "runtimeSetup.ts").read_text(encoding="utf-8")
    m = re.search(r"export const " + name + r" = `(.*?)\n`;", src, re.S)
    if not m:
        raise SystemExit(f"{name} not found in runtimeSetup.ts")
    ns = {}
    exec(compile(m.group(1), f"<{name}>", "exec"), ns)
    return ns


def write(name, obj):
    DATA.mkdir(parents=True, exist_ok=True)
    p = DATA / name
    p.write_text(json.dumps(obj, separators=(",", ":")) + "\n", encoding="utf-8")
    print(f"  wrote {p.relative_to(ROOT).as_posix()} ({p.stat().st_size:,} bytes)")


def head(s):
    print()
    print(s)
    print("-" * len(s))


# ---- 1 · the world ------------------------------------------------------------------------------
def world(W):
    head("1 . the world")
    right, right_c, test, N = W["right"], W["right_c"], W["test"], W["N"]
    print(f"  world: {N:,} cases, positives {W['y_world'].mean():.3f}")
    print(f"  the model:      {right.sum():,} right = {right.mean():.5f}")
    print(f"  the challenger: {right_c.sum():,} right = {right_c.mean():.5f}"
          f"   (gap {right_c.mean() - right.mean():+.5f})")
    both = (right & right_c).mean()
    only_m, only_c = (right & ~right_c).mean(), (~right & right_c).mean()
    print(f"  both right {both:.4f}  only the model {only_m:.4f}  only the challenger {only_c:.4f}"
          f"  both wrong {(~right & ~right_c).mean():.4f}")
    k = int(right[test].sum())
    p = right.mean()
    se = np.sqrt(p * (1 - p) / test.size)
    print(f"  your test set: {test.size} cases, {k} right = {k / test.size:.3f};"
          f"  {(k / test.size - p) / se:+.2f} standard errors from the truth")


# ---- 2 · page 1, every score is a sample -------------------------------------------------------
# The page's cell draws 1,000 test sets at each of 50, 200, 500 and 2,000 cases from ONE generator
# seeded 1, in that order. The lab repeats exactly that sequence, so at those four sizes it shows the
# very draws the cell prints, and adds three more sizes from their own generators.
SAMPLING_CELL = (50, 200, 500, 2000)
SAMPLING_EXTRA = {100: 2, 1000: 3, 5000: 4}
DRAWS = 1000


def sampling(W):
    head("2 . page 1: 1,000 test sets at each size")
    right, N = W["right"], W["N"]
    p = float(right.mean())
    draws = {}
    rng = np.random.default_rng(1)
    for n in SAMPLING_CELL:
        draws[n] = [int(right[rng.choice(N, size=n, replace=False)].sum()) for _ in range(DRAWS)]
    for n, seed in SAMPLING_EXTRA.items():
        r = np.random.default_rng(seed)
        draws[n] = [int(right[r.choice(N, size=n, replace=False)].sum()) for _ in range(DRAWS)]
    sizes = sorted(draws)
    print(f"  {'n':>5}  {'mean score':>10}  {'sd':>7}  {'sqrt(p(1-p)/n)':>14}")
    for n in sizes:
        s = np.array(draws[n]) / n
        print(f"  {n:>5}  {s.mean():>10.4f}  {s.std():>7.4f}  {np.sqrt(p * (1 - p) / n):>14.4f}")
    write("sampling.json", {"p": p, "N": int(N), "k": int(right.sum()), "test": int(W["right"][W["test"]].sum()),
                            "sizes": sizes, "draws": [draws[n] for n in sizes]})


# ---- 3 · page 2, centre and spread -------------------------------------------------------------
def describe(W):
    head("3 . page 2: the model's loss on each of your 500 test cases")
    model, Xw, yw, test = W["model"], W["X_world"], W["y_world"], W["test"]
    loss = -np.log(model.predict_proba(Xw[test])[np.arange(test.size), yw[test]])
    x = np.sort(loss)
    q1, q3 = np.percentile(x, [25, 75])
    print(f"  mean {x.mean():.4f}  median {np.median(x):.4f}  sd {x.std():.4f}  IQR {q3 - q1:.4f}"
          f"  max {x.max():.3f}  sum {x.sum():.3f}")
    print(f"  five largest {np.round(x[-5:][::-1], 3)}; their share {x[-5:].sum() / x.sum():.4f}")
    print(f"  {'left out':>8}  {'mean':>7}  {'median':>7}  {'sd':>7}  {'IQR':>7}")
    for k in (0, 5, 10, 25, 50):
        r = x[:x.size - k]
        a, b = np.percentile(r, [25, 75])
        print(f"  {k:>8}  {r.mean():>7.4f}  {np.median(r):>7.4f}  {r.std():>7.4f}  {b - a:>7.4f}")
    wrong = ~W["right"][test]
    print(f"  {wrong.sum()} wrong cases, mean loss {loss[wrong].mean():.3f}; {(~wrong).sum()} right,"
          f" mean loss {loss[~wrong].mean():.3f}")
    write("describe.json", {"loss": [round(float(v), 6) for v in x]})


# ---- 4 · page 3, estimators and the n - 1 -------------------------------------------------------
# The lab draws its own samples in the browser, from the world's 100,000 per-case losses. They are
# stored to three decimals as (value, count) pairs, which keeps the file small and changes the true
# variance in the sixth decimal only (printed below, so the claim is checked every run).
def estimators(W):
    head("4 . page 3: the world's loss on every case, and the two variance recipes")
    model, Xw, yw, N = W["model"], W["X_world"], W["y_world"], W["N"]
    lw = -np.log(model.predict_proba(Xw)[np.arange(N), yw])
    mu, s2 = lw.mean(), lw.var()
    k4 = ((lw - mu) ** 4).mean() / s2 ** 2
    print(f"  world losses: mean {mu:.5f}  variance {s2:.5f}  sd {np.sqrt(s2):.5f}  kurtosis {k4:.1f}"
          f"  max {lw.max():.3f}")
    r = np.round(lw, 3)
    print(f"  to three decimals: mean {r.mean():.5f}  variance {r.var():.5f}")
    rng = np.random.default_rng(5)
    print(f"  {'n':>3}  {'E[/n]/truth':>11}  {'E[/(n-1)]/truth':>15}  {'sd of /(n-1)':>12}  {'below truth':>11}"
          f"  {'E[s]/sigma':>10}")
    for n in (2, 3, 5, 10, 30):
        x = lw[rng.integers(0, N, size=(200_000, n))]
        vn, vu = x.var(axis=1), x.var(axis=1, ddof=1)
        print(f"  {n:>3}  {vn.mean() / s2:>11.4f}  {vu.mean() / s2:>15.4f}  {vu.std():>12.4f}"
              f"  {np.mean(vu < s2):>11.3f}  {np.sqrt(vu).mean() / np.sqrt(s2):>10.4f}")
        if n == 5:
            r = vu / s2
            five = (r, x)
    r, x = five
    print(f"  at n = 5 the /(n-1) estimate's median is {np.median(r):.3f} of the truth; the {np.mean(r > 1):.1%} of"
          f" samples above the truth average {r[r > 1].mean():.2f} times it; {np.mean(x.max(axis=1) > 2):.1%} of"
          f" samples hold a loss above 2")
    v, c = np.unique(np.rint(lw * 1000).astype(int), return_counts=True)
    write("bessel.json", {"N": int(N), "v": v.tolist(), "c": c.tolist()})


# ---- 5 · page 4, the CDF and its inverse --------------------------------------------------------
# Two random variables from the world, one discrete and one (nearly) continuous:
#   K, the number right on a test set of 500 drawn without replacement -- exactly hypergeometric,
#      computed here with scipy (the page's cell counts it with log-gamma; two routes, one answer);
#   L, the loss on one case drawn from the 100,000 -- its CDF is the share of the world at or below x.
# The lab reads F on a grid and Q on a grid of probabilities; both are exact for the world.
def cdf(W):
    from scipy import stats
    head("5 . page 4: the CDF of a test-set score and of one case's loss")
    model, Xw, yw, N, right = W["model"], W["X_world"], W["y_world"], W["N"], W["right"]
    R = int(right.sum())
    Kd = stats.hypergeom(N, R, 500)
    ks = np.arange(380, 461)
    pmf, F = Kd.pmf(ks), Kd.cdf(ks)
    print(f"  K: mean {Kd.mean():.3f}  sd {Kd.std():.3f}  F(412) {Kd.cdf(412):.5f}  Q(0.05) {int(Kd.ppf(0.05))}"
          f"  F(407) {Kd.cdf(407):.5f}  F(408) {Kd.cdf(408):.5f}  mass outside 380..460 {1 - F[-1] + Kd.cdf(379):.1e}")
    for k in (405, 407, 408, 410, 412, 414, 415, 420, 425, 429, 430, 435):
        print(f"    F({k}) = {Kd.cdf(k):.5f}   P(K = {k}) = {Kd.pmf(k):.5f}")
    loss = -np.log(model.predict_proba(Xw)[np.arange(N), yw])
    xs = np.sort(loss)
    grid = np.round(np.arange(0, 5.0001, 0.01), 2)
    Fl = np.searchsorted(xs, grid, side="right") / N
    us = np.round(np.arange(0, 1.0001, 0.001), 3)
    Ql = np.quantile(loss, us, method="inverted_cdf")
    print(f"  L: F(0.2) {Fl[20]:.4f}  F(0.5) {Fl[50]:.4f}  F(1) {Fl[100]:.4f}  F(2) {Fl[200]:.4f}  F(3) {Fl[300]:.4f}"
          f"  F(ln 2) {np.searchsorted(xs, np.log(2), side='right') / N:.5f} (accuracy {right.mean():.5f})")
    print(f"     Q(0.5) {Ql[500]:.4f}  Q(0.9) {Ql[900]:.4f}  Q(0.99) {Ql[990]:.4f}  mean {loss.mean():.4f}")
    write("cdf.json", {
        "score": {"k0": int(ks[0]), "pmf": [round(float(v), 7) for v in pmf], "F": [round(float(v), 6) for v in F],
                  "mean": round(float(Kd.mean()), 3), "obs": int(right[W["test"]].sum())},
        "loss": {"dx": 0.01, "F": [round(float(v), 5) for v in Fl], "du": 0.001,
                 "Q": [round(float(v), 4) for v in Ql], "mean": round(float(loss.mean()), 5),
                 "acc": round(float(right.mean()), 5)},
    })


# ---- 6 · page 5, the standard normal and z-scores -----------------------------------------------
# Two statistics of a test set of n cases, each standardised and laid against the normal curve:
#   K, the number right (n drawn without replacement): exact hypergeometric, as on page 4;
#   the mean loss over n cases drawn independently from the world: simulated, 20,000 test sets per n.
# The simulation repeats the page's CLT cell draw for draw (one generator seeded 8; for each n in
# order, 20 chunks of 1,000 test sets), so at every size the lab shows the very test sets the cell
# printed. Shares are stored as counts on a z-grid of 0.1 from -4 to 5.
NORMAL_SIZES = (5, 30, 100, 500, 2000)
Z_LO, Z_HI, Z_STEP = -4.0, 5.0, 0.1


def normal(W):
    from scipy import stats
    head("6 . page 5: test-set statistics against the standard normal")
    model, Xw, yw, N, right = W["model"], W["X_world"], W["y_world"], W["N"], W["right"]
    R = int(right.sum())
    zs = np.round(np.arange(Z_LO, Z_HI + 1e-9, Z_STEP), 1)
    score = {}
    for n in NORMAL_SIZES:
        Kd = stats.hypergeom(N, R, n)
        mu, sd = float(Kd.mean()), float(Kd.std())
        k0 = max(0, int(np.ceil(mu + Z_LO * sd)))
        k1 = min(n, int(np.floor(mu + Z_HI * sd)))
        ks = np.arange(k0, k1 + 1)
        score[n] = {"mu": round(mu, 4), "sd": round(sd, 4), "k0": k0,
                    "pmf": [round(float(v), 7) for v in Kd.pmf(ks)], "F": [round(float(v), 7) for v in Kd.cdf(ks)],
                    "Fbelow": round(float(Kd.cdf(k0 - 1)), 7)}
        lo, hi = mu - 1.96 * sd, mu + 1.96 * sd
        print(f"  K, n = {n:>4}: mean {mu:9.3f}  sd {sd:7.3f}  window {k0}..{k1}"
              f"  below mean-1.96sd {Kd.cdf(np.ceil(lo) - 1):.4f}  above mean+1.96sd {1 - Kd.cdf(np.floor(hi)):.4f}")
    loss = -np.log(model.predict_proba(Xw)[np.arange(N), yw])
    mu, sigma = loss.mean(), loss.std()
    print(f"  one case's loss: mean {mu:.4f}  sd {sigma:.4f}")
    rng = np.random.default_rng(8)
    mean_loss = {}
    for n in NORMAL_SIZES:
        means = np.concatenate([loss[rng.integers(0, N, (1000, n))].mean(axis=1) for _ in range(20)])
        se = sigma / np.sqrt(n)
        z = (means - mu) / se
        cum = [int(np.sum(z <= v + 1e-12)) for v in zs]
        lo, hi = mu - 1.96 * se, mu + 1.96 * se
        below, above = int(np.sum(means < lo)), int(np.sum(means > hi))
        q_lo, q_hi = np.quantile(means, [0.025, 0.975])
        mean_loss[n] = {"se": round(float(se), 6), "cum": cum, "below": below, "above": above,
                        "q": [round(float(q_lo), 4), round(float(q_hi), 4)], "over": int(np.sum(z > Z_HI))}
        print(f"  mean loss, n = {n:>4}: se {se:.4f}  below {below / means.size:.4f}  above {above / means.size:.4f}"
              f"  normal's range {lo:.3f}..{hi:.3f}  simulated {q_lo:.3f}..{q_hi:.3f}  beyond z = 5 {np.mean(z > Z_HI):.4f}")
    write("normal.json", {
        "sizes": list(NORMAL_SIZES), "z": [Z_LO, Z_HI, Z_STEP], "reps": 20000,
        "score": {str(n): v for n, v in score.items()},
        "loss": {"mu": round(float(mu), 6), "sigma": round(float(sigma), 6),
                 "by_n": {str(n): v for n, v in mean_loss.items()}},
        "obs": int(right[W["test"]].sum()),
    })


# ---- 7 · page 6, the chi-squared distribution --------------------------------------------------
# Three sources of a chi-squared-shaped statistic with k degrees of freedom, each drawn 20,000 times:
#   "squares": Z1^2 + ... + Zk^2 from standard normals -- the definition;
#   "noise":   (n - 1) s^2 / sigma^2 for samples of n = k + 1 values of feature 7, one of the world's two
#              pure-noise columns (make_classification fills them with standard normal draws);
#   "losses":  the same statistic for samples of the world's per-case losses (excess kurtosis 22.6).
# For n = 5, 10, 30, 100 the samples are the very ones the page's coverage cell draws (one generator
# seeded 9; noise then losses; for each n in (5, 10, 30, 100, 1000), 20 chunks of 1,000 samples), so
# the lab and the cell agree to the digit; n = 2 and 3 come from their own generator.
CHI_KS = (1, 2, 4, 9, 29, 99)
CHI_CELL_NS = (5, 10, 30, 100, 1000)
CHI_BINS = 60


def chisq(W):
    from scipy import stats
    head("7 . page 6: chi-squared from squared normals, a noise feature, and the losses")
    model, Xw, yw, N = W["model"], W["X_world"], W["y_world"], W["N"]
    loss = -np.log(model.predict_proba(Xw)[np.arange(N), yw])
    noise = Xw[:, 7]
    print(f"  feature 7: mean {noise.mean():+.4f}  sd {noise.std():.4f}  skew {((noise - noise.mean()) ** 3).mean() / noise.std() ** 3:+.4f}"
          f"  excess kurtosis {((noise - noise.mean()) ** 4).mean() / noise.var() ** 2 - 3:+.4f}")
    print(f"  losses:    excess kurtosis {((loss - loss.mean()) ** 4).mean() / loss.var() ** 2 - 3:.2f}")

    def draws(x, rng, n):
        s2 = np.concatenate([x[rng.integers(0, N, (1000, n))].var(axis=1, ddof=1) for _ in range(20)])
        return (n - 1) * s2 / x.var()

    stat = {"squares": {}, "noise": {}, "losses": {}}
    rng = np.random.default_rng(9)                            # the cell's sequence, replayed
    for name, x in (("noise", noise), ("losses", loss)):
        for n in CHI_CELL_NS:
            q = draws(x, rng, n)
            if n - 1 in CHI_KS:
                stat[name][n - 1] = q
    rng = np.random.default_rng(13)                           # the two smallest samples, on their own
    for name, x in (("noise", noise), ("losses", loss)):
        for n in (2, 3):
            stat[name][n - 1] = draws(x, rng, n)
    rng = np.random.default_rng(12)
    for k in CHI_KS:
        stat["squares"][k] = (rng.standard_normal((20000, k)) ** 2).sum(axis=1)

    by_k = {}
    for k in CHI_KS:
        x0 = 0.0 if k <= 9 else float(np.floor(stats.chi2.ppf(0.0005, k)))
        x1 = float(np.ceil(stats.chi2.ppf(0.9995, k)))
        edges = np.linspace(x0, x1, CHI_BINS + 1)
        lo, hi = stats.chi2.ppf([0.025, 0.975], k)
        grid = np.linspace(x0, x1, 241)[1:] if x0 == 0 else np.linspace(x0, x1, 241)
        entry = {"x0": x0, "x1": x1, "lo": round(float(lo), 4), "hi": round(float(hi), 4),
                 "F": [round(float(v), 6) for v in stats.chi2.cdf(edges, k)],
                 "curve": [[round(float(g), 4), round(float(d), 6)] for g, d in zip(grid, stats.chi2.pdf(grid, k))],
                 "src": {}}
        for name in ("squares", "noise", "losses"):
            q = stat[name][k]
            cum = [int(np.sum(q <= e)) for e in edges]
            entry["src"][name] = {"cum": cum, "over": int(np.sum(q > x1)), "below": int(np.sum(q < lo)),
                                  "above": int(np.sum(q > hi)), "mean": round(float(q.mean()), 3),
                                  "var": round(float(q.var()), 2)}
            print(f"  k = {k:>2}  {name:<7}  mean {q.mean():8.3f}  var {q.var():9.2f} (2k = {2 * k:>3})"
                  f"  below {np.mean(q < lo):.4f}  above {np.mean(q > hi):.4f}  covers {np.mean((q >= lo) & (q <= hi)):.4f}"
                  f"  beyond the frame {np.mean(q > x1):.4f}")
        by_k[str(k)] = entry
    write("chisq.json", {"ks": list(CHI_KS), "reps": 20000, "by_k": by_k})


# ---- 8 · page 7, Student's t ------------------------------------------------------------------------
# The statistic T = (xbar - mu) / (s / sqrt(n)) for samples of n = k + 1 values, 20,000 samples each, from
# three sources whose true mean mu is known:
#   "noise":  values of feature 7, one of the world's two pure-noise columns (normal data);
#   "scores": accuracies on fresh test sets of 100 cases each (each value averages 100 'right' flags);
#   "losses": single cases' losses (skew 3.96).
# For scores at n = 3, 5, 10, 30 and losses at n = 3, 5, 10, 30, 100 the samples are the very ones the
# page's coverage cell draws (one generator seeded 7; scores then losses; 20 chunks of 1,000 samples), so
# the lab and the cell agree to the digit. Coverage counts are computed exactly as the cell computes them.
# A sample whose scores are all equal has s = 0, and T = +-inf: it lies off the frame and is never covered.
T_KS = (1, 2, 4, 9, 29, 99)
T_EDGES = np.round(np.linspace(-6, 6, 61), 2)


def studentt(W):
    from scipy import stats
    head("8 . page 7: Student's t from a noise feature, test-set scores, and the losses")
    model, Xw, yw, N, right = W["model"], W["X_world"], W["y_world"], W["N"], W["right"]
    loss = -np.log(model.predict_proba(Xw)[np.arange(N), yw])
    src = {"noise": (Xw[:, 7], 1), "scores": (right, 100), "losses": (loss, 1)}

    def draws(name, rng, n):
        x, m = src[name]
        return np.concatenate([x[rng.integers(0, N, (1000, n, m))].mean(axis=2) for _ in range(20)])

    vals = {name: {} for name in src}
    rng = np.random.default_rng(7)                            # the cell's sequence, replayed
    for name, sizes in (("scores", (3, 5, 10, 30)), ("losses", (3, 5, 10, 30, 100, 1000))):
        for n in sizes:
            v = draws(name, rng, n)
            if n - 1 in T_KS:
                vals[name][n - 1] = v
    rng = np.random.default_rng(14)
    for name, sizes in (("scores", (2, 100)), ("losses", (2,))):
        for n in sizes:
            vals[name][n - 1] = draws(name, rng, n)
    rng = np.random.default_rng(15)
    for n in (k + 1 for k in T_KS):
        vals["noise"][n - 1] = draws("noise", rng, n)

    grid = np.linspace(-6, 6, 241)
    out = {"ks": list(T_KS), "reps": 20000, "edges": T_EDGES.tolist(),
           "normal": {"F": [round(float(v), 6) for v in stats.norm.cdf(T_EDGES)],
                      "curve": [round(float(d), 6) for d in stats.norm.pdf(grid)]},
           "by_k": {}}
    for k in T_KS:
        n = k + 1
        c = float(stats.t.ppf(0.975, k))
        entry = {"tc": round(c, 4), "F": [round(float(v), 6) for v in stats.t.cdf(T_EDGES, k)],
                 "curve": [round(float(d), 6) for d in stats.t.pdf(grid, k)], "src": {}}
        for name in src:
            v = vals[name][k]
            mu = src[name][0].mean()
            xbar, se = v.mean(axis=1), v.std(axis=1, ddof=1) / np.sqrt(n)
            with np.errstate(divide="ignore", invalid="ignore"):
                T = (xbar - mu) / se
            rec = {"cum": [int(np.sum(T <= e)) for e in T_EDGES],
                   "zcov": int(np.sum(np.abs(xbar - mu) <= 1.96 * se)),
                   "tcov": int(np.sum(np.abs(xbar - mu) <= c * se)),
                   "low": int(np.sum(xbar + c * se < mu)), "high": int(np.sum(xbar - c * se > mu)),
                   "zero": int(np.sum(se == 0))}
            entry["src"][name] = rec
            print(f"  k = {k:>2}  {name:<6}  z covers {rec['zcov'] / 20000:.4f}  t covers {rec['tcov'] / 20000:.4f}"
                  f"  too low {rec['low'] / 20000:.4f}  too high {rec['high'] / 20000:.4f}"
                  f"  left of frame {rec['cum'][0] / 20000:.4f}  right {1 - rec['cum'][-1] / 20000:.4f}"
                  f"  s = 0: {rec['zero']}")
        out["by_k"][str(k)] = entry
    write("studentt.json", out)


# ---- 9 · page 8, what 95% means ------------------------------------------------------------------
# Fresh test sets of n cases (each case drawn independently from the world) at n = 50, 100, 500, 2,000.
# The lab shows them 100 at a time with their z-intervals p_hat +- z sqrt(p_hat(1 - p_hat)/n). The test
# sets are the first 2,000 that the page's coverage cell draws at each n (one generator seeded 8; for each
# n in turn, 10 chunks of 1,000), stored as counts of right answers, so the lab's coverage at any level is
# the cell's arithmetic on the cell's own draws. "The next score" pairs test set i with test set i + 1
# (the last with the first).
COV_NS = (50, 100, 500, 2000)
COV_LEVELS = (0.80, 0.90, 0.95, 0.99)
COV_KEEP = 2000


def coverage(W):
    from statistics import NormalDist
    head("9 . page 8: z-intervals for the accuracy on fresh test sets")
    right, N = W["right"], W["N"]
    p = right.mean()
    z = {lv: NormalDist().inv_cdf(1 - (1 - lv) / 2) for lv in COV_LEVELS}
    rng = np.random.default_rng(8)                            # the cell's sequence, replayed
    out = {"ns": list(COV_NS), "levels": list(COV_LEVELS), "truth": float(p), "keep": COV_KEEP, "k": {}}
    for n in COV_NS:
        k = np.concatenate([right[rng.integers(0, N, (1000, n))].sum(axis=1) for _ in range(10)])
        out["k"][str(n)] = [int(v) for v in k[:COV_KEEP]]
        ph = k[:COV_KEEP] / n
        se = np.sqrt(ph * (1 - ph) / n)
        cov = "  ".join(f"{lv:.0%} {np.mean(np.abs(ph - p) <= z[lv] * se):.4f}" for lv in COV_LEVELS)
        nxt = np.roll(ph, -1)
        inside = "  ".join(f"{lv:.0%} {np.mean(np.abs(nxt - ph) <= z[lv] * se):.4f}" for lv in COV_LEVELS)
        print(f"  n = {n:>4}  first {COV_KEEP:,}: covers  {cov}")
        print(f"  {'':>8}  next score inside  {inside}   past 1.0 at 95%: {int(np.sum(ph + z[0.95] * se > 1))}")
    write("coverage.json", out)


# ---- 10 · page 9, intervals when sigma is unknown ----------------------------------------------------
# Two experiments, each replaying a page cell's draws exactly.
#
# Folds: one generator seeded 9 draws a training set of 2,000 world cases (rng.choice, no replacement, in
# random order), cut in order into 5 folds of 400 (the page's cell) and also 10 folds of 200. Both models
# are cross-validated on it; the "truth" is the model refitted on all 2,000, scored on the 98,000 world
# cases it did not train on. The cell runs the first 200 training sets at 5 folds; this runs 2,000 and the
# lab keeps the first 1,000. Each fold model is also scored on the rest of the world, to give the average
# accuracy of a model trained on 4/5 or 9/10 of 2,000 cases: a fixed target to judge the interval against.
#
# Seeds: ten random forests on the training rows, identical but for the seed. One generator seeded 10
# draws 10 chunks of 1,000 test sets of 500 (independent cases); in each chunk first one shared test set
# per draw (every forest scored on it), then a separate test set per forest. The lab keeps the first 1,000.
#
# Fold and seed scores are stored as sums: for k counts c, S = sum c and V = k sum c^2 - S^2, so the mean
# score is S / (k m) and the sample sd is sqrt(V / (k (k - 1))) / m, exact integers the lab can rebuild.
TI_R = 2000
TI_KEEP = 1000
TI_NT = 2000


def tinterval(W):
    from scipy import stats
    from sklearn.linear_model import LogisticRegression
    from sklearn.tree import DecisionTreeClassifier
    from sklearn.ensemble import RandomForestClassifier
    head("10 . page 9: t-intervals from fold scores and from seeds")
    Xw, yw, N = W["X_world"], W["y_world"], W["N"]
    makers = {"lr": lambda: LogisticRegression(solver="newton-cholesky", tol=1e-12),
              "tree": lambda: DecisionTreeClassifier(max_depth=5, random_state=0)}
    tq = {k: float(stats.t.ppf(0.975, k - 1)) for k in (5, 10)}

    def sums(c):
        c = np.asarray(c, dtype=np.int64)
        return int(c.sum()), int(c.size * np.sum(c * c) - c.sum() ** 2)

    t0 = time.time()
    rng = np.random.default_rng(9)                            # the cell's sequence, replayed
    rec = {(m, k): {"S": [], "V": [], "foldtruth": []} for m in makers for k in (5, 10)}
    truth = {m: [] for m in makers}
    for r in range(TI_R):
        idx = rng.choice(N, TI_NT, replace=False)
        for m, mk in makers.items():
            hit = mk().fit(Xw[idx], yw[idx]).predict(Xw) == yw
            truth[m].append(int(hit.sum() - hit[idx].sum()))
            for k in (5, 10):
                folds = idx.reshape(k, TI_NT // k)
                cnt, ft = [], []
                for j in range(k):
                    tr = np.concatenate([folds[i] for i in range(k) if i != j])
                    f = mk().fit(Xw[tr], yw[tr])
                    cnt.append(int(np.sum(f.predict(Xw[folds[j]]) == yw[folds[j]])))
                    h = f.predict(Xw) == yw
                    ft.append((h.sum() - h[idx].sum()) / (N - TI_NT))
                S, V = sums(cnt)
                rec[(m, k)]["S"].append(S)
                rec[(m, k)]["V"].append(V)
                rec[(m, k)]["foldtruth"].append(float(np.mean(ft)))
        if r in (9, 199, 999):
            print(f"  {r + 1} training sets in {time.time() - t0:.0f}s", flush=True)
    rest = N - TI_NT
    out = {"rest": rest, "nt": TI_NT, "keep": TI_KEEP, "tq": {str(k): round(tq[k], 6) for k in (5, 10)},
           "folds": {}, "seeds": {}}
    lo_all, hi_all = 1.0, 0.0
    for m in makers:
        tr = np.array(truth[m]) / rest
        out["folds"][m] = {"truth": truth[m][:TI_KEEP]}
        for k in (5, 10):
            d = rec[(m, k)]
            S, V = np.array(d["S"]), np.array(d["V"])
            fm = TI_NT // k
            mean = S / (k * fm)
            sd = np.sqrt(V / (k * (k - 1))) / fm
            se = sd / np.sqrt(k)
            mu = float(np.mean(d["foldtruth"]))
            for nm, sl in (("first 200", slice(0, 200)), (f"first {TI_KEEP:,}", slice(0, TI_KEEP)),
                           (f"all {TI_R:,}", slice(None))):
                e = mean[sl] - tr[sl]
                print(f"  {m:<4} k = {k:>2} {nm:>11}: t covers {np.mean(np.abs(e) <= tq[k] * se[sl]):.4f}"
                      f"  1.96 covers {np.mean(np.abs(e) <= 1.96 * se[sl]):.4f}"
                      f"  sd of error {e.std():.4f}  rms s/sqrt(k) {np.sqrt(np.mean(se[sl] ** 2)):.4f}"
                      f"  ratio {e.std() / np.sqrt(np.mean(se[sl] ** 2)):.3f}")
            e = mean - tr
            q = k * mean.var(ddof=1) / np.mean(sd ** 2)
            print(f"  {'':<4} {'':>6} {'':>11}  bias {e.mean():+.4f}; vs the average {k - 1}/{k}-size model ({mu:.4f}):"
                  f" t covers {np.mean(np.abs(mean - mu) <= tq[k] * se):.4f}; mean {mean.mean():.4f}, truth {tr.mean():.4f}"
                  f" (sd {tr.std(ddof=1):.4f}); k Var(mean)/E s^2 {q:.3f} -> fold correlation {(q - 1) / (q + k - 1):.3f}")
            print(f"  {'':<4} {'':>6} {'':>11}  t misses: truth above {np.mean(mean + tq[k] * se < tr):.4f},"
                  f" below {np.mean(mean - tq[k] * se > tr):.4f}")
            out["folds"][m][str(k)] = {"S": d["S"][:TI_KEEP], "V": d["V"][:TI_KEEP]}
            lo_all = min(lo_all, float(np.min((mean - tq[k] * se)[:TI_KEEP])), float(tr[:TI_KEEP].min()))
            hi_all = max(hi_all, float(np.max((mean + tq[k] * se)[:TI_KEEP])), float(tr[:TI_KEEP].max()))

    Xt, yt = W["X_train"], W["y_train"]
    R = np.array([RandomForestClassifier(n_estimators=20, max_depth=5, random_state=s).fit(Xt, yt).predict(Xw) == yw
                  for s in range(10)])
    acc = R.sum(axis=1)
    out["seeds"] = {"truth": [int(a) for a in acc], "world": N, "m": 500}
    print(f"  forests' true accuracies {np.round(acc / N, 4)}; sd {np.std(acc / N, ddof=1):.4f}")
    rng = np.random.default_rng(10)                           # the cell's sequence, replayed
    sh, ow = [], []
    for _ in range(10):
        idx = rng.integers(0, N, (1000, 500))
        sh.append(R[:, idx].sum(axis=2))                      # 10 x 1000: every forest on the same test set
        idx2 = rng.integers(0, N, (10, 1000, 500))
        ow.append(np.array([R[j][idx2[j]].sum(axis=1) for j in range(10)]))
    sh, ow = np.concatenate(sh, axis=1), np.concatenate(ow, axis=1)
    for n in (5, 10):
        target = acc[:n].mean() / N
        out["seeds"][str(n)] = {}
        for nm, C in (("shared", sh), ("own", ow)):
            c = C[:n]
            mean = c.mean(axis=0) / 500
            sd = c.std(axis=0, ddof=1) / 500
            h = tq[n] * sd / np.sqrt(n)
            hz = 1.96 * sd / np.sqrt(n)
            line = f"  {n:>2} seeds, {nm:<6}: t covers {np.mean(np.abs(mean - target) <= h):.4f}" \
                   f" (first {TI_KEEP:,}: {np.mean((np.abs(mean - target) <= h)[:TI_KEEP]):.4f})" \
                   f"  1.96 covers {np.mean(np.abs(mean - target) <= hz):.4f}  average half-width {h.mean():.4f}"
            if nm == "shared":
                hb = 1.96 * np.sqrt(mean * (1 - mean) / 500)
                line += f"  binomial on the mean covers {np.mean(np.abs(mean - target) <= hb):.4f}"
            print(line)
            S = c.sum(axis=0)
            V = n * np.sum(c.astype(np.int64) ** 2, axis=0) - S.astype(np.int64) ** 2
            out["seeds"][str(n)][nm] = {"S": [int(v) for v in S[:TI_KEEP]], "V": [int(v) for v in V[:TI_KEEP]]}
            lo_all = min(lo_all, float(np.min((mean - h)[:TI_KEEP])))
            hi_all = max(hi_all, float(np.max((mean + h)[:TI_KEEP])))
    corr = np.corrcoef(R.astype(float))[np.triu_indices(10, 1)].mean()
    print(f"  mean correlation of right/wrong across forests, case by case: {corr:.3f}")
    print(f"  interval ends and truths kept for the lab span {lo_all:.4f} to {hi_all:.4f}")
    write("tinterval.json", out)


# ---- 11 · page 10, an interval for an accuracy -----------------------------------------------------
# Coverage here is exact, a binomial sum over every count k = 0..n, so nothing is simulated. The lab
# rebuilds the Wald and Wilson intervals itself (closed forms) and needs only the Clopper-Pearson ends,
# which take beta quantiles; they are stored to 10 decimals after checking that no stored end lies within
# 1e-9 of a grid rate (so rounding cannot flip a "does it cover" test). The coverage curves printed here
# are what the lab's curve and readouts must reproduce.
ACC_NS = (20, 50, 100, 500)
ACC_GRID = np.arange(1, 1000) / 1000


def accuracy(W):
    from scipy.stats import binom, beta, norm
    head("11 . page 10: exact coverage of the Wald, Wilson and Clopper-Pearson intervals")
    model, Xw, right = W["model"], W["X_world"], W["right"]
    cw = ~right & (model.predict_proba(Xw).max(axis=1) >= 0.99)
    z = norm.ppf(0.975)
    out = {"ns": list(ACC_NS), "acc": float(right.mean()), "cw": float(cw.mean()), "z": float(z), "cp": {}}
    print(f"  accuracy {right.mean():.5f}; confidently wrong {cw.mean():.5f} ({int(cw.sum())} cases)")
    for n in ACC_NS:
        k = np.arange(n + 1)
        ph = k / n
        h = z * np.sqrt(ph * (1 - ph) / n)
        c = (ph + z ** 2 / (2 * n)) / (1 + z ** 2 / n)
        hw = z / (1 + z ** 2 / n) * np.sqrt(ph * (1 - ph) / n + z ** 2 / (4 * n ** 2))
        lo_cp = np.where(k > 0, beta.ppf(0.025, np.maximum(k, 1), n - k + 1), 0.0)
        hi_cp = np.where(k < n, beta.ppf(0.975, k + 1, np.maximum(n - k, 1)), 1.0)
        ends = np.concatenate([ph - h, ph + h, c - hw, c + hw, lo_cp, hi_cp])
        gap = np.min(np.abs(ends[:, None] - ACC_GRID[None, :]))
        assert gap > 1e-9, (n, gap)
        out["cp"][str(n)] = [[round(float(a), 10), round(float(b), 10)] for a, b in zip(lo_cp, hi_cp)]
        pk = binom.pmf(k[None, :], n, ACC_GRID[:, None])
        for name, (lo, hi) in (("Wald", (ph - h, ph + h)), ("Wilson", (c - hw, c + hw)), ("Clopper-Pearson", (lo_cp, hi_cp))):
            cov = (pk * ((lo[None, :] <= ACC_GRID[:, None]) & (ACC_GRID[:, None] <= hi[None, :]))).sum(axis=1)
            j = int(np.argmin(cov))
            print(f"  n = {n:>3}  {name:<16} average {cov.mean():.4f}  lowest {cov.min():.4f} at {ACC_GRID[j]:.3f}"
                  f"  below 0.93 {np.mean(cov < 0.93):.3f}  at 0.843 {cov[842]:.4f}  at 0.003 {cov[2]:.4f}"
                  f"  at 0.5 {cov[499]:.4f}  gap to grid {gap:.1e}")
    write("wilson.json", out)


# ---- 12 · page 11, the logic of a test -----------------------------------------------------------------
# The lab tests a claimed accuracy against the count from the first n cases of your test set, with the exact
# binomial test, and reports how often a fresh test set would reject the claim. Everything it draws is
# computed in the browser from the binomial; the only data are the counts and the truth. This prints the
# figures the lab must reproduce.
LOGIC_NS = (20, 50, 100, 500)


def logic(W):
    from scipy.stats import binom, beta
    head("12 . page 11: the exact binomial test on your test set")
    right, test = W["right"], W["test"]
    p = float(right.mean())
    out = {"truth": p, "ns": list(LOGIC_NS), "k": {}}
    for n in LOGIC_NS:
        k = int(right[test[:n]].sum())
        out["k"][str(n)] = k
        j = np.arange(n + 1)
        two = lambda q: np.minimum(1, 2 * np.minimum(binom.cdf(j, n, q), binom.sf(j - 1, n, q)))
        type1 = binom.pmf(j, n, p)[two(p) <= 0.05].sum()
        lo, hi = beta.ppf(0.025, k, n - k + 1), beta.ppf(0.975, k + 1, n - k) if k < n else 1.0
        pv = {c: float(min(1, 2 * min(binom.cdf(k, n, c), binom.sf(k - 1, n, c)))) for c in (0.80, p, 0.86, 0.90)}
        print(f"  n = {n:>3}  your count {k:>3}  two-sided p: " + "  ".join(f"{c:.5f} {v:.4f}" for c, v in pv.items())
              + f"  not rejected {lo:.4f} to {hi:.4f}  true claim rejected {type1:.4f}")
    write("logic.json", out)


# ---- 13 · page 12, z-tests -------------------------------------------------------------------------------
# The lab runs A/B experiments in the browser: n fresh cases per arm, each right with its model's rate in the
# world (drawing a case with replacement from the world is exactly a Bernoulli draw at that rate), a pooled
# two-proportion z at 100 checkpoints, and a rule that looks once, 10 times or 100 times and stops at the
# first p <= 0.05. This writes the two rates and the long-run rejection rate of every setting, measured here
# on 20,000 experiments per setting with numpy's generator (the lab's own tally converges to these).
Z_NS = (500, 2000, 5000, 20000)
Z_LOOKS = (1, 10, 100)
Z_REPS = 20000


def ztests(W):
    head("13 . page 12: A/B experiments, looking once or many times")
    pA, pB = float(W["right"].mean()), float(W["right_c"].mean())
    rng = np.random.default_rng(1212)
    out = {"pA": pA, "pB": pB, "ns": list(Z_NS), "looks": list(Z_LOOKS), "reps": Z_REPS, "rate": {}}
    for arms, qB in (("aa", pA), ("ab", pB)):
        for n in Z_NS:
            block = n // 100
            kA = rng.binomial(block, pA, (Z_REPS, 100)).cumsum(axis=1)
            kB = rng.binomial(block, qB, (Z_REPS, 100)).cumsum(axis=1)
            m = block * np.arange(1, 101)
            pool = (kA + kB) / (2 * m)
            se = np.sqrt(pool * (1 - pool) * 2 / m)
            with np.errstate(divide="ignore", invalid="ignore"):
                z = np.where(se > 0, (kB - kA) / m / se, 0.0)
            hit = np.abs(z) >= 1.96                   # the page's and the lab's cut-off
            for L in Z_LOOKS:
                cols = np.arange(100 // L - 1, 100, 100 // L)
                rate = float(hit[:, cols].any(axis=1).mean())
                out["rate"][f"{arms}|{n}|{L}"] = rate
            print(f"  {arms}  n = {n:>5} per arm   looks 1: {out['rate'][f'{arms}|{n}|1']:.4f}   "
                  f"10: {out['rate'][f'{arms}|{n}|10']:.4f}   100: {out['rate'][f'{arms}|{n}|100']:.4f}")
    write("ztests.json", out)


# ---- 14 · page 13, t-tests -------------------------------------------------------------------------------
# The lab compares the model with an early version fitted to the first 200 training rows, by each case's
# log-loss. A test set is n cases drawn with replacement from a fixed pool of 10,000 world cases (both losses
# stored in thousandths, exactly as the lab reads them); "same cases" scores both models on one draw, "separate
# cases" gives each model its own. This writes the pool and each setting's long-run rejection rate at 0.05 over
# 20,000 test sets: the paired t and Welch's t on shared cases, and Welch's t on separate ones.
T_NS = (50, 100, 500, 2000)
T_POOL = 10000
T_REPS = 20000


def ttests(W):
    from scipy.stats import t as tdist
    from sklearn.linear_model import LogisticRegression
    head("14 . page 13: paired and unpaired tests of the early model against the model")
    Xw, yw, N = W["X_world"], W["y_world"], W["N"]
    rows = np.arange(N)
    early = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(W["X_train"][:200], W["y_train"][:200])
    loss = -np.log(W["model"].predict_proba(Xw)[rows, yw])
    loss_e = -np.log(early.predict_proba(Xw)[rows, yw])
    pick = np.random.default_rng(1313).choice(N, T_POOL, replace=False)
    lm = np.rint(loss[pick] * 1000).astype(int)
    le = np.rint(loss_e[pick] * 1000).astype(int)
    a, b = le / 1000, lm / 1000
    d = a - b
    print(f"  world: early {loss_e.mean():.5f}, model {loss.mean():.5f}, gap {(loss_e - loss).mean():.5f}, "
          f"corr {np.corrcoef(loss_e, loss)[0, 1]:.4f}")
    print(f"  pool of {T_POOL:,}: early {a.mean():.5f}, model {b.mean():.5f}, gap {d.mean():.5f}, "
          f"corr {np.corrcoef(a, b)[0, 1]:.4f}, sd of the gap {d.std():.5f}")
    rng = np.random.default_rng(1314)
    out = {"ns": list(T_NS), "reps": T_REPS, "gap": float(d.mean()), "worldGap": float((loss_e - loss).mean()),
           "lm": lm.tolist(), "le": le.tolist(), "rate": {}}

    def welch(A, B):
        n1, n2 = A.shape[1], B.shape[1]
        v1, v2 = A.var(axis=1, ddof=1) / n1, B.var(axis=1, ddof=1) / n2
        tt = (A.mean(axis=1) - B.mean(axis=1)) / np.sqrt(v1 + v2)
        df = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1))
        return 2 * tdist.sf(np.abs(tt), df) <= 0.05

    for n in T_NS:
        hits = {"paired": 0, "welchSame": 0, "welchSep": 0}
        for _ in range(T_REPS // 1000):
            I = rng.integers(0, T_POOL, (1000, n))
            J = rng.integers(0, T_POOL, (1000, n))
            D = d[I]
            tp = D.mean(axis=1) / (D.std(axis=1, ddof=1) / np.sqrt(n))
            hits["paired"] += int(np.sum(np.abs(tp) >= tdist.ppf(0.975, n - 1)))
            hits["welchSame"] += int(np.sum(welch(a[I], b[I])))
            hits["welchSep"] += int(np.sum(welch(a[J], b[I])))
        for k, v in hits.items():
            out["rate"][f"{k}|{n}"] = v / T_REPS
        print(f"  n = {n:>5}   paired {hits['paired'] / T_REPS:.4f}   Welch on the same cases "
              f"{hits['welchSame'] / T_REPS:.4f}   Welch on separate cases {hits['welchSep'] / T_REPS:.4f}")
    write("pairing.json", out)


# ---- 15 · page 14, chi-squared tests -------------------------------------------------------------------
# The lab slices a test set by one feature (2, 5, 10 or 20 slices, cut at the world's quantiles of the feature)
# and asks whether the model's errors depend on the slice: Pearson's X2 on the k x 2 table of right and wrong.
# A test set is n cases drawn with replacement from the whole world, and for that the lab needs only the world's
# counts of right and wrong cases in each twentieth of the feature: 40 cells per feature. Every test set is drawn
# at that resolution, so changing the number of slices re-slices the same cases. This writes the counts and, for
# every setting, the long-run rejection rate at 0.05, the mean X2 and the 99th percentile of X2 (the lab's
# plotting range) over 20,000 test sets.
C_FEATS = (0, 3, 2, 7)
C_KS = (2, 5, 10, 20)
C_NS = (100, 500, 2000)
C_REPS = 20000


def slice_x2(C, k):
    "Pearson's X2 and its df for k x 2 tables made from counts C[..., 20, 2]; empty slices are dropped."
    G = C.reshape(C.shape[:-2] + (k, 20 // k, 2)).sum(axis=-2)
    tot = G.sum(axis=-1)
    col = G.sum(axis=-2)
    E = tot[..., :, None] * col[..., None, :] / tot.sum(axis=-1)[..., None, None]
    with np.errstate(divide="ignore", invalid="ignore"):
        X2 = np.where(E > 0, (G - E) ** 2 / E, 0).sum(axis=(-1, -2))
    return X2, ((tot > 0).sum(axis=-1) - 1) * ((col > 0).sum(axis=-1) - 1)


def chitests(W):
    from scipy.stats import chi2
    head("15 . page 14: do the model's errors depend on a feature's slice?")
    Xw, right, N = W["X_world"], W["right"], W["N"]
    wrong = ~right
    out = {"N": int(N), "feats": list(C_FEATS), "ks": list(C_KS), "ns": list(C_NS), "reps": C_REPS,
           "cells": {}, "rate": {}, "mean": {}, "q99": {}}
    rng = np.random.default_rng(1414)
    for f in C_FEATS:
        t = np.searchsorted(np.quantile(Xw[:, f], np.arange(1, 20) / 20), Xw[:, f])
        C = np.array([[np.sum((t == j) & right), np.sum((t == j) & wrong)] for j in range(20)])
        assert (C.sum(axis=1) == N // 20).all()
        fifth = np.searchsorted(np.quantile(Xw[:, f], [0.2, 0.4, 0.6, 0.8]), Xw[:, f])
        assert (fifth == t // 4).all()                      # the cell's fifths are these twentieths, four at a time
        out["cells"][str(f)] = C.ravel().tolist()            # right, wrong for each twentieth in turn
        X2w, _ = slice_x2(C, 20)
        rates = C.reshape(5, 4, 2).sum(axis=1)
        print(f"  feature {f}: error rate by fifth " + " ".join(f"{v:.3f}" for v in rates[:, 1] / rates.sum(axis=1))
              + f"   world X2 on 20 slices {X2w:.1f}")
        p = C.ravel() / N
        for n in C_NS:
            D = rng.multinomial(n, p, size=C_REPS).reshape(C_REPS, 20, 2)
            line = []
            for k in C_KS:
                X2, df = slice_x2(D, k)
                pv = np.where(df > 0, chi2.sf(X2, np.maximum(df, 1)), 1.0)
                key = f"{f}|{k}|{n}"
                out["rate"][key] = float(np.mean(pv <= 0.05))
                out["mean"][key] = round(float(X2.mean()), 3)
                out["q99"][key] = round(float(np.quantile(X2, 0.99)), 2)
                line.append(f"{k:>2} slices {out['rate'][key]:.4f} (mean {X2.mean():6.2f})")
            print(f"    n = {n:>5}  " + "   ".join(line))
    write("slices.json", out)


# ---- 16 · page 15, power and sample size ---------------------------------------------------------------
# The lab draws fresh test sets from the world for three real gaps and judges each with a two-sided z-test:
# the model's error rate on class 0 against class 1 within one test set, the model's accuracy against the claim
# "86% accurate", and the challenger against the model on separate cases (half the cases each). Drawing n cases
# with replacement from the world makes every count binomial, so the lab needs only the world's counts. This writes
# them and, for every comparison, size and level, the long-run rejection rate, how much the rejected test sets
# exaggerate the true gap (mean |observed gap| over the true gap), and the share of rejections with the wrong sign,
# over 20,000 test sets each; the three levels judge the same draws, as the lab's do.
P_NS = (100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000)
P_ALPHAS = (0.10, 0.05, 0.01)
P_REPS = 20000


def power(W):
    from scipy.stats import norm
    head("16 . page 15: power for three real gaps in the world")
    right, right_c, yw, N = W["right"], W["right_c"], W["y_world"], W["N"]
    wrong = ~right
    n0w, n1w = int((yw == 0).sum()), int((yw == 1).sum())
    w0w, w1w = int(wrong[yw == 0].sum()), int(wrong[yw == 1].sum())
    kA, kB = int(right.sum()), int(right_c.sum())
    pi0, r0, r1, pA, pB = n0w / N, w0w / n0w, w1w / n1w, kA / N, kB / N
    out = {"N": int(N), "cls": [n0w, w0w, n1w, w1w], "kA": kA, "kB": kB, "claim": 0.86, "ns": list(P_NS),
           "alphas": list(P_ALPHAS), "reps": P_REPS, "rate": {}, "ex": {}, "ws": {}}
    truth = {"classes": r0 - r1, "claim": pA - 0.86, "ab": pB - pA}
    print(f"  class 0: {w0w:,} wrong of {n0w:,} ({r0:.5f}); class 1: {w1w:,} of {n1w:,} ({r1:.5f}); "
          f"accuracies {pA:.5f} and {pB:.5f}")
    rng = np.random.default_rng(1515)
    for comp in ("classes", "claim", "ab"):
        for n in P_NS:
            if comp == "classes":
                n0 = rng.binomial(n, pi0, P_REPS)
                n1 = n - n0
                a, b = rng.binomial(n0, r0), rng.binomial(n1, r1)
                with np.errstate(divide="ignore", invalid="ignore"):
                    gap = a / n0 - b / n1
                    e = (a + b) / n
                    z = np.where((n0 > 0) & (n1 > 0) & (e > 0) & (e < 1), gap / np.sqrt(e * (1 - e) * (1 / n0 + 1 / n1)), 0)
            elif comp == "claim":
                gap = rng.binomial(n, pA, P_REPS) / n - 0.86
                z = gap / np.sqrt(0.86 * 0.14 / n)
            else:
                m = n // 2
                a, b = rng.binomial(m, pA, P_REPS), rng.binomial(m, pB, P_REPS)
                gap = (b - a) / m
                q = (a + b) / n
                with np.errstate(divide="ignore", invalid="ignore"):
                    z = np.where((q > 0) & (q < 1), gap / np.sqrt(q * (1 - q) * 2 / m), 0)
            line = []
            for al in P_ALPHAS:
                rej = np.abs(z) >= norm.ppf(1 - al / 2)
                key = f"{comp}|{n}|{al}"
                out["rate"][key] = float(rej.mean())
                out["ex"][key] = round(float(np.abs(gap[rej]).mean() / abs(truth[comp])), 4) if rej.any() else None
                out["ws"][key] = float(np.mean(np.sign(gap[rej]) != np.sign(truth[comp]))) if rej.any() else None
                line.append(f"{al:.2f}: {rej.mean():.4f} x{out['ex'][key]:.2f} wrong {out['ws'][key]:.4f}")
            print(f"  {comp:<7} n = {n:>6}   " + "   ".join(line))
    write("power.json", out)


# ---- 17 · page 16, two models, one test set ------------------------------------------------------
# The lab draws test sets of n cases from the world as four counts (both right, only the model, only the
# challenger, neither) and judges each three ways: McNemar's exact test on the two disagreement counts, the
# unpaired two-proportion z-test on the same cases (the wrong test), and an A/B test that scores each model
# on n/2 cases of its own. A second world removes the lead by swapping the two verdicts of every case on a
# coin flip: the same agreements and disagreement rate, equal accuracies.
def mcnemar_p(b, c):
    "Two-sided exact McNemar p-value, vectorised over arrays of disagreement counts."
    from scipy.stats import binom
    m = b + c
    with np.errstate(invalid="ignore"):
        p = np.minimum(1.0, 2 * binom.cdf(np.minimum(b, c), m, 0.5))
    return np.where(m > 0, p, 1.0)


def mcnemar(W):
    from scipy.stats import norm
    head("17 . page 16: McNemar against the unpaired test and separate cases")
    right, right_c, N = W["right"], W["right_c"], W["N"]
    cells = [int((right & right_c).sum()), int((right & ~right_c).sum()),
             int((~right & right_c).sum()), int((~right & ~right_c).sum())]
    p11, p10, p01, p00 = (v / N for v in cells)
    print(f"  world cells: both {cells[0]:,}, only the model {cells[1]:,}, only the challenger {cells[2]:,}, "
          f"neither {cells[3]:,}")
    worlds = {"real": (p11, p10, p01, p00), "null": (p11, (p10 + p01) / 2, (p10 + p01) / 2, p00)}
    out = {"N": int(N), "cells": cells, "ns": list(P_NS), "reps": P_REPS, "rate": {}}
    z = norm.ppf(0.975)
    rng = np.random.default_rng(1616)
    for wname, probs in worlds.items():
        pA, pB = probs[0] + probs[1], probs[0] + probs[2]
        for n in P_NS:
            k = rng.multinomial(n, probs, P_REPS)
            both, b, c = k[:, 0], k[:, 1], k[:, 2]
            mc = mcnemar_p(b, c) <= 0.05
            kA, kB = both + b, both + c
            q = (kA + kB) / (2 * n)
            with np.errstate(divide="ignore", invalid="ignore"):
                zu = np.where((q > 0) & (q < 1), (kB - kA) / n / np.sqrt(q * (1 - q) * 2 / n), 0)
            m = n // 2
            a2, b2 = rng.binomial(m, pA, P_REPS), rng.binomial(m, pB, P_REPS)
            q2 = (a2 + b2) / n
            with np.errstate(divide="ignore", invalid="ignore"):
                zs = np.where((q2 > 0) & (q2 < 1), (b2 - a2) / m / np.sqrt(q2 * (1 - q2) * 2 / m), 0)
            rates = {"mc": float(mc.mean()), "un": float(np.mean(np.abs(zu) >= z)), "ab": float(np.mean(np.abs(zs) >= z))}
            for t, v in rates.items():
                out["rate"][f"{wname}|{n}|{t}"] = v
            print(f"  {wname:<4} n = {n:>6}   McNemar {rates['mc']:.4f}   unpaired, same cases {rates['un']:.4f}"
                  f"   separate cases {rates['ab']:.4f}")
    write("mcnemar.json", out)


# ---- 18 · page 17, comparing across folds ----------------------------------------------------------
# Each replicate is a fresh 2,000-row dataset drawn from the world, seeded default_rng([1717, r]) so the
# replicates can run in any order on any number of workers. On it three learners (the model's recipe,
# the challenger's recipe and a depth-4 tree) go through 10 x 10 repeated cross-validation (repetition 0
# is the plain 10-fold split, idx in drawn order) and 5 x 2 cross-validation. "Diffs" are counts: the
# second learner's right answers minus the first's on one test fold (200 cases, or 1,000 for 5 x 2).
# The no-gap world swaps the model's and the challenger's verdicts on every case whose coin came up
# heads, the same coin in every fit, so the two swapped learners are mirror images: no gap, exactly.
# The truths are the recipes' average world accuracy when trained on 1,800 rows (the 10-fold models)
# and on 1,000 rows (the 5 x 2 models), scored on the 98,000 world cases outside the dataset.
F_R = 2000
F_KEEP = 1000
F_NT = 2000
_FW = {}


def _folds_init():
    _FW.update(load_setup())


def _folds_rep(r):
    from sklearn.linear_model import LogisticRegression
    from sklearn.tree import DecisionTreeClassifier
    Xw, yw, N = _FW["X_world"], _FW["y_world"], _FW["N"]
    mk = {"lr": lambda: LogisticRegression(solver="newton-cholesky", tol=1e-12),
          "d5": lambda: DecisionTreeClassifier(max_depth=5, random_state=0),
          "d4": lambda: DecisionTreeClassifier(max_depth=4, random_state=0)}
    rng = np.random.default_rng([1717, r])
    idx = rng.choice(N, F_NT, replace=False)
    coin = np.zeros(N, bool)
    coin[idx] = rng.integers(0, 2, F_NT).astype(bool)
    out_mask = np.ones(N, bool)
    out_mask[idx] = False
    Xo, yo = Xw[out_mask], yw[out_mask]
    splits = [idx.reshape(10, F_NT // 10)] + [rng.permutation(idx).reshape(10, F_NT // 10) for _ in range(9)]
    halves = [rng.permutation(idx).reshape(2, F_NT // 2) for _ in range(5)]
    res = {w: {"cv": [], "h": []} for w in ("real", "null", "gap")}
    tr18 = {"real": [], "gap": []}
    tr10 = {"real": [], "gap": []}

    def one(tr, te, truth):
        v, w = {}, {}
        for m, f in mk.items():
            fit = f().fit(Xw[tr], yw[tr])
            v[m] = fit.predict(Xw[te]) == yw[te]
            if truth is not None:
                w[m] = int(np.sum(fit.predict(Xo) == yo))
        a, b, c = v["lr"].astype(int), v["d5"].astype(int), v["d4"].astype(int)
        diffs = {"real": int(b.sum() - a.sum()),
                 "null": int(np.sum(np.where(coin[te], a - b, b - a))),
                 "gap": int(c.sum() - a.sum())}
        if truth is not None:
            truth["real"].append(w["d5"] - w["lr"])
            truth["gap"].append(w["d4"] - w["lr"])
        return diffs

    for s, folds in enumerate(splits):
        for j in range(10):
            tr = np.concatenate([folds[i] for i in range(10) if i != j])
            d = one(tr, folds[j], tr18 if s == 0 else None)
            for wn in res:
                res[wn]["cv"].append(d[wn])
    for h in halves:
        for j in range(2):
            d = one(h[1 - j], h[j], tr10)
            for wn in res:
                res[wn]["h"].append(d[wn])
    full = {}
    for m, f in mk.items():
        full[m] = int(np.sum(f().fit(Xw[idx], yw[idx]).predict(Xo) == yo))
    return {"res": res, "t18": {k: float(np.mean(v)) for k, v in tr18.items()},
            "t10": {k: float(np.mean(v)) for k, v in tr10.items()},
            "full": {"real": full["d5"] - full["lr"], "gap": full["d4"] - full["lr"]}, "rest": int(Xo.shape[0])}


def folds(W):
    import os
    import multiprocessing as mp
    from scipy import stats
    head("18 . page 17: comparing two recipes across folds")
    for v in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS"):
        os.environ[v] = "1"
    t0 = time.time()
    workers = max(1, (os.cpu_count() or 2) - 1)
    reps = []
    with mp.get_context("spawn").Pool(workers, initializer=_folds_init) as pool:
        for i, x in enumerate(pool.imap(_folds_rep, range(F_R), chunksize=4)):
            reps.append(x)
            if i + 1 in (11, 200, 1000, F_R):
                print(f"  {i + 1} datasets in {time.time() - t0:.0f}s ({workers} workers)", flush=True)
    rest = reps[0]["rest"]
    t9, t99, t5 = (float(stats.t.ppf(0.975, d)) for d in (9, 99, 5))
    out = {"keep": F_KEEP, "fold": F_NT // 10, "half": F_NT // 2, "rest": rest,
           "tq": {"9": round(t9, 6), "99": round(t99, 6), "5": round(t5, 6)}, "worlds": {}}
    for wn in ("null", "real", "gap"):
        cv = np.array([x["res"][wn]["cv"] for x in reps], dtype=np.int64)       # R x 100
        hv = np.array([x["res"][wn]["h"] for x in reps], dtype=np.int64)        # R x 10
        if wn == "null":
            mu18 = mu10 = 0.0
        else:
            mu18 = float(np.mean([x["t18"][wn] for x in reps])) / rest
            mu10 = float(np.mean([x["t10"][wn] for x in reps])) / rest
        f = cv / (F_NT // 10)
        k10 = f[:, :10]
        m10, s10 = k10.mean(1), k10.std(1, ddof=1)
        m100, s100 = f.mean(1), f.std(1, ddof=1)
        p = hv / (F_NT // 2)
        dd = p[:, 0::2] - p[:, 1::2]
        s52 = np.sqrt(np.mean(dd ** 2 / 2, axis=1))
        with np.errstate(divide="ignore", invalid="ignore"):
            T = {"k10": m10 / (s10 / np.sqrt(10)), "naive": m100 / (s100 / np.sqrt(100)),
                 "corr": m100 / (s100 * np.sqrt(1 / 100 + 1 / 9)), "x52": p[:, 0] / s52}
        crit = {"k10": t9, "naive": t99, "corr": t99, "x52": t5}
        print(f"  world {wn}: recipe gap at 1,800 rows {mu18:+.5f}, at 1,000 rows {mu10:+.5f}")
        if wn != "null":
            fl = np.array([x["full"][wn] for x in reps]) / rest
            print(f"    this dataset's own gap (fitted on all 2,000): mean {fl.mean():+.5f}, sd {fl.std(ddof=1):.5f},"
                  f" share above 0 {np.mean(fl > 0):.3f}")
        rr = {}
        for t in T:
            rej = np.abs(np.nan_to_num(T[t])) >= crit[t]
            up = np.mean(rej & (np.nan_to_num(T[t]) > 0))
            rr[t] = float(rej.mean())
            print(f"    {t:<5} rejects {rej.mean():.4f} (se {np.sqrt(rej.mean() * (1 - rej.mean()) / F_R):.4f});"
                  f" challenger ahead {up:.4f}, behind {rej.mean() - up:.4f}")
        out["worlds"][wn] = {"mu18": round(mu18, 6), "mu10": round(mu10, 6), "rate": rr}
        # how far the standard errors are off
        print(f"    10-fold: k Var(mean)/E s^2 = {10 * m10.var(ddof=1) / np.mean(s10 ** 2):.3f};"
              f" sd(mean - truth) {np.std(m10 - mu18):.5f} vs rms s/sqrt(10) {np.sqrt(np.mean(s10 ** 2) / 10):.5f}")
        v = m100.var(ddof=1) / np.mean(s100 ** 2)
        print(f"    10x10: Var(mean)/E s^2 = {v:.4f}; minus 1/100 = {v - 0.01:.4f} (the correction assumes 1/9 = 0.1111);"
              f" Var(mean100)/Var(mean10) = {m100.var(ddof=1) / m10.var(ddof=1):.3f}")
        C = np.corrcoef(f.T)
        within = np.mean([C[i, j] for s_ in range(10) for i in range(10 * s_, 10 * s_ + 10)
                          for j in range(10 * s_, 10 * s_ + 10) if i < j])
        across = np.mean([C[i, j] for i in range(100) for j in range(100) if i // 10 != j // 10])
        print(f"    correlation of two fold diffs: same repetition {within:+.4f}, different repetitions {across:+.4f}")
        print(f"    5x2: sd(p11 - truth1000) {np.std(p[:, 0] - mu10):.5f} vs rms s {np.sqrt(np.mean(s52 ** 2)):.5f}")
        S10 = cv[:, :10].sum(1)
        V10 = 10 * (cv[:, :10] ** 2).sum(1) - S10 ** 2
        S100 = cv.sum(1)
        V100 = 100 * (cv ** 2).sum(1) - S100 ** 2
        keep = slice(0, F_KEEP)
        out["worlds"][wn]["d"] = [[int(S10[i]), int(V10[i]), int(S100[i]), int(V100[i]), int(hv[i, 0])]
                                  + [int(hv[i, 2 * j] - hv[i, 2 * j + 1]) for j in range(5)] for i in range(F_KEEP)]
        for t in T:
            rej = np.abs(np.nan_to_num(T[t][keep])) >= crit[t]
            print(f"    first {F_KEEP:,}: {t} rejects {rej.mean():.4f}", end="")
        print()
    print(f"  done in {time.time() - t0:.0f}s")
    if os.environ.get("FOLDS_RAW"):                          # optional: every diff, for exploring
        np.save(os.environ["FOLDS_RAW"], np.array(
            [[x["res"][w]["cv"] + x["res"][w]["h"] for w in ("null", "real", "gap")] for x in reps], dtype=np.int16))
    write("folds.json", out)


# ---- 19 · page 18, when there is no formula ---------------------------------------------------------
# Bootstrap percentile intervals for the model's accuracy, F1 (class 1 positive, threshold 0.5) and AUC on
# fresh test sets of 30, 100 and 500 cases drawn from the world without replacement, seeded
# default_rng([1818, n, r]); each gets B = 2,000 resamples from the same generator. A test set is stored
# for the lab as its labels in increasing order of the model's probability (base64, MSB first) plus the
# number of cases below 0.5: accuracy, F1 and AUC all follow from that (the model's 100,000 scores are
# distinct, so there are no ties). The lab redoes the bootstrap itself (1,000 resamples, mulberry32).
R_NS = (30, 100, 500)
R_SETS = 2000
R_KEEP = 1000
R_B = 2000


def _rs_metrics(w, ys, cut):
    "Accuracy, F1 and AUC for resample weights w (B x n) on labels ys sorted by score; cases >= cut are predicted 1."
    pred = np.arange(ys.size) >= cut
    acc = (w * (pred == ys)).sum(1) / w.sum(1)
    tp = (w * (pred & (ys == 1))).sum(1)
    fp = (w * (pred & (ys == 0))).sum(1)
    fn = (w * (~pred & (ys == 1))).sum(1)
    neg = w * (ys == 0)
    below = np.cumsum(neg, 1) - neg
    with np.errstate(invalid="ignore", divide="ignore"):
        f1 = 2 * tp / (2 * tp + fp + fn)
        auc = (w * ys * below).sum(1) / ((w * ys).sum(1) * neg.sum(1))
    return np.stack([acc, f1, auc])


def _rs_weights(g, B, n):
    r = g.integers(0, n, (B, n)) + (np.arange(B) * n)[:, None]
    return np.bincount(r.ravel(), minlength=B * n).reshape(B, n).astype(float)


def _rs_bca(th, bs, jk):
    from scipy.stats import norm
    z0 = norm.ppf(np.clip(np.mean(bs < th), 1e-4, 1 - 1e-4))
    d = jk.mean() - jk
    den = 6 * ((d ** 2).sum()) ** 1.5
    a = (d ** 3).sum() / den if den > 0 else 0.0
    q = []
    for zq in (norm.ppf(0.025), norm.ppf(0.975)):
        q.append(norm.cdf(z0 + (z0 + zq) / (1 - a * (z0 + zq))))
    return np.quantile(bs, q)


def resample(W):
    import base64
    from sklearn.metrics import f1_score, roc_auc_score
    head("19 . page 18: bootstrap intervals and permutation tests")
    t0 = time.time()
    Xw, yw, test, N = W["X_world"], W["y_world"], W["test"], W["N"]
    pm = W["model"].predict_proba(Xw)[:, 1]
    pc = W["challenger"].predict_proba(Xw)[:, 1]
    hm, hc = (pm >= 0.5).astype(int), (pc > 0.5).astype(int)
    assert np.unique(pm).size == N and np.all(hm == W["model"].predict(Xw)) and np.all(hc == W["challenger"].predict(Xw))
    truth = np.array([np.mean(hm == yw), f1_score(yw, hm), roc_auc_score(yw, pm)])
    truth_c = np.array([np.mean(hc == yw), f1_score(yw, hc), roc_auc_score(yw, pc)])
    names = ("accuracy", "F1", "AUC")
    print("  world: the model    " + "  ".join(f"{a} {v:.5f}" for a, v in zip(names, truth)))
    print("         challenger   " + "  ".join(f"{a} {v:.5f}" for a, v in zip(names, truth_c)))
    print("         lead (c - m) " + "  ".join(f"{a} {v:+.5f}" for a, v in zip(names, truth_c - truth)))

    def store(idx):
        o = np.argsort(pm[idx])
        ys = yw[idx][o].astype(np.uint8)
        cut = int(np.sum(pm[idx] < 0.5))
        return ys, cut, base64.b64encode(np.packbits(ys).tobytes()).decode()

    ys, cut, bits = store(test)
    th = _rs_metrics(np.ones((1, test.size)), ys, cut)[:, 0]
    print("  your test set: " + "  ".join(f"{a} {v:.4f}" for a, v in zip(names, th)))
    out = {"truth": [round(float(v), 6) for v in truth], "B": 1000, "keep": R_KEEP,
           "your": {"n": int(test.size), "cut": cut, "bits": bits}, "sets": {}, "rate": {}}
    for n in R_NS:
        res = np.zeros((3, 3))
        bca = np.zeros(3)
        basic = np.zeros(3)
        pts, wid, miss_pt = [], [], []
        sets = []
        for r in range(R_SETS):
            g = np.random.default_rng([1818, n, r])
            idx = g.choice(N, n, replace=False)
            ys, cut, bits = store(idx)
            if r < R_KEEP:
                sets.append([cut, bits])
            th = _rs_metrics(np.ones((1, n)), ys, cut)[:, 0]
            bs = _rs_metrics(_rs_weights(g, R_B, n), ys, cut)
            jk = _rs_metrics(np.ones((n, n)) - np.eye(n), ys, cut)
            pts.append(th)
            ww = []
            for k in range(3):
                b = bs[k][np.isfinite(bs[k])]
                lo, hi = np.quantile(b, [0.025, 0.975])
                ww.append(hi - lo)
                if truth[k] < lo:
                    res[k, 1] += 1
                    if k == 2:
                        miss_pt.append(th[k])
                elif truth[k] > hi:
                    res[k, 2] += 1
                else:
                    res[k, 0] += 1
                basic[k] += 2 * th[k] - hi <= truth[k] <= 2 * th[k] - lo
                l2, h2 = _rs_bca(th[k], b, jk[k][np.isfinite(jk[k])])
                bca[k] += l2 <= truth[k] <= h2
            wid.append(ww)
        pts, wid = np.array(pts), np.array(wid)
        res /= R_SETS
        bca /= R_SETS
        basic /= R_SETS
        out["sets"][str(n)] = sets
        out["rate"][str(n)] = {"pct": [[round(float(v), 4) for v in row] for row in res],
                               "bca": [round(float(v), 4) for v in bca]}
        print(f"  n = {n} ({time.time() - t0:.0f}s)")
        for k in range(3):
            print(f"    {names[k]:<8} percentile covers {res[k, 0]:.4f} (truth below the interval {res[k, 1]:.4f},"
                  f" above {res[k, 2]:.4f});  BCa covers {bca[k]:.4f}; basic {basic[k]:.4f};  sd of the score {pts[:, k].std(ddof=1):.4f},"
                  f" mean width {wid[:, k].mean():.4f}, corr(score, width) {np.corrcoef(pts[:, k], wid[:, k])[0, 1]:+.2f}")
        if miss_pt:
            print(f"    AUC intervals lying above the truth: their test sets' AUC averages {np.mean(miss_pt):.4f}"
                  f" (all test sets {pts[:, 2].mean():.4f})")
        top = pts[:, 2] >= np.quantile(pts[:, 2], 0.9)
        print(f"    luckiest tenth by AUC: mean AUC {pts[top, 2].mean():.4f}, mean width {wid[top, 2].mean():.4f};"
              f" unluckiest tenth: {pts[pts[:, 2] <= np.quantile(pts[:, 2], 0.1), 2].mean():.4f},"
              f" width {wid[pts[:, 2] <= np.quantile(pts[:, 2], 0.1), 2].mean():.4f}")
    # permutation on your test set (the cell does the same with its own generator)
    y = yw[test]
    b = int(np.sum((hm[test] == y) & (hc[test] != y)))
    c = int(np.sum((hm[test] != y) & (hc[test] == y)))
    print(f"  your test set disagreements: only the model right {b}, only the challenger right {c};"
          f" exact McNemar p = {float(mcnemar_p(np.array(b), np.array(c))):.4f}")
    write("resample.json", out)
    print(f"  done in {time.time() - t0:.0f}s")


# ---- 20 · page 19: many comparisons ------------------------------------------------------------
S_NS = (100, 500, 2000)
S_SETS = 4000
S_ZB = 3.023341  # Bonferroni: the two-sided 1 - 0.05/20 point of the normal


def forests(W):
    "The page's family: 20 random forests, default settings, differing only in their seed."
    from sklearn.ensemble import RandomForestClassifier
    return [RandomForestClassifier(random_state=s, n_jobs=-1).fit(W["X_train"], W["y_train"]) for s in range(20)]


def wilson(k, n, z):
    p = k / n
    c = (p + z * z / (2 * n)) / (1 + z * z / n)
    h = z / (1 + z * z / n) * np.sqrt(p * (1 - p) / n + z * z / (4 * n * n))
    return c - h, c + h


def selection(W):
    from scipy.stats import norm
    head("20 . page 19: the best of 20 equally good forests")
    t0 = time.time()
    Xw, yw, test, N = W["X_world"], W["y_world"], W["test"], W["N"]
    F = forests(W)
    R = np.array([f.predict(Xw) == yw for f in F])                  # 20 x N, right or wrong
    truth = R.mean(1)
    print(f"  fitted and scored in {time.time() - t0:.0f}s")
    print("  world accuracy by seed: " + " ".join(f"{v:.4f}" for v in truth))
    print(f"  range {truth.min():.5f} to {truth.max():.5f} (best seed {truth.argmax()}), mean {truth.mean():.5f}, sd {truth.std():.5f}")
    dis = np.array([[np.mean(R[i] != R[j]) for j in range(20)] for i in range(20)])
    print(f"  two seeds disagree on {dis[np.triu_indices(20, 1)].mean():.4f} of cases on average"
          f" ({dis[np.triu_indices(20, 1)].min():.4f} to {dis[np.triu_indices(20, 1)].max():.4f})")
    sc = R[:, test].mean(1)
    w = int(sc.argmax())
    print(f"  your test set: scores {sc.min():.3f} to {sc.max():.3f}; winner seed {w} at {sc[w]:.3f}, world {truth[w]:.4f}")
    # each world case as a 20-bit pattern of right/wrong (bit s = seed s right)
    code = (R.astype(np.int64) << np.arange(20)[:, None]).sum(0)
    pats, cnt = np.unique(code, return_counts=True)
    print(f"  {pats.size:,} distinct patterns; all 20 right {np.mean(code == 2**20 - 1):.4f}, all wrong {np.mean(code == 0):.4f}")
    bits = ((pats[:, None] >> np.arange(20)) & 1).astype(np.int64)  # P x 20
    cum = np.cumsum(cnt) / N
    fresh = np.random.default_rng(1).choice(np.setdiff1d(np.arange(N), test), size=500, replace=False)
    your = {"k": [int(v) for v in R[:, test].sum(1)], "kf": int(R[w, fresh].sum())}
    print(f"  your test set's winner on the page's 500 untouched cases: {your['kf']}/500")
    out = {"pats": [int(v) for v in pats], "cnt": [int(v) for v in cnt], "zb": S_ZB, "your": your, "rate": {}}
    z1 = 1.959964
    for n in S_NS:
        g = np.random.default_rng([1919, n])
        res = {}
        for mode in ("shared", "own"):
            k = np.zeros((S_SETS, 20))
            for c0 in range(0, S_SETS, 200):
                if mode == "shared":
                    u = np.searchsorted(cum, g.random((200, n)), side="right")
                    k[c0:c0 + 200] = bits[u].sum(1)
                else:
                    u = np.searchsorted(cum, g.random((200, 20, n)), side="right")
                    k[c0:c0 + 200] = bits[u, np.arange(20)[None, :, None]].sum(2)
            fresh_u = np.searchsorted(cum, g.random((S_SETS, n)), side="right")
            win = k.argmax(1)
            kf = bits[fresh_u, win[:, None]].sum(1)
            tw = truth[win]
            r = {"opt": round(float(np.mean(k[np.arange(S_SETS), win] / n - tw)), 5),
                 "fopt": round(float(np.mean(kf / n - tw)), 5),
                 "best": round(float(np.mean(win == truth.argmax())), 4),
                 "gap": round(float(np.mean(truth.max() - tw)), 5)}
            for tag, z in (("raw", z1), ("bon", S_ZB)):
                lo, hi = wilson(k, n, z)
                cov = (lo <= truth) & (truth <= hi)
                wl, wh = lo[np.arange(S_SETS), win], hi[np.arange(S_SETS), win]
                fl, fh = wilson(kf, n, z)
                r[tag] = {"any": round(float(np.mean(~cov.all(1))), 4), "each": round(float(cov.mean()), 4),
                          "win": round(float(np.mean((wl <= tw) & (tw <= wh))), 4),
                          "fresh": round(float(np.mean((fl <= tw) & (tw <= fh))), 4)}
            res[mode] = r
            sd = (k / n).std(0).mean()
            corr = np.corrcoef((k / n).T)[np.triu_indices(20, 1)].mean()
            print(f"  n = {n:>4} {mode:<6}: winner's score - its truth {100 * r['opt']:+.2f} pts, fresh set {100 * r['fopt']:+.2f};"
                  f" winner is the truly best seed {100 * r['best']:.1f}%, truth short of the best by {100 * r['gap']:.3f} pts;"
                  f" sd one score {100 * sd:.2f}, corr of two scores {corr:.3f}")
            for tag in ("raw", "bon"):
                q = r[tag]
                print(f"      {tag}: some interval misses {100 * q['any']:.1f}%  each covers {100 * q['each']:.1f}%"
                      f"  winner's covers {100 * q['win']:.1f}%  fresh covers {100 * q['fresh']:.1f}%")
        out["rate"][str(n)] = res
    print(f"  independent tests: 1 - 0.95^20 = {1 - 0.95 ** 20:.4f};  E max of 20 standard normals"
          f" = {np.mean(np.max(np.random.default_rng(0).standard_normal((200000, 20)), 1)):.4f}")
    # the slice audit of the page's second cell, repeated on fresh 500-case test sets
    from scipy.stats import norm as _n
    right = W["right"]
    g = np.random.default_rng([1919, 7])
    for f in (0, 7):
        edges = np.quantile(W["X_train"][:, f], np.linspace(0, 1, 11)[1:-1])
        sw = np.searchsorted(edges, Xw[:, f])
        wa = np.array([right[sw == k].mean() for k in range(10)])
        rest = np.array([right[sw != k].mean() for k in range(10)])
        P = np.empty((S_SETS, 10))
        for r_ in range(S_SETS):
            idx = g.choice(N, 500, replace=False)
            rr, ss = right[idx], sw[idx]
            na = np.bincount(ss, minlength=10)
            ka = np.bincount(ss, weights=rr, minlength=10)
            pa, pb = ka / na, (rr.sum() - ka) / (500 - na)
            pool = rr.mean()
            z = (pa - pb) / np.sqrt(pool * (1 - pool) * (1 / na + 1 / (500 - na)))
            P[r_] = 2 * _n.sf(np.abs(z))
        o = np.sort(P, 1)
        thr = 0.05 / (10 - np.arange(10))
        holm_k = np.argmin(np.c_[o <= thr, np.zeros(S_SETS, bool)], 1)
        raw_k, bon_k = (P <= 0.05).sum(1), (P <= 0.005).sum(1)
        print(f"  slice audit, feature {f}: world slice minus rest " + " ".join(f"{100 * v:+.1f}" for v in wa - rest))
        print(f"    over {S_SETS:,} test sets of 500: some slice rejected  raw {np.mean(raw_k > 0):.3f}"
              f"  Bonferroni {np.mean(bon_k > 0):.3f}  Holm {np.mean(holm_k > 0):.3f};"
              f"  slices rejected on average  raw {raw_k.mean():.2f}  Bonferroni {bon_k.mean():.2f}  Holm {holm_k.mean():.2f};"
              f"  Holm beat Bonferroni on {np.mean(holm_k > bon_k):.3f} of test sets")
    write("selection.json", out)
    print(f"  done in {time.time() - t0:.0f}s")


# ---- 21 · page 20: which test, and the checklist -------------------------------------------------
# finder.json carries what the lab's seventeen leaves show: the answer each test gives on "your" data (recomputed
# here, not copied from the pages) and, where a tempting neighbour exists, how often each of the two errs or finds a
# real gap. Rates the earlier labs already measured are read from their own data files, so there is one source for
# each; the rest are computed here, exactly where the count is binomial. `project` is the page's second section:
# twenty candidate forests against a shipped model on 1,000 labelled cases, judged four ways, 4,000 times.
K_PROJECTS = 4000


def _from(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def _swap_f1(cells, rng, B=1000):
    """F1 of two models from test sets given as counts C[r, y, hA, hB]: the swap test's p-value, and whether the two
    95% percentile bootstrap intervals, each model on its own, are disjoint."""
    p, apart = [], []
    f1 = lambda tp, fp, fn: 2 * tp / (2 * tp + fp + fn)
    for C in cells:
        n, P = C.sum(), C[1].sum()
        tpA, tpB = C[1, 1, :].sum(), C[1, :, 1].sum()
        fpA, fpB = C[0, 1, :].sum(), C[0, :, 1].sum()
        lead = f1(tpB, fpB, P - tpB) - f1(tpA, fpA, P - tpA)
        m1, m0 = C[1, 0, 1] + C[1, 1, 0], C[0, 0, 1] + C[0, 1, 0]
        a1, a0 = rng.binomial(m1, 0.5, B), rng.binomial(m0, 0.5, B)
        sA = f1(C[1, 1, 1] + a1, C[0, 1, 1] + a0, P - C[1, 1, 1] - a1)
        sB = f1(C[1, 1, 1] + m1 - a1, C[0, 1, 1] + m0 - a0, P - C[1, 1, 1] - m1 + a1)
        p.append((1 + np.sum(np.abs(sB - sA) >= abs(lead) - 1e-12)) / (B + 1))
        ends = []
        for tp, fp in ((tpA, fpA), (tpB, fpB)):
            k = rng.multinomial(n, np.array([tp, fp, P - tp, n - P - fp]) / n, B)
            ends.append(np.quantile(f1(k[:, 0], k[:, 1], k[:, 2]), [0.025, 0.975]))
        apart.append(ends[0][1] < ends[1][0] or ends[1][1] < ends[0][0])
    return np.array(p), np.array(apart)


def checklist(W):
    from scipy.stats import binom, chi2, chi2_contingency, norm, t as tdist
    from sklearn.ensemble import RandomForestClassifier
    from sklearn.linear_model import LogisticRegression
    from sklearn.metrics import f1_score
    head("21 . page 20: which test, and what the checklist is worth")
    t0 = time.time()
    Xw, yw, Xt, yt = W["X_world"], W["y_world"], W["X_train"], W["y_train"]
    right, right_c, test, N = W["right"], W["right_c"], W["test"], W["N"]
    n, k, y, r, rc = 500, int(right[test].sum()), yw[test], right[test], right_c[test]
    z = norm.ppf(0.975)
    your, rate = {}, {}

    # --- how good is one score ---
    your["wilson"] = wilson(k, n, z)
    cw = _from("wilson.json")["cw"]
    kk = np.arange(101)
    pm = binom.pmf(kk, 100, cw)
    ph = kk / 100
    hw = z * np.sqrt(ph * (1 - ph) / 100)
    lo, hi = wilson(kk, 100, z)
    rate["wilson"] = [float(pm[(lo > cw) | (hi < cw)].sum()), float(pm[(ph - hw > cw) | (ph + hw < cw)].sum())]
    rows = np.arange(N)
    loss = -np.log(W["model"].predict_proba(Xw)[rows, yw])
    a = loss[test]
    h = tdist.ppf(0.975, n - 1) * a.std(ddof=1) / np.sqrt(n)
    your["tmean"] = [float(a.mean()), float(a.mean() - h), float(a.mean() + h)]
    d = _from("tinterval.json")
    S, V, tr = (np.array(v, float) for v in (d["folds"]["lr"]["5"]["S"], d["folds"]["lr"]["5"]["V"], d["folds"]["lr"]["truth"]))
    m_, se_ = S / 5 / 400, np.sqrt(V / 5 / 4) / 400 / np.sqrt(5)
    tru = tr / d["rest"]
    rate["tmean"] = [float(np.mean(np.abs(m_ - tru) > q * se_)) for q in (d["tq"]["5"], z)]
    from scipy.stats import bootstrap, rankdata

    def auc(yy, pp, axis=-1):
        rk = rankdata(pp, axis=axis)
        npos = np.sum(yy, axis=axis)
        return (np.sum(rk * yy, axis=axis) - npos * (npos + 1) / 2) / (npos * (yy.shape[axis] - npos))
    pm1 = W["model"].predict_proba(Xw)[test, 1]
    ci = bootstrap((y, pm1), auc, paired=True, n_resamples=2000, random_state=np.random.default_rng(18)).confidence_interval
    your["boot"] = [float(auc(y, pm1)), float(ci.low), float(ci.high)]
    rs = _from("resample.json")["rate"]["30"]
    rate["boot"] = [round(1 - rs["bca"][2], 4), round(1 - rs["pct"][2][0], 4)]

    # --- against a number fixed in advance ---
    kk = np.arange(n + 1)
    p0 = right.mean()
    pmf = binom.pmf(kk, n, 0.86)
    your["exact"] = float(2 * binom.cdf(k, n, 0.86))
    pmf = binom.pmf(kk, n, p0)
    one = np.minimum(binom.cdf(kk, n, p0), binom.sf(kk - 1, n, p0))
    rate["exact"] = [float(pmf[2 * one <= 0.05].sum()), float(pmf[one <= 0.05].sum())]
    T = (a.mean() - 0.45) / (a.std(ddof=1) / np.sqrt(n))
    your["tone"] = [float(T), float(tdist.cdf(T, n - 1))]
    g = np.random.default_rng([2020, 1])
    res = []
    for m in (2000, 50):
        L = loss[g.integers(0, N, (20000, m))] if m < 100 else np.concatenate(
            [loss[g.integers(0, N, (1000, m))] for _ in range(20)])
        tt = (L.mean(1) - loss.mean()) / (L.std(1, ddof=1) / np.sqrt(m))
        res.append(float(np.mean(tt <= tdist.ppf(0.05, m - 1))))
    rate["tone"] = res

    # --- two models ---
    b, c = int(np.sum(r & ~rc)), int(np.sum(~r & rc))
    your["mcnemar"] = [b, c, float(mcnemar_p(np.array(b), np.array(c)))]
    mc = _from("mcnemar.json")["rate"]
    rate["mcnemar"] = [mc["real|5000|mc"], mc["real|5000|un"]]
    your["power"] = mc["real|500|mc"]
    early = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(Xt[:200], yt[:200])
    le = -np.log(early.predict_proba(Xw)[rows, yw])
    dd = (le - loss)[test]
    T = dd.mean() / (dd.std(ddof=1) / np.sqrt(n))
    your["tpair"] = [float(dd.mean()), float(T), float(2 * tdist.sf(abs(T), n - 1))]
    pr = _from("pairing.json")["rate"]
    rate["tpair"] = [pr["paired|500"], pr["welchSame|500"]]
    hm, hc = W["model"].predict(Xw).astype(int), W["challenger"].predict(Xw).astype(int)
    cell = np.array([[[np.sum((yw == i) & (hm == j) & (hc == l)) for l in (0, 1)] for j in (0, 1)] for i in (0, 1)])
    g = np.random.default_rng([2020, 2])
    D = g.multinomial(5000, cell.ravel() / N, 2000).reshape(-1, 2, 2, 2)
    p, apart = _swap_f1(D, g)
    rate["swap"] = [float(np.mean(p <= 0.05)), float(apart.mean())]
    yc = np.array([[[np.sum((y == i) & (hm[test] == j) & (hc[test] == l)) for l in (0, 1)] for j in (0, 1)] for i in (0, 1)])
    p, _ = _swap_f1(yc[None], np.random.default_rng([2020, 3]), 200000)
    your["swap"] = [float(f1_score(y, hm[test])), float(f1_score(y, hc[test])), float(p[0])]
    ab = _from("ztests.json")["rate"]
    rate["ztwo"] = [ab["aa|2000|1"], ab["aa|2000|10"]]
    e0, n0 = int(np.sum(~r & (y == 0))), int(np.sum(y == 0))
    e1, n1 = int(np.sum(~r & (y == 1))), int(np.sum(y == 1))
    q = (e0 + e1) / n
    zz = (e0 / n0 - e1 / n1) / np.sqrt(q * (1 - q) * (1 / n0 + 1 / n1))
    your["ztwo"] = [e0, n0, e1, n1, float(zz), float(2 * norm.sf(abs(zz)))]
    u, v = a[y == 0], a[y == 1]
    v1, v2 = u.var(ddof=1) / u.size, v.var(ddof=1) / v.size
    T, df = (u.mean() - v.mean()) / np.sqrt(v1 + v2), (v1 + v2) ** 2 / (v1 ** 2 / (u.size - 1) + v2 ** 2 / (v.size - 1))
    your["welch"] = [float(u.mean()), float(v.mean()), float(T), float(2 * tdist.sf(abs(T), df))]
    g = np.random.default_rng([2020, 4])
    A, B = g.normal(0, 3, (20000, 10)), g.normal(0, 1, (20000, 40))
    va, vb = A.var(1, ddof=1), B.var(1, ddof=1)
    diff = A.mean(1) - B.mean(1)
    df = (va / 10 + vb / 40) ** 2 / ((va / 10) ** 2 / 9 + (vb / 40) ** 2 / 39)
    sp = np.sqrt((9 * va + 39 * vb) / 48 * (1 / 10 + 1 / 40))
    rate["welch"] = [float(np.mean(2 * tdist.sf(np.abs(diff / np.sqrt(va / 10 + vb / 40)), df) <= 0.05)),
                     float(np.mean(2 * tdist.sf(np.abs(diff / sp), 48) <= 0.05))]
    fr = _from("folds.json")["worlds"]["null"]["rate"]
    rate["corr"] = [fr["corr"], fr["naive"]]
    # your rows, ten repetitions of 10-fold CV: page 17's second cell
    from sklearn.model_selection import RepeatedKFold
    from sklearn.tree import DecisionTreeClassifier
    lead = []
    for tr_, te in RepeatedKFold(n_splits=10, n_repeats=10, random_state=0).split(Xt):
        A = LogisticRegression(solver="newton-cholesky", tol=1e-12).fit(Xt[tr_], yt[tr_])
        B = DecisionTreeClassifier(max_depth=5, random_state=0).fit(Xt[tr_], yt[tr_])
        lead.append(B.score(Xt[te], yt[te]) - A.score(Xt[te], yt[te]))
    lead = np.array(lead)
    T = lead.mean() / (lead.std(ddof=1) * np.sqrt(1 / 100 + 1 / 9))
    your["corr"] = [float(100 * lead.mean()), float(T), float(2 * tdist.sf(abs(T), 99))]

    # --- groups ---
    fifth = np.searchsorted(np.quantile(Xw[:, 0], [0.2, 0.4, 0.6, 0.8]), Xw[test, 0])
    tab = np.array([[np.sum((fifth == j) & r), np.sum((fifth == j) & ~r)] for j in range(5)])
    X2, pv, df, _ = chi2_contingency(tab, correction=False)
    your["chi"] = [float(X2), int(df), float(pv)]
    sl = _from("slices.json")["rate"]
    rate["chi"] = [sl["0|5|500"], sl["0|2|500"]]
    g = np.random.default_rng([1919, 7])                      # page 19's audit, replayed
    for f in (0, 7):
        edges = np.quantile(Xt[:, f], np.linspace(0, 1, 11)[1:-1])
        sw = np.searchsorted(edges, Xw[:, f])
        P = np.empty((S_SETS + 1, 10))
        for r_ in range(S_SETS + 1):
            idx = g.choice(N, 500, replace=False) if r_ < S_SETS else test
            rr, ss = right[idx], sw[idx]
            na = np.bincount(ss, minlength=10)
            ka = np.bincount(ss, weights=rr, minlength=10)
            pool = rr.mean()
            zz = (ka / na - (rr.sum() - ka) / (500 - na)) / np.sqrt(pool * (1 - pool) * (1 / na + 1 / (500 - na)))
            P[r_] = 2 * norm.sf(np.abs(zz))
        o = np.sort(P, 1)
        hk = np.argmin(np.c_[o <= 0.05 / (10 - np.arange(10)), np.zeros(S_SETS + 1, bool)], 1)
        raw = (P <= 0.05).sum(1)
        your[f"holm{f}"] = [int(raw[-1]), int(hk[-1])]
        if f == 7:
            rate["holm"] = [float(np.mean(hk[:-1] > 0)), float(np.mean(raw[:-1] > 0))]

    # --- twenty candidates, one shipped model, 1,000 labelled cases, four ways to judge -----------------------
    F = forests(W)
    R = np.array([f.predict(Xw) == yw for f in F]).astype(np.int32)
    ship = {"400": RandomForestClassifier(400, random_state=0, n_jobs=-1).fit(Xt, yt),
            "10": RandomForestClassifier(10, random_state=0).fit(Xt, yt)}
    tw = R.mean(1)
    fresh = np.random.default_rng(1).choice(np.setdiff1d(np.arange(N), test), size=500, replace=False)
    lab = np.r_[test, fresh]
    mp = np.array([mcnemar_p(np.arange(s + 1), s - np.arange(s + 1)).tolist() + [1.0] * (400 - s) for s in range(401)])
    pval = lambda lo, hi: mp[lo + hi, lo]                     # exact McNemar, looked up
    proj = {"cand": [float(tw.mean()), float(tw.min()), float(tw.max())]}
    print(f"  the twenty: average {tw.mean():.4f}, {tw.min():.4f} to {tw.max():.4f}")
    for name, model in ship.items():
        s = (model.predict(Xw) == yw).astype(np.int32)
        g = np.random.default_rng([2020, 5])
        out = {q: np.empty((K_PROJECTS, 3)) for q in ("same", "bon", "split", "named")}
        yours = {}
        for i in range(K_PROJECTS + 1):
            idx = g.integers(0, N, 1000) if i < K_PROJECTS else lab
            rr, ss = R[:, idx], s[idx]
            hi, lo = rr * (1 - ss), (1 - rr) * ss
            w = int(rr.sum(1).argmax())
            w5 = int(rr[:, :500].sum(1).argmax())
            for q, j, sl_, al in (("same", w, slice(0, 1000), 0.05), ("bon", w, slice(0, 1000), 0.05 / 20),
                                  ("split", w5, slice(500, 1000), 0.05), ("named", 0, slice(0, 1000), 0.05)):
                x1, x0 = int(hi[j, sl_].sum()), int(lo[j, sl_].sum())
                ld = (x1 - x0) / (sl_.stop - sl_.start)
                pv = float(pval(x0, x1))
                if i < K_PROJECTS:
                    out[q][i] = (pv <= al and ld > 0, ld, tw[j] - s.mean())
                else:
                    yours[q] = [j, x1, x0, round(pv, 6)]
        proj[name] = {"ship": float(s.mean()), "yours": yours,
                      "dis": float(np.mean([np.mean(q_ != s) for q_ in R]))}
        print(f"  shipped: {name}-tree forest, world {s.mean():.4f}; disagrees with a candidate on {proj[name]['dis']:.4f};"
              f" candidates truly ahead of it: {int(np.sum(tw > s.mean()))} of 20")
        for q, v in out.items():
            won = v[:, 0] > 0
            proj[name][q] = [round(float(won.mean()), 5), round(float(100 * v[:, 1].mean()), 3), round(float(100 * v[:, 2].mean()), 3),
                             round(float(100 * v[won, 1].mean()), 3) if won.any() else None]
            print(f"    {q:<6} claims a win {100 * won.mean():5.1f}%   reported lead {100 * v[:, 1].mean():+.2f}"
                  f"   true lead {100 * v[:, 2].mean():+.2f}   lead when it claims {proj[name][q][3]}   yours {yours[q]}")
    rate["pick"] = [proj["400"]["split"][0], proj["400"]["same"][0]]
    sel = _from("selection.json")
    rate["bonf"] = [sel["rate"]["500"]["own"]["bon"]["any"], sel["rate"]["500"]["own"]["raw"]["any"]]
    your["pick"] = [int(np.argmax(sel["your"]["k"])), max(sel["your"]["k"]), sel["your"]["kf"]]
    # each of the twenty against the model on your test set, corrected for twenty
    hi, lo = R[:, test] * (1 - r.astype(int)), (1 - R[:, test]) * r.astype(int)
    ps = np.array([pval(int(x), int(v_)) for x, v_ in zip(lo.sum(1), hi.sum(1))])
    your["bonf"] = [float(ps.max()), int(np.sum(ps <= 0.05 / 20))]
    # --- sizes ---
    psi, dl = (cell[:, 0, 1].sum() + cell[:, 1, 0].sum()) / N, right_c.mean() - right.mean()
    z8 = norm.ppf(0.8)
    pq = lambda v: v * (1 - v)
    pa, pb = right.mean(), right_c.mean()
    pbar = (pa + pb) / 2
    rate["power"] = [int(np.ceil((z * np.sqrt(psi) + z8 * np.sqrt(psi - dl ** 2)) ** 2 / dl ** 2)),
                     int(np.ceil(2 * (z * np.sqrt(2 * pq(pbar)) + z8 * np.sqrt(pq(pa) + pq(pb))) ** 2 / dl ** 2))]
    rate["width"] = [int(np.ceil(1.96 ** 2 * 0.84 * 0.16 / w_ ** 2)) for w_ in (0.02, 0.01)]
    clean = lambda o: ({q: clean(v) for q, v in o.items()} if isinstance(o, dict) else
                       [clean(v) for v in o] if isinstance(o, (list, tuple)) else
                       round(float(o), 10) if isinstance(o, (float, np.floating)) else o)
    out = {"your": clean(your), "rate": clean(rate), "project": clean(proj)}
    for q in rate:
        print(f"  {q:<8} right / tempting {clean(rate[q])}   yours {clean(your.get(q, your.get(q + '0')))}")
    write("finder.json", out)
    print(f"  done in {time.time() - t0:.0f}s")


SECTIONS = {"world": world, "sampling": sampling, "describe": describe, "estimators": estimators,
            "cdf": cdf, "normal": normal, "chisq": chisq,
            "studentt": studentt, "coverage": coverage, "tinterval": tinterval,
            "accuracy": accuracy, "logic": logic, "ztests": ztests, "ttests": ttests,
            "chitests": chitests, "power": power, "mcnemar": mcnemar, "folds": folds,
            "resample": resample, "selection": selection, "checklist": checklist}


def main(argv):
    names = argv or list(SECTIONS)
    bad = [n for n in names if n not in SECTIONS]
    if bad:
        raise SystemExit(f"unknown section(s) {bad}; choose from {list(SECTIONS)}")
    t0 = time.time()
    W = load_setup()
    print(f"INFERENCE_SETUP loaded in {time.time() - t0:.1f}s")
    for n in names:
        SECTIONS[n](W)
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
