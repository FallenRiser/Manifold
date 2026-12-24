"use client";

import { useState } from "react";

// You've waited s minutes. Cut that part off the density, stretch what's left back to area 1, and slide it to
// start at now. For the exponential it's the curve you began with; for the uniform it gets shorter and taller.

const KINDS = [
  { name: "random taxis, 10 minutes on average", f: (t: number) => Math.exp(-t / 10) / 10, G: (t: number) => Math.exp(-t / 10), left: () => 10 },
  { name: "a bus within 20 minutes, any moment alike", f: (t: number) => (t <= 20 ? 1 / 20 : 0), G: (t: number) => Math.max(0, 1 - t / 20), left: (s: number) => (20 - s) / 2 },
];
const C = "var(--mark-fundamentals)", GREY = "var(--border-strong)";
const W = 400, L = 10, R = 10, END = 40, H = 104, GAP = 46, TOP = 0.205;
const r1 = (x: number) => Math.round(x * 10) / 10;
const x = (t: number) => r1(L + (t / END) * (W - L - R));

export function RemainingWaitLab() {
  const [k, setK] = useState(0);
  const [s, setS] = useState(5);
  const q = KINDS[k];
  const y1 = (v: number) => r1(18 + H - (Math.min(v, TOP) / TOP) * H), base1 = 18 + H;
  const base2 = base1 + GAP + H, y2 = (v: number) => r1(base2 - (Math.min(v, TOP) / TOP) * H);
  const ts = Array.from({ length: 161 }, (_, i) => (i / 160) * END);
  const area = (f: (t: number) => number, a: number, b: number, y: (v: number) => number, base: number) => {
    const t = [a, ...ts.filter((v) => v > a && v < b), b];
    return `${x(a)},${base} ${t.map((v) => `${x(v)},${y(f(Math.min(v, b)))}`).join(" ")} ${x(b)},${base}`;
  };
  const stop = k === 1 ? 20 : END;
  const ahead = (t: number) => q.f(s + t) / q.G(s);
  const five = q.G(s + 5) / q.G(s);

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {KINDS.map((v, i) => <button key={v.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => setK(i)}>{v.name}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>minutes already waited: <b>{s}</b>
        <input type="range" min={0} max={15} step={1} value={s} onChange={(e) => setS(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
      </label>
      <svg viewBox={`0 0 ${W} ${base2 + 22}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`The whole wait, with the first ${s} minutes cut off, and below it the wait still ahead`}>
        <text x={W - R} y={14} fontSize={14.5} textAnchor="end" fill="var(--muted)">the whole wait</text>
        {s > 0 && <polygon points={area(q.f, 0, s, y1, base1)} fill={GREY} opacity={0.6} />}
        <polygon points={area(q.f, s, stop, y1, base1)} fill={C} opacity={0.75} />
        <line x1={x(s)} x2={x(s)} y1={26} y2={base1} stroke="var(--ink)" strokeWidth={1.5} strokeDasharray="4 3" />
        <text x={x(s) + 5} y={38} fontSize={14.5} fill="var(--ink)">now</text>
        <line x1={L} x2={W - R} y1={base1} y2={base1} stroke="var(--muted)" />
        {[0, 10, 20, 30, 40].map((t) => <text key={t} x={x(t)} y={base1 + 17} fontSize={14.5} textAnchor={t === 0 ? "start" : t === 40 ? "end" : "middle"} fill="var(--muted)">{t}</text>)}

        <text x={W - R} y={base1 + GAP + 6} fontSize={14.5} textAnchor="end" fill="var(--muted)">the wait still ahead</text>
        <polygon points={area(ahead, 0, stop === 20 ? 20 - s : END - 0.001, y2, base2)} fill={C} opacity={0.75} />
        {/* the curve on day one, to compare with */}
        <polyline points={(k === 1 ? [[0, 0], [0, 1 / 20], [20, 1 / 20], [20, 0]] : ts.map((t) => [t, q.f(t)])).map(([t, v]) => `${x(t)},${y2(v)}`).join(" ")} fill="none" stroke="var(--ink)" strokeWidth={2} strokeDasharray="6 4" />
        <line x1={L} x2={W - R} y1={base2} y2={base2} stroke="var(--muted)" />
        {[0, 10, 20, 30, 40].map((t) => <text key={t} x={x(t)} y={base2 + 17} fontSize={14.5} textAnchor={t === 0 ? "start" : t === 40 ? "end" : "middle"} fill="var(--muted)">{t}</text>)}
      </svg>
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "2px 0 10px" }}>dashed: the same curve when you hadn&rsquo;t waited at all</div>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", fontVariantNumeric: "tabular-nums" }}>
        <span>average wait still ahead: <b>{q.left(s).toFixed(1)} minutes</b></span>
        <span>more than 5 minutes still to go: <b>{(100 * five).toFixed(1)}%</b></span>
      </div>
    </div>
  );
}
