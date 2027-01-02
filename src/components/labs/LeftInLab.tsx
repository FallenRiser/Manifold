"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/graphFacts.json";

// "Which posts answer each other?" The answers that are asked for were left in the graph, or taken out. What's reported, and what's
// left in real use? (scripts/graph_cases.py, part "leak", three starts)

type L = Record<string, { "as reported": number; "in real use": number }>;
export const LEAK = (facts as unknown as { leak: L }).leak;
const NAMES = [["left in", "left in the graph"], ["taken out", "taken out"], ["words only", "no graph at all, only words"]] as const;

export function LeftInLab() {
  const [k, setK] = useState<string>("left in");
  const q = LEAK[k], bar = (name: string, v: number, ink: string) => <div style={{ margin: "12px 0" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 4 }}><span>{name}</span><b>{v.toFixed(2)}</b></div><div style={{ height: 26, borderRadius: 8, background: "var(--surface-2)", position: "relative" }}><span style={{ display: "block", height: "100%", width: pct(Math.max(0, (v - 0.5) * 2), 1), background: ink, borderRadius: 8, transition: "width var(--t-3) var(--glide)" }} /></div></div>;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="the links that are asked for were" value={k} options={NAMES} onChange={setK} />
      {bar("in the report", q["as reported"], "var(--mark-neural)")}
      {bar("in real use, where nobody has drawn them in yet", q["in real use"], "var(--lab)")}
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 11 }}>AUC: how often a true pair gets a higher score than a false one. 0.50 (left end) is guessing, 1.00 perfect.</div>
      <div style={row}><Tile label="promised too much by" value={(q["as reported"] - q["in real use"]).toFixed(2)} color={q["as reported"] - q["in real use"] > 0.03 ? "var(--bad)" : "var(--good)"} /></div>
      <div role="status" style={say}>{k === "left in" ? "If the link is in the graph, both ends have already told each other everything. The network only needs to notice that." : k === "taken out" ? "The link in question is hidden, in training and in the test. What’s reported is what you get." : "For comparison: the same network without any graph can’t cheat, and can’t profit from the links either."}</div>
    </LabBox>
  );
}
