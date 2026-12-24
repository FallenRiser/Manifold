# Statistical inference — track plan

**Status:** COMPLETE 2026-12-22, 20 of 20 pages (started 2026-10-11). Authority for this track; supersedes any
contradicting note elsewhere.

**Route:** `/learn/statistical-inference` · **Accent:** `--c-fundamentals` (amber; it sits in the
Foundations group beside Math foundations) · **Track lib:** `src/lib/inferenceTrack.ts`
(`INF_TRACK` / `INF_TOTAL` / `INF_DONE`) · **Size:** 20 pages / 5 chapters.

---

## 0. Why this track exists

`docs/syllabus-gap-plan.md` P2. The site had inference only *about regression coefficients*
(linear-regression `hypothesis-tests-and-p-values`, `confidence-intervals`; logistic
`statistical-significance-of-coefficients`) — no one- or two-sample test, no chi-squared
distribution or test, no t-distribution of its own, no CDF page, no interval for a proportion, and
no way to say whether one model beats another. Meanwhile the capstones quote intervals and
compare models on every bake-off page. `depth-audit.md` §0.5 also asks for *"Is this difference
real?"* (paired tests across folds); that page lands here as chapter 5.

Syllabus items this track owns: mean, median, mode, standard deviation; CDF; standard normal;
t-distribution; chi-squared distribution; confidence intervals; z-test, t-test, chi-squared test.
Items P2 listed that belong to the **probability strand rebuild** instead (conditional PDF,
conditional expectation and variance) and P6 (counting) are not in this track.

## 1. The spine

> Every number a model reports was computed on a sample. Inference is reasoning from the one
> sample you have to the cases you will meet — and it measures only the noise of sampling, never
> the error of having sampled the wrong population.

The second clause is the site's own lesson (the routing capstone's random split overstated by ten
points; no interval would have shown it). It is said on page 1 and comes back in chapter 5.

## 2. The running world

A page on sampling needs a population you can see, and real data never shows you one. So the
track builds one and says so. `INFERENCE_SETUP` (in `src/lib/runtimeSetup.ts`):

- `make_classification(102,000 rows, 10 features, 5 informative, 3 redundant, 2 clusters per
  class, class_sep 1.0, flip_y 0.05, random_state 12)`.
