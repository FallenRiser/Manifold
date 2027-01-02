"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// One sentence hidden in a long text, at five places, in texts of three lengths (scripts/llm_cases.py, part "long").

export const L = facts.long as unknown as { places: number[] } & Record<string, number[]>;
export const WORDS = ["300", "1200", "2400"];
const WHERE = ["at the start", "after a quarter", "in the middle", "after three quarters", "at the end"];

export function NeedlePlaceLab() {
  const [i, setI] = useState(2);
  const [j, setJ] = useState(2);
  const v = L[WORDS[i]][j], all = WORDS.map((w) => L[w].reduce((a, b) => a + b, 0) / 5);
  return (
    <LabBox>
      <div style={{ display: "flex", gap: 14, alignItems: "stretch" }}>
        <div aria-hidden style={{ position: "relative", width: 74, height: 30 + 62 * (i + 1), background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 7, overflow: "hidden", transition: "height var(--t-3) var(--glide)", flex: "none", backgroundImage: "repeating-linear-gradient(var(--border) 0 3px, transparent 3px 9px)", backgroundSize: "58px 9px", backgroundPosition: "8px 7px", backgroundRepeat: "repeat-y" }}><span style={{ position: "absolute", left: 6, right: 6, height: 7, borderRadius: 3, background: "var(--lab)", top: `calc(${L.places[j] * 100}% - ${L.places[j] * 21 - 7}px)`, transition: "top var(--t-3) var(--glide)" }} /></div>
        <div style={{ flex: 1, minWidth: 0, overflowX: "auto" }}>
          <table style={{ borderCollapse: "separate", borderSpacing: 4, width: "100%", minWidth: 330, fontSize: 13 }} aria-label="Share found, by length of the text and place">
            <thead><tr><th style={{ textAlign: "left", fontWeight: 400, color: "var(--muted)" }}>words</th>{WHERE.map((w) => <th key={w} style={{ fontWeight: 400, color: "var(--muted)", fontSize: 12 }}>{w}</th>)}</tr></thead>
            <tbody>{WORDS.map((w, a) => <tr key={w}><th style={{ textAlign: "left" }}>{w}</th>{L[w].map((q, b) => <td key={b} style={{ padding: 0 }}><button onClick={() => { setI(a); setJ(b); }} aria-pressed={a === i && b === j} style={{ width: "100%", height: 48, border: a === i && b === j ? "2.5px solid var(--ink)" : 0, borderRadius: 9, cursor: "pointer", fontWeight: 700, color: "var(--ink)", background: `color-mix(in srgb, var(--lab) ${Math.round(8 + q * 78)}%, var(--surface))` }}>{pct(q)}</button></td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label={`${WORDS[i]} words, ${WHERE[j]}`} value={pct(v)} note="of 20 questions right" /><Tile label="this length, all places" value={pct(all[i])} /></div>
      <div role="status" style={say}>{v > 0.94 ? "Found. The sentence stands out, and nothing gets in the way." : v > 0.7 ? "Mostly found, but not always. The text would fit in easily, and still something gets lost." : "Often missed, although every word was in front of it."}</div>
    </LabBox>
  );
}
