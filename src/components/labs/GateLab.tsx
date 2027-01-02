"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";

// One memory cell and two valves at each step: keep the old value or drop it, write the new number or not. Four goals.

const XS = [3, 7, 2, 9, 4, 1, 8, 5];
export const GOALS = { nine: ["end with the 9", 9], sum: ["the sum of all eight", 39], last: ["the last number", 5], two: ["the 7 and the 8 together", 15] } as const;
type Goal = keyof typeof GOALS;
export function carry(keep: boolean[], write: boolean[]) { let c = 0; return XS.map((x, i) => (c = (keep[i] ? c : 0) + (write[i] ? x : 0))); }

export function GateLab() {
  const [goal, setGoal] = useState<Goal>("nine");
  const [keep, setKeep] = useState(XS.map(() => true));
  const [write, setWrite] = useState(XS.map(() => true));
  const c = carry(keep, write), end = c[7], want = GOALS[goal][1], ok = end === want, open = [...keep.slice(1), ...write].filter(Boolean).length;
  const valve = (on: boolean, label: string, flip: () => void, ink: string) => (
    <button aria-pressed={on} aria-label={label} onClick={flip} style={{ width: "100%", height: 34, borderRadius: 8, border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 650, color: "var(--ink)", background: on ? `color-mix(in srgb, ${ink} 42%, var(--surface))` : "var(--surface-2)", boxShadow: `inset 0 0 0 1.5px ${on ? ink : "var(--border-strong)"}`, transition: "background var(--t-1) var(--glide)" }}>{on ? "open" : "shut"}</button>
  );
  const head: React.CSSProperties = { fontSize: 13, color: "var(--muted)", alignSelf: "center", lineHeight: 1.25 };
  return (
    <LabBox>
      <Choose label="your goal" value={goal} options={(Object.keys(GOALS) as Goal[]).map((k) => [k, GOALS[k][0]] as const)} onChange={setGoal} />
      <div style={{ overflowX: "auto", margin: "14px 0 12px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "56px repeat(8, minmax(50px, 1fr))", gap: 6, minWidth: 500 }}>
          <span style={head}>comes in</span>{XS.map((x, i) => <span key={i} style={{ textAlign: "center", fontSize: 18, fontWeight: 700, color: "var(--ink)" }}>{x}</span>)}
          <span style={head}>keep the old</span>{XS.map((_, i) => <span key={i}>{valve(keep[i], `step ${i + 1}: keep the old value`, () => setKeep(keep.map((v, j) => (j === i ? !v : v))), "var(--mark-neural)")}</span>)}
          <span style={head}>write the new</span>{XS.map((_, i) => <span key={i}>{valve(write[i], `step ${i + 1}: write the new number`, () => setWrite(write.map((v, j) => (j === i ? !v : v))), "var(--lab)")}</span>)}
          <span style={head}>memory</span>{c.map((v, i) => <span key={i} style={{ textAlign: "center", fontSize: 18, padding: "7px 0", borderRadius: 9, color: "var(--ink)", fontVariantNumeric: "tabular-nums", background: "var(--surface-2)", boxShadow: i === 7 ? `inset 0 0 0 2px ${ok ? "var(--good)" : "var(--border-strong)"}` : undefined }}>{v}</span>)}
        </div>
      </div>
      <div className="picks">
        <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => { setKeep(XS.map(() => true)); setWrite(XS.map(() => true)); }}>open everything</button>
        <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => { setKeep(XS.map(() => true)); setWrite(XS.map(() => false)); }}>keep, but write nothing</button>
      </div>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="in memory at the end" value={end} color={ok ? "var(--good)" : undefined} />
        <Tile label="you want" value={want} />
        <Tile label="valves open" value={`${open} of 15`} note="the very first keep has nothing to keep" />
      </div>
      <div role="status" style={say}>{ok ? "That’s it. What’s in the memory passes through every step unchanged, as long as keep is open and write is shut." : end > want ? "Too much got in. Either write less, or drop the old value at the right moment." : "Something is missing. Look at the step where it got lost."}</div>
    </LabBox>
  );
}
