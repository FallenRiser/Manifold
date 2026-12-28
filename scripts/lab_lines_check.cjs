// Every number a "Try this" quotes, worked out again from the lab's own code.
//
//   node scripts/lab_lines_check.cjs
//
// The labs run here without a browser: hooks are stubbed, and a lab's state is given by position, so
// lab("KNNLab", { 0: 7 }) is that lab with its first useState set to 7. Fails if a line no longer holds.
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const ts = require("typescript");

let at = 0, over = {};
const react = {
  useState: (v) => { const k = at++; return [k in over ? over[k] : typeof v === "function" ? v() : v, () => {}]; },
  useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }), useEffect: () => {}, Fragment: "frag",
};
const jsx = (t, p) => ({ t, p }), cache = {};
function load(file) {
  if (cache[file]) return cache[file];
  const src = fs.readFileSync(file, "utf8");
  const names = new Set([...src.matchAll(/^(?:export )?(?:const|function|let) (\w+)/gm)].map((m) => m[1]));
  for (const m of src.matchAll(/^const .*/gm)) for (const q of m[0].matchAll(/, ([A-Z][A-Z0-9]*) = /g)) names.add(q[1]);
  const js = ts.transpileModule(src, { compilerOptions: { module: "commonjs", jsx: "react-jsx", target: "es2020", esModuleInterop: true } }).outputText
    + `\nmodule.exports.__all={${[...names].map((n) => `get ${n}(){try{return ${n}}catch(e){}}`).join(",")}};`;
  const m = { exports: {} };
  const req = (n) => {
    if (n === "react") return react;
    if (n.startsWith("react/jsx")) return { jsx, jsxs: jsx, Fragment: "frag" };
    if (n === "next/link") return { __esModule: true, default: "a" };
    const f = n.startsWith("@/") ? path.join(ROOT, "src", n.slice(2)) : path.join(path.dirname(file), n);
    for (const e of [".tsx", ".ts"]) if (fs.existsSync(f + e)) return load(f + e);
    if (fs.existsSync(f + ".json")) return JSON.parse(fs.readFileSync(f + ".json", "utf8"));
    return require(n);
  };
  new Function("module", "exports", "require", js)(m, m.exports, req);
  return (cache[file] = m.exports);
}
const draw = (e) => (e == null || typeof e === "boolean" ? "" : Array.isArray(e) ? e.map(draw).join("") : typeof e !== "object" ? String(e)
  : typeof e.t === "function" ? draw(e.t(e.p || {})) : draw(e.p && e.p.children) + (["div", "p", "button", "td", "text", "label", "span"].includes(e.t) ? " " : ""));
const file = (n) => path.join(ROOT, "src/components/labs", n + ".tsx");
const lab = (n, state = {}, props = {}) => { over = state; at = 0; return draw(load(file(n))[n](props)).replace(/\s+/g, " ").replace(/−/g, "-"); };
const all = (n) => load(file(n)).__all, lib = (n) => load(path.join(ROOT, "src/lib", n + ".ts"));

let bad = 0, count = 0;
/** the lab, in this state, shows this text */
const shows = (n, state, want, props) => { count++; const t = lab(n, state, props); if (!(want instanceof RegExp ? want.test(t) : t.includes(want))) { bad++; console.log(`${n} ${JSON.stringify(state)}: no longer shows ${want}\n    ${t.slice(0, 400)}`); } };
const near = (what, got, want, by = 0.006) => { count++; if (!(Math.abs(got - want) <= by)) { bad++; console.log(`${what}: ${got}, the page says ${want}`); } };
const yes = (what, ok) => { count++; if (!ok) { bad++; console.log(`${what}: no longer true`); } };

