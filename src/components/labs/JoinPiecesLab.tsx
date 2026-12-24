"use client";

import { useState } from "react";

// x^2 up to 1, then the line ax + b. One condition closes the gap, a second removes the corner.

const C = "var(--mark-fundamentals)", LINE = "var(--mark-regression)";
const W = 420, H = 260, L = 34, R = 12, T = 12, B = 28, X0 = -0.6, X1 = 2.6, Y0 = -2, Y1 = 5;
const r1 = (v: number) => Math.round(v * 10) / 10;
const X = (x: number) => r1(L + ((x - X0) / (X1 - X0)) * (W - L - R)), Y = (y: number) => r1(T + ((Y1 - y) / (Y1 - Y0)) * (H - T - B));
const minus = (v: number) => String(v).replace("-", "−");

export function JoinPiecesLab() {
  const [a, setA] = useState(0.5);
  const [b, setB] = useState(2);
  const end = a + b, gap = end - 1, corner = a - 2;
  const left = Array.from({ length: 33 }, (_, i) => X0 + (i / 32) * (1 - X0));
  const say = gap !== 0
    ? `A jump of ${minus(gap)}. Not continuous, so there is no derivative at 1 either.`
    : corner !== 0 ? "No gap: continuous. But the slopes differ, so there is a corner and no derivative at 1." : "No gap and no corner: differentiable at 1.";

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
        {([["slope of the line, a", a, setA, -2, 4], ["shift of the line, b", b, setB, -3, 4]] as const).map(([t, v, set, lo, hi]) => (
          <label key={t} style={{ display: "block", flex: "1 1 200px", fontSize: 14, color: "var(--ink)" }}>{t}: <b>{minus(v)}</b>
            <input type="range" min={lo} max={hi} step={0.5} value={v} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
          </label>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`x squared up to 1, then the line ${a} x + ${b}`}>
        <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="var(--muted)" />
        <line x1={X(1)} x2={X(1)} y1={T} y2={H - B} stroke="var(--border-strong)" strokeDasharray="4 4" />
        <clipPath id="join-view"><rect x={L} y={T} width={W - L - R} height={H - T - B} /></clipPath>
        <g clipPath="url(#join-view)">
          <polyline points={left.map((x) => `${X(x)},${Y(x * x)}`).join(" ")} fill="none" stroke={C} strokeWidth={3} />
          <line x1={X(1)} y1={Y(end)} x2={X(X1)} y2={Y(a * X1 + b)} stroke={LINE} strokeWidth={3} />
          {gap !== 0 && <line x1={X(1)} x2={X(1)} y1={Y(1)} y2={Y(end)} stroke="var(--mark-neural)" strokeWidth={3} strokeDasharray="3 4" />}
          <circle cx={X(1)} cy={Y(end)} r={5.5} fill={gap === 0 ? LINE : "var(--surface)"} stroke={LINE} strokeWidth={2.5} />
          <circle cx={X(1)} cy={Y(1)} r={5.5} fill={C} stroke="var(--surface)" strokeWidth={1.5} />
        </g>
        {[0, 1, 2].map((v) => <text key={v} x={X(v)} y={H - 8} fontSize={15} textAnchor="middle" fill="var(--muted)">{v}</text>)}
        {[0, 2, 4].map((v) => <text key={v} x={L - 8} y={Y(v) + 5} fontSize={15} textAnchor="end" fill="var(--muted)">{v}</text>)}
      </svg>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        <span>height at 1: <b>1</b> and <b>{minus(end)}</b></span>
        <span>slope at 1: <b>2</b> and <b>{minus(a)}</b></span>
        <span style={{ flexBasis: "100%" }}>{say}</span>
      </div>
    </div>
  );
}
