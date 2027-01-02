"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// The test text was in the training text 0, 1, 5 or 20 times (scripts/llm_nets.py, part "heart"). Which number would you print?

type Two = { "the test it has seen": number; "a fresh one": number };
export const H = facts.heart as unknown as { times: number[]; "got out": number[]; seen: Record<string, Two> };
const KS = ["0", "1", "5", "20"];

export function SeenTestLab() {
  const [i, setI] = useState(0);
  const s = H.seen[KS[i]], a = s["the test it has seen"], b = s["a fresh one"], top = Math.max(...KS.flatMap((k) => Object.values(H.seen[k])));
  return (
    <LabBox>
      <Slider label="how often the test was in the training text" show={KS[i] === "0" ? "never" : `${KS[i]} time${KS[i] === "1" ? "" : "s"}`} value={i} min={0} max={3} step={1} onChange={setI} />
      <div style={{ display: "grid", gap: 14, margin: "18px 0" }}>
        {([["the published test", a, "var(--mark-data)"], ["a fresh test of the same kind", b, "var(--lab)"]] as const).map(([n, v, ink]) => <div key={n}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 15 }}><span>{n}</span><b>{v.toFixed(2)} bits</b></div><div style={{ height: 30, borderRadius: 9, background: "var(--surface-2)", marginTop: 4 }}><div style={{ height: "100%", width: `${((v / top) * 100).toFixed(1)}%`, borderRadius: 9, background: ink, transition: "width var(--t-3) var(--glide)" }} /></div></div>)}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>What each letter costs. Less is better.</div>
      <div style={row}><Tile label="the published number looks better by" value={`${Math.max(0, ((b - a) / b) * 100).toFixed(0)}%`} color={b - a > 0.05 ? "var(--bad)" : undefined} /><Tile label="really better than without it?" value={H.seen["0"]["a fresh one"] - b > 0.02 ? "a little" : b - H.seen["0"]["a fresh one"] > 0.02 ? "no, worse" : "no"} /></div>
      <div role="status" style={say}>{i === 0 ? "Two honest tests. They differ only as much as two samples of text always do." : b - a > 0.3 ? "On paper, that’s a breakthrough. On a fresh test, nothing has happened." : "Seen once, in a million letters. It hardly shows, and that’s why nobody notices."}</div>
    </LabBox>
  );
}
