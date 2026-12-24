"use client";

import { useState } from "react";

// Four points and a line you set with two sliders. The best line is the only one for which two sums are zero: the residuals, and
// the residuals times x. The sums, the squares and the best line are all computed from the points.

export const PTS: [number, number][] = [[20, 30], [24, 50], [28, 50], [32, 90]];
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const MX = add(PTS.map((p) => p[0])) / PTS.length, MY = add(PTS.map((p) => p[1])) / PTS.length;
export const BEST = add(PTS.map(([x, y]) => (x - MX) * (y - MY))) / add(PTS.map(([x]) => (x - MX) ** 2));
/** the line with this slope that has the height h above the mean of x */
export const sums = (w: number, h: number) => { const e = PTS.map(([x, y]) => y - (h + w * (x - MX))); return { e, plain: add(e), byX: add(e.map((v, i) => v * PTS[i][0])), squares: add(e.map((v) => v * v)) }; };

const W = 400, H = 262, X = (x: number) => Math.round((40 + ((x - 17) / 18) * (W - 56)) * 10) / 10, Y = (y: number) => Math.round((H - 34 - (y / 110) * (H - 48)) * 10) / 10;
const show = (v: number, d = 1) => (Math.round(v * 10 ** d) / 10 ** d || 0).toString().replace("-", "−");

export function LineBalanceLab() {
  const [w, setW] = useState(2);
  const [h, setH] = useState(60);
  const s = sums(w, h), least = sums(BEST, MY).squares, flat = Math.abs(s.plain) < 1e-9, tilt = Math.abs(s.byX) < 1e-9, best = flat && tilt;
  const at = (x: number) => h + w * (x - MX), b = h - w * MX;
  const box = (ok: boolean): React.CSSProperties => ({ flex: "1 1 150px", borderRadius: 11, padding: "8px 13px", background: "var(--surface-2)", borderLeft: `4px solid ${ok ? "var(--good)" : "var(--border-strong)"}` });
  const slider: React.CSSProperties = { width: "100%", accentColor: "var(--c-regression)", marginTop: 4 };
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "center" }}>
        <label style={{ flex: "1 1 160px", fontSize: 14, color: "var(--ink)" }}>slope: <b>{show(w)}</b><input type="range" min={-2} max={9} step={0.5} value={w} onChange={(e) => setW(Number(e.target.value))} style={slider} /></label>
        <label style={{ flex: "1 1 160px", fontSize: 14, color: "var(--ink)" }}>height in the middle: <b>{show(h)}</b><input type="range" min={30} max={80} step={1} value={h} onChange={(e) => setH(Number(e.target.value))} style={slider} /></label>
        <button className="btn btn-fam" onClick={() => { setW(BEST); setH(MY); }}>Best line</button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} data-still role="img" aria-label={`four points and a line with slope ${show(w)}; the residuals are ${s.e.map((v) => show(v)).join(", ")}`} style={{ display: "block", width: "100%", maxWidth: 560, height: "auto", margin: "12px auto 0", overflow: "hidden" }}>
        {[0, 50, 100].map((t) => <g key={t}><path d={`M40 ${Y(t)}H${W - 6}`} stroke="var(--border)" strokeWidth={1} /><text x={33} y={Y(t) + 5} fontSize={15.5} textAnchor="end" fill="var(--muted)">{t}</text></g>)}
        {PTS.map(([x]) => <text key={x} x={X(x)} y={H - 12} fontSize={15.5} textAnchor="middle" fill="var(--muted)">{x}°</text>)}
        <clipPath id="balance-box"><rect x={40} y={0} width={W - 46} height={H - 34} /></clipPath>
        <g clipPath="url(#balance-box)">
          <line x1={X(17)} y1={Y(at(17))} x2={X(35)} y2={Y(at(35))} stroke="var(--mark-regression)" strokeWidth={3} />
          {PTS.map(([x, y]) => <line key={x} x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(at(x))} stroke="var(--mark-neural)" strokeWidth={3} />)}
        </g>
        {PTS.map(([x, y]) => <circle key={x} cx={X(x)} cy={Y(y)} r={6} fill="var(--ink)" />)}
        <circle cx={X(MX)} cy={Y(h)} r={6} fill="var(--surface)" stroke="var(--mark-regression)" strokeWidth={2.6} />
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10, fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
        <div style={box(flat)}>residuals added up<br /><b>{show(s.plain)}</b>{flat ? " ✓" : ""}</div>
        <div style={box(tilt)}>residuals times x, added up<br /><b>{show(s.byX)}</b>{tilt ? " ✓" : ""}</div>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <div>ŷ = {show(b, 2)} {w < 0 ? "−" : "+"} {show(Math.abs(w))}x. Squares added up: <b>{show(s.squares)}</b>. The least possible is {show(least)}.</div>
        <div>{best ? <b>Both sums are 0. This is the best line.</b> : flat ? "The height is right for this slope. Now the tilt." : tilt ? "The tilt balances, the height doesn't." : "Neither sum is 0 yet."}</div>
      </div>
    </div>
  );
}