- First 2,000 rows train two models: **the model** (`LogisticRegression`, Newton to tol 1e-12 —
  at the default tolerance sklearn 1.8 and Pyodide's 1.3 disagree on 2 of 100,000 predictions) and **the challenger**
  (`DecisionTreeClassifier(max_depth=5)`).
- The other **100,000 rows are the world** — every case the model will ever meet.
- `right`, `right_c`: where each model is right on the world. **True accuracies 0.84293
  (84,293) and 0.85656 (85,656)** — a real 1.36-point gap that small test sets cannot see.
- **Your test set:** `default_rng(0).choice(100_000, 500, replace=False)` → 412 right, **0.824**,
  1.2 standard errors below the truth.

Measured in `scripts/inference_cases.py`. The setup runs in ~3 s natively.

## 3. The page standard

Each concept page is built to `docs/math-pedagogy-plan.md` (one concept per page, a statement
block near the top, 3–4 `<Worked>` examples, ~13 `<Practice>` problems in three bands with full
solutions, a `<Proof>`), plus the house style: a bespoke lab, a `PredictPrompt`, runnable
from-scratch + library code, and content-specific callout titles. Pages never name an exam.

**Three checks guard the numbers:**

| what | checked by |
|---|---|
| worked-example and practice answers | `scripts/math_check.py` (independent recomputation; decimal answers compared to the precision printed) |
| `codeX` → `outX` blocks on the pages | `scripts/inference_regen.py --check` (re-runs each cell natively against `INFERENCE_SETUP`) |
| lab data in `src/data/inference/*.json` | `scripts/inference_cases.py <section>` (written by the script, never by hand) |

## 4. Outline

### Chapter 1 · Sample and population
1. **Every score is a sample** (`/learn/statistical-inference`) — population, parameter,
   statistic, sampling distribution, standard error; the √n law. Lab: *SamplingLab* (draw test
   sets, watch the score's histogram build).
2. **Describing a sample: centre and spread** — mean, median, mode, variance, standard deviation,
   quantiles and IQR; what one outlier does to each. Lab: drag points.
3. **Estimators, bias and the n − 1** — unbiasedness, Bessel's correction proved, MSE = bias² +
   variance, consistency. Lab: /n vs /(n−1) over repeated samples.
4. **The CDF and its inverse** — CDFs discrete and continuous, P(a < X ≤ b) = F(b) − F(a),
   quantiles; why every p-value is a CDF and every critical value an inverse CDF. Lab: shade an
   area, drag a probability back to a quantile.

### Chapter 2 · The three distributions every test uses
5. **The standard normal and z-scores** — standardising, Φ, symmetry; the CLT applied (taught in
   math-foundations `lln-and-clt`, used here).
6. **The chi-squared distribution** — a sum of k squared standard normals; mean k, variance 2k;
   (n−1)s²/σ² ~ χ²ₙ₋₁; an interval for a variance.
7. **Student's t** — Z/√(V/k); heavier tails; t → z; why 5- and 10-fold scores need it.

### Chapter 3 · Confidence intervals
8. **What 95% means** — the z-interval; the coverage experiment; width ∝ 1/√n; sample size for a
   margin. Lab: 100 intervals, the misses highlighted.
9. **Intervals when σ is unknown** (`/t-intervals`) — the t-interval; cross-validation fold scores; seeds.
10. **An interval for an accuracy** (`/accuracy-intervals`) — Wald fails near 0 and 1 and at small n; Wilson; the rule of
    three for zero errors. Lab: coverage against p, the saw-tooth.

### Chapter 4 · Hypothesis tests
11. **The logic of a test** (`/the-logic-of-a-test`) — H₀, statistic, p-value, α, one- vs two-sided, type I and II; what a
    p-value is not; the duality with intervals.
12. **z-tests** (`/z-tests`) — one mean, one proportion, two proportions (the A/B test).
13. **t-tests** (`/t-tests`) — one-sample, two-sample (pooled and Welch), paired; why pairing buys power.
14. **Chi-squared tests** (`/chi-squared-tests`) — goodness of fit; independence in a contingency table; expected counts
    and degrees of freedom.
15. **Power and sample size** (`/power-and-sample-size`) — type II error, the two-distribution picture, how many test cases
    detect a 1-point gain.

### Chapter 5 · Inference for model evaluation
16. **Two models, one test set** (`/two-models-one-test-set`) — McNemar (exact and χ²) against the wrong unpaired test; on the
    running world, the challenger's real 1.36-point lead.
17. **Comparing across folds** (`/comparing-across-folds`) — paired t on CV folds; why folds are not independent; the
    corrected resampled t-test; 5×2 CV.
18. **When there is no formula** (`/when-there-is-no-formula`) — bootstrap intervals (F1, AUC) and permutation tests.
19. **Many comparisons** (`/many-comparisons`) — best of 20 equal configs; family-wise error; Bonferroni and Holm; the
    winner's curse and the untouched test set.
20. **Which test, and the checklist** (`/which-test`) — a decision guide, `DecisionPoint`, the track quiz.

## 5. Band-3 technique catalogue (inference strand)

Standardise before anything else · symmetry of the normal and t (Φ(−z) = 1 − Φ(z)) · complement
for tails · SE² scales as p(1 − p)/n, so compare squares and skip the roots · p(1 − p) ≤ 1/4 for a
worst case · integer counts: an accuracy on n cases is k/n · sums of independent normals are
normal, variances add · χ² is additive in its degrees of freedom · a paired difference is one
sample, not two · only discordant pairs carry information (McNemar) · Bonferroni is the union
bound · an interval and a test are the same object · zero events → the rule of three · re-using
the same sample adds no information.

## 6. Build log

- **2026-10-11** — plan; `INFERENCE_SETUP`; `scripts/inference_cases.py`, `inference_regen.py`;
  `math_check.py` gains decimal answers; track lib, layout, siteMap, catalog, searchIndex; page 1
  *Every score is a sample* with *SamplingLab* (4 worked, 13 problems, 59 answers checked across
  the two maths pages). All three cells re-run in the browser print the published output exactly —
  after switching the logistic regression to a converged Newton fit, since at the default tolerance
  the browser's scikit-learn 1.3 flipped 2 of the 100,000 predictions.
- **2026-10-11** — page 2 *Describing a sample: centre and spread* with *CentreSpreadLab* (the 500
  per-case log-losses with a leave-out-the-k-largest slider, and ten numbers with a movable tenth).
  Real numbers: mean 0.4307 vs median 0.2165; the 5 largest losses carry 9.7% of the total; leaving
  them out moves the sd −18.4% and the median −1.9%. The training-label mode baseline scores 0.486 on
  your test set (labels lean the other way there). Quartiles: numpy's position rule, stated on the
  page. `inference_regen.py` now requires a `codeXLib` with no `outXLib` to print `outX` exactly.
- **2026-10-11** — page 3 *Estimators, bias and the n − 1* (`/estimators-and-bias`) with *BesselLab*
  (samples drawn in the browser from the world's 100,000 per-case losses, stored to three decimals as
  value/count pairs in `bessel.json`; running averages of ÷n and ÷(n − 1) on a log axis, a strip
  showing Σ(x − μ)² = Σ(x − x̄)² + n(x̄ − μ)² on the latest sample, a variance / sd toggle). Measured:
  true variance 0.42301 (kurtosis 25.6); ÷(n − 1) is unbiased at every n yet lands **below** the truth on
  77% of samples of 5 — its median is 0.24 of the truth, and the 22% above it average 3.6×; ÷6 has under
  half the MSE of ÷4 at n = 5; E[s]/σ at n = 5 is 0.723 for the losses vs 0.941 for normal data;
  training-vs-world gaps run from −0.009 (logistic regression: optimism smaller than its own sampling
  luck) to +0.166 (an unlimited tree). Notation from here on: s² is the n − 1 variance, σ̂² the n one.
  The lab's ÷(n − 1) average can sit 1–2% off the truth even at 50,000 samples; a Python replica of the
  lab's generator reproduces it to the digit, and independent numpy repeats spread as widely — the
  page says "settles near".
- **2026-10-11** — page 4 *The CDF and its inverse* (`/the-cdf`) with *CdfLab* (two variables — K, the
  500-case score, exact hypergeometric from scipy; L, one case's loss, F on a 0.01 grid and Q on a 0.001
  grid of the world — and three questions: P(X ≤ x), P(a < X ≤ b), Q(u); labels are placed by testing
  candidate spots against the monotone curve, 922 states audited clean). Measured: F(412) = 0.1352
  (simulated 0.1372); Q(0.05) = 408 with F jumping 0.0450 → 0.0573, so no 5% rule exists on 500 cases;
  **F_L(ln 2) = 0.84293 exactly — accuracy is a CDF reading of the loss**; loss median 0.1794, mean at the
  72nd percentile, Q(0.99) = 3.3177; the 500 test losses through the world's F land 35–73 per tenth
  (chi-squared page can test it); a 5% FPR budget is threshold 0.8673 → TPR 0.4209 (= sklearn's ROC
  point). Problem ids are `f-*` and the math_check key is `fcdf` (a key starting with "c" would mint
  worked ids `c-w*`, colliding in name with page 2's). Also fixed display math overflowing the desktop
  column on pages 1–4 (16 blocks → `gathered`); on phones, blocks scroll inside themselves by design.
- **2026-10-18** — page 5 *The standard normal and z-scores* (`/the-standard-normal`) with *NormalLab*
  (two statistics — the score K, exact hypergeometric, and a test set's mean loss, 20,000 simulated test
  sets of independent cases drawn exactly as the page's CLT cell draws them — at n = 5, 30, 100, 500,
  2,000, on the z scale under φ; questions P(X ≤ x) and the middle 95%; Φ is Hart/West double-precision,
  checked against scipy to 2e-16; 732 states audited for labels out of frame, colliding, or crossing a
  guide line). Measured: your 412 is z = −1.166; Φ(z) = 0.1218 against the exact 0.1352, and **Φ at the
  half step 0.1347** — every tabulated row within 0.006; μ ± 1.96σ holds 95.16% of test sets. The mean
  loss (one case: mean 0.4033, sd 0.6504, skew 3.96) converges from opposite sides: below/above the
  normal's ±1.96 range, 0.0000/0.0513 at n = 5 (whose normal range starts at −0.167), 0.0194/0.0289 at
  500, 0.0225/0.0280 at 2,000. Standardised losses: 4.55% above +1.96, none below −1.96 (lowest z −0.62),
  2.52% beyond 3 sd; StandardScaler'd features 4.4–6.2% beyond 1.96. The CLT cell uses
  `rng.integers` in chunks of 1,000 (vectorised; Pyodide's numpy 1.26 reproduces it exactly). Problem ids
  `z-*`, math_check key `znormal`; sums and differences of normals are checked by numerical integration
  (a narrow density needs finite quad limits — over ±inf mpmath returned 0).
- **2026-10-18** — page 6 *The chi-squared distribution* (`/the-chi-squared-distribution`) with
  *ChiSquareLab* (three sources of (n − 1)s²/σ² at k = 1, 2, 4, 9, 29, 99 — squared normals, feature 7
  (one of the world's two pure N(0, 1) noise columns), and the losses — 20,000 draws each; for n = 5, 10,
  30, 100 the draws replay the page's coverage cell exactly; questions P(X ≤ x) and the middle 95%;
  1,116 states audited clean). Measured: χ² draws give means 1.007 … 28.968 and variances 2.04 … 57.83
  against k and 2k; Φ⁻¹(0.975)² = 3.8415 = the χ²₁ 95% point. **The variance interval holds 94.9–95.3%
  on the noise feature at every n, and 55.8% → 42.8% on the losses as n grows from 5 to 1,000** — more
  data makes it worse, because kurtosis 22.6 makes the statistic's variance 84 at k = 4 (formula 8),
  691.6 predicted vs 696 measured at k = 29. Off-frame shares at k = 99: a fifth of loss samples left,
  an eighth right. The planned likelihood-ratio demo was dropped: unpenalised logistic on the world's
  redundant columns is unstable and differs across sklearn versions; the callout on χ² statistics that
  don't need normal data is text only. Problem ids `x-*`, math_check key `xchisq` (probabilities from
  mpmath's incomplete gamma, quantiles by root-finding, never the page's table); 279 answers in all.
  Display math audited with every `<details>` opened — the Proof is a `details` too, so a sweep that
  only clicks solution toggles misses it.
- **2026-10-18** — page 7 *Student's t* (`/students-t`) with *StudentTLab* (T = (x̄ − μ)/(s/√n) for
  samples of n = k + 1, k = 1, 2, 4, 9, 29, 99, from three sources with a known mean — feature 7 (normal),
  accuracies on fresh 100-case test sets, single losses — 20,000 samples each; questions P(|T| > c) against
  t and the normal, and the 95% interval with z and t coverage and which side t misses on; the scores at
  n = 3–30 and losses at 3–100 replay the coverage cell exactly; 576 states audited clean, readouts match
  the cell). Measured: built from Z/√(V/k), 30.2% of ratios land beyond ±1.96 at k = 1, 12.2% at 4, 5.3% at
  99, and 4.9–5.0% beyond each t 97.5% point. **Five test-set scores: the 1.96 interval covers 87.5%, the t
  interval 94.8%** (three: 80.7% vs 94.9%; thirty: 94.2% vs 95.4%); the scores' t misses lean slightly to
  "too high" (2.6–3.0% vs 2.0–2.3%), a faint mirror of the losses. Losses: t covers 77.3% at n = 5, 87.0% at
  30, 92.3% at 100, 94.6% at 1,000, and the misses are one-sided (22.6% of intervals wholly below the truth,
  0.06% above) because a small sample's x̄ and s are low together. Two 100-case scores tie 7.6% of the time
  (s = 0, an interval of no width), so t covers 92.2% at k = 1. Problem 13 shows fold correlation ρ = 0.1
  across ten folds makes T exactly 1.453 × t₉ and drops the t interval to 84.6%, the hook for *Comparing
  across folds*. Problem ids `t-*`, math_check key `tstudent` (t probabilities from mpmath's regularised
  incomplete beta, densities by mixing a normal over the chi-squared, the fold inflation from the covariance
  matrix); 318 answers in all; the 19-row t table is checked against scipy cell by cell.
- **2026-10-18** — page 8 *What 95% means* (`/what-95-means`) with *CoverageLab* (100 z-intervals at a
  time from fresh test sets of 50, 100, 500 or 2,000 cases at 80/90/95/99%, misses in amber, a running tally
  over up to 2,000 test sets, and a second question of the same intervals: does the NEXT test set's score land
  inside; the test sets are the first 2,000 per n that the coverage cell draws, stored as counts; 640 states
  audited and all 32 final tallies equal the measured rates). Measured: your test set's 95% interval is
  0.7906–0.8574 (contains 0.84293); over 10,000 test sets of 500 the 80/90/95/99% intervals cover
  80.6/89.2/95.1/99.0%, at 2,000 cases 80.3/89.8/95.0/99.0%, **at 50 cases the 95% interval slips to 90.7%**
  and 80 of 2,000 reach above 1.0 (page 10's hook); half-width × √n holds at 0.70–0.71 (= 1.96σ = 0.713);
  **a fresh test set's score lands inside your 95% interval 82.9–84.2% of the time** (theory 2Φ(1.96/√2) − 1
  = 0.834), the page's predict prompt. Single hundreds of 500-case intervals show 2–8 misses. Sample-size table
  (95%, accuracy ≈ 0.84 / worst case): ±0.03 574 / 1,068; ±0.02 1,291 / 2,401; ±0.01 5,164 / 9,604; ±0.005
  20,653 / 38,416. Problem ids `i-*`, math_check key `iconf` (normal quantiles from erfinv, binomial tails in
  exact rationals, the replication chance integrated over the first score, the finite-population factor from
  scipy's hypergeometric variance); 356 answers in all. A wording fix caught in review: a worked trap first
  said 1,048 cases where the arithmetic gives 968.
- **2026-10-19** — page 9 *Intervals when σ is unknown* (`/t-intervals`) with *TIntervalLab* (100 t- or
  1.96-intervals at a time from 5 or 10 scores of four sources — the folds of a fresh 2,000-case training set for
  logistic regression or the depth-5 tree, each judged against that training set's model refitted on all 2,000 and
  scored on the 98,000 world cases it never saw; or ten forests of 20 depth-5 trees, seeds 0–9, all scored on one
  shared test set of 500 or each on its own — plus a running tally and "real error ÷ s/√n"; scores stored as integer
  sums S and V so every interval is rebuilt exactly; 160 states audited and all 16 final tallies equal the script).
  Measured over 2,000 training sets (`inference_cases.py tinterval`, ~13 min): five-fold t-intervals cover **95.0%
  for logistic regression** (1.96: 86.7%; ten folds 94.7% / 92.2%; fold correlation 0.02) and **90.9% for the tree**
  (1.96: 81.8%; ten folds 89.2%), whose real error is 1.19–1.26× what s/√k says: fold correlation 0.05 (q = 1.269 at
  five folds, 1.501 at ten) plus a pessimistic bias (fold trees see 1,600 rows; the 2,000-row tree scores 0.32
  points higher), so its misses lean one way (truth above the interval 6.5%, below 2.6%); against the average
  1,600-row tree it still covers only 92.9%. **Seeds on one shared test set: 41.9% with five seeds, 31.8% with
  ten** (more seeds, less coverage; the forests' right/wrong records correlate 0.83 case by case, real error
  4.7–5.5× s/√n); a test set each: 95.4% / 96.3% (slightly over, since s carries forest-to-forest spread the target
  averages away); the shared test set's own binomial interval on the mean score: 96.3% / 96.6%. Pooling the 2,000
  out-of-fold predictions into one binomial interval covers 95.0% (logistic) / 86.8% (tree) on the lab's 1,000. The
  CV cell trains 2,400 models and takes 28 s in the browser (Pyodide fits run ~2.5× native: logistic 8 ms, tree
  17 ms on 2,000 rows). Problem ids `k-*`, math_check key `kfold` (t quantiles by root-finding, quoted multipliers
  checked to their printed decimals then used as quoted, the shared-error coverage integrated over the shared
  error, the fold correlation solved from the covariance matrix, the too-wide coverage integrated over the
  chi-squared spread); 401 answers in all. One display block overflowed at 1024 (problem 3) → gathered.
- **2026-10-19** — page 10 *An interval for an accuracy* (`/accuracy-intervals`) with *SawtoothLab* (exact coverage
  of the plug-in, Wilson and Clopper–Pearson 95% intervals against every true rate 0.001–0.999 at n = 20, 50, 100,
  500 — the saw-tooth — plus the binomial chance of each count at a chosen rate with the counts whose interval misses
  in amber, presets for the world's accuracy and its confidently-wrong rate; Wald and Wilson rebuilt in the browser,
  Clopper–Pearson ends from `inference_cases.py accuracy`, checked to sit ≥ 1.2e-6 from every grid rate; 312 states
  audited against scipy's exact coverages). Everything on this page is exact (binomial sums), not simulated, except
  the zero-count cell. The world has 5% label noise, so no subset is near 100% accurate (even 99%-confident
  predictions are right only 94.5%); the near-edge rate is **confidently wrong** (wrong at ≥ 0.99 confidence):
  297 cases, 0.297%. Measured: the plug-in interval at the world's accuracy covers 83.7% on 20 cases (58% of
  intervals pass 1), 90.3% on 50 (exact twin of page 8's simulated 90.7%), 95% from 100; at the confidently-wrong
  rate it covers **25.7% on 100 cases** (74% of test sets show zero → 0 ± 0), 77.3% on 500 (71% of intervals start
  below 0), 92.8% on 2,000. Averaged over every rate at n = 50: plug-in 90.2%, **Wilson 95.2%, Clopper–Pearson
  96.9%** (the "exact" one is not closest to 95% — the predict prompt); Wilson's worst is 86.1% within a few
  thousandths of an edge; plug-in below 93% at 40% of rates on 50 cases and 4.6% on 500. Your first 20 cases score
  19/20: plug-in 0.8545–1.0455 misses the truth; Wilson 0.7639–0.9911 holds it. Your test set has 1 confidently
  wrong case in 500 (plug-in −0.0019–0.0059; Wilson 0.0004–0.0112); its first 100 have none (Wilson to 0.037).
  Rule of three on 10,000 drawn test sets: the plug-in one-sided upper end covers 26% / 59% / 80% at 100 / 300 /
  1,000 cases, the exact (beta) one always. Problem ids `w-*`, math_check key `wilson` (Wilson ends as exact roots
  of the quadratic in rational arithmetic, coverage by enumerating counts, zero-count bounds by bisection, the
  one-error Poisson λ = 4.744 by root-finding); 434 answers in all. The checker caught a worked-example slip: 50/53.8416
  = 0.92865, which rounds to 0.9286 (0.9287 comes from z = 1.95996, not the page's 1.96). Two solution blocks
  overflowed at 1024 → gathered.
- **2026-10-19** — page 11 *The logic of a test* (`/the-logic-of-a-test`), chapter 4 opens, with *PValueLab* (the
  exact binomial test of a claimed accuracy on the first 20/50/100/500 cases of your test set: the count's
  distribution under the claim with your tail in amber and the rejecting counts marked, the p-value of that count
  for every claim at once with the not-rejected claims shaded, which is the Clopper–Pearson interval two-sided and a
  one-sided bound otherwise, and the exact chance a fresh test set rejects the claim; everything computed in the
  browser from the binomial, data `inference_cases.py logic` = the four counts 19/46/83/412; 504 states audited
  against scipy, 420 for label layout). The vehicle is the EXACT test (the count is the statistic, the p-value a
  binomial tail) so that page 12 owns the z approximations. The claim is "86% accurate" (the world says 0.84293).
  Measured: your 412/500 rejects 0.86 (one-sided 0.0139, two-sided 0.0279) but not the also-false 0.85 (0.1220);
  the truth gets 0.2716 (its lower tail 0.1358 is binomial; page 4's 0.1352 was the hypergeometric of drawing from
  the 100,000 without replacement, and the page says so). Testing the truth on 10,000 fresh 500-case test sets:
  p-values spread 7–15% per tenth (the last tenth fullest because count 422 alone gets p = 1, 4.9%), 4.3% at or
  below 0.05, 0.8% at 0.01; one side fixed in advance 4.8%; side picked after looking 8.7%. Exact rejection rates
  (two-sided, 0.05): the true claim 0.79% / 2.95% / 3.79% / 4.24% / 4.92% / 4.74% at n = 20 / 50 / 100 / 500 /
  2,000 / 5,000; 0.86 (1.7 points high) 16.5% at 500, 56% at 2,000, 92% at 5,000; 0.90 escapes 92% of 20-case sets.
  Duality: inverting the exact test gives 0.7877–0.8564 (= Clopper–Pearson), the score test 0.7882–0.8549 (= Wilson);
  CP's 95.76% coverage at the truth on 500 cases and the exact test's 4.24% false alarms are one event and its
  complement. Different slices of one test set reject different false claims: the first 50 (46) reject 0.80
  (p = 0.037), the first 100 (83) reject 0.90 (p = 0.041). Problem ids `h-*`, math_check key `htest` (binomial tails
  in exact rationals, normal tails from mpmath, critical counts by scanning, the score boundary as a quadratic root,
  the duality problem filtered against Wilson ends solved there); 467 answers in all. Five display blocks overflowed
  at 1024 → gathered.
- **2026-10-19** — page 12 *z-tests* (`/z-tests`) with *ABTestLab* (A/B experiments on the world: the model in both
  arms or model vs challenger, 500 / 2,000 / 5,000 / 20,000 cases per arm, looking once, 10 or 100 times and stopping
  at the first |z| ≥ 1.96; z paths for the last 40 experiments with the rejections in amber, and the same experiments
  judged once at the end beside the looking rule; each case a Bernoulli draw at its model's world rate, experiment i
  seeded mulberry32(i, n, arms, batch); a Python port reproduced 24 tallies and 8 latest-experiment readouts exactly,
  and 2,000 lab experiments land on the script's 20,000-experiment rates; data `inference_cases.py ztests`). The one
  mean section uses a CALIBRATION z-test (K against Σc with variance Σc(1 − c), the spread fixed by the claim, so z
  not t): on the world the model is under-confident (mean confidence 0.81902 vs accuracy 0.84293) and the challenger
  over-confident (0.88419 vs 0.85656); your 500 cases see neither (z = 1.316 / −1.296, p ≈ 0.19); fresh test sets
  catch them 32% / 51% at 500 and 86% / 97% at 2,000. One proportion: exact vs z at the claim vs continuity-corrected
  vs z at p̂ on slices of your test set — 16/20 vs 0.95: 0.0318 / 0.0021 / 0.0103 / 0.0935; 19/20 vs 0.80: 0.1384 /
  0.0935 / 0.1623 / **0.0021**; 83/100 vs 0.90: 0.0412 / 0.0196 / 0.0303 / 0.0624; 412/500 vs 0.86: 0.0279 / 0.0203 /
  0.0241 / 0.0345. **statsmodels `proportions_ztest(k, n, p0)` uses p̂'s variance by default** (0.0345); pass
  `prop_var=p0` for the score test (0.0203); it also does not vectorise ("more than two samples"). A/B (pooled z,
  10,000 experiments): A/A ≈ 5% at every size; power for the real 1.36-point gap 8.5% / 14.5% / 22% / 48% / 97% at
  500 / 1,000 / 2,000 / 5,000 / 20,000 per arm; the seeded single experiment saw 0.858 vs 0.859 (p = 0.95). Peeking
  (A/A, 2,000 per arm): 1 / 2 / 5 / 10 / 20 / 50 / 100 looks → 5.1 / 8.3 / 13.8 / 19.0 / 24.3 / 31.7 / 37.1%
  (Armitage, McPherson & Rowe's classic figures), and about half of all false alarms come in the first tenth of an
  experiment. Problem ids `g-*`, math_check key `gauss` (every SE rebuilt in exact rationals, normal tails from
  mpmath, the rule-of-thumb n by scanning, the two-look correlation from partial sums); 507 answers in all. Three
  display blocks overflowed at 1024 → gathered; a long inline formula in problem 7 pushed the page 1px at 320 →
  shortened with q̂ = 1 − p̂.
- **2026-11-03** — page 13 *t-tests* (`/t-tests`) with *PairingLab* (the model against an EARLY model fitted to
  the first 200 training rows, by each case's log-loss — the challenger cannot be used: its depth-5 tree gives 974 world
  cases a probability of exactly 0, so an infinite log-loss; world mean losses 0.42981 vs 0.40327, gap 0.02654, case
  correlation 0.968, early worse on only 56% of cases. Test sets of 50 / 100 / 500 / 2,000 drawn from a fixed pool of
  10,000 world cases (losses in thousandths, pool gap 0.0258), both models on the same cases or each on its own; a
  scatter of the pairs and the last 20 test sets' Welch and paired 95% intervals; seeded mulberry32(i, n, design,
  batch); a Python port with scipy reproduced all 40 tiles, 8 notes and the amber-interval counts exactly, the lab's
  own t tail (Lanczos lgamma + continued-fraction incomplete beta) matches scipy to 1e-12 for df 1 to 3,500
  including fractional df, and 2,000 lab test sets land on the long-run rates; data `inference_cases.py ttests`).
  One sample: your 500 losses vs a 0.45 target, t = −0.661, one-sided p = 0.254; testing the TRUE mean loss on fresh
  test sets, the losses reject "too low" 9.6% / "too high" 0.4% at n = 50 and a one-sided "below target" verdict
  12.9% (500: 7.4%, 2,000: 6.1%), a normal noise feature 2.5% each side at every n. Cause: corr(x̄, s²) = γ/√(κ − 1)
  = 0.80 at every n for the losses (Cov(x̄, s²) = μ₃/n, in the proof). Two samples: class 0 vs class 1 losses (world
  0.4524 vs 0.3543), your set p ≈ 0.25 either way; normal size check (10 at sd 3 vs 40 at sd 1): pooled 25.6%,
  Welch 4.9%; reversed: pooled 0.13%. **scipy `ttest_ind` pools by default** (R's `t.test` uses Welch); its result
  has `.df` in Pyodide's scipy too. Paired on your 500: Welch p = 0.58 vs paired p = 0.0029 (SE 0.0428 vs 0.0079);
  fresh test sets: separate-cases Welch 9.9% at 500 / 23% at 2,000, same-cases Welch 1 rejection in 12,000, paired
  93% / 100%, paired on the true gap 5.0%; 500 shared cases ≈ 15,000 separate cases per model. Worked example 4 is
  Student's own paired example (Cushny and Peebles' sleep data: paired t = 4.062, Welch 1.861). Problem ids `p-*`,
  math_check key `paired` (spreads from listed values, t tails from mpmath's incomplete beta, quoted multipliers
  checked, Welch's maximum by scanning, break-even solved symbolically); 557 answers in all. Three display blocks
  overflowed at 1024 → gathered.
- **2026-11-04** — page 14 *Chi-squared tests* (`/chi-squared-tests`) with *SliceLab* (do the model's errors depend on
  a feature? A test set is sliced at the world's quantiles of feature 0, 3, 2 or 7 into 2, 5, 10 or 20 slices and
  Pearson's X² tests the k × 2 table of right and wrong; test sets of 100 / 500 / 2,000 drawn with replacement from the
  whole world, which needs only each feature's 40 counts (twentieth × right/wrong), so changing the slices re-slices the
  same test sets; bars of each slice's error rate with the world's rate as amber ticks, each slice's part of X², and the
  X² of every test set drawn against the chi-squared on k − 1 df; seeded mulberry32(i, feature, n, batch); a Python port
  reproduced all 74 audited states (tiles and notes) and four 2,000-test-set tallies exactly — after making the port
  round like JavaScript's toFixed, which rounds an exact tie up (16.25 → 16.3) where Python rounds to even; the lab's own
  chi-squared tail (incomplete gamma, series + Lentz) matches scipy to 2e-14; data `inference_cases.py chitests`).
  Goodness of fit: your 500 cases in the world's ten tenths of loss (page 4's 56 … 73 … 43) give X² = 22.2 on 9 df,
  p = 0.0083 — 0.80% of 20,000 random test sets are as uneven; the 73 are in the ninth tenth, the borderline cases (true
  class given 0.37–0.57, 57% wrong in the world), 45 of them wrong: that excess is why the test set scored 0.824. Same
  cases in halves / fifths / twentieths: p = 0.0095 / 0.075 / 0.012. Fresh test sets: mean 9.00, variance 18.24, 5.08%
  rejected on 9 df, 3.26% on 10. Independence: errors by class (world 0.1813 vs 0.1329, 9,052/49,922 and 6,655/50,078);
  your table [[196, 47], [216, 41]] gives X² = 0.989 = z², p = 0.32; **scipy `chi2_contingency` applies Yates to a 2 × 2
  by default** (0.769, p = 0.38). Fifths of each feature: eight features change the error rate (feature 0 6% → 26% →
  9%), features 7 and 9 do not even on 100,000 cases (X² 4.5 / 4.2 on 4 df); your 500 find six of the eight. Estimated
  parameters: errors in 50 blocks of 10 against Binomial(10, p̂), 0/1/2/3+: X² = 2.415 on 2 df (p = 0.30); random test
  sets average 2.07 and reject 5.1% (2.2% with 3 df); test sets of 50 groups of a case and its 9 nearest neighbours: X²
  averages 41.7, rejected 99.8%, error count variance 296 vs 66, the binomial 95% interval for accuracy covers 60%.
  Lab long-run rates at 500 cases: feature 0 found 20.1% / 97.7% / 95.5% / 86.6% with 2 / 5 / 10 / 20 slices (halves
  average the hump away), feature 3 (climbs) 18.1 / 19.5 / 16.6 / 12.8%, feature 2 (dips, then climbs) 19.6 / 22.9 /
  28.8 / 32.2%, feature 7 4.5–5.7% everywhere incl. 20 slices of 100 cases (expected errors < 1 per slice). Worked
  example 4: the two models' right/wrong table on your test set, X² = 157.5, unchanged when the off-diagonals swap — the
  independence test cannot say which model is better (McNemar, page 16). Problem 11 is Mendel / Fisher 1936 (41.6 on
  84 df; Fisher's √(2X²) approximation gives 0.000072, his published 0.99993; the exact tail is 0.000029). Problem ids
  `m-*`, math_check key `multinom` (statistics in exact rationals, tails from mpmath's incomplete gamma, quoted 95% points
  root-found, the X² variance formula first confirmed by enumerating small multinomials, merged counts rebuilt from the
  tenths); 609 answers in all. Seven display blocks overflowed at 1024 → gathered; one answer line widened the column
  at 320 → shortened.
- **2026-12-09** — page 15 *Power and sample size* (`/power-and-sample-size`) with *PowerLab* (three real gaps in the
  world judged by two-sided z-tests on fresh test sets: class 0 vs class 1 error rates (4.84 points), the model against
  the claim of 86% (1.71 points below), the challenger against the model with half the cases each (1.36 points); nine
  sizes 100–50,000, levels 0.10/0.05/0.01; the lab draws binomial COUNTS, not cases (exact inversion searching outward
  from the mode, Lanczos lgamma), seeded mulberry32(i, comparison, n, batch); changing the level re-judges the same test
  sets; left: histogram of z with bins anchored at ±c, the no-gap curve and N(μ, sd) with μ = gap/se0, sd = se1/se0;
  right: the power curve on log n with 20,000-set long-run circles and the lab's own tally; a Python port reproduces the
  draws exactly and its 2,000-set tallies sit within 2.5 SE of the long-run rate at all 81 settings; data
  `inference_cases.py power`). Formula: power = Φ((δ − z·SE0)/SE1) + Φ((−δ − z·SE0)/SE1); n80 = 1,771 / 3,339 /
  21,575 (Cohen's h gives 1,763 / 3,405 / 21,567); at 500 cases 0.318 / 0.208 / 0.071. Paired t on page 13's pair needs
  322 cases; slicing (page 14): feature 0 best in fifths (n80 291) and worst in halves (3,148), feature 3 best at 5
  slices, feature 2 at 20. The significance filter: challenger on 1,000 cases rejects 9.1%, and when it does the gap
  averages 5.46 points = 4.00× the truth, 5.3% wrong sign (theory E[Z | Z > c] matches); 200 cases: 8.64×, 21.6%.
  Observed power is a function of p alone (p = 0.05 → 0.500). Problems: CUPED (variance × (1 − ρ²)), design effect
  1 + (m − 1)ρ, Neyman allocation, interval planning = 50% power. Problem ids `b-*`, math_check key `beta`; 650 answers.
  Next page 16 McNemar: about 4,250 cases against 21,575 separate (discordant rates 0.04353 / 0.05716).
  Browser: all five cells match their published output in Pyodide; the port matched 81 of 81 lab states (notes and
  tiles); nine display blocks overflowed at 1024 → gathered; the left panel's last legend line sat at y = 301 → baseline
  raised to 220.
- **2026-12-09** — page 16 *Two models, one test set* (`/two-models-one-test-set`) with *McNemarLab* (fresh test sets drawn
  as four counts — both right, only the model (b), only the challenger (c), neither — by sequential binomials with the
  power page's exact inversion sampler, seeded mulberry32(i, world, n, batch); each judged by McNemar's EXACT test (lower
  tail summed downward from min(b, c) with Lanczos lgamma), the unpaired two-proportion z-test on the same cases, and an
  A/B test with n/2 cases each; a second world removes the lead by swapping the two verdicts of every case on a coin
  flip; left: every test set as a point (b, c) with the exact test's rejection staircase shaded and the unpaired
  rejections ringed; right: three power curves on log n with 20,000-set long-run marks; data `inference_cases.py
  mcnemar`). World cells 79,940 / 4,353 / 5,716 / 9,991; the verdicts' correlation 0.61; variance of the lead per case
  0.1005 shared against 0.2553 separate. Your test set [[392, 20], [39, 49]]: exact p = 0.0183 (mid-p 0.0135), X² 6.119
  (p 0.0134), corrected 5.492 (0.0191); the unpaired test z = 1.652, p = 0.099; paired interval (0.0081, 0.0679), unpaired
  (−0.0070, 0.0830); the two models' own intervals overlap. The 3.8-point lead is 2.8× the truth (McNemar's power at 500
  is 13%). n80: McNemar 4,252, unpaired on the same cases 8,509, separate cases 21,575 (×2 halving × 2.54 correlation).
  No gap: McNemar rejects 2–5% (exact, cautious), the unpaired test 0.15–0.3% at every size (2Φ(−1.96 × 1.5925) =
  0.0018). Exact level given m disagreements averages 3.7% over m = 1–200 (never above 5%), uncorrected X² 4.9% but up to
  12.5% (m = 4) and 6.5% at 11 and 50; mid-p behaves like X²; corrected ≤ 5% like exact. Normal formula 0.160 at 500 vs
  the exact test's 0.130. Worked 4 is a real slice: the top fifth of noise feature 9 (95 cases, 2 vs 9): exact 0.0654,
  X² rejects (0.0348). Side fact: the challenger's whole lead on your test set is in class 1 (class 0: 12 vs 13; class
  1: 8 vs 26). Problems: Fréchet range of ψ for accuracies 0.84/0.86 (0.02–0.30 → n80 391–5,885), parity of c − b,
  the unpaired test's real level from the covariance. Problem ids `n-*`, math_check key `nemar` (exact p-values as
  rational binomial sums counting both tails, chi-squared tails by erfc, sample sizes by integer search); 703 answers in
  all. Browser: all four cells match in Pyodide; the Python port matched 36 of 36 lab states (2 worlds × 9 sizes at 100
  and 1,100 draws), its 2,000-set tallies within 3 SE of the long run at all 54 settings; the left panel's legend sat at
  y = 305 and four-digit y labels hit the axis title → plot bottom 212, left margin 54 above 1,000; seven display blocks
  overflowed at 1024 → gathered. Width sweep: hiding the site chrome collapses the article column to 210 px at ≥ 904
  (the sidebar's grid track stays), so the inline-KaTeX check runs with the normal layout there.
  Next page 17 *Comparing across folds*: paired t on CV folds, why folds are not independent, the corrected resampled
  t-test (Nadeau–Bengio), 5×2 CV (Dietterich 1998, named in page 16's callout).
- **2026-12-09** — page 17 *Comparing across folds* (`/comparing-across-folds`) with *FoldTestLab* (four tests on stored
  fresh 2,000-row datasets: the paired t on one 10-fold run, the naive t on the 100 leads of ten repeated 10-fold runs,
  the Nadeau–Bengio corrected t on the same 100 (multiplier 1/100 + 1/9), Dietterich's 5 × 2 t; three worlds: no gap
  (the model's and the challenger's verdicts swapped case by case on a coin flip held fixed for the dataset), the real
  recipe pair (logistic regression vs the depth-5 tree) and a depth-4 tree; left: the latest 20 intervals per test with
  the truth line (5 × 2's at 1,000 rows), right: share rejected against the 2,000-dataset long run; datasets replayed
  from 1,000 stored per world as integer sums starting at (batch × 337) mod 1,000; data `inference_cases.py folds`,
  2,000 datasets on 11 spawn workers in 18 min, seeded default_rng([1717, r])). Measured: **no gap — naive 43.7%,
  10-fold 4.6%, 5 × 2 3.1%, corrected 0.95%**; real pair (recipe gap +0.07 points at 1,800 rows, −0.81 at 1,000) —
  10-fold 7.3%, naive 53.4%, corrected 4.0%, 5 × 2 5.5% (5.15% of it with the tree behind); depth-4 tree (−1.03 / −1.52)
  — 10-fold 28.6%, corrected 27.6%, 5 × 2 14.5%, naive 80%. Correlation of two leads: same repetition −0.001 (no gap,
  the swap breaks training-overlap links) / 0.04 (real) / 0.07 (depth-4); different repetitions 0.06 / 0.09 / 0.12; real
  pair k Var(mean)/E s² = 1.37 at ten folds, mean of ten repetitions has 74% of one run's variance; effective ρ/(1 − ρ)
  0.057 / 0.097 / 0.134 against the assumed 0.111. The fitted-on-2,000 tree leads by 0.22 points on average (sd 0.67;
  ahead on 65.5% of datasets), so your rows' +1.36 is 1.7 sd high: McNemar on page 16 judged fitted models, CV judges
  recipes. Your rows: 10-fold lead +0.70, t = 0.911, p = 0.386; ten repetitions naive p = 0.0032, corrected 0.387;
  5 × 2 t = −0.545, p = 0.609, mean of the ten leads −0.91 (trained on 1,000). Problem ids `c-*`, math_check key
  `cvcompare` (t and F tails by mpmath's incomplete beta, quoted t points checked then used as quoted, overlaps by
  counting, real levels from the equicorrelated variance, best k by scanning); 748 answers in all. Browser: all six cell
  runs match in Pyodide; 18 lab states match tallies recomputed in Python from the JSON, no text overflow or overlap;
  hints in a problem file need keyed spans (a fragment array threw React's key warning); four display blocks overflowed
  at 1024 → gathered. Width sweep clean.
  Next page 18 *When there is no formula*: bootstrap intervals (F1, AUC) and permutation tests.
- **2026-12-10** — page 18 *When there is no formula* (`/when-there-is-no-formula`) with *ResampleLab* (the bootstrap
  made visible: one test set's 1,000 resampled scores as bars against the score's real spread over the stored fresh test
  sets as an outline, world value and percentile interval marked; below, the latest 20 intervals and the share missed on
  each side per score against the 2,000-set long run; scores accuracy / F1 / AUC, test sets of 30 / 100 / 500; opens on
  your own 500 cases. Each stored set is its labels sorted by the model's probability (base64) plus the count below 0.5,
  which gives all three scores since the world's 100,000 probabilities are distinct; the browser redoes the bootstrap
  with mulberry32 seeded by (set, n), sets replayed from (batch × 337) mod 1,000; data `inference_cases.py resample`,
  ~2.5 min). World: model accuracy 0.84293 / F1 0.84684 / AUC 0.90141, challenger 0.85656 / 0.86198 / 0.89079 — **the
  challenger decides better at 0.5 but ranks worse** (the tree has only 23 distinct probabilities). Your test set 0.8240 /
  0.8308 (TP 216, FP 47, FN 41) / 0.8854; bootstrap (2,000, default_rng(18)) sd 0.0171 vs binomial 0.0170; F1 0.7944–0.8643,
  AUC 0.8525–0.9158; scipy BCa AUC 0.8497–0.9136. Coverage over 2,000 fresh sets × 2,000 resamples (percentile / BCa /
  basic): n = 500 — accuracy 95.2 / 95.2 / 95.0, F1 94.6 / 95.1 / 94.8, AUC 94.6 / 95.3 / 93.6 (AUC misses 3.7% high,
  1.7% low); n = 100 — AUC 93.5 / 95.3 / 90.0; **n = 30 — AUC 89.2% (10.15% of intervals above the truth, 0.65% below),
  BCa 95.05%, basic 78.4%**; accuracy at 30: percentile 95.35%, BCa only 90.6% (31 possible values). Mechanism: the AUC's
  spread shrinks near 1, so lucky sets look precise — at 30 cases the luckiest tenth average AUC 0.985 with intervals
  0.056 wide, the unluckiest 0.783 with 0.36; Hanley–McNeil SE at 15 + 15 is 0.0597 at A = 0.90, 0.0231 at 0.985.
  Paired swap test on your test set (10,000 swaps, default_rng(1)): accuracy +3.80 points p = 0.0164 (exact McNemar
  0.0183 — the swap test IS McNemar for accuracy), **F1 +4.07 p = 0.0056** (the lead sits in class 1), **AUC +0.51
  p = 0.71** though the world has the model 1.06 ahead; scipy permutation_test 0.0160 / 0.0042 / 0.7222. Problem ids
  `r-*`, math_check key `resample` (bootstrap distributions by enumerating every resample, swap tests by enumerating
  every pattern, the label shuffle by the exact hypergeometric, Hanley–McNeil as stated); 787 answers in all. Browser:
  all six cell runs match in Pyodide **after a fix: Pyodide's numpy integers are 32-bit, so a rank sum over the
  100,000-case world overflowed (AUC −0.0591) — ranks now floats**; 24 lab states (tiles, note, 18 miss percentages)
  match a vectorised Python port of the lab's mulberry32 bootstrap; text boxes clean after two legends were moved; five
  display blocks overflowed at 1024 → gathered. Width sweep clean.
  Next page 19 *Many comparisons*.
- **2026-12-10** — page 19 *Many comparisons* (`/many-comparisons`) with *SelectionLab* (twenty random forests, default
  settings, seeds 0–19, scored on test sets drawn from the world with a 95% or Bonferroni (z = 3.0233, 99.75%) Wilson
  interval each; the best wins and is scored again on an untouched set of the same size; one shared test set or a test
  set per seed; 100 / 500 / 2,000 cases; panels: the latest set's twenty intervals against each seed's world accuracy
  plus the untouched interval, the winner's score minus its truth on the choosing and the untouched set, and the share
  of sets where some interval / the winner's / the untouched one misses against a 4,000-set long run. The world is
  stored as its 4,245 distinct 20-bit right/wrong patterns with counts, test sets drawn through the cumulative counts by
  mulberry32 seeded from (i, n, mode, batch); opens on your own 500 cases; data `inference_cases.py selection`, ~15 s).
  World: the forests lie at **0.9057–0.9095** (mean 0.9080, sd 0.0009; best seed 5), two seeds disagree on 2.0% of cases,
  scores on a shared test set correlate 0.88. Your test set: 0.894–0.918, **winner seed 14 at 0.918, world 0.9080** (the
  average), 0.900 on 500 untouched cases (default_rng(1) from the rest); seed 5 scored 0.908. Long run at 500 (shared /
  own): some 95% interval misses 17.8% / 65.0% (formula 64.15%), Bonferroni 1.2% / 4.6%; winner's optimism +0.75 / +2.33
  points (normal theory 0.836 / 2.414; exact binomial max 2.334 — the binomial's upper tail is short near 0.9), its 95%
  interval covers 92.4% / 62.9%, untouched set +0.00 and 95.4% / 94.5%; winner is the truly best seed 9.3% / 5.8%. The
  family-wise error does not shrink with n (own: 65.8 / 65.0 / 62.2% at 100 / 500 / 2,000) while the optimism halves per
  4× (4.95 / 2.33 / 1.16). Slice audit (cell 2): ten slices cut at the TRAINING rows' deciles (fixed before the test set),
  two-proportion z per slice vs the rest; feature 0 (world 0.96 → 0.73 → 0.93): raw 3, Bonferroni 2, Holm 2; feature 7
  (noise, world 0.84–0.85): raw 2 (p = 0.0078, 0.0269), corrected 0. Over 4,000 fresh sets: feature 7 some slice flagged
  raw 39.1%, Bonferroni/Holm 5.2%; feature 0 rejects 3.46 / 1.09 / 1.16 on average, Holm ahead of Bonferroni on 6.4%. (Test-
  set deciles would have made a noise slice survive Bonferroni at p = 0.0048, and world deciles gave a prettier Holm > Bonferroni
  story; training deciles were chosen on principle, before looking.) Problem ids `u-*`, math_check key `union` (FWER by
  independence and by counting distinct tests, Bonferroni/Holm decisions and adjusted p-values by the rules, E max of m
  normals by quadrature, equicorrelated maxima by the Z0 decomposition, sizes by search); 824 answers in all. Browser:
  all four cell runs match in Pyodide (sklearn 1.3 builds the same twenty forests; the cell takes ~24 s with startup);
  24 lab states match a vectorised Python port (tiles, note, miss bars); axis titles overlapped the seed labels and a
  placeholder overlapped a row label → moved; 29 displays fit at 1024 and 1280; width sweep clean apart from the site menu.
  Next page 20 *Which test, and the checklist*: a decision guide, `DecisionPoint`, the track quiz.
- **2026-12-22** — page 20 *Which test, and the checklist* (`/which-test`) with *TestFinderLab* (a clickable map of six opening
  questions to seventeen endings; each ending shows the test, its formula, the Python call, its answer on the track's data and
  two bars: how often the right tool and its tempting neighbour err, or find a real gap; data `inference_cases.py checklist` →
  `finder.json`, ~16 s, which recomputes the answers and reads the rates from the earlier labs' JSON where they exist).
  Right / tempting: Wilson 4 / plug-in 74% (rate 0.3%, 100 cases); t 5 / 1.96 13% (five folds); BCa 5 / percentile 11% (AUC,
  30 cases); two-sided 4 / side picked after looking 8.5%; McNemar 85 / unpaired 46% (power at 5,000); paired t 92 / Welch 0%;
  swap test for F1 94 / non-overlapping intervals 11% (5,000 cases, new); one look 5 / ten 20%; Welch 5 / pooled 26%;
  corrected 1 / naive 44%; Holm 5 / raw 39%; 4,252 / 21,575 cases.
  **New measurement, a whole project on 1,000 labelled cases** (page 19's twenty forests against a shipped forest, exact
  McNemar, 4,000 projects, default_rng([2020, 5])): choose and test on the same cases / the same with 0.05/20 / choose on 500,
  test on 500 / seed 0 named in advance. Shipped as good (400 trees, 0.9089): wins claimed **11.7 / 0.7 / 0.9 / 1.9%**.
  Shipped worse (10 trees, 0.8901): **91.9 / 57.9 / 35.0 / 74.6%**, reported lead 2.42 / 2.42 / 1.85 / 1.92 against a true
  1.85–1.91. So a correction protects the verdict but not the number, and splitting costs more power than correcting here
  (all twenty are better, so any lucky one will do; problem 12 finds splitting wins past 11 candidates when only one is better).
  Three `DecisionPoint`s, a 12-line checklist with each line's measured price, a ten-question quiz. Worked and practice are
  MIXED: no statement names its method. Problem ids `v-*`, math_check key `verdict`; 866 answers in all. Browser: all three
  cell runs match in Pyodide (14–22 s); 17 endings clean of text overlap at 375 and 1280; 29 displays fit at 1024 and 1280;
  width sweep clean apart from the site menu. siteMap's five chapter links now all live.

**The track is complete: 20 of 20 pages.**
