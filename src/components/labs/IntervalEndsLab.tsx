"use client";

import { useState } from "react";

// x^3 - 3x on an interval you choose. Every candidate gets a dot, and the largest and smallest are picked by
// comparing values. An open end is a hollow dot that can't win.

const f = (x: number) => x ** 3 - 3 * x;
const HIGH = "var(--mark-fundamentals)", LOW = "var(--mark-neural)";
const W = 420, H = 270, L = 34, R = 14, T = 14, B = 28, X0 = -2.4, X1 = 3.2, Y0 = -8, Y1 = 20;
const r1 = (v: number) => Math.round(v * 10) / 10, n2 = (v: number) => (Math.round(v * 100) / 100 || 0).toString().replace("-", "−");
const X = (x: number) => r1(L + ((x - X0) / (X1 - X0)) * (W - L - R)), Y = (y: number) => r1(T + ((Y1 - y) / (Y1 - Y0)) * (H - T - B));

export function IntervalEndsLab() {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(3);
  const [open, setOpen] = useState(false);
  const inside = [-1, 1].filter((c) => c > a + 1e-9 && c < b - 1e-9);
  const spots = [{ x: a, y: f(a), in: true }, ...inside.map((x) => ({ x, y: f(x), in: true })), { x: b, y: f(b), in: !open }];
  const top = Math.max(...spots.map((s) => s.y)), low = Math.min(...spots.map((s) => s.y));
  const same = (u: number, v: number) => Math.abs(u - v) < 1e-9;
  const hi = spots.filter((s) => same(s.y, top) && s.in), lo = spots.filter((s) => same(s.y, low) && s.in);
  const xs = Array.from({ length: 201 }, (_, i) => X0 + (i / 200) * (X1 - X0));
  const part = Array.from({ length: 121 }, (_, i) => a + (i / 120) * (b - a));
  const places = (v: typeof hi) => v.map((s) => n2(s.x)).join(" and ");

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "flex-end" }}>
        <label style={lab}>left end: <b>{n2(a)}</b>
          <input type="range" min={-2.2} max={0.8} step={0.1} value={a} onChange={(e) => setA(Math.round(Number(e.target.value) * 10) / 10)} style={range} />
        </label>
        <label style={lab}>right end: <b>{n2(b)}</b>
          <input type="range" min={1.2} max={3} step={0.1} value={b} onChange={(e) => setB(Math.round(Number(e.target.value) * 10) / 10)} style={range} />
        </label>
        <button className="btn" aria-pressed={open} onClick={() => setOpen(!open)}>{open ? "Close the right end" : "Open the right end"}</button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`x cubed minus 3x between ${a} and ${b}`}>
        <rect x={X(a)} y={T} width={r1(X(b) - X(a))} height={H - T - B} fill="var(--surface-2)" />
        <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="var(--border-strong)" />
        <polyline points={xs.filter((x) => f(x) >= Y0 && f(x) <= Y1).map((x) => `${X(x)},${Y(f(x))}`).join(" ")} fill="none" stroke="var(--border-strong)" strokeWidth={2} />
        <polyline points={part.map((x) => `${X(x)},${Y(f(x))}`).join(" ")} fill="none" stroke="var(--ink)" strokeWidth={3} />
        {spots.map((s, i) => {
          const ink = same(s.y, top) ? HIGH : same(s.y, low) ? LOW : "var(--muted)";
          return <circle key={i} cx={X(s.x)} cy={Y(s.y)} r={7} fill={s.in ? ink : "var(--surface)"} stroke={s.in ? "var(--surface)" : ink} strokeWidth={s.in ? 2 : 3} />;
        })}
        {[-2, -1, 0, 1, 2, 3].map((v) => <text key={v} x={X(v)} y={H - 8} fontSize={15} textAnchor="middle" fill="var(--muted)">{n2(v)}</text>)}
        {[0, 10, 20].map((v) => <text key={v} x={L - 8} y={Y(v) + 5} fontSize={15} textAnchor="end" fill="var(--muted)">{v}</text>)}
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.7, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        <div>candidates: {spots.map((s, i) => <span key={i}>{i ? ", " : ""}f({n2(s.x)}) = {n2(s.y)}{s.in ? "" : " (not included)"}</span>)}</div>
        <div><i style={{ ...dot, background: HIGH }} />{hi.length ? <>largest value <b>{n2(top)}</b>, at x = {places(hi)}</> : <><b>no largest value</b>: it gets as close to {n2(top)} as you like</>}</div>
        <div><i style={{ ...dot, background: LOW }} />{lo.length ? <>smallest value <b>{n2(low)}</b>, at x = {places(lo)}</> : <><b>no smallest value</b>: it gets as close to {n2(low)} as you like</>}</div>
      </div>
    </div>
  );
}

const dot: React.CSSProperties = { display: "inline-block", width: 11, height: 11, borderRadius: 6, marginRight: 8 };
const lab: React.CSSProperties = { display: "block", flex: "1 1 170px", fontSize: 14, color: "var(--ink)" };
const range: React.CSSProperties = { width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 };
