"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// A page cut into pieces that overlap, and how often the right page of this site is found for a quiz question
// (scripts/llm_nets.py, part "find").

export const F = facts.find as unknown as { pages: number; questions: number } & Record<string, { pieces: number; words: number[]; meaning: number[]; both: number[] }>;
export const SIZES = ["40", "120", "360", "whole page"];
const TEXT = "The office opens at eight. On Fridays it closes at noon, because the caretaker locks the building early. Parking is free for visitors, but only behind the house. The key for the bicycle shed hangs next to the coffee machine. Please bring it back the same day. If the lift gets stuck, call the caretaker. His number is on the red board. In winter the front steps are often icy, so use the side door. Deliveries go to the ground floor, never to the yard. Dogs are welcome, as long as they get along with the caretaker's cat.".split(" ");
const INK = ["var(--mark-regression)", "var(--mark-data)", "var(--mark-trees)", "var(--mark-neural)", "var(--mark-space)"];
export function pieces(n: number, size: number, over: number) { const step = Math.max(1, size - over), out: [number, number][] = []; for (let a = 0; a < n; a += step) { out.push([a, Math.min(n, a + size)]); if (a + size >= n) break; } return out; }

export function CutPiecesLab() {
  const [size, setSize] = useState(24);
  const [over, setOver] = useState(0);
  const [k, setK] = useState("120");
  const P = pieces(TEXT.length, size, Math.min(over, size - 4)), want = [TEXT.indexOf("lift"), TEXT.indexOf("number")], whole = P.findIndex(([a, b]) => a <= want[0] - 2 && b >= want[1] + 5), f = F[k];
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="words in each piece" show={size} value={size} min={8} max={60} step={4} onChange={setSize} /><Slider label="words that two pieces share" show={Math.min(over, size - 4)} value={over} min={0} max={24} step={2} onChange={setOver} /></div>
      <div style={{ lineHeight: 2.05, fontSize: 15, margin: "14px 0", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 13, padding: "13px 16px" }}>
        {TEXT.map((w, i) => { const inn = P.map(([a, b], j) => (i >= a && i < b ? j : -1)).filter((j) => j >= 0), hot = i >= want[0] - 2 && i <= want[1] + 5; return <span key={i} style={{ padding: "2px 3px", borderBottom: `3px solid ${INK[inn[0] % 5]}`, background: inn.length > 1 ? "color-mix(in srgb, var(--lab) 20%, transparent)" : undefined, fontWeight: hot ? 700 : 400 }}>{w} </span>; })}
      </div>
      <div style={row}><Tile label="pieces" value={P.length} /><Tile label="“Whom do I call if the lift gets stuck?”" value={whole >= 0 ? "fits" : "torn apart"} color={whole >= 0 ? "var(--good)" : "var(--bad)"} note={whole >= 0 ? `all of it is in piece ${whole + 1}` : "no piece has the whole answer (bold)"} /></div>
      <div style={{ borderTop: "1px solid var(--border)", margin: "17px 0 13px" }} />
      <div style={{ fontSize: 14.5, marginBottom: 8 }}>Measured on {F.pages} pages of this site, with {F.questions} of its quiz questions:</div>
      <Choose label="size of the pieces" value={k} options={SIZES.map((s) => [s, s === "whole page" ? s : `${s} words`] as const)} onChange={setK} />
      <div style={{ display: "grid", gap: 7, margin: "12px 0" }}>{([["words", "same words"], ["meaning", "same meaning (vectors)"], ["both", "both together"]] as const).map(([q, n]) => <div key={q} style={{ display: "grid", gridTemplateColumns: "minmax(0, 11em) 1fr 3.2em", gap: 10, alignItems: "center", fontSize: 13.5 }}><span style={{ textAlign: "right" }}>{n}</span><span style={{ position: "relative", height: 20, borderRadius: 7, background: "var(--surface-2)", overflow: "hidden" }}><span style={{ position: "absolute", inset: 0, width: pct(f[q][1], 1), background: "var(--lab)", opacity: 0.35, transition: "width var(--t-3) var(--glide)" }} /><span style={{ position: "absolute", inset: 0, width: pct(f[q][0], 1), background: "var(--lab)", borderRadius: 7, transition: "width var(--t-3) var(--glide)" }} /></span><b>{pct(f[q][0])}</b></div>)}</div>
      <div style={{ fontSize: 13, color: "var(--muted)" }}>Dark: the right page comes first. Pale: it’s among the first five.</div>
      <div role="status" style={say}>{whole < 0 ? "The question is in one piece, the answer in the next. Larger pieces help, or an overlap." : size >= 48 ? "Large pieces keep everything together, but each one is about many things at once." : "This cut keeps the sentence and its answer together."}</div>
    </LabBox>
  );
}
