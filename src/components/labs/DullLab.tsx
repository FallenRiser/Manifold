"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// The same beginning, carried on by the same model under six settings. Numbers: eight beginnings, 140 words each
// (scripts/llm_cases.py, part "dull"). Four words that came before in the same order are marked.

export const D = facts.dull as unknown as Record<string, { repeats: number; "different words": number; bits: number; examples: string[] }>;
const START = ["Last night I had a strange dream.", "The weather in the mountains"];
export function marks(text: string) {
  const parts = text.split(/(\s+)/), w = parts.map((t) => t.toLowerCase().replace(/[^a-z']/g, "")), at = w.map((t, i) => (t ? i : -1)).filter((i) => i >= 0), seen = new Set<string>(), hot = new Set<number>();
  for (let k = 0; k + 3 < at.length; k++) { const g = at.slice(k, k + 4).map((i) => w[i]).join(" "); if (seen.has(g)) at.slice(k, k + 4).forEach((i) => hot.add(i)); seen.add(g); }
  return parts.map((t, i) => [t, hot.has(i)] as const);
}

export function DullLab() {
  const [k, setK] = useState("always the likeliest");
  const [e, setE] = useState(0);
  const d = D[k];
  return (
    <LabBox>
      <Choose label="setting" value={k} options={Object.keys(D).map((q) => [q, q] as const)} onChange={setK} />
      <div style={{ marginTop: 9 }}><Choose label="beginning" value={String(e)} options={START.map((s, i) => [String(i), s + " …"] as const)} onChange={(v) => setE(+v)} /></div>
      <div key={k + e} style={{ animation: "rise-small var(--t-3) var(--glide)", fontSize: 15.5, lineHeight: 1.75, background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 13, padding: "14px 17px", margin: "14px 0", minHeight: 170, overflowWrap: "anywhere" }}>
        <b>{START[e]}</b>{marks(d.examples[e]).map(([t, hot], i) => <span key={i} style={hot ? { background: "color-mix(in srgb, var(--bad) 24%, transparent)", borderRadius: 3 } : undefined}>{t}</span>)} …
      </div>
      <div style={row}>
        <Tile label="four words that came before" value={pct(d.repeats)} color={d.repeats > 0.1 ? "var(--bad)" : "var(--good)"} note="over eight texts" />
        <Tile label="different words" value={pct(d["different words"])} note="of all words" />
        <Tile label="surprise for each word" value={`${d.bits.toFixed(1)} bits`} note="how unlikely its choices were" />
      </div>
      <div role="status" style={say}>{d.repeats > 0.1 ? "Each word was the safest choice. Together, they go round in circles." : k.endsWith("2") || k.endsWith("1.5") ? "No repetition at all, and not much sense either." : "It says something, and it moves on."}</div>
    </LabBox>
  );
}
