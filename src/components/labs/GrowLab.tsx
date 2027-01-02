"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, num } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// The same small model at five moments of its training: a sample of what it writes (scripts/llm_nets.py, part "grow").

export const S = facts.grow as unknown as { weights: number; stages: { steps: number; bits: number; text: string }[] };
const SAY = ["Pure dice. All 34 signs are about equally likely.", "It has found out which letters are frequent, and that there are spaces.", "Word-like lengths, first short words, letters that often stand together.", "Most of it is now real words, and some neighbours fit.", "Whole phrases that a person could have written. But no thought that lasts longer than a line."];

export function GrowLab() {
  const [k, setK] = useState(0);
  const s = S.stages[k], known = s.text.split(/\s+/).filter((w) => /^[a-z']+$/.test(w));
  return (
    <LabBox>
      <Slider label="steps of training" show={num(s.steps)} value={k} min={0} max={S.stages.length - 1} step={1} onChange={setK} />
      <div style={{ font: "14px/1.75 var(--font-mono), monospace", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 13, padding: "14px 16px", margin: "14px 0", minHeight: 190, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}><span style={{ color: "var(--muted)" }}>i think that </span>{s.text.slice(13)}</div>
      <div style={{ position: "relative", height: 12, borderRadius: 6, background: "var(--surface-2)", marginBottom: 12 }}><div style={{ position: "absolute", inset: 0, width: `${((1 - s.bits / 5.2) * 100).toFixed(1)}%`, borderRadius: 6, background: "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></div>
      <div style={row}><Tile label="bits for each letter" value={s.bits.toFixed(2)} note="on new posts, less is better" /><Tile label="as if it guessed among" value={(2 ** s.bits).toFixed(1)} note="equally likely signs" /><Tile label="made of letters only" value={known.length} note={`of ${s.text.split(/\s+/).length} pieces`} /></div>
      <div role="status" style={say}>{SAY[k]}</div>
    </LabBox>
  );
}