// ---- linear regression
shows("ModelSliderLab", { 0: 0.8, 1: 2.5 }, "MSE 1.353"); shows("ModelSliderLab", { 0: 0.48, 1: 4.55 }, "MSE 0.154");
{ const b = all("ResidualsLab").BEST; shows("ResidualsLab", {}, "above +1.98"); shows("ResidualsLab", { 0: b - 0.8 }, /above \+14\.\d+ .*below -14\.\d+ everything added up 0\.00/); }
shows("CostFunctionLab", { 0: 0 }, "0.00 Σeᵢ"); shows("CostFunctionLab", { 0: 1 }, "13.28");
{ const p = all("CostFunctionLab").pts, s = p.map((q) => q.e ** 2), t = s.reduce((a, b) => a + b); near("cost: share of the biggest square", Math.max(...s) / t, 0.25); yes("cost: it is the second from the right", s.indexOf(Math.max(...s)) === 10); }
{ const g = all("GradientDescentLab"), steps = (lr) => { let { m, b } = g.START; for (let i = 1; ; i++) { const [dm, db] = g.grad(m, b); m -= lr * dm; b -= lr * db; if (Math.hypot(dm, db) < 0.02) return i; if (i > 250) return Infinity; } };
  near("descent: steps at 0.10", steps(0.1), 28, 0); near("descent: steps at 0.90", steps(0.9), 28, 0); near("descent: steps at 0.50", steps(0.5), 2, 0); near("descent: steps at 0.05", steps(0.05), 59, 0); yes("descent: 1.00 never arrives", steps(1) === Infinity); }
{ const f = all("GradientTangentLab").fp; yes("tangent: each step under a quarter of the last", 1 - 3 * (f(7) - f(6)) < 0.25); }
{ const u = all("UpdateRuleLab"), go = (a) => { let m = 0.2, b = 2; return [0, 1, 2].map(() => { const [dm, db] = u.grad(m, b); m -= a * dm; b -= a * db; return -a * dm; }); }; [0.84, 0.43, 0.22].forEach((v, i) => near("update rule at 0.15", go(0.15)[i], v)); [2.8, -1.72].forEach((v, i) => near("update rule at 0.50", go(0.5)[i], v)); }
{ const r = all("LearningRateLab").RUNS.map((s) => s.map((q) => q.losses.at(-1))); yes("learning rate: over 1,000 after 4", r[2][4] > 1000); near("learning rate: middle after 4", r[1][4], 0.19); near("learning rate: small after 4", r[0][4], 8.93); near("learning rate: small after 60", r[0][60], 0.06); }
{ const d = all("DescentSurface3D"), s = d.STARTS[0], n = (a) => { let { m, b } = s, i = 0; for (; ; i++) { const [dm, db] = d.grad(m, b); if (Math.hypot(dm, db) < 0.008) return i; m -= a * dm; b -= a * db; } }; near("surface: 0.25", n(0.25), 34, 0); near("surface: 0.70", n(0.7), 10, 0); yes("surface: over three times as steep", d.grad(d.MSTAR, d.BSTAR + 1)[1] / d.grad(d.MSTAR + 1, d.BSTAR)[0] > 3); }
shows("StoppingRulesLab", { 0: "gradient", 1: 0.8 }, "stop step 5 training MSE 0.232"); shows("StoppingRulesLab", { 0: "gradient", 1: 0.02 }, "stop step 11 training MSE 0.153"); shows("StoppingRulesLab", { 0: "patience", 3: 2 }, "stop step 10"); shows("StoppingRulesLab", { 0: "patience", 3: 18 }, "stop step 26 training MSE 0.153");
{ const n = all("NormalEquationLab"); near("normal equation: sum of squares", n.XtX[1][1], 385, 0); near("normal equation: intercept", n.THETA[0], 50.2, 1e-6); }
{ const c = all("ClosedFormVsGDLab"), n = (a) => { let { m, b } = c.GD_START; for (let i = 1; ; i++) { const [dm, db] = c.grad(m, b); m -= a * dm; b -= a * db; if (Math.hypot(dm, db) < 0.008) return i; } }; near("closed form: 0.05", n(0.05), 70, 0); near("closed form: 0.22", n(0.22), 14, 0); near("closed form: 0.50", n(0.5), 2, 0); near("closed form: MSE", c.NE_LOSS, 1.48, 0.001); }
{ const m = all("MultipleRegressionLab"), o = m.THETA_OPT; near("houses: best MSE", m.mse(o), 17, 0.5); near("houses: following the dots", m.mse([o[0], 106, o[2], o[3]]), 1500, 20); near("houses: sqft weight", o[1], 67, 0.5); }
{ const f = all("FeatureScalingLab"), run = (X, a) => { let t = [0, 0, 0, 0], last = Infinity, i = 0; for (; ;) { const g = f.grad(X, t); t = t.map((v, j) => v - a * g[j]); const l = f.loss(X, t); i++; if (Math.abs(last - l) < 0.01 && i > 11) return [i, l]; last = l; } }; const [n, l] = run(f.XU, 1e-7), [, s] = run(f.XS, 0.12); near("scaling: raw run stops", n, 12, 0); near("scaling: at", l, 312, 0.5); near("scaling: the other at", s, 43, 0.5); }
shows("CategoricalFeaturesLab", { 0: "gdp" }, /GDP effect \+0\.046 .*0\.394 .*0\.372 .*0\.160/); shows("CategoricalFeaturesLab", { 0: "ohe" }, "GDP effect +0.021");
shows("PolynomialLab", { 0: 1 }, /scores 7\.6 .*seen 9\.9/); shows("PolynomialLab", { 0: 2 }, /scores 3\.3 .*seen 4\.3/); shows("PolynomialLab", { 0: 7 }, /scores 1\.4 .*seen 33\.\d/);
shows("AutocorrelationLab", { 0: 0 }, "2.33"); shows("AutocorrelationLab", { 0: 0.5 }, "1.33"); shows("AutocorrelationLab", { 0: 0.97 }, "0.08");
shows("NormalityLab", { 0: 1 }, /below the interval 0\.0% .*above the interval 5\.2%/);
shows("MulticollinearityLab", { 0: 0 }, "weight 1 runs from 1.8 to 2.3"); shows("MulticollinearityLab", { 0: 0.99 }, "weight 1 runs from 0.3 to 4.5 the sum runs from 3.8 to 4.3");
shows("HeteroImpactLab", { 0: "fan", 1: 1 }, /width 0\.91 .*93%/); shows("HeteroImpactLab", { 0: "ends", 1: 1 }, /width 0\.74 .*85%/); shows("HeteroImpactLab", { 0: "middle", 1: 1 }, "width 1.87");
shows("InfluenceLab", { 0: { x: 5, y: 27 } }, /line 15\.\d .*slope 1\.52/); shows("InfluenceLab", { 0: { x: 13.5, y: 10 } }, /line 5\.\d .*slope 0\.61/);
shows("RSquaredLab", { 0: 0 }, /0\.60 .*0\.58 .*0\.58/); shows("RSquaredLab", { 0: 15 }, "0.94"); shows("RSquaredLab", { 0: 10 }, /new rows .*-0\.\d/);
shows("ErrorMetricsLab", { 0: 0 }, /0\.31 .*0\.35/); shows("ErrorMetricsLab", { 0: 10 }, /1\.41 .*2\.56/);
{ const r = all("CrossValidationLab").run().rows; yes("cross-validation: best degree 3", r.every((q) => q.cv >= r[2].cv)); near("cross-validation: at 11", r[10].cv, 0.54); near("cross-validation: at 3", r[2].cv, 0.264); yes("cross-validation: degrees 2 to 6 within 0.035", r.slice(1, 6).every((q) => q.cv < r[2].cv + 0.035)); yes("cross-validation: training error always falls", r.every((q, i) => !i || q.train < r[i - 1].train + 1e-9)); }
shows("TransformationLab", { 0: false }, "0.900"); shows("TransformationLab", { 0: true }, "0.994");
shows("WLSLab", { 0: "plain" }, "typical miss 0.152"); shows("WLSLab", { 0: "weighted" }, "typical miss 0.096");
shows("RegularizationLab", { 0: 0 }, /new points 0\.60 largest weight 84/); shows("RegularizationLab", { 0: 4 }, /new points 0\.41 largest weight 1\.57/); shows("RegularizationLab", { 0: 9 }, /new points 2\.07 largest weight 0\.00/);
{ const s = all("BiasVarianceLab").study, best = (n) => { const t = Array.from({ length: 12 }, (_, i) => { const r = s(n, i + 1); return r.bias2 + r.variance; }); return t.indexOf(Math.min(...t)) + 1; }; near("bias and variance: best with 15", best(15), 5, 0); near("bias and variance: best with 200", best(200), 7, 0); }
shows("ConfidenceIntervalLab", { 0: 2 }, "width of an interval 1.31"); shows("ConfidenceIntervalLab", { 0: 4 }, "width of an interval 0.66");
shows("HypothesisTestLab", { 0: 3.6 }, "verdict significant"); shows("HypothesisTestLab", { 0: 3.7 }, "verdict not sig");

