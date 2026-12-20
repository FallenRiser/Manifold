"use client";

import { useEffect, useMemo, useState } from "react";
import md from "@/data/inference/mcnemar.json";

// Two models scored on the same test set. Each fresh test set of n cases from the world falls into four counts:
// both right, only the model right (b), only the challenger right (c), neither. Three tests judge it: McNemar's
// exact test on b and c, the unpaired two-proportion z-test on the same cases (the wrong test: it treats the two
// scores as independent), and, for comparison, an A/B test that scores each model on n/2 cases of its own.
// The second world removes the challenger's lead by swapping the two verdicts of every case on a coin flip: the
// same agreements and disagreement rate, equal accuracies, so every rejection there is a false alarm.
//
// Test set i is drawn from mulberry32 seeded by (i, world, n, batch), so a Python port reproduces every one.
// Data: `python scripts/inference_cases.py mcnemar` (the world's four counts, and for every setting the long-run
// rejection rate of each test over 20,000 test sets).

const D = md as unknown as { N: number; cells: number[]; ns: number[]; reps: number; rate: Record<string, number> };

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const MAX = 2000;
const Z = 1.959963984540054, ZB = 0.8416212335729143;

type World = "real" | "null";
const WORLDS: { id: World; label: string }[] = [
  { id: "real", label: "the real world: challenger 1.36 points ahead" },
  { id: "null", label: "no gap: verdicts swapped on a coin flip" },
];
const [C11, C10, C01, C00] = D.cells.map((v) => v / D.N);
const PROBS: Record<World, [number, number, number, number]> = {
  real: [C11, C10, C01, C00],
  null: [C11, (C10 + C01) / 2, (C10 + C01) / 2, C00],
};

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const seedFor = (i: number, w: number, n: number, batch: number) =>
  (Math.imul(i + 1 + batch * 100003, 0x9e3779b1) ^ (n * 31 + w * 7)) | 0;

const LANCZOS = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
  12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
function lgamma(x: number): number {          // x >= 1 here
  x -= 1;
  let s = LANCZOS[0];
  for (let k = 1; k < 9; k++) s += LANCZOS[k] / (x + k);
  const t = x + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s);
}

// one Binomial(n, p) draw from one uniform, by inversion searching outward from the mode (as on the power page)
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
  return mode;
}

// McNemar's exact two-sided p-value: with no gap, c given b + c = m is Binomial(m, 1/2). P(X <= k) is summed from k
// downward, where the terms shrink fast, so a few hundred terms suffice even at m = 6,000.
function mcP(b: number, c: number): number {
  const m = b + c;
  if (m === 0) return 1;
  const k = Math.min(b, c);
  let t = Math.exp(lgamma(m + 1) - lgamma(k + 1) - lgamma(m - k + 1) - m * Math.LN2);
  let s = t;
  for (let j = k; j > 0; j--) {
    t *= j / (m - j + 1);
    s += t;
    if (t < s * 1e-17) break;
  }
  return Math.min(1, 2 * s);
}

type Draw = { both: number; b: number; c: number; neither: number; p: number; zu: number; a2: number; b2: number; zs: number };

