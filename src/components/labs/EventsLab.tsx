"use client";

import { useState } from "react";

// Two dice, 36 equally likely cells. Pick two events and read every probability by counting cells.
// "Given B" throws away the cells outside B, which is all that conditioning is.

type Ev = { name: string; is: (a: number, b: number) => boolean };
const EVENTS: Ev[] = [
  { name: "first die is 6", is: (a) => a === 6 },
  { name: "first die is even", is: (a) => a % 2 === 0 },
  { name: "second die is 1 or 2", is: (_, b) => b <= 2 },
  { name: "total is 7", is: (a, b) => a + b === 7 },
  { name: "total is 10 or more", is: (a, b) => a + b >= 10 },
  { name: "total is even", is: (a, b) => (a + b) % 2 === 0 },
  { name: "a double", is: (a, b) => a === b },
];
const A = "var(--mark-fundamentals)", B = "var(--mark-regression)";
const CELLS = Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, (i % 6) + 1] as const);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const frac = (n: number, d: number) => { if (!n) return "0"; const g = gcd(n, d); return n === d ? "1" : `${n / g}/${d / g}`; };

export function EventsLab() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(0);
  const [given, setGiven] = useState(false);
  const inA = CELLS.map(([x, y]) => EVENTS[a].is(x, y)), inB = CELLS.map(([x, y]) => EVENTS[b].is(x, y));
  const nA = inA.filter(Boolean).length, nB = inB.filter(Boolean).length, nAB = inA.filter((v, i) => v && inB[i]).length;
  const verdict = nAB === 0
    ? "They can never happen together. Knowing one rules the other out, so they are as dependent as events get."
    : nAB * 36 === nA * nB
      ? "Independent. Knowing B happened leaves the chance of A exactly where it was."
      : nAB * 36 > nA * nB ? "Dependent. Knowing B happened makes A more likely." : "Dependent. Knowing B happened makes A less likely.";

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22 }}>
        <div style={{ flex: "0 0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "20px repeat(6, 36px)", gridAutoRows: "36px", gap: 4, alignItems: "center", justifyItems: "center" }}>
            <span />
            {[1, 2, 3, 4, 5, 6].map((c) => <span key={c} style={axis}>{c}</span>)}
            {[1, 2, 3, 4, 5, 6].flatMap((r) => [
              <span key={`r${r}`} style={axis}>{r}</span>,
              ...[1, 2, 3, 4, 5, 6].map((c) => {
                const i = (r - 1) * 6 + c - 1, out = given && !inB[i];
                return (
                  <span key={i} style={{ width: 36, height: 36, borderRadius: 9, display: "grid", placeItems: "center", font: "600 13px/1 ui-monospace, monospace", opacity: out ? 0.18 : 1, transition: "opacity var(--t-3), background-color var(--t-2)", background: inA[i] ? A : "var(--surface-2)", color: inA[i] ? "var(--on-fundamentals)" : "var(--muted)", boxShadow: inB[i] ? `inset 0 0 0 3px ${B}` : "none" }}>
                    {r + c}
                  </span>
                );
              }),
            ])}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 8 }}>rows: first die · columns: second die · number: total</div>
        </div>
        <div style={{ flex: "1 1 250px", minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <Pick label="A (filled)" ink={A} value={a} set={setA} />
          <Pick label="B (outlined)" ink={B} value={b} set={setB} />
          <button className="btn btn-fam" aria-pressed={given} onClick={() => setGiven(!given)} style={{ alignSelf: "flex-start" }}>{given ? "Show the whole world" : "B happened"}</button>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 14px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
            <span>P(A)</span><b>{nA}/36 = {frac(nA, 36)}</b>
            <span>P(B)</span><b>{nB}/36 = {frac(nB, 36)}</b>
            <span>P(A and B)</span><b>{nAB}/36 = {frac(nAB, 36)}</b>
            <span>P(A given B)</span><b>{nAB}/{nB} = {frac(nAB, nB)}</b>
          </div>
          <div role="status" style={{ fontSize: 14, lineHeight: 1.55, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "9px 13px" }}>{verdict}</div>
        </div>
      </div>
    </div>
  );
}

const axis: React.CSSProperties = { fontSize: 12, color: "var(--muted)" };
function Pick({ label, ink, value, set }: { label: string; ink: string; value: number; set: (v: number) => void }) {
  return (
    <label style={{ fontSize: 13, color: "var(--muted)" }}>
      <i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: ink, marginRight: 7 }} />{label}
      <select value={value} onChange={(e) => set(Number(e.target.value))} style={{ display: "block", width: "100%", marginTop: 5, padding: "8px 10px", borderRadius: 10, border: "1.5px solid var(--border-strong)", background: "var(--surface)", color: "var(--ink)", fontSize: 14.5 }}>
        {EVENTS.map((e, i) => <option key={e.name} value={i}>{e.name}</option>)}
      </select>
    </label>
  );
}
