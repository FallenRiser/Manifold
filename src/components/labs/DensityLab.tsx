"use client";

import { useState } from "react";

// A window on a density. Shrink it and the chance goes to zero, while chance divided by width settles on the
// height of the curve. The lower picture is the CDF, where the same chance is a climb.

const SHAPES = [
  { name: "a hill: 6x(1 − x)", f: (x: number) => 6 * x * (1 - x), F: (x: number) => 3 * x * x - 2 * x * x * x, top: 1.5 },
  { name: "rising: 2x", f: (x: number) => 2 * x, F: (x: number) => x * x, top: 2 },
  { name: "a narrow box", f: (x: number) => (x > 0.4 && x < 0.6 ? 5 : 0), F: (x: number) => Math.min(1, Math.max(0, (x - 0.4) * 5)), top: 5 },
];
const C = "var(--mark-fundamentals)";
const W = 400, L = 42, R = 14, H1 = 148, GAP = 34, H2 = 116, PLOT = 122;
const r1 = (x: number) => Math.round(x * 10) / 10;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export function DensityLab() {
  const [s, setS] = useState(0);
  const [centre, setCentre] = useState(0.5);
  const [e, setE] = useState(-0.4);                         // width = 10^e
  const q = SHAPES[s], width = Math.pow(10, e);
  const a = clamp(centre - width / 2), b = clamp(centre + width / 2);
  const chance = q.F(b) - q.F(a), per = chance / (b - a);
  const x = (v: number) => r1(L + v * (W - L - R)), y = (v: number) => r1(H1 - (v / q.top) * PLOT);
  const base = H1 + GAP + H2, y2 = (p: number) => r1(base - p * (H2 - 12));
  const xs = Array.from({ length: 101 }, (_, i) => i / 100);
  const line = s === 2 ? `${x(0)},${y(0)} ${x(0.4)},${y(0)} ${x(0.4)},${y(5)} ${x(0.6)},${y(5)} ${x(0.6)},${y(0)} ${x(1)},${y(0)}` : xs.map((v) => `${x(v)},${y(q.f(v))}`).join(" ");
  const mid = s === 2 ? [a, Math.max(a, 0.4), Math.max(a, 0.4), Math.min(b, 0.6), Math.min(b, 0.6), b].filter((v) => v >= a && v <= b) : [a, ...xs.filter((v) => v > a && v < b), b];
  const inside = (v: number, i: number) => (s === 2 ? (i > 1 && i < 4 || (a >= 0.4 && i < 2) || (b <= 0.6 && i > 3) ? (a < 0.6 && b > 0.4 ? 5 : 0) : 0) : q.f(v));
  const digits = width < 0.01 ? 5 : 4;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {SHAPES.map((v, i) => <button key={v.name} className={`pick${s === i ? " on" : ""}`} style={s === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={s === i} onClick={() => { setS(i); setCentre(i === 1 ? 0.9 : 0.5); }}>{v.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px" }}>
        <label style={lab}>centre of the window: <b>{centre.toFixed(2)}</b>
          <input type="range" min={0.05} max={0.95} step={0.01} value={centre} onChange={(v) => setCentre(Number(v.target.value))} style={range} />
        </label>
        <label style={lab}>width: <b>{width < 0.01 ? width.toFixed(4) : width.toFixed(3)}</b>
          <input type="range" min={-3} max={-0.4} step={0.05} value={e} aria-valuetext={`width ${width.toFixed(4)}`} onChange={(v) => setE(Number(v.target.value))} style={range} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${base + 22}`} style={{ width: "100%", maxWidth: 480, height: "auto", display: "block", margin: "10px auto 0" }} role="img" aria-label={`Density ${q.name} with a window from ${a.toFixed(3)} to ${b.toFixed(3)}, and its CDF below`}>
        <text x={L} y={13} fontSize={14.5} fill="var(--muted)">density: height at the centre {q.f(centre).toFixed(2)}</text>
        <polygon points={`${x(a)},${y(0)} ${mid.map((v, i) => `${x(v)},${y(inside(v, i))}`).join(" ")} ${x(b)},${y(0)}`} fill={C} opacity={0.4} />
        <line x1={x(centre)} x2={x(centre)} y1={y(0)} y2={y(q.f(centre))} stroke={C} strokeWidth={2.5} />
        <polyline points={line} fill="none" stroke={C} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M${x(0)} ${y(q.top)}V${y(0)}H${x(1)}`} fill="none" stroke="var(--muted)" />
        {[0, q.top / 2, q.top].map((v) => <text key={v} x={L - 7} y={y(v) + 4} fontSize={14.5} textAnchor="end" fill="var(--muted)">{v}</text>)}
        {[0, 0.5, 1].map((v) => <text key={v} x={x(v)} y={H1 + 18} fontSize={14.5} textAnchor={v === 1 ? "end" : "middle"} fill="var(--muted)">{v}</text>)}

        <text x={L + 6} y={H1 + GAP + 8} fontSize={14.5} fill="var(--muted)">CDF: the same chance as a climb</text>
        <rect x={x(0)} width={r1(x(1) - x(0))} y={y2(q.F(b))} height={Math.max(1, r1(y2(q.F(a)) - y2(q.F(b))))} fill={C} opacity={0.4} />
        <polyline points={xs.map((v) => `${x(v)},${y2(q.F(v))}`).join(" ")} fill="none" stroke="var(--ink)" strokeWidth={2} />
        {[a, b].map((v, i) => <line key={i} x1={x(v)} x2={x(v)} y1={y2(0)} y2={y2(q.F(v))} stroke={C} strokeWidth={1.5} strokeDasharray="3 3" />)}
        <path d={`M${x(0)} ${y2(1)}V${y2(0)}H${x(1)}`} fill="none" stroke="var(--muted)" />
        {[0, 1].map((v) => <text key={v} x={L - 7} y={y2(v) + 4} fontSize={14.5} textAnchor="end" fill="var(--muted)">{v}</text>)}
      </svg>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        <span>chance <b>{chance.toFixed(digits)}</b></span>
        <span>chance ÷ width <b>{per.toFixed(3)}</b></span>
        <span>height of the curve <b>{q.f(centre).toFixed(3)}</b></span>
      </div>
    </div>
  );
}

const lab: React.CSSProperties = { flex: "1 1 200px", fontSize: 14, color: "var(--ink)" };
const range: React.CSSProperties = { width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 };
