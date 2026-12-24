"use client";

import { useState } from "react";

// ln x, a power and 2^x on a scale where each line up is ten times as much. Everything is worked out through
// base-ten logs, so nothing overflows.

const INK = { log: "var(--mark-regression)", pow: "var(--mark-neural)", exp: "var(--mark-fundamentals)" };
const W = 420, H = 250, L = 46, R = 12, T = 12, B = 30, XMAX = 200, YMAX = 60;
const LOG2 = Math.log10(2);
const r1 = (v: number) => Math.round(v * 10) / 10;
const X = (x: number) => r1(L + (x / XMAX) * (W - L - R)), Y = (d: number) => r1(H - B - (Math.max(0, d) / YMAX) * (H - T - B));

/** 10^d in words a person can read */
function big(d: number) {
  if (d < 6) return Math.round(Math.pow(10, d)).toLocaleString("en-US");
  const e = Math.floor(d + 1e-9);
  return <>{Math.pow(10, d - e).toFixed(1)} × 10<sup>{e}</sup></>;
}

export function GrowthRaceLab() {
  const [x, setX] = useState(10);
  const [k, setK] = useState(10);
  const xs = Array.from({ length: 200 }, (_, i) => 1 + i);
  const pow = (v: number) => k * Math.log10(v), exp = (v: number) => v * LOG2, log = (v: number) => Math.log10(Math.max(1, Math.log(v)));
  const line = (f: (v: number) => number) => xs.filter((v) => f(v) <= YMAX + 1).map((v) => `${X(v)},${Y(f(v))}`).join(" ");
  const ahead = exp(x) > pow(x);

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
        <Slide label={<>x = <b>{x}</b></>} min={2} max={200} value={x} set={setX} />
        <Slide label={<>the power: <b>x<sup>{k}</sup></b></>} min={2} max={24} value={k} set={setK} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`ln x, x to the ${k} and 2 to the x, on a scale of powers of ten`}>
        {[0, 20, 40, 60].map((d) => (
          <g key={d}>
            <line x1={L} x2={W - R} y1={Y(d)} y2={Y(d)} stroke={d ? "var(--border)" : "var(--muted)"} strokeDasharray={d ? "3 4" : undefined} />
            <text x={L - 7} y={Y(d) + 5} fontSize={15} textAnchor="end" fill="var(--muted)">10{["⁰", "²⁰", "⁴⁰", "⁶⁰"][d / 20]}</text>
          </g>
        ))}
        {[50, 100, 150, 200].map((v) => <text key={v} x={X(v)} y={H - 9} fontSize={15} textAnchor={v === 200 ? "end" : "middle"} fill="var(--muted)">{v}</text>)}
        <polyline points={line(log)} fill="none" stroke={INK.log} strokeWidth={2.5} />
        <polyline points={line(pow)} fill="none" stroke={INK.pow} strokeWidth={2.5} />
        <polyline points={line(exp)} fill="none" stroke={INK.exp} strokeWidth={2.5} />
        <line x1={X(x)} x2={X(x)} y1={T} y2={H - B} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="4 4" />
        {([[log, INK.log], [pow, INK.pow], [exp, INK.exp]] as const).map(([f, ink], i) => (f(x) <= YMAX ? <circle key={i} cx={X(x)} cy={Y(f(x))} r={5} fill={ink} stroke="var(--surface)" strokeWidth={2} /> : null))}
      </svg>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "5px 24px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <span><i style={{ ...dot, background: INK.log }} />ln x = <b>{Math.log(x).toFixed(2)}</b></span>
        <span><i style={{ ...dot, background: INK.pow }} />x<sup>{k}</sup> = <b>{big(pow(x))}</b></span>
        <span><i style={{ ...dot, background: INK.exp }} />2<sup>x</sup> = <b>{big(exp(x))}</b></span>
        <span><b>{ahead ? <>2<sup>x</sup></> : <>x<sup>{k}</sup></>}</b> is ahead</span>
      </div>
    </div>
  );
}

const dot: React.CSSProperties = { display: "inline-block", width: 11, height: 11, borderRadius: 6, marginRight: 7 };
function Slide({ label, min, max, value, set }: { label: React.ReactNode; min: number; max: number; value: number; set: (v: number) => void }) {
  return (
    <label style={{ display: "block", flex: "1 1 200px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" min={min} max={max} step={1} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
}
