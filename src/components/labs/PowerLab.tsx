"use client";

import { useEffect, useMemo, useState } from "react";
import pd from "@/data/inference/power.json";

// How often does a test find a gap that is really there? Three real gaps in the world, each judged by a two-sided
// z-test on fresh test sets: the model's error rate on class 0 against class 1 within one test set, the model's
// accuracy against the claim "86% accurate", and the challenger against the model on separate cases, half the cases
// each. Drawing n cases with replacement from the world makes every count binomial, so the lab draws counts, not
// cases: exact binomial draws by inversion, searching outward from the mode. Changing the level re-judges the same
// test sets.
//
// Test set i is drawn from mulberry32 seeded by (i, comparison, n, batch), so a Python port reproduces every one.
// Data: `python scripts/inference_cases.py power` (the world's counts, and for every setting the long-run rejection
// rate, exaggeration and wrong-sign share over 20,000 test sets).

const D = pd as unknown as {
  N: number; cls: number[]; kA: number; kB: number; claim: number; ns: number[]; alphas: number[]; reps: number;
  rate: Record<string, number>; ex: Record<string, number | null>; ws: Record<string, number | null>;
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const MAX = 2000;
const CUT: Record<string, number> = { "0.1": 1.6448536269514722, "0.05": 1.959963984540054, "0.01": 2.5758293035489004 };

const [N0, W0, N1, W1] = D.cls;
const PI0 = N0 / D.N, R0 = W0 / N0, R1 = W1 / N1, RBAR = (W0 + W1) / D.N;
const PA = D.kA / D.N, PB = D.kB / D.N, CLAIM = D.claim;

type Comp = "classes" | "claim" | "ab";
const COMPS: { id: Comp; label: string }[] = [
  { id: "classes", label: "class 0 vs class 1 errors" },
  { id: "claim", label: "the claim of 86%" },
  { id: "ab", label: "challenger vs model" },
];
const COMP_INDEX: Record<Comp, number> = { classes: 0, claim: 1, ab: 2 };
const TRUTH: Record<Comp, number> = { classes: R0 - R1, claim: PA - CLAIM, ab: PB - PA };

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const seedFor = (i: number, c: number, n: number, batch: number) =>
  (Math.imul(i + 1 + batch * 100003, 0x9e3779b1) ^ (n * 31 + c * 7)) | 0;

const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x: number): number {          // x >= 1 here
  x -= 1;
  let s = LANCZOS[0];
  for (let k = 1; k < 9; k++) s += LANCZOS[k] / (x + k);
  const t = x + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s);
}

// one Binomial(n, p) draw from one uniform: add up the probabilities of mode, mode + 1, mode − 1, mode + 2, … until
// the total passes the uniform. A fixed order of the outcomes, so an exact draw, in about 1.6 standard deviations
// of steps whatever n is.
function binom(rand: () => number, n: number, p: number): number {
  if (n <= 0 || p <= 0) return 0;
  if (p >= 1) return n;
  const mode = Math.min(n, Math.floor((n + 1) * p));
  const pm = Math.exp(lgamma(n + 1) - lgamma(mode + 1) - lgamma(n - mode + 1) + mode * Math.log(p) + (n - mode) * Math.log(1 - p));
  const u = rand();
  let s = pm;
  if (u < s) return mode;
  const r = p / (1 - p);
  let up = mode, dn = mode, fu = pm, fd = pm;
  while (up < n || dn > 0) {
    if (up < n) { fu *= ((n - up) / (up + 1)) * r; up++; s += fu; if (u < s) return up; }
    if (dn > 0) { fd *= (dn / (n - dn + 1)) / r; dn--; s += fd; if (u < s) return dn; }
  }
  return mode;                                 // the uniform fell past the rounded total: a chance near 1e-12
}

type Draw = { z: number; gap: number; a: number; b: number; n0: number; n1: number };

