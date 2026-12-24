"use client";

import { useState } from "react";

// A function and its Taylor polynomial around 0, one term at a time, with the error at a point you choose.

type Fn = { name: React.ReactNode; key: string; f: (x: number) => number; a: (n: number) => number; x0: number; x1: number; y0: number; y1: number; start: number; from: number };
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1));
const FNS: Fn[] = [
  { key: "sin x", name: "sin x", f: Math.sin, a: (n) => (n % 2 ? (n % 4 === 1 ? 1 : -1) / fact(n) : 0), x0: -7, x1: 7, y0: -2, y1: 2, start: 2, from: -7 },
  { key: "ln(1 + x)", name: "ln(1 + x)", f: (x) => Math.log(1 + x), a: (n) => (n ? (n % 2 ? 1 : -1) / n : 0), x0: -1, x1: 2, y0: -2, y1: 2, start: 1.5, from: -0.98 },
  { key: "e^x", name: <>e<sup>x</sup></>, f: Math.exp, a: (n) => 1 / fact(n), x0: -4, x1: 3, y0: -2, y1: 12, start: 2, from: -4 },
  { key: "1/(1 − x)", name: "1/(1 − x)", f: (x) => 1 / (1 - x), a: () => 1, x0: -2, x1: 0.95, y0: -2, y1: 8, start: 0.5, from: -2 },
];
const C = "var(--mark-fundamentals)", P = "var(--mark-neural)";
const W = 420, H = 240, L = 36, R = 12, T = 12, B = 28;
const r1 = (v: number) => Math.round(v * 10) / 10;
const minus = (s: string) => s.replace("-", "−");

export function TaylorLab() {
  const [k, setK] = useState(0);
  const [deg, setDeg] = useState(3);
  const [x, setX] = useState(2);
  const q = FNS[k];
  const poly = (v: number) => { let s = 0; for (let n = deg; n >= 0; n--) s = s * v + q.a(n); return s; };
  const X = (v: number) => r1(L + ((v - q.x0) / (q.x1 - q.x0)) * (W - L - R)), Y = (v: number) => r1(T + ((q.y1 - v) / (q.y1 - q.y0)) * (H - T - B));
  const far = (v: number) => Math.max(q.y0 - 3 * (q.y1 - q.y0), Math.min(q.y1 + 3 * (q.y1 - q.y0), v));
  const xs = Array.from({ length: 201 }, (_, i) => q.from + (i / 200) * (q.x1 - q.from));
  const err = Math.abs(poly(x) - q.f(x));
  const ticks = [q.y0, (q.y0 + q.y1) / 2, q.y1];

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {FNS.map((v, i) => <button key={v.key} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-label={v.key} aria-pressed={k === i} onClick={() => { setK(i); setX(FNS[i].start); }}>{v.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
        <label style={lab}>highest power: <b>{deg}</b>
          <input type="range" min={0} max={16} step={1} value={deg} onChange={(e) => setDeg(Number(e.target.value))} style={range} />
        </label>
        <label style={lab}>x = <b>{minus(x.toFixed(2))}</b>
          <input type="range" min={Math.ceil(q.x0 * 20 + 1) / 20} max={q.x1} step={0.05} value={x} onChange={(e) => setX(Math.round(Number(e.target.value) * 20) / 20)} style={range} />
        </label>
      </div>
      <svg data-still viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`${q.key} and its polynomial up to power ${deg}`}>
        <clipPath id="taylor-view"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="none" stroke="var(--border)" />
        <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="var(--border-strong)" />
        <line x1={X(0)} x2={X(0)} y1={T} y2={H - B} stroke="var(--border-strong)" />
        <g clipPath="url(#taylor-view)">
          <polyline points={xs.map((v) => `${X(v)},${Y(far(q.f(v)))}`).join(" ")} fill="none" stroke={C} strokeWidth={5} opacity={0.45} />
          <polyline points={xs.map((v) => `${X(v)},${Y(far(poly(v)))}`).join(" ")} fill="none" stroke={P} strokeWidth={2.5} />
          <line x1={X(x)} x2={X(x)} y1={T} y2={H - B} stroke="var(--ink)" strokeDasharray="4 4" />
          <circle cx={X(x)} cy={Y(far(q.f(x)))} r={5} fill={C} stroke="var(--surface)" strokeWidth={2} />
          <circle cx={X(x)} cy={Y(far(poly(x)))} r={5} fill={P} stroke="var(--surface)" strokeWidth={2} />
        </g>
        {ticks.map((v) => <text key={v} x={L - 6} y={Y(v) + (v === q.y1 ? 11 : v === q.y0 ? 0 : 5)} fontSize={14.5} textAnchor="end" fill="var(--muted)">{minus(String(v))}</text>)}
        {[q.x0, 0, q.x1].map((v) => <text key={v} x={X(v)} y={H - 8} fontSize={14.5} textAnchor={v === q.x0 ? "start" : v === q.x1 ? "end" : "middle"} fill="var(--muted)">{minus(String(v))}</text>)}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", fontSize: 13.5, color: "var(--muted)", margin: "4px 0 10px" }}>
        <span><i style={{ ...key, background: C }} />the function</span><span><i style={{ ...key, background: P }} />the polynomial</span>
      </div>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", fontVariantNumeric: "tabular-nums" }}>
        <span>true value <b>{minus(q.f(x).toFixed(5))}</b></span>
        <span>polynomial <b>{minus(poly(x).toFixed(5))}</b></span>
        <span>error <b>{err < 0.000005 ? "under 0.00001" : err.toFixed(5)}</b></span>
      </div>
    </div>
  );
}

const key: React.CSSProperties = { display: "inline-block", width: 16, height: 4, borderRadius: 2, marginRight: 7, verticalAlign: "middle" };
const lab: React.CSSProperties = { display: "block", flex: "1 1 200px", fontSize: 14, color: "var(--ink)" };
const range: React.CSSProperties = { width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 };
