"use client";

import { useState } from "react";
import sd from "@/data/inference/selection.json";

// The best of twenty. Twenty random forests from one recipe (only the seed differs) are scored on a test set drawn
// from the world, each with a 95% Wilson interval; the highest score wins. The top panel shows the latest test set:
// every seed's score and interval against its own world accuracy, and the winner scored again on an untouched test
// set. The bottom panels follow many test sets: how far the winner's score sits above its true accuracy, and how
// often some interval of the twenty, the winner's interval and the untouched interval miss.
//
// The world is stored as its 20-bit right/wrong patterns (bit s = seed s right) with their counts, so a test set
// is n draws through the cumulative counts (with replacement) and every score is exact. Test set i is drawn by
// mulberry32 seeded from (i, n, mode, batch): in "shared" mode n draws serve all twenty seeds, in "own" mode seed s
// gets the s-th block of n draws; then n more draws make the untouched set. The root's data-batch says which batch.
// Changing the interval rule keeps the draws. Data and long-run rates (4,000 test sets per setting):
// `python scripts/inference_cases.py selection`.

type Sz = "100" | "500" | "2000";
type Mode = "shared" | "own";
type Rule = "raw" | "bon";
type Rate = { any: number; each: number; win: number; fresh: number };
const D = sd as unknown as {
  pats: number[]; cnt: number[]; zb: number;
  your: { k: number[]; kf: number };
  rate: Record<Sz, Record<Mode, { opt: number; fopt: number; best: number; gap: number; raw: Rate; bon: Rate }>>;
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const M = 20;
const NW = 100000;
const Z1 = 1.959964;
const SIZES: Sz[] = ["100", "500", "2000"];
const MAX = 2000;

const P = D.pats.length;
const cum = new Int32Array(P);
{ let c = 0; for (let j = 0; j < P; j++) { c += D.cnt[j]; cum[j] = c; } }
const truth = Array.from({ length: M }, (_, s) => {
  let c = 0;
  for (let j = 0; j < P; j++) if ((D.pats[j] >> s) & 1) c += D.cnt[j];
  return c / NW;
});
const bestSeed = truth.indexOf(Math.max(...truth));

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const seedFor = (i: number, n: number, mode: Mode, batch: number) =>
  (Math.imul(i + 1, 0x9e3779b1) ^ Math.imul(n, 31) ^ (mode === "own" ? 0x5bd1e995 : 0) ^ Math.imul(batch + 1, 0x85ebca6b)) | 0;

function pick(rand: () => number) {           // first pattern whose cumulative count exceeds floor(u * N)
  const t = Math.floor(rand() * NW);
  let lo = 0, hi = P - 1;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] > t) hi = mid; else lo = mid + 1; }
  return D.pats[lo];
}

type Exp = { k: number[]; win: number; kf: number };
function experiment(i: number, n: number, mode: Mode, batch: number): Exp {
  const rand = mulberry32(seedFor(i, n, mode, batch));
  const k = new Array(M).fill(0);
  if (mode === "shared") {
    for (let j = 0; j < n; j++) { const p = pick(rand); for (let s = 0; s < M; s++) k[s] += (p >> s) & 1; }
  } else {
    for (let s = 0; s < M; s++) for (let j = 0; j < n; j++) k[s] += (pick(rand) >> s) & 1;
  }
  let win = 0;
  for (let s = 1; s < M; s++) if (k[s] > k[win]) win = s;
  let kf = 0;
  for (let j = 0; j < n; j++) kf += (pick(rand) >> win) & 1;
  return { k, win, kf };
}

function wilson(k: number, n: number, z: number): [number, number] {
  const p = k / n, z2 = z * z;
  const c = (p + z2 / (2 * n)) / (1 + z2 / n);
  const h = (z / (1 + z2 / n)) * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n));
  return [c - h, c + h];
}
const covers = (k: number, n: number, z: number, t: number) => { const [lo, hi] = wilson(k, n, z); return lo <= t && t <= hi; };

const cache = new Map<string, Exp>();
function expFor(i: number, n: number, mode: Mode, batch: number) {
  const key = `${batch}|${n}|${mode}|${i}`;
  let e = cache.get(key);
  if (!e) { e = experiment(i, n, mode, batch); cache.set(key, e); }
  return e;
}

