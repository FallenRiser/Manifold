"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/llmFacts.json";

// A digit that's hard to read, and what the teacher thinks of it. The label says one thing, the odds say ten.
// (scripts/llm_nets.py, part "student")

export const S = facts.student as unknown as Record<string, { right: number; weights: number; spread?: number }> & { "one picture": { true: number; odds: number[]; pixels: number[] } };
const P = S["one picture"];
export const warm = (T: number) => { const z = P.odds.map((v) => Math.log(v + 4e-4) / T), m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b); return e.map((v) => v / s); };

export function TeacherOddsLab() {
  const [T, setT] = useState(1);
  const p = warm(T), g = Array.from({ length: 8 }, (_, i) => P.pixels.slice(i * 8, i * 8 + 8).map((v) => v / 16));
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 24, alignItems: "center" }}>
        <figure style={{ margin: 0, width: 150, flex: "none" }}><Photo grid={g} max={1} label={`A digit that is hard to read: a ${P.true}`} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>What is this?</figcaption></figure>
        <div style={{ flex: "1 1 260px", display: "grid", gap: 4 }}>{p.map((v, d) => <div key={d} style={{ display: "grid", gridTemplateColumns: "1.2em 1fr 3.2em", gap: 9, alignItems: "center", fontSize: 13.5 }}><b style={{ color: d === P.true ? "var(--good)" : undefined }}>{d}</b><span style={{ height: 14, borderRadius: 5, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", width: pct(v, 1), minWidth: 1, borderRadius: 5, background: d === P.true ? "var(--good)" : "var(--lab)", transition: "width var(--t-2) var(--glide)" }} /></span><span style={{ fontVariantNumeric: "tabular-nums", color: "var(--muted)" }}>{pct(v)}</span></div>)}</div>
      </div>
      <div style={{ marginTop: 14 }}><Slider label="temperature" show={T.toFixed(1)} value={T} min={0.5} max={6} step={0.5} onChange={setT} /></div>
      <div style={{ ...row, marginTop: 11 }}><Tile label="the label says" value={P.true} color="var(--good)" note="and nothing else" /><Tile label="the teacher’s first choice" value={p.indexOf(Math.max(...p))} color={p.indexOf(Math.max(...p)) === P.true ? "var(--good)" : "var(--bad)"} /><Tile label="chances for the other nine" value={pct(1 - Math.max(...p))} note="together" /></div>
      <div role="status" style={say}>{T < 1 ? "Cooler: the first choice takes nearly everything, and the odds say hardly more than a label." : T === 1 ? "The teacher’s own odds. They say which digits this picture could be mistaken for." : T <= 3 ? "Warmer: the small chances become visible. That’s meant to help the student see what resembles what." : "Very warm: by now it’s nearly all the same, and there’s little left to learn from it."}</div>
    </LabBox>
  );
}