// ---- regularised regression
{ const at = (i, a, b) => shows("RidgePolyLab", { 0: i }, new RegExp(`filled dots ${a} .*hollow dots ${b}`)); at(0, "0\\.072", "0\\.220"); at(3, "0\\.123", "0\\.148"); at(6, "0\\.216", "0\\.178"); }
{ const r = all("RidgeShrinkageLab"), { Z, yc } = r.makeData(), six = [0, 1, 2, 3, 4, 5], G = six.map((i) => six.map((j) => Z.reduce((s, q) => s + q[i] * q[j], 0))), y = six.map((i) => Z.reduce((s, q, k) => s + q[i] * yc[k], 0)), w = (l) => r.solve(G.map((q, i) => q.map((v, j) => (i === j ? v + l : v))), y), a = w(0), b = w(45); near("ridge: weight 1 at 45", b[0] / a[0], 0.49, 0.01); near("ridge: weight 3 at 45", b[2] / a[2], 0.28, 0.01); yes("ridge: weight 6 turned negative", a[5] > 0 && b[5] < 0); }
shows("RidgeShrinkageLab", { 0: 1.6 }, /shrunk to 50% training MSE 0\.75/); shows("RidgeShrinkageLab", { 0: 2.6 }, "shrunk to 10%");
{ const c = all("CoefPathLab"), { X, y } = c.makeData(), { Z, yc } = c.standardize(X, y), L = Array.from({ length: 28 }, (_, i) => 3 * 0.74 ** i), ridge = c.ridgePath(Z, yc, L), lasso = c.lassoPath(Z, yc, L), on = (b) => b.map((v, i) => (Math.abs(v) > 1e-4 ? i + 1 : 0)).filter(Boolean).join();
  near("paths: ridge weight 2 at the right", ridge[27][1], -0.94); yes("paths: and slightly positive at the left", ridge[0][1] > 0); yes("paths: it crosses near 0.2", ridge[8][1] > 0 !== ridge[10][1] > 0); yes("paths: lasso keeps 1, 2, 5 at exactly two notches", on(lasso[14]) === "1,2,5" && on(lasso[15]) === "1,2,5" && on(lasso[16]) === "1,2,4,5" && on(lasso[13]) === "1,5"); near("paths: weight 1 there", lasso[15][0], 0.78); near("paths: weight 1 without a penalty", lasso[27][0], 1.43); yes("paths: 5 first, then 1", on(lasso[5]) === "5" && on(lasso[6]) === "1,5"); near("paths: fifteen times", L[5] / L[14], 15, 0.1); }
