"use client";

import { useState } from "react";

// Two dice, one question about them. The same event three ways: squares on the grid, bars of the mass
// function, and a climb on the staircase. Everything is a count of squares out of 36.

const VARS = [
  { name: "the larger one", rule: (a: number, b: number) => Math.max(a, b), lo: 1, hi: 6, start: [5, 6] },
  { name: "the total", rule: (a: number, b: number) => a + b, lo: 2, hi: 12, start: [6, 8] },
  { name: "how far apart", rule: (a: number, b: number) => Math.abs(a - b), lo: 0, hi: 5, start: [0, 1] },
];
const C = "var(--mark-fundamentals)", DIM = "var(--surface-2)";
const DICE = [1, 2, 3, 4, 5, 6];
const W = 330, L = 30, R = 12, BAR = 132, GAP = 34, STEP = 118;     // the drawing, in its own units

export function MassLab() {
  const [v, setV] = useState(0);
  const [lo, setLo] = useState(5);
  const [hi, setHi] = useState(6);
  const X = VARS[v];
  const values = Array.from({ length: X.hi - X.lo + 1 }, (_, i) => X.lo + i);
  const count = values.map((k) => DICE.flatMap((a) => DICE.map((b) => X.rule(a, b))).filter((x) => x === k).length);
  const F = (k: number) => values.reduce((s, x, i) => (x <= k ? s + count[i] : s), 0);
  const on = (k: number) => k >= lo && k <= hi;
  const n = F(hi) - F(lo - 1);

  const slot = (W - L - R) / values.length, x0 = (i: number) => L + i * slot, top = Math.max(...count);
  const barY = (c: number) => BAR - (c / top) * (BAR - 34);
  const base = BAR + GAP + STEP, y = (c: number) => base - (c / 36) * (STEP - 8);
  const at = (k: number) => x0(k - X.lo) + slot / 2;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {VARS.map((q, i) => (
          <button key={q.name} className={`pick${v === i ? " on" : ""}`} style={v === i ? undefined : { background: DIM }} aria-pressed={v === i}
            onClick={() => { setV(i); setLo(q.start[0]); setHi(q.start[1]); }}>{q.name}</button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "18px 26px" }}>
        <div style={{ flex: "0 0 auto", display: "grid", gridTemplateColumns: "18px repeat(6, 34px)", gridAutoRows: "34px", gap: 4, alignItems: "center", justifyItems: "center", alignSelf: "flex-start" }}>
          <span />
          {DICE.map((b) => <span key={b} style={small}>{b}</span>)}
          {DICE.flatMap((a) => [
            <span key={a} style={small}>{a}</span>,
            ...DICE.map((b) => {
              const k = X.rule(a, b);
              return <span key={`${a}${b}`} style={{ width: 34, height: 34, borderRadius: 9, display: "grid", placeItems: "center", font: "600 13px/1 ui-monospace, monospace", transition: "background-color var(--t-2)", background: on(k) ? C : DIM, color: on(k) ? "var(--surface)" : "var(--muted)" }}>{k}</span>;
            }),
          ])}
        </div>
        <svg viewBox={`0 0 ${W} ${base + 22}`} style={{ flex: "1 1 290px", minWidth: 0, width: "100%", maxWidth: 440, height: "auto" }} role="img" aria-label={`Mass function and staircase of ${X.name}`}>
          <text x={L} y={11} fontSize={12.5} fill="var(--muted)">chance of each value, out of 36</text>
          {values.map((k, i) => (
            <g key={k}>
              <rect x={x0(i) + 2.5} width={slot - 5} y={barY(count[i])} height={BAR - barY(count[i])} rx={4} fill={on(k) ? C : "var(--border-strong)"} style={{ transition: "fill var(--t-2)" }} />
              <text x={at(k)} y={barY(count[i]) - 4} textAnchor="middle" fontSize={12.5} fontWeight={600} fill="var(--ink)">{count[i]}</text>
              <text x={at(k)} y={BAR + 15} textAnchor="middle" fontSize={12.5} fill="var(--muted)">{k}</text>
              <text x={at(k)} y={base + 16} textAnchor="middle" fontSize={12.5} fill="var(--muted)">{k}</text>
            </g>
          ))}
          <line x1={L} x2={W - R} y1={base} y2={base} stroke="var(--border-strong)" />
          {[0, 18, 36].map((c) => (
            <g key={c}>
              {c > 0 && <line x1={L} x2={W - R} y1={y(c)} y2={y(c)} stroke="var(--border)" strokeDasharray="3 4" />}
              <text x={L - 6} y={y(c) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">{c}</text>
            </g>
          ))}
          {/* the climb this range is worth */}
          <rect x={at(lo)} width={W - R - at(lo)} y={y(F(hi))} height={y(F(lo - 1)) - y(F(hi))} fill={C} opacity={0.22} />
          {values.map((k, i) => {
            const right = i === values.length - 1 ? W - R : at(k + 1);
            return (
              <g key={k}>
                <line x1={at(k)} x2={at(k)} y1={y(F(k - 1))} y2={y(F(k))} stroke={on(k) ? C : "var(--muted)"} strokeWidth={on(k) ? 4 : 1.5} strokeDasharray={on(k) ? undefined : "2 3"} />
                <line x1={at(k)} x2={right} y1={y(F(k))} y2={y(F(k))} stroke="var(--ink)" strokeWidth={2} />
                <circle cx={at(k)} cy={y(F(k))} r={3} fill="var(--ink)" />
              </g>
            );
          })}
          <line x1={L} x2={at(X.lo)} y1={base} y2={base} stroke="var(--ink)" strokeWidth={2} />
        </svg>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 24px", marginTop: 14 }}>
        <Slide label={`from ${lo}`} min={X.lo} max={X.hi} value={lo} set={(k) => { setLo(k); if (k > hi) setHi(k); }} />
        <Slide label={`up to ${hi}`} min={X.lo} max={X.hi} value={hi} set={(k) => { setHi(k); if (k < lo) setLo(k); }} />
      </div>
      <div role="status" style={{ marginTop: 12, fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: DIM, borderRadius: 11, padding: "9px 13px", fontVariantNumeric: "tabular-nums" }}>
        <b>P({lo === hi ? `X = ${lo}` : `${lo} ≤ X ≤ ${hi}`}) = {n}/36.</b>{" "}
        On the staircase: {lo > X.lo ? `F(${hi}) − F(${lo - 1}) = ${F(hi)}/36 − ${F(lo - 1)}/36.` : `F(${hi}) = ${F(hi)}/36, starting from nothing.`}
      </div>
    </div>
  );
}

const small: React.CSSProperties = { fontSize: 12, color: "var(--muted)" };
function Slide({ label, min, max, value, set }: { label: string; min: number; max: number; value: number; set: (k: number) => void }) {
  return (
    <label style={{ flex: "1 1 180px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
}
