"use client";

import { useState } from "react";

// The area under a falling curve from its start to b, with b anywhere up to a million. The upper picture shows
// the curve, the lower one the area so far against b, where each step to the right is a factor of ten.

type Curve = { name: string; f: (x: number) => number; area: (b: number) => number; from: number; end: number | null };
const CURVES: Curve[] = [
  { name: "1/x", from: 1, f: (x) => 1 / x, area: (b) => Math.log(b), end: null },
  { name: "1/x²", from: 1, f: (x) => 1 / (x * x), area: (b) => 1 - 1 / b, end: 1 },
  { name: "1/√x", from: 1, f: (x) => 1 / Math.sqrt(x), area: (b) => 2 * (Math.sqrt(b) - 1), end: null },
  { name: "e to the 1−x", from: 1, f: (x) => Math.exp(1 - x), area: (b) => 1 - Math.exp(1 - b), end: 1 },
];
const C = "var(--mark-fundamentals)";
const W = 420, L = 34, R = 12, H1 = 130, H2 = 128, GAP = 40, SEE = 13, TOP = 6;
const r1 = (x: number) => Math.round(x * 10) / 10;

export function EndlessAreaLab() {
  const [c, setC] = useState(0);
  const [e, setE] = useState(0.5);                          // b = 10^e
  const q = CURVES[c], b = Math.pow(10, e), area = q.area(b);
  const x1 = (x: number) => L + ((x - 1) / (SEE - 1)) * (W - L - R), y1 = (y: number) => 10 + (1 - y) * (H1 - 10);
  const base2 = H1 + GAP + H2;
  const x2 = (t: number) => L + (t / 6) * (W - L - R), y2 = (a: number) => base2 - (Math.min(a, TOP) / TOP) * (H2 - 12);
  const curve = Array.from({ length: 97 }, (_, i) => 1 + (i / 96) * (SEE - 1));
  const shade = curve.filter((x) => x <= b);
  if (b < SEE) shade.push(b);
  const path = Array.from({ length: 121 }, (_, i) => (i / 120) * 6).filter((t) => q.area(Math.pow(10, t)) <= TOP);

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {CURVES.map((v, i) => <button key={v.name} className={`pick${c === i ? " on" : ""}`} style={c === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={c === i} onClick={() => setC(i)}>{i === 3 ? <>e<sup>1−x</sup></> : v.name}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>right end: <b>{b < 100 ? b.toFixed(1) : Math.round(b).toLocaleString("en-US")}</b>
        <input type="range" min={0} max={6} step={0.05} value={e} aria-valuetext={`right end at ${Math.round(b)}`} onChange={(v) => setE(Number(v.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
      </label>
      <svg viewBox={`0 0 ${W} ${base2 + 22}`} style={{ width: "100%", maxWidth: 480, height: "auto", display: "block", margin: "10px auto 0" }} role="img" aria-label={`The curve ${q.name}, shaded from 1 to the right end, and below it the area so far`}>
        <polygon points={`${x1(1)},${y1(0)} ${shade.map((x) => `${r1(x1(x))},${r1(y1(q.f(x)))}`).join(" ")} ${r1(x1(Math.min(b, SEE)))},${y1(0)}`} fill={C} opacity={0.35} />
        <polyline points={curve.map((x) => `${r1(x1(x))},${r1(y1(q.f(x)))}`).join(" ")} fill="none" stroke={C} strokeWidth={2.5} />
        <path d={`M${L} 6V${y1(0)}H${W - R}`} fill="none" stroke="var(--muted)" />
        {[1, 4, 7, 10].map((x) => <text key={x} x={r1(x1(x))} y={y1(0) + 18} fontSize={15} textAnchor="middle" fill="var(--muted)">{x}</text>)}
        {b > SEE && <text x={W - R} y={36} fontSize={15} textAnchor="end" fill="var(--ink)">shaded on and on, to {Math.round(b).toLocaleString("en-US")} →</text>}
        <text x={W - R} y={18} fontSize={15} textAnchor="end" fill="var(--muted)">the curve</text>

        {[0, 2, 4, 6].map((a) => (
          <g key={a}>
            <line x1={L} x2={W - R} y1={r1(y2(a))} y2={r1(y2(a))} stroke={a ? "var(--border)" : "var(--muted)"} strokeDasharray={a ? "3 4" : undefined} />
            <text x={L - 7} y={r1(y2(a)) + 4} fontSize={15} textAnchor="end" fill="var(--muted)">{a}</text>
          </g>
        ))}
        {["1", "10", "100", "1,000", "10⁴", "10⁵", "10⁶"].map((t, i) => <text key={t} x={r1(x2(i))} y={base2 + 18} fontSize={15} textAnchor={i === 6 ? "end" : "middle"} fill="var(--muted)">{t}</text>)}
        {q.end !== null && <line x1={L} x2={W - R} y1={r1(y2(q.end))} y2={r1(y2(q.end))} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="5 4" />}
        <polyline points={path.map((t) => `${r1(x2(t))},${r1(y2(q.area(Math.pow(10, t))))}`).join(" ")} fill="none" stroke={C} strokeWidth={2.5} />
        {area <= TOP && <circle cx={r1(x2(e))} cy={r1(y2(area))} r={5.5} fill={C} stroke="var(--surface)" strokeWidth={2} />}
        <text x={W - R} y={H1 + GAP + 8} fontSize={15} textAnchor="end" fill="var(--muted)">the area so far</text>
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        Area from 1 to {b < 100 ? b.toFixed(1) : Math.round(b).toLocaleString("en-US")}: <b>{area >= 100 ? area.toFixed(0) : area.toFixed(4)}</b>.{" "}
        {q.end !== null ? `It never passes ${q.end}.` : area > TOP ? "Off the top of the picture, and it never stops growing." : "It never stops growing."}
      </div>
    </div>
  );
}