const big = (v: number) => v.toLocaleString("en-US");
const pct1 = (v: number) => (v * 100).toFixed(1);
const pts = (v: number) => `${v >= 0 ? "+" : "−"}${Math.abs(v * 100).toFixed(2)}`;
const f3 = (v: number) => v.toFixed(3);
const f4 = (v: number) => v.toFixed(4);
const RANGE: Record<Sz, [number, number]> = { "100": [0.76, 1], "500": [0.84, 0.96], "2000": [0.88, 0.94] };
const XR: Record<Sz, number> = { "100": 0.14, "500": 0.06, "2000": 0.03 };

export default function SelectionLab() {
  const [size, setSize] = useState<Sz>("500");
  const [mode, setMode] = useState<Mode>("shared");
  const [rule, setRule] = useState<Rule>("raw");
  const [batch, setBatch] = useState(0);
  const [count, setCount] = useState(0);

  const n = +size;
  const z = rule === "raw" ? Z1 : D.zb;
  const exps: Exp[] = [];
  for (let i = 0; i < count; i++) exps.push(expFor(i, n, mode, batch));
  const total = exps.length;

  let anyMiss = 0, winMiss = 0, freshMiss = 0, opt = 0, fopt = 0;
  for (const e of exps) {
    if (e.k.some((k, s) => !covers(k, n, z, truth[s]))) anyMiss++;
    if (!covers(e.k[e.win], n, z, truth[e.win])) winMiss++;
    if (!covers(e.kf, n, z, truth[e.win])) freshMiss++;
    opt += e.k[e.win] / n - truth[e.win];
    fopt += e.kf / n - truth[e.win];
  }
  const LR = D.rate[size][mode];
  const LRr = LR[rule];

  // the top panel's test set: the latest, or your own 500 cases before any are drawn
  const yours = total === 0 && size === "500" && mode === "shared";
  const shown: Exp | null = total ? exps[total - 1] : yours ? { k: D.your.k, win: D.your.k.indexOf(Math.max(...D.your.k)), kf: D.your.kf } : null;

  const restart = (s: Sz, m: Mode) => { setBatch(batch + 1); setSize(s); setMode(m); setCount(0); };
  const more = (k: number) => setCount(Math.min(MAX, count + k));

  // ---- top: twenty intervals and the untouched set ------------------------------------------------------------
  const [y0, y1] = RANGE[size];
  const TL = 46, TR = 590, TT = 14, TB = 178;
  const colW = (TR - TL) / (M + 2.4);
  const cx = (s: number) => r1(TL + colW * (s + 0.5));
  const fx = r1(TL + colW * (M + 1.7));
  const ty = (v: number) => r1(TB - ((Math.min(y1, Math.max(y0, v)) - y0) / (y1 - y0)) * (TB - TT));
  const nT = 5;
  const yticks = Array.from({ length: nT }, (_, j) => y0 + (j / (nT - 1)) * (y1 - y0));
  const decs = size === "2000" ? 3 : 2;

  // ---- bottom left: the winner's score minus its truth ---------------------------------------------------------
  const xr = XR[size];
  const BL = 12, BR = 290;
  const bx = (v: number) => r1(BL + ((Math.min(xr, Math.max(-xr, v)) + xr) / (2 * xr)) * (BR - BL));
  const recent = exps.slice(-100);
  const xticks = [-xr, -xr / 2, 0, xr / 2, xr];

  // ---- bottom right: misses ------------------------------------------------------------------------------------
  const QL = 12, QR = 290, XM = 0.8;
  const qx = (v: number) => r1(QL + (Math.min(v, XM) / XM) * (QR - QL));
  const rows: { name: string; v: number; lr: number }[] = [
    { name: "some interval of the twenty misses", v: total ? anyMiss / total : 0, lr: LRr.any },
    { name: "the winner's interval misses", v: total ? winMiss / total : 0, lr: 1 - LRr.win },
    { name: "the untouched set's interval misses", v: total ? freshMiss / total : 0, lr: 1 - LRr.fresh },
  ];

  const ruleTxt = rule === "raw" ? "95%" : "Bonferroni (99.75%)";
  let note = "Draw a test set to start.";
  if (shown) {
    const misses = shown.k.filter((k, s) => !covers(k, n, z, truth[s])).length;
    const head = yours ? "Your 500 test cases" : `Test set ${big(total)}`;
    note = `${head}: seed ${shown.win} wins with ${f3(shown.k[shown.win] / n)} (its world accuracy is ${f4(truth[shown.win])}); ` +
      `${misses} of the twenty ${ruleTxt} intervals miss their seed's world accuracy; on ${big(n)} untouched cases seed ${shown.win} scores ${f3(shown.kf / n)}.` +
      (shown.win === bestSeed ? " It is the truly best seed." : ` The truly best seed is ${bestSeed}, at ${f4(truth[bestSeed])}.`);
  }

  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = [
    { k: "test sets drawn", v: big(total), s: `${big(n)} cases, ${mode === "shared" ? "one test set for all twenty" : "a test set for each seed"}` },
    { k: "some interval missed", v: `${big(anyMiss)} of ${big(total)}`, s: `${total ? pct1(anyMiss / total) : "–"}% · long run ${pct1(LRr.any)}%` },
    { k: "winner's score minus its truth", v: total ? `${pts(opt / total)} pts` : "–", s: `average · long run ${pts(LR.opt)}` },
    { k: "same winner, untouched set", v: total ? `${pts(fopt / total)} pts` : "–", s: `average · long run ${pts(LR.fopt)}` },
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
  const group: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 5 };

  return (
    <div data-batch={batch} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>scored on</span>
        <div role="group" aria-label="test sets" style={group}>
          <button onClick={() => restart(size, "shared")} style={chip(mode === "shared")} aria-pressed={mode === "shared"}>one test set for all</button>
          <button onClick={() => restart(size, "own")} style={chip(mode === "own")} aria-pressed={mode === "own"}>a test set each</button>
        </div>
        <span style={lab}>of</span>
        <div role="group" aria-label="test-set size" style={group}>
          {SIZES.map((s) => (
            <button key={s} onClick={() => restart(s, mode)} style={chip(size === s)} aria-pressed={size === s}>{big(+s)} cases</button>
          ))}
        </div>
      </div>
      <div style={row}>
        <span style={lab}>intervals</span>
        <div role="group" aria-label="interval rule" style={group}>
          <button onClick={() => setRule("raw")} style={chip(rule === "raw")} aria-pressed={rule === "raw"}>95% each</button>
          <button onClick={() => setRule("bon")} style={chip(rule === "bon")} aria-pressed={rule === "bon"}>Bonferroni: 99.75% each</button>
        </div>
      </div>
      <div style={{ ...row, marginBottom: 10 }}>
        <span style={lab}>draw</span>
        {[1, 20, 100].map((k) => (
          <button key={k} onClick={() => more(k)} style={action} disabled={total >= MAX}>
            {k === 1 ? "1 test set" : `${k} test sets`}
          </button>
        ))}
        <button onClick={() => restart(size, mode)} style={action}>start over</button>
      </div>

      <figure style={{ ...panel, marginBottom: 10 }}>
        <figcaption style={cap}>
          {yours ? "Your 500 test cases" : shown ? `Test set ${big(total)}` : "The latest test set"}: each seed&apos;s score with its {ruleTxt} interval
          against its world accuracy; right, the winner scored again on {big(n)} untouched cases
        </figcaption>
        <svg viewBox="0 0 600 244" role="img" style={{ width: "100%", height: "auto", display: "block" }}
          aria-label={shown ? `seed ${shown.win} wins with ${f3(shown.k[shown.win] / n)}; world accuracy ${f4(truth[shown.win])}` : "no test set drawn"}>
          {yticks.map((v) => (
            <g key={v}>
              <line x1={TL} x2={TR} y1={ty(v)} y2={ty(v)} stroke="var(--border)" strokeWidth={1} />
              <text x={TL - 5} y={ty(v) + 3.5} fontSize={10.5} textAnchor="end" fill="var(--faint)" style={mono}>{v.toFixed(decs)}</text>
            </g>
          ))}
          <line x1={r1(TL + colW * (M + 0.7))} x2={r1(TL + colW * (M + 0.7))} y1={TT} y2={TB} stroke="var(--border-strong)" strokeWidth={1} strokeDasharray="2 3" />
          {truth.map((t, s) => (
            <line key={s} x1={r1(cx(s) - colW * 0.38)} x2={r1(cx(s) + colW * 0.38)} y1={ty(t)} y2={ty(t)} stroke={AMBER} strokeWidth={2} />
          ))}
          {shown && (
            <line x1={r1(fx - colW * 0.38)} x2={r1(fx + colW * 0.38)} y1={ty(truth[shown.win])} y2={ty(truth[shown.win])} stroke={AMBER} strokeWidth={2} />
          )}
          {shown && shown.k.map((k, s) => {
            const [lo, hi] = wilson(k, n, z);
            const miss = !(lo <= truth[s] && truth[s] <= hi);
            const w = s === shown.win;
            return (
              <g key={s}>
                <line x1={cx(s)} x2={cx(s)} y1={ty(lo)} y2={ty(hi)} stroke={miss ? AMBER : "var(--ink)"} strokeOpacity={miss || w ? 1 : 0.45} strokeWidth={w ? 2.6 : 1.6} />
                <circle cx={cx(s)} cy={ty(k / n)} r={w ? 3.6 : 2.2} fill={miss ? AMBER : "var(--ink)"} />
              </g>
            );
          })}
          {shown && (() => {
            const [lo, hi] = wilson(shown.kf, n, z);
            const miss = !(lo <= truth[shown.win] && truth[shown.win] <= hi);
            return (
              <g>
                <line x1={fx} x2={fx} y1={ty(lo)} y2={ty(hi)} stroke={miss ? AMBER : "var(--ink)"} strokeWidth={2.6} />
                <circle cx={fx} cy={ty(shown.kf / n)} r={3.6} fill="var(--surface)" stroke={miss ? AMBER : "var(--ink)"} strokeWidth={1.8} />
              </g>
            );
          })()}
          {!shown && <text x={r1((TL + TR) / 2)} y={r1((TT + TB) / 2)} fontSize={11} textAnchor="middle" fill="var(--muted)">draw a test set to fill this</text>}
          <line x1={TL} x2={TR} y1={TB} y2={TB} stroke="var(--ink)" strokeWidth={1} />
          {truth.map((_, s) => (
            <text key={s} x={cx(s)} y={TB + 12} fontSize={9.5} textAnchor="middle" fill={shown && s === shown.win ? "var(--ink)" : "var(--faint)"}
              fontWeight={shown && s === shown.win ? 700 : 400} style={mono}>{s}</text>
          ))}
          <text x={fx} y={TB + 12} fontSize={9.5} textAnchor="middle" fill="var(--ink)" style={mono}>{shown ? shown.win : "–"}</text>
          <text x={r1(TL + colW * M * 0.5)} y={TB + 29} fontSize={10.5} textAnchor="middle" fill="var(--muted)">seed</text>
          <text x={fx} y={TB + 29} fontSize={10.5} textAnchor="middle" fill="var(--muted)">untouched</text>
          <line x1={TL} x2={TL + 16} y1={TB + 52} y2={TB + 52} stroke={AMBER} strokeWidth={2} />
          <text x={TL + 21} y={TB + 55.5} fontSize={11} fill="var(--muted)">world accuracy</text>
          <circle cx={TL + 140} cy={TB + 52} r={3.6} fill="var(--ink)" />
          <text x={TL + 148} y={TB + 55.5} fontSize={11} fill="var(--muted)">the winner</text>
          <line x1={TL + 236} x2={TL + 236} y1={TB + 45} y2={TB + 59} stroke={AMBER} strokeWidth={2} />
          <text x={TL + 243} y={TB + 55.5} fontSize={11} fill="var(--muted)">interval missing its seed&apos;s world accuracy</text>
        </svg>
      </figure>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 10, marginBottom: 10 }}>
        <figure style={panel}>
          <figcaption style={cap}>
            The winner&apos;s score minus its world accuracy, in points, for the latest {Math.min(100, total)} test sets; black ticks: averages
          </figcaption>
          <svg viewBox="0 0 300 236" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`winner's score minus its truth averages ${total ? pts(opt / total) : "nothing yet"}; on untouched sets ${total ? pts(fopt / total) : "nothing yet"}`}>
            {xticks.map((v) => <line key={v} x1={bx(v)} x2={bx(v)} y1={14} y2={170} stroke="var(--border)" strokeWidth={1} />)}
            <line x1={bx(0)} x2={bx(0)} y1={14} y2={170} stroke={AMBER} strokeWidth={1.5} strokeDasharray="4 3" />
            {[{ t: "on the test set that chose it", key: "sel" }, { t: "on an untouched test set", key: "fresh" }].map((g, j) => {
              const yc = 52 + j * 76;
              const vals = recent.map((e) => (j === 0 ? e.k[e.win] : e.kf) / n - truth[e.win]);
              const mean = total ? (j === 0 ? opt : fopt) / total : NaN;
              return (
                <g key={g.key}>
                  <text x={BL} y={yc - 26} fontSize={10.5} fill="var(--muted)">{g.t}</text>
                  {vals.map((v, i) => (
                    <circle key={i} cx={bx(v)} cy={r1(yc + (((i * 37) % 17) - 8) * 1.6)} r={2} fill="var(--ink)" fillOpacity={0.35} />
                  ))}
                  {Number.isFinite(mean) && <line x1={bx(mean)} x2={bx(mean)} y1={yc - 18} y2={yc + 18} stroke="var(--ink)" strokeWidth={2.4} />}
                </g>
              );
            })}
            {!total && <text x={r1((BL + BR) / 2)} y={80} fontSize={11} textAnchor="middle" fill="var(--muted)">draw test sets to fill this</text>}
            <line x1={BL} x2={BR} y1={170} y2={170} stroke="var(--ink)" strokeWidth={1} />
            {xticks.map((v, j) => (
              <text key={v} x={bx(v)} y={183} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 ? "start" : j === 4 ? "end" : "middle"}>{v === 0 ? "0" : `${v > 0 ? "+" : "−"}${Math.round(Math.abs(v) * 1000) / 10}`}</text>
            ))}
            <text x={r1((BL + BR) / 2)} y={197} fontSize={10.5} textAnchor="middle" fill="var(--muted)">score minus world accuracy (points)</text>
            <line x1={BL} x2={BL + 12} y1={214} y2={214} stroke={AMBER} strokeWidth={1.5} strokeDasharray="4 3" />
            <text x={BL + 16} y={217.5} fontSize={10.5} fill="var(--muted)">0: no optimism</text>
          </svg>
        </figure>

        <figure style={panel}>
          <figcaption style={cap}>
            How often an interval misses: yours (bars) and over 4,000 test sets (black ticks), with {ruleTxt} intervals
          </figcaption>
          <svg viewBox="0 0 300 236" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={rows.map((r) => `${r.name}: ${total ? pct1(r.v) : 0}%`).join("; ")}>
            {[0, 0.2, 0.4, 0.6, 0.8].map((v) => <line key={v} x1={qx(v)} x2={qx(v)} y1={14} y2={170} stroke="var(--border)" strokeWidth={1} />)}
            <line x1={qx(0.05)} x2={qx(0.05)} y1={14} y2={170} stroke={AMBER} strokeWidth={1} strokeDasharray="4 3" />
            {rows.map((r, j) => {
              const y = 32 + j * 48;
              return (
                <g key={r.name}>
                  <text x={QL} y={y - 5} fontSize={10.5} fill="var(--muted)">{r.name}</text>
                  <rect x={QL} y={y} width={Math.max(0, qx(r.v) - QL)} height={13} fill={AMBER} fillOpacity={0.85} rx={2} />
                  <rect x={QL} y={y} width={QR - QL} height={13} fill="none" stroke="var(--border-strong)" strokeWidth={1} rx={2} />
                  <line x1={qx(r.lr)} x2={qx(r.lr)} y1={y - 3} y2={y + 16} stroke="var(--ink)" strokeWidth={2} />
                  <text x={QR} y={y + 27} fontSize={10} textAnchor="end" fill="var(--muted)">
                    yours <tspan style={mono} fill="var(--ink)">{total ? `${pct1(r.v)}%` : "–"}</tspan> · long run <tspan style={mono} fill="var(--ink)">{pct1(r.lr)}%</tspan>
                  </text>
                </g>
              );
            })}
            <line x1={QL} x2={QR} y1={170} y2={170} stroke="var(--ink)" strokeWidth={1} />
            {[0, 0.2, 0.4, 0.6, 0.8].map((v, j) => (
              <text key={v} x={qx(v)} y={183} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 ? "start" : j === 4 ? "end" : "middle"}>{`${Math.round(v * 100)}%`}</text>
            ))}
            <text x={r1((QL + QR) / 2)} y={197} fontSize={10.5} textAnchor="middle" fill="var(--muted)">share of test sets</text>
            <line x1={QL} x2={QL + 12} y1={214} y2={214} stroke={AMBER} strokeWidth={1} strokeDasharray="4 3" />
            <text x={QL + 16} y={217.5} fontSize={10.5} fill="var(--muted)">5%</text>
          </svg>
        </figure>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 4px 10px", lineHeight: 1.45 }}>{note}</p>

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
