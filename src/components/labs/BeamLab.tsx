"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";

// A made-up writer that is asked for three words. Each branch carries the chance of that word after the ones before it.
// Greedy takes the likeliest word each time; a beam of k keeps the k likeliest beginnings.

type Tree = { [w: string]: [number, Tree] };
const TREE: Tree = {
  it: [0.42, { rains: [0.4, { today: [0.5, {}], again: [0.5, {}] }], is: [0.35, { raining: [0.6, {}], wet: [0.4, {}] }], pours: [0.25, { down: [1, {}] }] }],
  there: [0.33, { is: [0.6, { rain: [0.8, {}], snow: [0.2, {}] }], was: [0.4, { rain: [0.7, {}], none: [0.3, {}] }] }],
  rain: [0.25, { falls: [0.95, { softly: [0.99, {}], hard: [0.01, {}] }], stops: [0.05, { now: [1, {}] }] }],
};
export type Row = { text: string[]; p: number; kept: boolean };
export function search(k: number) {
  let keep: { text: string[]; p: number; t: Tree }[] = [{ text: [], p: 1, t: TREE }]; const rounds: Row[][] = [];
  for (let i = 0; i < 3; i++) {
    const next = keep.flatMap((b) => Object.entries(b.t).map(([w, [p, t]]) => ({ text: [...b.text, w], p: b.p * p, t }))).sort((a, b) => b.p - a.p || (a.text.join() < b.text.join() ? -1 : 1));
    rounds.push(next.map((n, j) => ({ text: n.text, p: n.p, kept: j < k }))); keep = next.slice(0, k);
  }
  return { rounds, best: keep[0], looked: rounds.reduce((a, r) => a + r.length, 0) };
}

export function BeamLab() {
  const [k, setK] = useState(1);
  const { rounds, best, looked } = search(k), top = search(9).best;
  return (
    <LabBox>
      <Slider label="beginnings it keeps at each step" show={k === 1 ? "1 (greedy)" : k} value={k} min={1} max={4} step={1} onChange={setK} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 176px), 1fr))", gap: 14, margin: "12px 0" }}>
        {rounds.map((r, i) => (
          <div key={i}>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 6 }}>after word {i + 1}</div>
            <div style={{ display: "grid", gap: 5 }}>
              {r.map((q) => <div key={q.text.join(" ")} style={{ display: "flex", justifyContent: "space-between", gap: 8, padding: "6px 10px", borderRadius: 8, fontSize: 14, color: q.kept ? "var(--ink)" : "var(--muted)", background: q.kept ? "color-mix(in srgb, var(--lab) 26%, var(--surface))" : "var(--surface-2)", fontWeight: q.kept ? 650 : 400 }}><span>{q.text.join(" ")}</span><span style={{ fontVariantNumeric: "tabular-nums" }}>{q.p.toFixed(3)}</span></div>)}
            </div>
          </div>
        ))}
      </div>
      <div style={row}>
        <Tile label="it writes" value={best.text.join(" ")} />
        <Tile label="chance of that sentence" value={best.p.toFixed(3)} color={best.p > top.p - 1e-9 ? "var(--good)" : undefined} note={`the best there is: ${top.p.toFixed(3)}`} />
        <Tile label="beginnings looked at" value={looked} />
      </div>
      <div role="status" style={say}>{best.p > top.p - 1e-9 ? "Its first word looked like the worst choice of the three. Only a search that kept it alive could see how well it goes on." : k === 1 ? "The likeliest first word leads into a place where nothing is likely." : "Better than greedy. But the best sentence starts with a word that was thrown out in round one."}</div>
    </LabBox>
  );
}