shows("MulticollinearityRidgeLab", { 0: 0 }, "(std β₁) 0.08"); shows("MulticollinearityRidgeLab", { 0: 0.995 }, /\(std β₁\) 0\.99 Ridge spread 0\.05/);
{ const r = all("LambdaCVLab").run(), L = Array.from({ length: 36 }, (_, i) => 10 ** (-4 + (i * 7) / 35)), low = r.rows[r.best].cv; near("choosing λ: lowest error", low, 0.273, 0.0006); near("choosing λ: at", L[r.best], 1.6, 0.05); const ok = L.filter((_, i) => r.rows[i].cv < low + 0.01); near("choosing λ: good from", ok[0], 0.4, 0.01); near("choosing λ: good up to", ok.at(-1), 6.3, 0.05); }
shows("ElasticNetMixLab", { 0: 0.97, 1: 0.5 }, "2 / 2"); shows("ElasticNetMixLab", { 0: 0.98, 1: 0.5 }, "1 / 2"); shows("ElasticNetMixLab", { 0: 1, 1: 0.8 }, "2 / 2"); shows("ElasticNetMixLab", { 0: 0.95, 1: 0.43 }, "1 / 2"); shows("ElasticNetMixLab", { 0: 0.95, 1: 0.45 }, "2 / 2"); shows("ElasticNetMixLab", { 0: 0.9, 1: 0.35 }, "2 / 2");

