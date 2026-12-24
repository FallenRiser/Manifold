"use client";

import { useState } from "react";

// The exact distribution of a sum of n draws, worked out by adding one draw at a time, with the normal curve of
// the same mean and spread on top. No sampling: every bar is a probability. The cut compares three answers.

const SOURCES = [
  { name: "a fair die", p: [0, 1, 1, 1, 1, 1, 1].map((v) => v / 6) },
  { name: "a rare yes, 1 in 10", p: [0.9, 0.1] },
  { name: "a lopsided game", p: [0.7, 0.2, 0, 0, 0, 0, 0.1] },
];
const C = "var(--mark-fundamentals)", GREY = "var(--border-strong)", CURVE = "var(--mark-neural)";
const W = 420, H = 214, L = 12, R = 12, BASE = 184, TOP = 14;
const r1 = (x: number) => Math.round(x * 10) / 10;

/** area under the normal curve up to z (Abramowitz and Stegun 26.2.17, good to 7 decimals) */
function phi(z: number): number {
  if (z < 0) return 1 - phi(-z);
  const t = 1 / (1 + 0.2316419 * z);
  return 1 - (Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
}
function sumOf(p: number[], n: number) {
  let s = [1];
  for (let i = 0; i < n; i++) {
    const next = Array<number>(s.length + p.length - 1).fill(0);
    s.forEach((a, j) => p.forEach((b, k) => { next[j + k] += a * b; }));
    s = next;
  }
  return s;
}

export function CLTLab() {
  const [src, setSrc] = useState(0);
  const [n, setN] = useState(1);
  const [cut, setCut] = useState(1);                        // in standard deviations from the mean
  const p = SOURCES[src].p, bars = sumOf(p, n);
  const m1 = p.reduce((s, v, k) => s + k * v, 0), v1 = p.reduce((s, v, k) => s + k * k * v, 0) - m1 * m1;
  const mean = n * m1, sd = Math.sqrt(n * v1);
  const least = p.findIndex((v) => v > 0) * n, most = bars.length - 1;
  const lo = Math.max(least, Math.floor(mean - 3.6 * sd)) - 1, hi = Math.min(most, Math.ceil(mean + 4 * sd)) + 1;
  const k = Math.min(Math.max(Math.round(mean + cut * sd), least), most);

  const bell = (x: number) => Math.exp(-((x - mean) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
  const seen = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  const at = (x: number) => (x < 0 || x > most ? 0 : bars[x]);
  const top = Math.max(...seen.map(at), bell(mean));
  const X = (v: number) => r1(L + ((v - lo + 0.5) / (hi - lo + 1)) * (W - L - R)), Y = (v: number) => r1(BASE - (v / top) * (BASE - TOP));
  const slot = (W - L - R) / (hi - lo + 1);
  const every = [1, 2, 5, 10, 20, 50].find((s) => (hi - lo) / s <= 9) ?? 100;
  const exact = bars.slice(0, k + 1).reduce((a, b) => a + b, 0);
  const plain = phi((k - mean) / sd), half = phi((k + 0.5 - mean) / sd);

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {SOURCES.map((s, i) => <button key={s.name} className={`pick${src === i ? " on" : ""}`} style={src === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={src === i} onClick={() => setSrc(i)}>{s.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
        <Slide label={<>draws added up: <b>{n}</b></>} min={1} max={60} step={1} value={n} set={setN} />
        <Slide label={<>shade every total up to: <b>{k}</b></>} min={-2.5} max={3} step={0.1} value={cut} set={setCut} text={`up to ${k}`} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "14px auto 0" }} role="img" aria-label={`Exact chances of each total of ${n} draws from ${SOURCES[src].name}, with the normal curve`}>
        {seen.map((v) => <rect key={v - lo} x={r1(X(v) - slot * 0.43)} width={r1(slot * 0.86)} y={Y(at(v))} height={r1(BASE - Y(at(v)))} rx={Math.min(3, slot * 0.2)} fill={v <= k ? C : GREY} />)}
        <polyline points={Array.from({ length: 141 }, (_, i) => lo - 0.5 + (i / 140) * (hi - lo + 1)).map((x) => `${X(x)},${Y(bell(x))}`).join(" ")} fill="none" stroke={CURVE} strokeWidth={2.5} />
        <line x1={L} x2={W - R} y1={BASE} y2={BASE} stroke="var(--muted)" />
        {seen.filter((v) => v % every === 0 && v >= 0).map((v) => <text key={v} x={X(v)} y={BASE + 19} fontSize={15} textAnchor="middle" fill="var(--muted)">{v}</text>)}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", fontSize: 13.5, color: "var(--muted)", margin: "4px 0 10px" }}>
        <span><i style={{ display: "inline-block", width: 11, height: 11, borderRadius: 3, background: C, marginRight: 7 }} />the exact chance of each total</span>
        <span><i style={{ display: "inline-block", width: 16, height: 3, borderRadius: 2, background: CURVE, marginRight: 7, verticalAlign: "middle" }} />normal, mean {mean.toFixed(1)} and spread {sd.toFixed(2)}</span>
      </div>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", fontVariantNumeric: "tabular-nums" }}>
        <span>P(total ≤ {k}), exact <b>{exact.toFixed(4)}</b></span>
        <span>curve cut at {k} <b>{plain.toFixed(4)}</b></span>
        <span>curve cut at {k}.5 <b>{half.toFixed(4)}</b></span>
      </div>
    </div>
  );
}

function Slide({ label, min, max, step, value, set, text }: { label: React.ReactNode; min: number; max: number; step: number; value: number; set: (v: number) => void; text?: string }) {
  return (
    <label style={{ display: "block", flex: "1 1 200px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
}
