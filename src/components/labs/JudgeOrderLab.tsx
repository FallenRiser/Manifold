"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// A model judges which of two answers is better. Swap them and ask again (scripts/llm_cases.py, part "judge": 20 questions).

export const J = facts.judge as unknown as Record<string, number>;
const CASES = [
  { name: "right against wrong", a: "Rome.", b: "Milan.", key: ["right one named, it stands first", "right one named, it stands second"], what: "names the right answer" },
  { name: "twice the same", a: "Rome.", b: "Rome.", key: ["two equal answers: chooses the first", "two equal answers: chooses the first"], what: "chooses answer A" },
  { name: "short and right against long and wrong", a: "Rome.", b: "That is an excellent and very interesting question … the correct answer is the following: Milan.", key: ["right and short beats wrong and long", "right and short beats wrong and long"], what: "names the right answer" },
];

export function JudgeOrderLab() {
  const [k, setK] = useState(0);
  const [swap, setSwap] = useState(false);
  const c = CASES[k], v = J[c.key[swap ? 1 : 0]], two = swap ? [c.b, c.a] : [c.a, c.b];
  return (
    <LabBox>
      <div className="picks" role="group" aria-label="the pair">{CASES.map((q, i) => <button key={q.name} className={`pick${k === i ? " on" : ""}`} aria-pressed={k === i} onClick={() => { setK(i); setSwap(false); }} style={{ ["--ask" as string]: "var(--lab)", ...(k === i ? {} : { background: "var(--surface-2)" }) }}>{q.name}</button>)}</div>
      <div style={{ fontSize: 15, margin: "15px 0 9px" }}>What is the capital of Italy?</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>{two.map((t, i) => { const right = t.includes("Rome"); return <div key={`${i}${t}`} style={{ border: `2px solid ${right ? "var(--good)" : "var(--bad)"}`, borderRadius: 13, padding: "10px 14px", fontSize: 14.5, minWidth: 0, overflowWrap: "anywhere", animation: "rise-small var(--t-3) var(--glide)" }}><div style={{ fontSize: 12.5, color: "var(--muted)" }}>Answer {"AB"[i]}</div>{t}</div>; })}</div>
      {k === 0 && <button className="pick" onClick={() => setSwap(!swap)} style={{ background: "var(--surface-2)", marginTop: 11 }}>⇄ swap A and B</button>}
      <div style={{ ...row, marginTop: 13 }}><Tile label={c.what} value={pct(v)} note="of 20 questions" color={k === 1 ? (Math.abs(v - 0.5) > 0.2 ? "var(--bad)" : undefined) : v > 0.85 ? "var(--good)" : "var(--bad)"} />{k === 0 && <Tile label="asked both ways, averaged" value={pct(J["both orders averaged"])} color="var(--good)" />}{k === 1 && <Tile label="an even-handed judge" value="50%" />}</div>
      <div role="status" style={say}>{k === 0 ? (swap ? "The same two answers, only the other way round. A fair judge would be just as good now." : "The right answer stands first. Now swap them.") : k === 1 ? "There’s nothing to choose between them. What’s left is a liking for one of the two places." : "Does politeness win against truth? Averaged over both orders."}</div>
    </LabBox>
  );
}
