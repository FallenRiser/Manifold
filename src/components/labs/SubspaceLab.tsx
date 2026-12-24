"use client";

import { useState } from "react";

// Pick a set in the plane, move two members and a number c, and try to leave the set. Each verdict tests the
// actual point, so an escape is found and never announced in advance.

type V = [number, number];
type Set_ = { name: string; at: (t: number) => V; inside: (v: V) => boolean; draw: React.ReactNode };
const U = 34, CX = 210, CY = 130, W = 420, H = 260;
const r1 = (v: number) => Math.round(v * 10) / 10;
const X = (x: number) => r1(CX + x * U), Y = (y: number) => r1(CY - y * U);
const near = (a: number) => Math.abs(a) < 1e-9;
const FILL = "color-mix(in srgb, var(--mark-fundamentals) 30%, transparent)", LINE = "var(--mark-fundamentals)";
const SETS: Set_[] = [
  { name: "a line through 0", at: (t) => [2 * t, t], inside: ([x, y]) => near(x - 2 * y), draw: <line x1={X(-7)} y1={Y(-3.5)} x2={X(7)} y2={Y(3.5)} stroke={LINE} strokeWidth={5} opacity={0.6} /> },
  { name: "the same line, shifted", at: (t) => [2 * t, t + 1], inside: ([x, y]) => near(x - 2 * (y - 1)), draw: <line x1={X(-7)} y1={Y(-2.5)} x2={X(7)} y2={Y(4.5)} stroke={LINE} strokeWidth={5} opacity={0.6} /> },
  { name: "the upper right quarter", at: (t) => { const a = ((t + 1) / 2) * (Math.PI / 2); return [Math.round(17 * Math.cos(a)) / 10, Math.round(17 * Math.sin(a)) / 10]; }, inside: ([x, y]) => x > -1e-9 && y > -1e-9, draw: <rect x={CX} y={0} width={W - CX} height={CY} fill={FILL} stroke={LINE} strokeWidth={2.5} /> },
  { name: "the two axes", at: (t) => (t < 0 ? [Math.round((t + 0.5) * 36) / 10, 0] : [0, Math.round((t - 0.5) * 36) / 10]), inside: ([x, y]) => near(x * y), draw: <path d={`M0 ${CY}H${W}M${CX} 0V${H}`} stroke={LINE} strokeWidth={5} opacity={0.6} /> },
  { name: "a disc", at: (t) => [Math.round(18 * Math.cos(t * Math.PI)) / 10, Math.round(18 * Math.sin(t * Math.PI)) / 10], inside: ([x, y]) => x * x + y * y <= 4.0001, draw: <circle cx={CX} cy={CY} r={2 * U} fill={FILL} stroke={LINE} strokeWidth={2.5} /> },
];
const UI = "var(--mark-regression)", VI = "var(--mark-neural)";
const show = (v: V) => `(${v.map((n) => (Math.round(n * 10) / 10 || 0).toString().replace("-", "−")).join(", ")})`;

export function SubspaceLab() {
  const [k, setK] = useState(0);
  const [p, setP] = useState(0.7);
  const [q, setQ] = useState(-0.6);
  const [c, setC] = useState(1.5);
  const s = SETS[k], u = s.at(p), v = s.at(q), sum: V = [u[0] + v[0], u[1] + v[1]], cu: V = [c * u[0], c * u[1]];
  const okSum = s.inside(sum), okC = s.inside(cu);
  const arrow = (to: V, ink: string, dash = false, from: V = [0, 0]) => <line x1={X(from[0])} y1={Y(from[1])} x2={X(to[0])} y2={Y(to[1])} stroke={ink} strokeWidth={3} strokeDasharray={dash ? "5 5" : undefined} strokeLinecap="round" />;
  const tag = (at: V, text: string, ok?: boolean) => {
    const below = at[1] < -2.6 || (at[1] < 0 && at[1] > -3.2);
    return (
      <g key={text}>
        <circle cx={X(at[0])} cy={Y(at[1])} r={ok === undefined ? 6 : 8} fill={ok === undefined ? (text === "u" ? UI : VI) : ok ? "var(--good)" : "var(--bad)"} stroke="var(--surface)" strokeWidth={2} />
        <text x={X(at[0]) + (at[0] < 0 ? -11 : 11)} y={Y(at[1]) + (below ? 20 : -9)} fontSize={15.5} fontWeight={700} textAnchor={at[0] < 0 ? "end" : "start"} fill="var(--ink)" style={{ paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 4 }}>{text}</text>
      </g>
    );
  };
  const slide = (label: React.ReactNode, value: number, set: (n: number) => void, min = -1, max = 1, step = 0.05) => (
    <label style={{ display: "block", flex: "1 1 150px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(Math.round(Number(e.target.value) * 100) / 100)} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
  const row = (name: string, at: V, ok: boolean) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", alignItems: "baseline" }}>
      <b style={{ color: ok ? "var(--good)" : "var(--bad)", minWidth: 58 }}>{ok ? "inside" : "outside"}</b><span style={{ fontWeight: 600 }}>{name}</span><span style={{ color: "var(--muted)" }}>{show(at)}</span>
    </div>
  );

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {SETS.map((x, i) => <button key={x.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => setK(i)}>{x.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px" }}>
        {slide(<>move <b>u</b></>, p, setP)}
        {slide(<>move <b>v</b></>, q, setQ)}
        {slide(<>c = <b>{c.toString().replace("-", "−")}</b></>, c, setC, -2, 2, 0.1)}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0", overflow: "hidden" }} role="img" aria-label={`${s.name}, with u, v, their sum and c times u`}>
        {[-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6].map((g) => <path key={g} d={`M${X(g)} 0V${H}`} stroke="var(--border)" strokeWidth={0.7} />)}
        {[-3, -2, -1, 1, 2, 3].map((g) => <path key={g} d={`M0 ${Y(g)}H${W}`} stroke="var(--border)" strokeWidth={0.7} />)}
        <path d={`M0 ${CY}H${W}M${CX} 0V${H}`} stroke="var(--border-strong)" />
        {s.draw}
        {arrow(u, UI)}{arrow(v, VI)}{arrow(sum, "var(--muted)", true, u)}{arrow(sum, "var(--muted)", true, v)}
        {tag(cu, "c·u", okC)}{tag(sum, "u + v", okSum)}{tag(u, "u")}{tag(v, "v")}
      </svg>
      <div role="status" style={{ display: "grid", gap: 4, fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        {row("u + v", sum, okSum)}
        {row("c·u", cu, okC)}
      </div>
    </div>
  );
}