// ---- k-means and k-nearest neighbours
{ const k = all("KMeansLab"), end = (n) => { const p = k.genPoints(7); let c = k.forgy(p, n, 7); for (let i = 0; i < 60; i++) c = k.update(p, k.assign(p, c), n, c); return Math.round(k.inertia(p, k.assign(p, c), c)); }; near("k-means: 3 centres", end(3), 8056, 0); near("k-means: 2 centres", end(2), 28961, 0); near("k-means: 4 centres", end(4), 6605, 0); }
{ const e = all("ElbowLab"), p = e.genPoints(), J = Array.from({ length: 8 }, (_, i) => e.runKMeans(p, i + 1).J); [53, 46, 83, 14].forEach((v, i) => near(`elbow: drop to ${i + 2}`, Math.round((1 - J[i + 1] / J[i]) * 100), v, 0)); }
shows("SilhouetteLab", { 0: 4 }, "mean silhouette 0.805 best k 4");
shows("ScalingLab", { 0: false }, "54%"); shows("ScalingLab", { 0: true }, "100%");
shows("KMeansFailureLab", { 0: "rings" }, "55%"); shows("KMeansFailureLab", { 0: "moons" }, "65%"); shows("KMeansFailureLab", { 0: "aniso" }, "64%");
[[1, "B"], [3, "B"], [5, "A"], [7, "A"]].forEach(([k, c]) => shows("KNNLab", { 0: k }, `class ${c}`));
[[1, "100%"], [3, "91%"], [31, "82%"]].forEach(([k, v]) => shows("KNNBoundaryLab", { 0: k }, `training accuracy ${v}`));

// ---- kernel ridge and support vector regression
{ const k = all("KrrTuningLab"), r = k.mulberry32(9), xs = Array.from({ length: 15 }, (_, i) => (i + 0.5) / 15), ys = xs.map((x) => k.truth(x) + (r() - 0.5) * 0.22);
  const best = (g) => { const e = k.LAM.map((l) => { const M = k.invert(xs.map((a, i) => xs.map((b, j) => Math.exp(-g * (a - b) ** 2) + (i === j ? l : 0)))); return M.reduce((s, q, i) => s + (q.reduce((t, v, j) => t + v * ys[j], 0) / q[i]) ** 2, 0); }); return k.LAM[e.indexOf(Math.min(...e))]; };
  near("tuning: best λ for the widest kernel", best(k.GAM[0]), 0.0003, 0.0001); near("tuning: best λ for γ = 28", best(k.GAM[4]), 0.2, 0.06); }
[[0, "3.2e-2"], [1, "2.4e-2"], [2, "5.6e-2"]].forEach(([g, v]) => shows("LoocvLab", { 0: true, 1: g }, `best λ ${v}`));
shows("SVRTubeLab", { 0: 0.02 }, /13 of 22 slope of this line 0\.39 least-squares slope 0\.32/); shows("SVRTubeLab", { 0: 0.1 }, "6 of 22"); shows("SVRTubeLab", { 0: 0.3 }, /2 of 22 slope of this line -0\.17/);
{ const s = all("SVRKnobsLab"), y = (C, e, g) => s.fitSVR(C, e, g).predict(0.5); near("knobs: C = 1", y(1, 0.08, 12), 0.54); near("knobs: C = 100", y(100, 0.08, 12), 0.55); near("knobs: wide tube", y(1, 0.24, 12), 0.68); }
for (let v = 10; v <= 85; v += 5) { const m = lab("NuSvrLab", { 0: true, 1: v / 100 }).match(/support-vector fraction (\S+) error fraction \(out of tube\) (\S+) ε it solved for (\S+)/); yes(`ν-SVR: the promise at ${v / 100}`, +m[2] <= v / 100 + 0.006 && v / 100 <= +m[1] + 0.006); }
// the solver must have finished, for every setting the three SVR labs can reach
{ const { fitSvr } = lib("svr"), d = all("SVRKnobsLab").DATA; let worst = 0; for (const C of [0.05, 1, 100]) for (const g of [4, 12, 30, 80]) for (let e = 0; e <= 24; e++) worst = Math.max(worst, fitSvr(d.map((p) => d.map((q) => Math.exp(-g * (p.x - q.x) ** 2) + 1)), d.map((p) => p.y), C, e / 100).gap); yes(`SVR solver: largest duality gap ${worst.toExponential(1)}`, worst < 1e-3); }

