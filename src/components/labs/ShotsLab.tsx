"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// Two invented words, and a prompt with more and more examples. Real model, 60 new words for each number of examples
// (scripts/llm_cases.py, part "shots").

export const S = facts.shots as unknown as Record<string, { right: number; "says one of the two": number }>;
export const NS = [0, 1, 2, 4, 8, 16];
const ROWS: [string, string][] = [["horse", "glorp"], ["hammer", "blick"], ["kettle", "blick"], ["owl", "glorp"], ["spider", "glorp"], ["broom", "blick"], ["needle", "blick"], ["whale", "glorp"], ["saw", "blick"], ["goat", "glorp"], ["mole", "glorp"], ["lamp", "blick"], ["seal", "glorp"], ["key", "blick"], ["drill", "blick"], ["hen", "glorp"]];

export function ShotsLab() {
  const [i, setI] = useState(2);
  const n = NS[i], s = S[n];
  return (
    <LabBox>
      <Slider label="examples in the prompt" show={n} value={i} min={0} max={NS.length - 1} step={1} onChange={setI} />
      <div style={{ font: "13.5px/1.7 var(--font-mono), monospace", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 13, padding: "13px 16px", margin: "13px 0" }}>
        <div>Each word belongs to one of two groups, glorp or blick.</div>
        <div style={{ columns: "9.5em 4", columnGap: 14, margin: "7px 0" }}>{ROWS.slice(0, n).map(([w, g]) => <div key={w}>{w}: <b style={{ color: g === "glorp" ? "var(--mark-data)" : "var(--mark-regression)" }}>{g}</b></div>)}</div>
        <div>rabbit: <span style={{ background: "var(--lab)", color: "var(--on-accent, #fff)", borderRadius: 5, padding: "0 9px" }}>?</span></div>
      </div>
      <div role="img" aria-label="Share right by number of examples" style={{ display: "flex", gap: 7, alignItems: "flex-end", height: 130, position: "relative", margin: "18px 0 6px" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: "50%", borderTop: "2px dashed var(--border-strong)" }} />
        {NS.map((q, k) => <button key={q} onClick={() => setI(k)} aria-label={`${q} examples: ${pct(S[q].right)}`} style={{ flex: 1, height: pct(S[q].right, 1), border: 0, borderRadius: "8px 8px 0 0", background: "var(--lab)", opacity: k === i ? 1 : 0.35, cursor: "pointer", transition: "opacity var(--t-2)" }} />)}
      </div>
      <div style={{ display: "flex", gap: 7, fontSize: 13, color: "var(--muted)" }}>{NS.map((q) => <span key={q} style={{ flex: 1, textAlign: "center" }}>{q}</span>)}</div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="new words put right" value={pct(s.right)} color={s.right > 0.7 ? "var(--good)" : undefined} note="guessing gives 50%, the dashed line" /><Tile label="answers with one of the two words" value={pct(s["says one of the two"])} /></div>
      <div role="status" style={say}>{n === 0 ? "Without an example, it doesn’t even answer in the right form. How could it?" : n < 16 ? "It has understood the form: a word, a colon, one of the two names. It hasn’t understood the rule yet." : "Now it has got the rule: animals and tools. Not one weight has changed for that."}</div>
    </LabBox>
  );
}
