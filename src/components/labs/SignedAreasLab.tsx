"use client";

import { useState } from "react";

// Nine points, and the rectangle each one spans to the two averages. Covariance is the average of the signed
// areas. Sliding the points along a parabola changes the correlation from 0 to nearly 1 on the same curve.

const NOISE = [1.1, -0.9, 0.4, -1.3, 0.9, 1.2, -1.0, -0.2, 0.6];
const SHAPES = [
  { name: "a parabola", f: (x: number) => x * x },
  { name: "a straight line", f: (x: number) => 3 - x },
  { name: "a trend with noise", f: (x: number, i: number) => x + 1.2 * NOISE[i] },
  { name: "no pattern", f: (_: number, i: number) => NOISE[i] },
];
const PLUS = "var(--mark-fundamentals)", MINUS = "var(--mark-neural)";
const W = 400, H = 250, L = 34, R = 12, T = 12, B = 28;
const r1 = (x: number) => Math.round(x * 10) / 10;
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;

export function SignedAreasLab() {
  const [k, setK] = useState(0);
  const [c, setC] = useState(0);
  const xs = Array.from({ length: 9 }, (_, i) => c - 2 + i / 2), ys = xs.map((x, i) => SHAPES[k].f(x, i));
  const mx = mean(xs), my = mean(ys);
  const areas = xs.map((x, i) => (x - mx) * (ys[i] - my));
  const cov = mean(areas), rho = cov / Math.sqrt(mean(xs.map((x) => (x - mx) ** 2)) * mean(ys.map((y) => (y - my) ** 2)));
  const plus = areas.reduce((s, a) => s + Math.max(a, 0), 0) / 9, minus = -areas.reduce((s, a) => s + Math.min(a, 0), 0) / 9;
  const x0 = c - 2.4, x1 = c + 2.4, pad = (Math.max(...ys) - Math.min(...ys)) * 0.1 || 1, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  const X = (v: number) => r1(L + ((v - x0) / (x1 - x0)) * (W - L - R)), Y = (v: number) => r1(H - B - ((v - y0) / (y1 - y0)) * (H - T - B));
  const span = Math.max(plus, minus, 0.001);
  const nice = (v: number) => (Math.abs(v) < 0.0005 ? "0" : v.toFixed(3).replace("-", "−"));

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {SHAPES.map((s, i) => <button key={s.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => setK(i)}>{s.name}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>x runs from <b>{(c - 2).toFixed(1).replace("-", "−")}</b> to <b>{(c + 2).toFixed(1).replace("-", "−")}</b>
        <input type="range" min={-3} max={3} step={0.5} value={c} onChange={(e) => setC(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 26px", marginTop: 12, alignItems: "center" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ flex: "1 1 300px", minWidth: 0, width: "100%", maxWidth: 480, height: "auto" }} role="img" aria-label={`${SHAPES[k].name}: nine points with their rectangles to the averages`}>
          {xs.map((x, i) => {
            const a = X(x), b = X(mx), p = Y(ys[i]), m = Y(my);
            return <rect key={i} x={Math.min(a, b)} y={Math.min(p, m)} width={r1(Math.abs(a - b))} height={r1(Math.abs(p - m))} fill={areas[i] >= 0 ? PLUS : MINUS} opacity={0.24} stroke={areas[i] >= 0 ? PLUS : MINUS} strokeOpacity={0.9} />;
          })}
          <line x1={X(mx)} x2={X(mx)} y1={T} y2={H - B} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="5 4" />
          <line x1={L} x2={W - R} y1={Y(my)} y2={Y(my)} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="5 4" />
          <path d={`M${L} ${T}V${H - B}H${W - R}`} fill="none" stroke="var(--muted)" />
          {xs.map((x, i) => <circle key={i} cx={X(x)} cy={Y(ys[i])} r={5.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={1.5} />)}
          {[0, 4, 8].map((i) => <text key={i} x={X(xs[i])} y={H - B + 18} fontSize={14.5} textAnchor="middle" fill="var(--muted)">{r1(xs[i]).toString().replace("-", "−")}</text>)}
          <text x={L - 10} y={T + 12} fontSize={14.5} textAnchor="end" fill="var(--muted)">y</text>
        </svg>
        <div style={{ flex: "1 1 200px", minWidth: 0 }}>
          {([["positive areas", plus, PLUS], ["negative areas", minus, MINUS]] as const).map(([t, v, ink]) => (
            <div key={t} style={{ marginBottom: 11 }}>
              <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 4 }}>{t}: <b style={{ color: "var(--ink)" }}>{v.toFixed(3)}</b></div>
              <div style={{ height: 16, borderRadius: 6, background: "var(--surface-2)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${r1((v / span) * 100)}%`, background: ink, transition: "width var(--t-3) var(--glide)" }} /></div>
            </div>
          ))}
          <div role="status" style={{ fontSize: 15, lineHeight: 1.7, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "9px 13px", fontVariantNumeric: "tabular-nums" }}>
            covariance <b>{nice(cov)}</b><br />correlation <b>{nice(rho)}</b>
          </div>
        </div>
      </div>
    </div>
  );
}