// ---- math foundations: the sheet of two vectors
{ const g = all("SpanPlaneLab"), see = (t) => g.eyeOf(t, g.TILT).see;
  // the narrow side of 200 mixes on the screen, in pixels
  const thin = (k, t) => { const P = g.AMOUNTS.map(([a, b]) => see(t)(g.mix(g.VS[k], a, b))), m = [0, 1].map((i) => P.reduce((s, p) => s + p[i], 0) / P.length); let a = 0, b = 0, c = 0; for (const [x, y] of P) { a += (x - m[0]) ** 2; b += (x - m[0]) * (y - m[1]); c += (y - m[1]) ** 2; } return Math.sqrt(Math.max(0, (a + c) / 2 - Math.hypot((a - c) / 2, b)) / P.length); };
  const turns = Array.from({ length: 72 }, (_, i) => i * 5);
  for (const k of ["own", "inside"]) yes(`sheet: ${k} is one thin line at 120 and 330 only`, turns.filter((t) => thin(k, t) < 0.5).join() === "120,330");
  yes("sheet: v on the line of u stays a line from every side", turns.every((t) => thin("line", t) < 0.5));
  const n = g.cross(g.U, g.VS.own); yes("sheet: (1, -1, 0) gives the same sheet", g.cross(n, g.cross(g.U, g.VS.inside)).every((x) => Math.abs(x) < 1e-9));
  yes("sheet: x + y - z is 0 for every mix", g.AMOUNTS.every(([a, b]) => { const [x, y, z] = g.mix(g.VS.own, a, b); return Math.abs(x + y - z) < 1e-9; }));
  shows("SpanPlaneLab", {}, "= (1, 1, 2)");
  // the normal: 0 with every mix, 90 degrees on the screen when you look along the plane, and the angles to the axes
  const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], want = { sheet: "55,55,125", leaning: "58,37,74", floor: "90,90,0" };
  for (const [k, [u, v, m]] of Object.entries(g.PLANES)) {
    yes(`normal: ${k} has dot product 0 with every mix`, g.AMOUNTS.every(([a, b]) => Math.abs(g.dot(m, g.mix(v, a, b, u))) < 1e-9));
    yes(`normal: ${k} makes ${want[k]} degrees with the axes`, axes.map((e) => g.angle(m, e)).join() === want[k]);
    // the outline: every corner on the plane and on the box, and nothing of the plane left outside it
    { const ring = g.cut(m), side = (p, q, r) => g.dot(m, g.cross(q.map((x, i) => x - p[i]), r.map((x, i) => x - p[i])));
      yes(`normal: ${k} outline lies on the plane and the box`, ring.every((p) => Math.abs(g.dot(p, m)) < 1e-9 && Math.abs(Math.max(...p.map(Math.abs)) - 3) < 1e-9));
      const ways = Array.from({ length: 72 }, (_, i) => { const t = (i * Math.PI) / 36, q = g.mix(v, Math.cos(t), Math.sin(t), u), f = 3 / Math.max(...q.map(Math.abs)); return q.map((x) => x * f); });
      yes(`normal: ${k} outline holds the whole plane`, ways.every((r) => { const s = ring.map((p, i) => side(p, ring[(i + 1) % ring.length], r)); return s.every((x) => x > -1e-6) || s.every((x) => x < 1e-6); })); }
    const there = g.along(m);
    for (const t of there.turns.length ? there.turns : [25, 200]) {
      const eye = g.eyeOf(t, there.tilt).see, [x0, y0] = eye([0, 0, 0]), way = (q) => { const [x, y] = eye(q); return Math.atan2(y - y0, x - x0); };
      const flat = g.AMOUNTS.map(([a, b]) => g.mix(v, a, b, u)).filter((q) => Math.hypot(eye(q)[0] - x0, eye(q)[1] - y0) > 25);
      yes(`normal: ${k} seen along the plane at ${t} is at 90 degrees on the screen`, flat.length > 50 && flat.every((q) => Math.abs(Math.cos(way(q) - way(m))) < 0.02));
    }
  }
  // every name stays clear of the others, all the way round, for every mix of amounts
  const cases = [...Object.entries(g.PLANES).map(([k, [u, v, m]]) => [`normal ${k}`, u, v, m, [-1, -0.5, 0, 0.25, 1]]), ...["own", "inside"].map((k) => [k, g.U, g.VS[k], undefined, [-1.5, -1, -0.25, 0, 0.5, 1, 1.5]])];
  for (const [k, u, v, m, amounts] of cases) {
    let worst = 99, where = "";
    for (let t = 0; t < 360; t += 15) for (const tilt of [5, 20, 45]) for (const a of amounts) for (const b of amounts) {
      const keep = [g.mix(v, a, b, u), u, v, g.mix(v, a, 0, u), g.mix(v, 0, b, u), ...(m ? [m] : [])];
      const names = g.placeNames(g.eyeOf(t, tilt).see, g.toName(a, b, u, v, m), keep);
      names.forEach(([p, x], i) => names.slice(i + 1).forEach(([q, y]) => { const [w, h] = g.roomOf(p), [e, f] = g.roomOf(q), gap = Math.max(Math.abs(x[0] - y[0]) - w - e, Math.abs(x[1] - y[1]) - h - f); if (gap < worst) { worst = gap; where = `${p} and ${q} at ${t}, ${tilt}, ${a}, ${b}`; } }));
    }
    yes(`names clear for ${k} (${worst.toFixed(1)}: ${where})`, worst >= 0);
  }
  shows("SpanPlaneLab", {}, "1·1 + 1·1 - 1·2 = 0, so the angle is 90°", { normal: true }); }