function draw(i: number, comp: Comp, n: number, batch: number): Draw {
  const rand = mulberry32(seedFor(i, COMP_INDEX[comp], n, batch));
  if (comp === "classes") {
    const n0 = binom(rand, n, PI0);
    const n1 = n - n0;
    const a = binom(rand, n0, R0), b = binom(rand, n1, R1);
    let gap = 0, z = 0;
    if (n0 > 0 && n1 > 0) {
      gap = a / n0 - b / n1;
      const e = (a + b) / n;
      if (e > 0 && e < 1) z = gap / Math.sqrt(e * (1 - e) * (1 / n0 + 1 / n1));
    }
    return { z, gap, a, b, n0, n1 };
  }
  if (comp === "claim") {
    const k = binom(rand, n, PA);
    const gap = k / n - CLAIM;
    return { z: gap / Math.sqrt((CLAIM * (1 - CLAIM)) / n), gap, a: k, b: 0, n0: n, n1: 0 };
  }
  const m = n / 2;
  const a = binom(rand, m, PA), b = binom(rand, m, PB);
  const gap = (b - a) / m;
  const q = (a + b) / n;
  return { z: q > 0 && q < 1 ? gap / Math.sqrt(q * (1 - q) * 2 / m) : 0, gap, a, b, n0: m, n1: m };
}

// Φ, the standard normal CDF, to double precision (Hart 1968, in the form given by West 2005).
function Phi(x: number) {
  const a = Math.abs(x);
  let c = 0;
  if (a <= 37) {
    const e = Math.exp((-a * a) / 2);
    if (a < 7.07106781186547) {
      let b = 3.52624965998911e-2 * a + 0.700383064443688;
      b = b * a + 6.37396220353165;
      b = b * a + 33.912866078383;
      b = b * a + 112.079291497871;
      b = b * a + 221.213596169931;
      b = b * a + 220.206867912376;
      c = e * b;
      b = 8.83883476483184e-2 * a + 1.75566716318264;
      b = b * a + 16.064177579207;
      b = b * a + 86.7807322029461;
      b = b * a + 296.564248779674;
      b = b * a + 637.333633378831;
      b = b * a + 793.826512519948;
      b = b * a + 440.413735824752;
      c /= b;
    } else {
      let b = a + 0.65;
      b = a + 4 / b;
      b = a + 3 / b;
      b = a + 2 / b;
      b = a + 1 / b;
      c = e / b / 2.506628274631;
    }
  }
  return x > 0 ? 1 - c : c;
}
const phi = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);

// the gap, the estimate's standard error if there were no gap (which sets the cut-off), and its standard error
// at the world's rates (which sets the spread)
function spec(comp: Comp, n: number): [number, number, number] {
  if (comp === "classes") {
    const n0 = n * PI0, n1 = n * (1 - PI0);
    return [R0 - R1, Math.sqrt(RBAR * (1 - RBAR) * (1 / n0 + 1 / n1)), Math.sqrt((R0 * (1 - R0)) / n0 + (R1 * (1 - R1)) / n1)];
  }
  if (comp === "claim") return [PA - CLAIM, Math.sqrt((CLAIM * (1 - CLAIM)) / n), Math.sqrt((PA * (1 - PA)) / n)];
  const m = n / 2, pb = (PA + PB) / 2;
  return [PB - PA, Math.sqrt(pb * (1 - pb) * 2 / m), Math.sqrt((PA * (1 - PA) + PB * (1 - PB)) / m)];
}
function power(comp: Comp, n: number, c: number) {
  const [g, s0, s1] = spec(comp, n);
  return Phi((g - c * s0) / s1) + Phi((-g - c * s0) / s1);
}
function casesFor(comp: Comp, c: number, target = 0.8) {
  let lo = 10, hi = 1e7;
  for (let k = 0; k < 100; k++) {
    const mid = (lo + hi) / 2;
    if (power(comp, mid, c) < target) lo = mid; else hi = mid;
  }
  return hi;
}

function ticksFor(lo: number, hi: number) {
  const span = hi - lo;
  for (const step of [1, 2, 5, 10]) {
    if (span / step <= 8) {
      const out: number[] = [];
      for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(v);
      return out;
    }
  }
  return [lo, hi];
}

