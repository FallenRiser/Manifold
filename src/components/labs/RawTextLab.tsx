"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// What 18,846 forum messages consist of before anybody cleans them (scripts/llm_nets.py, part "raw").

const R = facts.raw as unknown as Record<string, number>;
export const PARTS: [string, string, string, string][] = [
  ["own words", "what people wrote themselves", "var(--good)", "i think the second one is better, because the lens is brighter."],
  ["quoted from others", "copied from earlier messages", "var(--mark-data)", "> > i think the second one is better, because the lens"],
  ["headers", "sender, subject, path", "var(--mark-regression)", "Nntp-Posting-Host: …  Organization: …  Lines: 14"],
  ["signatures", "greetings and sayings under each message", "var(--mark-trees)", "-- \n  Opinions are mine, not my employer's. :-)"],
  ["encoded files", "pictures and programs as letters", "var(--mark-neural)", "M9V%N9&5R(&5T('5L;&%M8V\\E<&%T(&YO;B!P<F]I9&5N="],
];

export function RawTextLab() {
  const [out, setOut] = useState<string[]>([]);
  const left = PARTS.filter(([k]) => !out.includes(k)).reduce((s, [k]) => s + R[k], 0), own = out.includes("own words") ? 0 : R["own words"];
  return (
    <LabBox>
      <div role="img" aria-label="Shares of the raw text" style={{ display: "flex", height: 46, borderRadius: 11, overflow: "hidden", gap: 2 }}>{PARTS.map(([k, , ink]) => <div key={k} style={{ width: `${out.includes(k) ? 0 : (R[k] * 100).toFixed(1)}%`, background: ink, transition: "width var(--t-3) var(--glide)" }} />)}<div style={{ flex: 1, background: "var(--surface-2)" }} /></div>
      <div style={{ display: "grid", gap: 6, marginTop: 13 }}>
        {PARTS.map(([k, text, ink, ex]) => { const gone = out.includes(k); return (
          <button key={k} onClick={() => setOut(gone ? out.filter((q) => q !== k) : [...out, k])} aria-pressed={!gone} style={{ display: "grid", gridTemplateColumns: "14px minmax(0, 1fr) auto", gap: 11, alignItems: "center", textAlign: "left", border: "1px solid var(--border)", borderRadius: 11, padding: "8px 12px", background: gone ? "transparent" : "var(--surface-2)", color: "var(--ink)", cursor: "pointer", opacity: gone ? 0.5 : 1, transition: "opacity var(--t-2)" }}>
            <span aria-hidden style={{ width: 14, height: 14, borderRadius: 4, border: `2px solid ${ink}`, background: gone ? "transparent" : ink }} />
            <span style={{ minWidth: 0 }}><b style={{ fontSize: 14.5 }}>{k}</b> <span style={{ fontSize: 13.5, color: "var(--muted)" }}>{text}</span><span style={{ display: "block", font: "12px/1.5 var(--font-mono), monospace", color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ex}</span></span>
            <b style={{ fontVariantNumeric: "tabular-nums" }}>{pct(R[k])}</b>
          </button>); })}
      </div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="text that’s left" value={pct(left)} /><Tile label="of it, people’s own words" value={left ? pct(own / left) : "–"} color={own / left > 0.95 ? "var(--good)" : undefined} /><Tile label="lines that came before" value={pct(R["lines that came before"])} note="word for word, in the raw text" /></div>
      <div role="status" style={say}>{out.length === 0 ? "Untouched. A model trained on this learns to write headers, greetings and other people’s sentences." : out.includes("own words") ? "Now you’ve thrown out the part that mattered." : left - own < 0.01 ? "Clean. And more than a third of the letters are gone. That’s normal: with text from the web, it’s often far more." : "Better. What else doesn’t belong?"}</div>
    </LabBox>
  );
}
