"use client";

import { useState } from "react";

// Twelve rows on one feature. Move the cut and see how mixed the two sides still are, by error, Gini and entropy. Tap a row to
// change its label. All three curves are worked out for every possible cut from the labels as they are.

export const AT = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const START = "BBBBOBOOBOOO";
const h2 = (p: number) => (p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p));
export const MEASURES = [
  { name: "entropy", f: h2, ink: "var(--mark-regression)", text: "var(--c-regression)", dash: undefined },
  { name: "Gini", f: (p: number) => 2 * p * (1 - p), ink: "var(--mark-trees)", text: "var(--c-trees)", dash: undefined },
  { name: "error", f: (p: number) => Math.min(p, 1 - p), ink: "var(--ink)", text: "var(--ink)", dash: "5 4" },
];
/** weighted impurity after a cut behind the first k rows, 0 < k < n */
export function after(labels: string, k: number, f: (p: number) => number) {
  const share = (s: string) => [...s].filter((c) => c === "B").length / s.length, l = labels.slice(0, k), r = labels.slice(k);
  return (l.length * f(share(l)) + r.length * f(share(r))) / labels.length;
}

const W = 400, X = (v: number) => Math.round((31 + ((v - 1) / 11) * 345) * 10) / 10, Y = (v: number) => Math.round((196 - v * 116) * 10) / 10;
const show = (v: number) => (Math.round(v * 1000) / 1000).toString();
const n = AT.length;

export function TreeCutLab() {
  const [labels, setLabels] = useState(START);
  const [k, setK] = useState(6);
  const cuts = AT.slice(1).map((_, i) => i + 1);
  const flip = (i: number) => setLabels([...labels].map((c, j) => (j === i ? (c === "B" ? "O" : "B") : c)).join(""));
  const side = (s: string) => { const b = [...s].filter((c) => c === "B").length; return `${b} blue, ${s.length - b} orange`; };
  const lows = MEASURES.map((m) => { const all = cuts.map((c) => after(labels, c, m.f)), lo = Math.min(...all); return cuts.filter((_, i) => all[i] < lo + 1e-9); });
  const list = (c: number[]) => (c.length > 4 ? `${c.length} places` : c.map((v) => `${v}.5`).join(" and "));
  return (
    <div className="not-prose">
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>cut at <b>{k}.5</b>
        <input type="range" min={1} max={n - 1} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-trees)", marginTop: 4 }} />
      </label>
      <svg viewBox={`0 0 ${W} 226`} role="group" aria-label={`twelve rows, cut at ${k}.5; left ${side(labels.slice(0, k))}; right ${side(labels.slice(k))}`} style={{ display: "block", width: "100%", maxWidth: 560, height: "auto", margin: "10px auto 0" }}>
        <path d={`M${X(1)} ${Y(0)}H${X(12)}M${X(1)} ${Y(0.5)}H${X(12)}M${X(1)} ${Y(1)}H${X(12)}`} stroke="var(--border)" strokeWidth={1} />
        {[0, 0.5, 1].map((v) => <text key={v} x={X(1) - 6} y={Y(v) + 5} fontSize={15.5} textAnchor="end" fill="var(--muted)">{v}</text>)}
        <path d={`M${X(k + 0.5)} 10V${Y(0)}`} stroke="var(--ink)" strokeWidth={2.2} />
        {MEASURES.map((m) => <path key={m.name} d={cuts.map((c, i) => `${i ? "L" : "M"}${X(c + 0.5)} ${Y(after(labels, c, m.f))}`).join("")} fill="none" stroke={m.ink} strokeWidth={2.4} strokeDasharray={m.dash} strokeLinejoin="round" />)}
        {MEASURES.map((m) => <circle key={m.name} cx={X(k + 0.5)} cy={Y(after(labels, k, m.f))} r={5} fill={m.ink} stroke="var(--surface)" strokeWidth={1.5} />)}
        {AT.map((v, i) => {
          const b = labels[i] === "B";
          return (
            <g key={v} role="button" tabIndex={0} aria-label={`row ${v}, ${b ? "blue" : "orange"}, change it`} style={{ cursor: "pointer" }} onClick={() => flip(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(i); } }}>
              <rect x={X(v) - 14} y={18} width={28} height={38} fill="transparent" />
              {b ? <circle cx={X(v)} cy={37} r={9} fill="var(--mark-regression)" /> : <rect x={X(v) - 8.5} y={28.5} width={17} height={17} fill="var(--mark-neural)" />}
            </g>
          );
        })}
        {[1, 4, 8, 12].map((v) => <text key={v} x={X(v)} y={217} fontSize={15.5} textAnchor="middle" fill="var(--muted)">{v}</text>)}
      </svg>
      <div style={{ fontSize: 14, color: "var(--muted)" }}>Tap a row to change its label.</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <div>Left: {side(labels.slice(0, k))}. Right: {side(labels.slice(k))}.</div>
        {MEASURES.map((m, i) => <div key={m.name}><b style={{ color: m.text }}>{m.name}</b> {show(after(labels, k, m.f))}, lowest at {list(lows[i])}</div>)}
      </div>
    </div>
  );
}