const big = (v: number) => v.toLocaleString("en-US");
const pct1 = (v: number) => (v * 100).toFixed(1);
const sgn = (v: number, d: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(d)}`;

export default function PowerLab() {
  const [comp, setComp] = useState<Comp>("classes");
  const [n, setN] = useState(500);
  const [alpha, setAlpha] = useState(0.05);
  const [batch, setBatch] = useState(0);
  const [draws, setDraws] = useState<Draw[]>([]);

  const run = (count: number, from: Draw[] = draws, cc = comp, nn = n, bb = batch) => {
    const out = from.slice();
    const stop = Math.min(MAX, out.length + count);
    for (let i = out.length; i < stop; i++) out.push(draw(i, cc, nn, bb));
    setDraws(out);
  };
  useEffect(() => { run(100, [], "classes", 500, 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (cc: Comp, nn: number) => {
    const b = batch + 1;
    setBatch(b); setComp(cc); setN(nn);
    run(100, [], cc, nn, b);
  };

  const c = CUT[String(alpha)];
  const key = `${comp}|${n}|${alpha}`;
  const truth = TRUTH[comp];
  const total = draws.length;
  const cur = total ? draws[total - 1] : null;
  const rejected = draws.filter((d) => Math.abs(d.z) >= c);
  const hits = rejected.length;
  const meanGap = hits ? rejected.reduce((s, d) => s + Math.abs(d.gap), 0) / hits : 0;
  const wrongSign = rejected.filter((d) => Math.sign(d.gap) !== Math.sign(truth)).length;
  const formula = power(comp, n, c);
  const n80 = useMemo(() => casesFor(comp, c), [comp, c]);
  const [, se0, se1] = spec(comp, n);
  const mu = truth / se0, sd = se1 / se0;

  // ---- left: z of every test set drawn, the no-gap curve, the world's curve, the cut-offs -------------
  const HL = 12, HR = 288, HT = 30, HB = 220;
  const xlo = Math.min(-4, mu - 4 * sd), xhi = Math.max(4, mu + 4 * sd);
  const zx = (v: number) => r1(HL + ((Math.min(Math.max(v, xlo), xhi) - xlo) / (xhi - xlo)) * (HR - HL));
  const m = Math.max(2, Math.round((2 * c) / ((xhi - xlo) / 44)));
  const bw = (2 * c) / m;                                         // bins have edges at both cut-offs
  const j0 = Math.floor((xlo + c) / bw), j1 = Math.ceil((xhi + c) / bw);
  const keep = new Map<number, number>(), rej = new Map<number, number>();
  let off = 0;
  for (const d of draws) {
    if (d.z < xlo || d.z > xhi) { off++; continue; }
    const j = Math.floor((d.z + c) / bw);
    const into = Math.abs(d.z) >= c ? rej : keep;
    into.set(j, (into.get(j) ?? 0) + 1);
  }
  const dens = (cnt: number) => (total ? cnt / (total * bw) : 0);
  let yTop = Math.max(phi(0), phi(0) / sd);
  for (let j = j0; j <= j1; j++) yTop = Math.max(yTop, dens((keep.get(j) ?? 0) + (rej.get(j) ?? 0)));
  yTop *= 1.08;
  const zy = (v: number) => r1(HB - (Math.min(v, yTop) / yTop) * (HB - HT));
  const bars: { x: number; w: number; yk: number; yr: number }[] = [];
  for (let j = j0; j <= j1; j++) {
    const k = keep.get(j) ?? 0, r = rej.get(j) ?? 0;
    if (!k && !r) continue;
    const a = Math.max(xlo, -c + j * bw), b = Math.min(xhi, -c + (j + 1) * bw);
    bars.push({ x: zx(a), w: Math.max(0.6, r1(zx(b) - zx(a) - 0.6)), yk: zy(dens(k)), yr: zy(dens(k + r)) });
  }
  const curve = (f: (v: number) => number) => {
    const pts: string[] = [];
    for (let j = 0; j <= 200; j++) {
      const v = xlo + ((xhi - xlo) * j) / 200;
      pts.push(`${j ? "L" : "M"}${zx(v)},${zy(f(v))}`);
    }
    return pts.join(" ");
  };
  const nullPath = curve(phi);
  const altPath = curve((v) => phi((v - mu) / sd) / sd);
  const zticks = ticksFor(xlo, xhi);
  const cutLabelX = Math.min(Math.max(zx(0), HL + 52), HR - 52);

  // ---- right: power against n, the formula, the long run, your draws ------------------------------------
  const PL = 34, PR = 288, PT = 22, PB = 226;
  const L0 = 2, L1 = Math.log10(50000);
  const lx = (v: number) => r1(PL + ((Math.log10(v) - L0) / (L1 - L0)) * (PR - PL));
  const py = (v: number) => r1(PB - v * (PB - PT));
  const powPath: string[] = [];
  for (let j = 0; j <= 160; j++) {
    const v = 10 ** (L0 + ((L1 - L0) * j) / 160);
    powPath.push(`${j ? "L" : "M"}${lx(v)},${py(power(comp, v, c))}`);
  }
  const showN80 = n80 >= 100 && n80 <= 50000;
  const n80X = Math.min(Math.max(lx(n80), PL + 30), PR - 30);

  const note = !cur ? "Drawing…" : comp === "classes"
    ? `Latest test set: ${big(n)} cases; class 0: ${cur.a} wrong of ${cur.n0}` +
      (cur.n0 ? ` (${pct1(cur.a / cur.n0)}%)` : "") + `, class 1: ${cur.b} of ${cur.n1}` +
      (cur.n1 ? ` (${pct1(cur.b / cur.n1)}%)` : "") +
      `; gap ${sgn(cur.gap * 100, 2)} points, z = ${sgn(cur.z, 2)}: ${Math.abs(cur.z) >= c ? "rejected" : "not rejected"}.`
    : comp === "claim"
      ? `Latest test set: ${big(n)} cases, ${cur.a} right (${pct1(cur.a / n)}%), ${(Math.abs(cur.gap) * 100).toFixed(2)} points ` +
        `${cur.gap < 0 ? "below" : "above"} the claim; z = ${sgn(cur.z, 2)}: ${Math.abs(cur.z) >= c ? "rejected" : "not rejected"}.`
      : `Latest experiment: ${big(n / 2)} cases per arm; the model ${cur.a} right (${pct1(cur.a / (n / 2))}%), the challenger ` +
        `${cur.b} (${pct1(cur.b / (n / 2))}%); gap ${sgn(cur.gap * 100, 2)} points, z = ${sgn(cur.z, 2)}: ` +
        `${Math.abs(cur.z) >= c ? "rejected" : "not rejected"}.`;

  const lr = D.ws[key];
  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: `rejected at ${alpha.toFixed(2)}`, v: `${big(hits)} of ${big(total)}`, s: `${total ? pct1(hits / total) : "–"}% · formula ${pct1(formula)}%` },
    { k: "cases for 80% power", v: big(Math.ceil(n80)), s: `by the formula, at ${alpha.toFixed(2)}` },
    {
      k: "gap when rejected",
      v: hits ? `${(meanGap * 100).toFixed(2)} points` : "–",
      s: hits ? `true ${(Math.abs(truth) * 100).toFixed(2)} · ${(meanGap / Math.abs(truth)).toFixed(2)}× as big` : "none rejected yet",
    },
    {
      k: "wrong sign when rejected",
      v: `${big(wrongSign)} of ${big(hits)}`,
      s: `${hits ? `${pct1(wrongSign / hits)}% · ` : ""}long run ${lr === null ? "–" : pct1(lr)}%`,
    },
  ];

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const action: React.CSSProperties = { ...chip(false), color: "var(--ink)", border: "1px solid var(--border-strong)" };
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const lab: React.CSSProperties = { fontSize: 12.5, color: "var(--muted)" };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: 0, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px", minWidth: 0 };
  const cap: React.CSSProperties = { fontSize: 12, color: "var(--ink)", marginBottom: 2, lineHeight: 1.4 };
  const lr80 = D.rate;

  return (
    <div data-batch={batch} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>compare</span>
        <div role="group" aria-label="comparison" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {COMPS.map((cc) => (
            <button key={cc.id} onClick={() => restart(cc.id, n)} style={chip(comp === cc.id)} aria-pressed={comp === cc.id}>{cc.label}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>cases in all</span>
        <div role="group" aria-label="cases" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => restart(comp, nn)} style={chip(n === nn)} aria-pressed={n === nn}>{big(nn)}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>level</span>
        <div role="group" aria-label="level" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.alphas.map((al) => (
            <button key={al} onClick={() => setAlpha(al)} style={chip(alpha === al)} aria-pressed={alpha === al}>{al.toFixed(2)}</button>
          ))}
        </div>
      </div>
      <div style={{ ...row, marginBottom: 10 }}>
        <span style={lab}>draw</span>
        {[1, 20, 100, 1000].map((k) => (
          <button key={k} onClick={() => run(k)} style={action} disabled={total >= MAX}>
            {k === 1 ? "1 test set" : `${big(k)} test sets`}
          </button>
        ))}
        <button onClick={() => restart(comp, n)} style={action}>start over</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 10, marginBottom: 10 }}>
        <figure style={panel}>
          <figcaption style={cap}>
            z of all {big(total)} test sets drawn; amber: rejected at {alpha.toFixed(2)}
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`${hits} of ${total} test sets rejected; the formula says ${pct1(formula)}%`}>
            {zticks.map((t) => (
              <line key={t} x1={zx(t)} x2={zx(t)} y1={HT} y2={HB} stroke="var(--border)" strokeWidth={1} />
            ))}
            {bars.map((b, j) => (
              <g key={j}>
                {b.yr < b.yk && <rect x={b.x} y={b.yr} width={b.w} height={r1(b.yk - b.yr)} fill={AMBER} opacity={0.85} />}
                {b.yk < HB && <rect x={b.x} y={b.yk} width={b.w} height={r1(HB - b.yk)} fill="var(--ink)" opacity={0.3} />}
              </g>
            ))}
            <path d={nullPath} fill="none" stroke="var(--ink)" strokeWidth={1.3} strokeDasharray="4 3" opacity={0.75} />
            <path d={altPath} fill="none" stroke="var(--ink)" strokeWidth={1.7} />
            {[-c, c].map((v) => (
              <line key={v} x1={zx(v)} x2={zx(v)} y1={HT - 6} y2={HB} stroke={AMBER} strokeWidth={1.4} strokeDasharray="4 3" />
            ))}
            <text x={cutLabelX} y={HT - 12} fontSize={10.5} textAnchor="middle" fill="var(--ink)">cut-offs ±{c.toFixed(2)}</text>
            {cur && (
              <path d={`M${zx(cur.z)},${HB + 2} L${r1(zx(cur.z) - 5)},${HB + 10} L${r1(zx(cur.z) + 5)},${HB + 10} Z`} fill={AMBER} />
            )}
            <line x1={HL} x2={HR} y1={HB} y2={HB} stroke="var(--ink)" strokeWidth={1} />
            {zticks.map((t, j) => (
              <text key={t} x={zx(t)} y={HB + 24} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 && zx(t) < HL + 8 ? "start" : j === zticks.length - 1 && zx(t) > HR - 8 ? "end" : "middle"}>
                {t < 0 ? `−${-t}` : t}
              </text>
            ))}
            <line x1={HL} x2={HL + 18} y1={HB + 41} y2={HB + 41} stroke="var(--ink)" strokeWidth={1.3} strokeDasharray="4 3" opacity={0.75} />
            <text x={HL + 24} y={HB + 45} fontSize={10.5} fill="var(--muted)">the curve if there were no gap</text>
            <line x1={HL} x2={HL + 18} y1={HB + 57} y2={HB + 57} stroke="var(--ink)" strokeWidth={1.7} />
            <text x={HL + 24} y={HB + 61} fontSize={10.5} fill="var(--muted)">the curve the world&rsquo;s gap gives</text>
            <path d={`M${HL + 9},${HB + 67} L${HL + 4},${HB + 75} L${HL + 14},${HB + 75} Z`} fill={AMBER} />
            <text x={HL + 24} y={HB + 75} fontSize={10.5} fill="var(--muted)">
              the latest test set{off > 0 ? ` · ${off} off the axis` : ""}
            </text>
          </svg>
        </figure>

        <figure style={panel}>
          <figcaption style={cap}>
            Power against cases: the formula (line), 20,000 test sets at each size (circles), your draws (amber)
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`power curve; 80% power needs ${big(Math.ceil(n80))} cases`}>
            {[0.2, 0.4, 0.6, 0.8, 1].map((t) => (
              <g key={t}>
                <line x1={PL} x2={PR} y1={py(t)} y2={py(t)} stroke="var(--border)" strokeWidth={1} />
                <text x={PL - 5} y={py(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t === 1 ? "1" : t.toFixed(1)}</text>
              </g>
            ))}
            <line x1={PL} x2={PR} y1={py(alpha)} y2={py(alpha)} stroke="var(--ink)" strokeWidth={1} strokeDasharray="1.5 2.5" opacity={0.7} />
            <text x={PL - 5} y={py(alpha) + 3.5} fontSize={10.5} textAnchor="end" fill={AMBER}>α</text>
            <line x1={PL} x2={PR} y1={py(0.8)} y2={py(0.8)} stroke={AMBER} strokeWidth={1.3} strokeDasharray="4 3" />
            {showN80 && (
              <>
                <line x1={lx(n80)} x2={lx(n80)} y1={py(0.8)} y2={PB} stroke={AMBER} strokeWidth={1.3} strokeDasharray="4 3" />
                <text x={n80X} y={PB - 6} fontSize={10.5} textAnchor="middle" fill="var(--ink)" style={mono}>n = {big(Math.ceil(n80))}</text>
              </>
            )}
            <line x1={lx(n)} x2={lx(n)} y1={PT} y2={PB} stroke="var(--ink)" strokeWidth={1} opacity={0.18} />
            <path d={powPath.join(" ")} fill="none" stroke="var(--ink)" strokeWidth={1.7} />
            {D.ns.map((nn) => (
              <circle key={nn} cx={lx(nn)} cy={py(lr80[`${comp}|${nn}|${alpha}`])} r={3.2} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.2} />
            ))}
            {total > 0 && <circle cx={lx(n)} cy={py(hits / total)} r={4.2} fill={AMBER} />}
            <line x1={PL} x2={PR} y1={PB} y2={PB} stroke="var(--ink)" strokeWidth={1} />
            {D.ns.map((nn) => (
              <line key={nn} x1={lx(nn)} x2={lx(nn)} y1={PB} y2={PB + 4} stroke="var(--ink)" strokeWidth={1} />
            ))}
            <text x={PL} y={PB + 18} fontSize={10.5} textAnchor="start" fill="var(--faint)" style={mono}>100</text>
            <text x={lx(1000)} y={PB + 18} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>1,000</text>
            <text x={lx(10000)} y={PB + 18} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>10,000</text>
            <text x={PR} y={PB + 18} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>50,000</text>
            <text x={r1((PL + PR) / 2)} y={PB + 36} fontSize={10.5} textAnchor="middle" fill="var(--muted)">cases in all (log scale)</text>
            <text x={PL} y={PT - 8} fontSize={10.5} fill="var(--muted)">power</text>
            <text x={PR} y={PT - 8} fontSize={10.5} textAnchor="end" fill="var(--muted)">dashed: 80%, dotted: α</text>
          </svg>
        </figure>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 4px 10px", lineHeight: 1.45 }}>{note}</p>

      {/* four tiles in a row, two pairs when narrower, one column on a phone: each flex-basis is negative (so
          the items share a row) above its threshold and huge (so each takes a row) below it */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {[tiles.slice(0, 2), tiles.slice(2)].map((pair, i) => (
          <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: 8, flex: "1 1 calc((40em - 100%) * 999)" }}>
            {pair.map((t) => (
              <div key={t.k} style={{ ...tile, flex: "1 1 calc((19em - 100%) * 999)" }}>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{t.k}</div>
                <div style={{ ...mono, fontSize: 16, color: "var(--ink)" }}>{t.v}</div>
                <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{t.s}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
