"use client";

import { useState } from "react";

// Two classes of test scores, bell shaped inside. The bar under the picture is the variance of everybody's
// score, cut into the part from inside the classes and the part from the distance between them.

const A = "var(--mark-regression)", B = "var(--mark-neural)";
const W = 400, H = 158, L = 8, R = 8, LO = 20, HI = 100, BASE = 136;
const r1 = (x: number) => Math.round(x * 10) / 10;
const bell = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));

export function TwoGroupsLab() {
  const [d, setD] = useState(10);
  const [s, setS] = useState(5);
  const [w, setW] = useState(50);
  const a = w / 100, mA = 60 - d / 2, mB = 60 + d / 2, mean = a * mA + (1 - a) * mB;
  const inside = s * s, between = a * (1 - a) * d * d, all = inside + between;
  const xs = Array.from({ length: 161 }, (_, i) => LO + (i / 160) * (HI - LO));
  const top = Math.max(...xs.map((x) => a * bell(x, mA, s) + (1 - a) * bell(x, mB, s)));
  const X = (v: number) => r1(L + ((v - LO) / (HI - LO)) * (W - L - R)), Y = (v: number) => r1(BASE - (v / top) * (BASE - 22));
  const hill = (f: (x: number) => number) => `${X(LO)},${BASE} ${xs.map((x) => `${X(x)},${Y(f(x))}`).join(" ")} ${X(HI)},${BASE}`;
  const scale = 100 / Math.max(260, all);                   // the bar is on one fixed scale until it would overflow

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px" }}>
        <Slide label={<>averages apart: <b>{d}</b></>} min={0} max={30} step={1} value={d} set={setD} />
        <Slide label={<>spread inside each: <b>{s}</b></>} min={2} max={10} step={1} value={s} set={setS} />
        <Slide label={<>share in class A: <b>{w}%</b></>} min={5} max={95} step={5} value={w} set={setW} />
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "14px auto 0" }} role="img" aria-label={`Scores of two classes with averages ${mA} and ${mB}`}>
        <polygon points={hill((x) => a * bell(x, mA, s))} fill={A} opacity={0.5} />
        <polygon points={hill((x) => (1 - a) * bell(x, mB, s))} fill={B} opacity={0.5} />
        <polyline points={xs.map((x) => `${X(x)},${Y(a * bell(x, mA, s) + (1 - a) * bell(x, mB, s))}`).join(" ")} fill="none" stroke="var(--ink)" strokeWidth={2} />
        <line x1={L} x2={W - R} y1={BASE} y2={BASE} stroke="var(--muted)" />
        <line x1={X(mean)} x2={X(mean)} y1={16} y2={BASE} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="4 4" />
        <text x={X(mean) + (mean > 72 ? -6 : 6)} y={14} fontSize={14.5} textAnchor={mean > 72 ? "end" : "start"} fill="var(--ink)">everybody: {mean.toFixed(1)}</text>
        {[30, 50, 70, 90].map((t) => <text key={t} x={X(t)} y={BASE + 18} fontSize={14.5} textAnchor="middle" fill="var(--muted)">{t}</text>)}
      </svg>
      <div style={{ fontSize: 14, color: "var(--ink)", margin: "12px 0 6px" }}>the variance of all scores, in two parts</div>
      <div style={{ display: "flex", height: 30, borderRadius: 9, overflow: "hidden", background: "var(--surface-2)" }}>
        <span style={{ width: `${r1(inside * scale)}%`, background: "var(--mark-fundamentals)", transition: "width var(--t-3) var(--glide)" }} />
        <span style={{ width: `${r1(between * scale)}%`, background: "var(--mark-dimred)", transition: "width var(--t-3) var(--glide)" }} />
      </div>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", fontSize: 14.5, color: "var(--ink)", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <span><i style={{ ...dot, background: "var(--mark-fundamentals)" }} />inside the classes <b>{inside.toFixed(0)}</b></span>
        <span><i style={{ ...dot, background: "var(--mark-dimred)" }} />between them <b>{between.toFixed(1)}</b></span>
        <span>together <b>{all.toFixed(1)}</b>, so a standard deviation of <b>{Math.sqrt(all).toFixed(1)}</b></span>
      </div>
    </div>
  );
}

const dot: React.CSSProperties = { display: "inline-block", width: 11, height: 11, borderRadius: 3, marginRight: 7 };
function Slide({ label, min, max, step, value, set }: { label: React.ReactNode; min: number; max: number; step: number; value: number; set: (v: number) => void }) {
  return (
    <label style={{ display: "block", flex: "1 1 160px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
}