// the slope graph: sin gives cos, e^x gives itself, |x| jumps from -1 to 1, and a step of 1 draws the curve half a step too far left
{ const g = all("SlopeTraceLab"), xs = Array.from({ length: 121 }, (_, i) => -3 + i * 0.05), far = (f, h, want) => Math.max(...xs.map((x) => Math.abs(g.rate(f, x, h) - want(x))));
  yes("slopes of sin draw cos", far(Math.sin, 0.001, Math.cos) < 0.001); yes("slopes of e^x draw e^x", far(Math.exp, 0.001, Math.exp) < 0.02);
  yes("slopes of |x| are -1 and 1", g.rate(Math.abs, -0.5, 0.001) === -1 || Math.abs(g.rate(Math.abs, -0.5, 0.001) + 1) < 1e-9); yes("and jump at 0", Math.abs(g.rate(Math.abs, 0, 0.001) - 1) < 1e-9);
  const off = (d) => far(Math.sin, 1, (x) => Math.cos(x + d)); yes("a step of 1 shifts the curve by a half", off(0.5) < 0.05 && off(0.5) < off(0.4) && off(0.5) < off(0.6)); }
// sin(3x): 3 times nearly 1 at 0, 3 times nearly 0 near 0.52, and the two stretches always multiply to the third
{ const g = all("NudgeChainLab"), p = g.PAIRS[0], len = (q, x, d) => g.pass(q, x, d).map(([a, b]) => b - a);
  const [a, b, c] = len(p, 0, 0.01); near("sin(3x) at 0, first step", b / a, 3, 1e-6); near("sin(3x) at 0, second step", c / b, 1, 0.001);
  const [d, e, f] = len(p, Math.PI / 6, 0.01); near("sin(3x) near 0.52, first step", e / d, 3, 1e-6); near("sin(3x) near 0.52, both", f / d, 0, 0.001);
  yes("the stretches multiply", g.PAIRS.every((q) => [0.4, 0.1, 0.01].every((n) => { const [u, v, w] = len(q, q.start + 0.3, n); return Math.abs((v / u) * (w / v) - w / u) < 1e-9; }))); }
// the sum sign: 1, 4, 9, 16 for the odd numbers, half of n by n + 1 for the staircase, and 3 once in every step
{ const g = all("SumSignLab"); yes("odd sums are the squares", [1, 2, 3, 4, 5, 6, 7, 8].every((n) => g.sumOf("odd", 1, n) === n * n));
  yes("the staircase is half of n by n + 1", [1, 2, 3, 4, 5, 6, 7, 8].every((n) => g.sumOf("i", 1, n) === (n * (n + 1)) / 2)); yes("ten 3s make 30", g.sumOf("3", 1, 10) === 30); }

console.log(bad ? `${bad} of ${count} checks failed` : `clean: ${count} numbers in the labs' lines still hold`);
process.exit(bad ? 1 : 0);