function draw(i: number, w: World, n: number, batch: number): Draw {
  const rand = mulberry32(seedFor(i, w === "real" ? 0 : 1, n, batch));
  const [p11, p10, p01] = PROBS[w];
  const b = binom(rand, n, p10);
  const c = binom(rand, n - b, p01 / (1 - p10));
  const both = binom(rand, n - b - c, p11 / (1 - p10 - p01));
  const neither = n - b - c - both;
  const q = (2 * both + b + c) / (2 * n);
  const zu = q > 0 && q < 1 ? (c - b) / n / Math.sqrt((q * (1 - q) * 2) / n) : 0;
  const m = n / 2;
  const a2 = binom(rand, m, p11 + p10), b2 = binom(rand, m, p11 + p01);
  const q2 = (a2 + b2) / n;
  const zs = q2 > 0 && q2 < 1 ? (b2 - a2) / m / Math.sqrt((q2 * (1 - q2) * 4) / n) : 0;
  return { both, b, c, neither, p: mcP(b, c), zu, a2, b2, zs };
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

type Test = "mc" | "un" | "ab";
// the gap and, per case, the spread that sets each test's cut-off (s0) and the spread the gap really has (s1)
function spec(w: World, t: Test): [number, number, number] {
  const [p11, p10, p01] = PROBS[w];
  const psi = p10 + p01, g = p01 - p10;
  const pA = p11 + p10, pB = p11 + p01, pbar = (pA + pB) / 2;
  if (t === "mc") return [g, Math.sqrt(psi), Math.sqrt(psi - g * g)];
  if (t === "un") return [g, Math.sqrt(2 * pbar * (1 - pbar)), Math.sqrt(psi - g * g)];
  return [g, Math.sqrt(4 * pbar * (1 - pbar)), Math.sqrt(2 * (pA * (1 - pA) + pB * (1 - pB)))];
}
function power(w: World, t: Test, n: number) {
  const [g, s0, s1] = spec(w, t);
  const rn = Math.sqrt(n);
  return Phi((g * rn - Z * s0) / s1) + Phi((-g * rn - Z * s0) / s1);
}
function n80(t: Test) {
  const [g, s0, s1] = spec("real", t);
  return Math.ceil(((Z * s0 + ZB * s1) / g) ** 2);
}

function ticksFor(lo: number, hi: number) {
  const span = hi - lo;
  for (const step of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) {
    if (span / step <= 6) {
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
const pFmt = (p: number) => (p < 0.0001 ? "< 0.0001" : `= ${p.toFixed(4)}`);
const verdict = (r: boolean) => (r ? "rejected" : "not rejected");

const MARK: Record<Test, (x: number, y: number, s: number) => string> = {
  mc: (x, y, s) => `M${r1(x - s)},${r1(y)} a${s},${s} 0 1,0 ${r1(2 * s)},0 a${s},${s} 0 1,0 ${r1(-2 * s)},0 Z`,
  un: (x, y, s) => `M${r1(x - s * 0.9)},${r1(y - s * 0.9)} h${r1(s * 1.8)} v${r1(s * 1.8)} h${r1(-s * 1.8)} Z`,
  ab: (x, y, s) => `M${r1(x)},${r1(y - s * 1.2)} L${r1(x + s * 1.2)},${r1(y)} L${r1(x)},${r1(y + s * 1.2)} L${r1(x - s * 1.2)},${r1(y)} Z`,
};

export default function McNemarLab() {
  const [world, setWorld] = useState<World>("real");
  const [n, setN] = useState(500);
  const [batch, setBatch] = useState(0);
  const [draws, setDraws] = useState<Draw[]>([]);

  const run = (count: number, from: Draw[] = draws, ww = world, nn = n, bb = batch) => {
    const out = from.slice();
    const stop = Math.min(MAX, out.length + count);
    for (let i = out.length; i < stop; i++) out.push(draw(i, ww, nn, bb));
    setDraws(out);
  };
  useEffect(() => { run(100, [], "real", 500, 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (ww: World, nn: number) => {
    const b = batch + 1;
    setBatch(b); setWorld(ww); setN(nn);
    run(100, [], ww, nn, b);
  };

  const total = draws.length;
  const cur = total ? draws[total - 1] : null;
  const hitMc = draws.filter((d) => d.p <= 0.05).length;
  const hitUn = draws.filter((d) => Math.abs(d.zu) >= Z).length;
  const hitAb = draws.filter((d) => Math.abs(d.zs) >= Z).length;

  // ---- left: every test set as a point (b, c), McNemar's exact rejection region shaded ----------------------
  const [, p10, p01] = PROBS[world];
  const mb = n * p10, mc = n * p01;
  const sd = Math.max(Math.sqrt(n * p10 * (1 - p10)), Math.sqrt(n * p01 * (1 - p01)));
  let lo = Math.max(0, Math.min(mb, mc) - 4.5 * sd), hi = Math.max(mb, mc) + 4.5 * sd;
  if (hi - lo < 14) { const mid = (lo + hi) / 2; lo = Math.max(0, mid - 7); hi = lo + 14; }
  lo = Math.floor(lo); hi = Math.ceil(hi);
  const SL = hi >= 1000 ? 54 : 40, SR = 288, ST = 14, SB = 212, YT = hi >= 1000 ? 11 : 12;
  const gx = (v: number) => r1(SL + ((v - lo) / (hi - lo)) * (SR - SL));
  const gy = (v: number) => r1(SB - ((v - lo) / (hi - lo)) * (SB - ST));
  const unit = (SR - SL) / (hi - lo);

  // the smallest c above b that McNemar's exact test rejects, for every b in view; the region is symmetric
  const stairs = useMemo(() => {
    const out: [number, number][] = [];
    for (let b = lo; b <= hi; b++) {
      let c = Math.max(b + 1, b + Math.floor(Z * Math.sqrt(2 * b + 1)) - 3);
      if (mcP(b, c) <= 0.05) { while (c - 1 > b && mcP(b, c - 1) <= 0.05) c--; }
      else { while (mcP(b, c) > 0.05) c++; }
      out.push([b, c]);
    }
    return out;
  }, [lo, hi]);
  const upper = [`M${gx(lo - 0.5)},${gy(hi + 1)}`];
  for (const [b, c] of stairs) upper.push(`L${gx(b - 0.5)},${gy(c - 0.5)} L${gx(b + 0.5)},${gy(c - 0.5)}`);
  upper.push(`L${gx(hi + 0.5)},${gy(hi + 1)} Z`);
  const lower = [`M${gx(hi + 1)},${gy(lo - 0.5)}`];
  for (const [b, c] of stairs) lower.push(`L${gx(c - 0.5)},${gy(b - 0.5)} L${gx(c - 0.5)},${gy(b + 0.5)}`);
  lower.push(`L${gx(hi + 1)},${gy(hi + 0.5)} Z`);
  const edge = (pts: string[]) => pts.slice(1, -1).join(" ").replace(/^L/, "M");

  const cellsSeen = new Map<string, { b: number; c: number; k: number; mc: boolean; un: boolean }>();
  let off = 0;
  for (const d of draws) {
    if (d.b < lo || d.b > hi || d.c < lo || d.c > hi) { off++; continue; }
    const key = `${d.b},${d.c}`;
    const e = cellsSeen.get(key);
    if (e) { e.k++; e.un = e.un || Math.abs(d.zu) >= Z; }
    else cellsSeen.set(key, { b: d.b, c: d.c, k: 1, mc: d.p <= 0.05, un: Math.abs(d.zu) >= Z });
  }
  const rMax = Math.max(1.7, unit * 0.46);
  const ticks = ticksFor(lo, hi);

  // ---- right: power against n for the three tests ------------------------------------------------------------
  const PL = 34, PR = 288, PT = 22, PB = 196;
  const L0 = 2, L1 = Math.log10(50000);
  const lx = (v: number) => r1(PL + ((Math.log10(v) - L0) / (L1 - L0)) * (PR - PL));
  const py = (v: number) => r1(PB - v * (PB - PT));
  const curve = (t: Test) => {
    const pts: string[] = [];
    for (let j = 0; j <= 160; j++) {
      const v = 10 ** (L0 + ((L1 - L0) * j) / 160);
      pts.push(`${j ? "L" : "M"}${lx(v)},${py(power(world, t, v))}`);
    }
    return pts.join(" ");
  };
  const DASH: Record<Test, string | undefined> = { mc: undefined, un: "5 3", ab: "1.5 2.5" };
  const LABEL: Record<Test, string> = { mc: "McNemar", un: "unpaired test, same cases", ab: "separate cases, half each" };
  const mine: Record<Test, number> = { mc: hitMc, un: hitUn, ab: hitAb };

  const note = !cur ? "Drawing…" :
    `Latest test set: ${big(n)} cases; both right ${big(cur.both)}, only the model ${big(cur.b)}, only the challenger ` +
    `${big(cur.c)}, neither ${big(cur.neither)}. McNemar p ${pFmt(cur.p)}: ${verdict(cur.p <= 0.05)}; unpaired z = ` +
    `${sgn(cur.zu, 2)}: ${verdict(Math.abs(cur.zu) >= Z)}. Separate cases (${big(n / 2)} each): the model ${big(cur.a2)}, ` +
    `the challenger ${big(cur.b2)}, z = ${sgn(cur.zs, 2)}: ${verdict(Math.abs(cur.zs) >= Z)}.`;

  type Tile = { k: string; v: string; s: string };
  const rateTile = (t: Test): Tile => ({
    k: `${LABEL[t]}: rejected`,
    v: `${big(mine[t])} of ${big(total)}`,
    s: `${total ? pct1(mine[t] / total) : "–"}% · long run ${pct1(D.rate[`${world}|${n}|${t}`])}%`,
  });
  const tiles: Tile[] = [
    rateTile("mc"), rateTile("un"), rateTile("ab"),
    world === "real"
      ? { k: "cases for 80% power", v: `${big(n80("mc"))} paired`, s: `unpaired ${big(n80("un"))} · separate ${big(n80("ab"))}` }
      : { k: "no gap to find", v: "all false alarms", s: "a test at 0.05 should raise them 5% of the time" },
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

  return (
    <div data-batch={batch} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>world</span>
        <div role="group" aria-label="world" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {WORLDS.map((w) => (
            <button key={w.id} onClick={() => restart(w.id, n)} style={chip(world === w.id)} aria-pressed={world === w.id}>{w.label}</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>cases</span>
        <div role="group" aria-label="cases" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {D.ns.map((nn) => (
            <button key={nn} onClick={() => restart(world, nn)} style={chip(n === nn)} aria-pressed={n === nn}>{big(nn)}</button>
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
        <button onClick={() => restart(world, n)} style={action}>start over</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 10, marginBottom: 10 }}>
        <figure style={panel}>
          <figcaption style={cap}>
            Each of {big(total)} test sets by its two disagreement counts; shaded: McNemar rejects at 0.05
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`${hitMc} of ${total} test sets rejected by McNemar, ${hitUn} by the unpaired test`}>
            <defs>
              <clipPath id="mcn-plot"><rect x={SL} y={ST} width={SR - SL} height={SB - ST} /></clipPath>
            </defs>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={gx(t)} x2={gx(t)} y1={ST} y2={SB} stroke="var(--border)" strokeWidth={1} />
                <line x1={SL} x2={SR} y1={gy(t)} y2={gy(t)} stroke="var(--border)" strokeWidth={1} />
              </g>
            ))}
            <g clipPath="url(#mcn-plot)">
              <path d={upper.join(" ")} fill={AMBER} opacity={0.13} />
              <path d={lower.join(" ")} fill={AMBER} opacity={0.13} />
              <path d={edge(upper)} fill="none" stroke={AMBER} strokeWidth={1.2} />
              <path d={edge(lower)} fill="none" stroke={AMBER} strokeWidth={1.2} />
              <line x1={gx(lo)} x2={gx(hi)} y1={gy(lo)} y2={gy(hi)} stroke="var(--ink)" strokeWidth={1} strokeDasharray="4 3" opacity={0.6} />
              {[...cellsSeen.values()].map((e) => (
                <circle key={`${e.b},${e.c}`} cx={gx(e.b)} cy={gy(e.c)} r={r1(Math.min(rMax, 1.7 * Math.sqrt(e.k)))}
                  fill={e.mc ? AMBER : "var(--ink)"} fillOpacity={e.mc ? 0.9 : 0.35}
                  stroke={e.un ? "var(--ink)" : "none"} strokeWidth={1.2} />
              ))}
              {cur && cur.b >= lo && cur.b <= hi && cur.c >= lo && cur.c <= hi && (
                <circle cx={gx(cur.b)} cy={gy(cur.c)} r={r1(Math.min(rMax, 1.7 * Math.sqrt(cellsSeen.get(`${cur.b},${cur.c}`)?.k ?? 1)) + 3)}
                  fill="none" stroke={AMBER} strokeWidth={1.4} />
              )}
            </g>
            <line x1={SL} x2={SR} y1={SB} y2={SB} stroke="var(--ink)" strokeWidth={1} />
            <line x1={SL} x2={SL} y1={ST} y2={SB} stroke="var(--ink)" strokeWidth={1} />
            {ticks.map((t, j) => (
              <g key={t}>
                <text x={gx(t)} y={SB + 14} fontSize={10.5} fill="var(--faint)" style={mono}
                  textAnchor={j === ticks.length - 1 && gx(t) > SR - 10 ? "end" : "middle"}>{big(t)}</text>
                <text x={SL - 5} y={r1(gy(t) + 3.5)} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{big(t)}</text>
              </g>
            ))}
            <text x={r1((SL + SR) / 2)} y={SB + 29} fontSize={10.5} textAnchor="middle" fill="var(--muted)">only the model right (b)</text>
            <text x={YT} y={r1((ST + SB) / 2)} fontSize={10.5} textAnchor="middle" fill="var(--muted)"
              transform={`rotate(-90 ${YT} ${r1((ST + SB) / 2)})`}>only the challenger right (c)</text>
            <circle cx={SL + 5} cy={SB + 44} r={3.2} fill={AMBER} fillOpacity={0.9} />
            <text x={SL + 14} y={SB + 48} fontSize={10.5} fill="var(--muted)">McNemar rejects · grey: it does not</text>
            <circle cx={SL + 5} cy={SB + 59} r={3.2} fill="none" stroke="var(--ink)" strokeWidth={1.2} />
            <text x={SL + 14} y={SB + 63} fontSize={10.5} fill="var(--muted)">ringed: the unpaired test rejects too</text>
            <line x1={SL} x2={SL + 10} y1={SB + 74} y2={SB + 74} stroke="var(--ink)" strokeWidth={1} strokeDasharray="4 3" opacity={0.6} />
            <text x={SL + 14} y={SB + 78} fontSize={10.5} fill="var(--muted)">
              b = c, equal accuracy{off > 0 ? ` · ${off} off the plot` : ""}
            </text>
          </svg>
        </figure>

        <figure style={panel}>
          <figcaption style={cap}>
            Power against cases: formulas (lines), 20,000 test sets at each size (open marks), your draws (amber)
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`power curves for the three tests; McNemar needs ${big(n80("mc"))} cases for 80% power`}>
            {[0.2, 0.4, 0.6, 0.8, 1].map((t) => (
              <g key={t}>
                <line x1={PL} x2={PR} y1={py(t)} y2={py(t)} stroke="var(--border)" strokeWidth={1} />
                <text x={PL - 5} y={py(t) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{t === 1 ? "1" : t.toFixed(1)}</text>
              </g>
            ))}
            <line x1={PL} x2={PR} y1={py(0.05)} y2={py(0.05)} stroke={AMBER} strokeWidth={1} strokeDasharray="4 3" opacity={0.8} />
            <text x={PL - 5} y={py(0.05) + 3.5} fontSize={10.5} textAnchor="end" fill={AMBER} style={mono}>.05</text>
            <line x1={lx(n)} x2={lx(n)} y1={PT} y2={PB} stroke="var(--ink)" strokeWidth={1} opacity={0.18} />
            {(["ab", "un", "mc"] as Test[]).map((t) => (
              <path key={t} d={curve(t)} fill="none" stroke="var(--ink)" strokeWidth={t === "mc" ? 1.8 : 1.4} strokeDasharray={DASH[t]} />
            ))}
            {(["ab", "un", "mc"] as Test[]).map((t) => D.ns.map((nn) => (
              <path key={`${t}${nn}`} d={MARK[t](lx(nn), py(D.rate[`${world}|${nn}|${t}`]), 3)} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.1} />
            )))}
            {total > 0 && (["ab", "un", "mc"] as Test[]).map((t) => (
              <path key={`me${t}`} d={MARK[t](lx(n), py(mine[t] / total), 3.6)} fill={AMBER} stroke="var(--surface)" strokeWidth={0.8} />
            ))}
            <line x1={PL} x2={PR} y1={PB} y2={PB} stroke="var(--ink)" strokeWidth={1} />
            {D.ns.map((nn) => (
              <line key={nn} x1={lx(nn)} x2={lx(nn)} y1={PB} y2={PB + 4} stroke="var(--ink)" strokeWidth={1} />
            ))}
            <text x={PL} y={PB + 16} fontSize={10.5} textAnchor="start" fill="var(--faint)" style={mono}>100</text>
            <text x={lx(1000)} y={PB + 16} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>1,000</text>
            <text x={lx(10000)} y={PB + 16} fontSize={10.5} textAnchor="middle" fill="var(--faint)" style={mono}>10,000</text>
            <text x={PR} y={PB + 16} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>50,000</text>
            <text x={r1((PL + PR) / 2)} y={PB + 31} fontSize={10.5} textAnchor="middle" fill="var(--muted)">cases (log scale)</text>
            <text x={PL} y={PT - 8} fontSize={10.5} fill="var(--muted)">share rejected</text>
            <text x={PR} y={PT - 8} fontSize={10.5} textAnchor="end" fill="var(--muted)">dashed amber: 0.05</text>
            {(["mc", "un", "ab"] as Test[]).map((t, j) => {
              const y = PB + 50 + j * 16;
              return (
                <g key={t}>
                  <line x1={PL - 22} x2={PL - 2} y1={y - 3.5} y2={y - 3.5} stroke="var(--ink)" strokeWidth={t === "mc" ? 1.8 : 1.4} strokeDasharray={DASH[t]} />
                  <path d={MARK[t](PL + 8, y - 3.5, 3)} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.1} />
                  <text x={PL + 18} y={y} fontSize={10.5} fill="var(--muted)">{LABEL[t]}</text>
                </g>
              );
            })}
          </svg>
        </figure>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 4px 10px", lineHeight: 1.45 }}>{note}</p>

      {/* four tiles in a row, two pairs when narrower, one column on a phone */}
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
