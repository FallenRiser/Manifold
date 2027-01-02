"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, r2 } from "@/components/labKit";

// A faster card speeds up only what runs on it. The rest of each step stays as slow as it was (Amdahl's law).

export const total = (part: number, times: number) => 1 / (1 - part + part / times);
const PARTS = [["load and unpack the pictures", "var(--mark-regression)"], ["the network", "var(--lab)"]] as const;

export function WaitingCardLab() {
  const [p, setP] = useState(70);
  const [x, setX] = useState(20);
  const [w, setW] = useState(1);
  const load = 100 - p, a = [load, p], b = [Math.max(load / w, 0), p / x];
  const gone = w > 1 ? Math.max(b[0], b[1]) : b[0] + b[1];                // with helpers, loading runs beside the network
  const fast = 100 / gone;
  const bar = (v: number[], beside: boolean) => (
    <div style={{ display: "grid", gap: beside ? 3 : 0, gridAutoFlow: beside ? "row" : "column", gridTemplateColumns: beside ? undefined : `${r2(v[0])}fr ${r2(v[1])}fr`, width: `${r2(beside ? 100 : v[0] + v[1])}%`, height: 36 }}>
      {v.map((q, i) => <div key={i} style={{ width: beside ? `${r2(Math.max(q, 0.6))}%` : undefined, minWidth: 3, background: PARTS[i][1], borderRadius: 6, transition: "width var(--t-2) var(--glide)" }} />)}
    </div>
  );
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="share of the time spent in the network" show={`${p}%`} value={p} min={10} max={99} step={1} onChange={setP} />
        <Slider label="the card does that part faster by" show={`${x} times`} value={x} min={1} max={100} step={1} onChange={setX} />
        <Slider label="helpers that load pictures (num_workers)" show={w === 1 ? "none" : w} value={w} min={1} max={8} step={1} onChange={setW} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "3px 16px", fontSize: 13, color: "var(--muted)", margin: "14px 0 8px" }}>{PARTS.map(([n, i]) => <span key={n}><span aria-hidden style={{ display: "inline-block", width: 11, height: 11, borderRadius: 3, background: i, marginRight: 6 }} />{n}</span>)}</div>
      <div style={{ fontSize: 13.5, marginBottom: 3 }}>one step without a card</div>{bar(a, false)}
      <div style={{ fontSize: 13.5, margin: "11px 0 3px" }}>with it{w > 1 ? ", loading beside it" : ""}</div>{bar(b, w > 1)}
      <div style={{ ...row, marginTop: 14 }}>
        <Tile label="the whole step gets faster by" value={`${fast.toFixed(1)} times`} color="var(--lab)" />
        <Tile label="an endlessly fast card would give" value={w > 1 ? `${(100 / b[0]).toFixed(1)} times` : `${(100 / load).toFixed(1)} times`} note="that’s the ceiling" />
        <Tile label="the card waits" value={`${Math.round((1 - b[1] / gone) * 100)}%`} note="of the time" color={1 - b[1] / gone > 0.5 ? "var(--bad)" : undefined} />
      </div>
      <div role="status" style={say}>{1 - b[1] / gone > 0.6 ? "You’ve paid for a card that mostly waits for pictures. A faster one wouldn’t help at all. More helpers would." : w > 1 && b[1] >= b[0] ? "Now the card is the busy one, and the loading keeps up. That’s how it should be." : "The two parts are fairly balanced."}</div>
    </LabBox>
  );
}
