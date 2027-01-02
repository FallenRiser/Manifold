"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import look from "@/data/attnFacts.json";
import seq from "@/data/seqFacts.json";

// A list of eight digits was read, and a writer repeats it. At each digit it may look back at all states of the reader.
// The map shows where it looked; the bars compare it with a writer that gets one vector (scripts, parts "copy" and "squeeze").

const C = look.copy as unknown as { lengths: number[] } & Record<string, number[]>, Q = seq.squeeze as unknown as { lengths: number[] } & Record<string, number[]>;
export const MAP = C["map 32"] as unknown as number[][], DIGITS = C["list 32"];

export function CopyMapLab() {
  const [at, setAt] = useState(0);
  const [n, setN] = useState(4);
  const w = MAP[at], top = w.indexOf(Math.max(...w)), L = C.lengths[n];
  return (
    <LabBox>
      <Slider label="the writer is at digit" show={`${at + 1} of 8`} value={at} min={0} max={7} step={1} onChange={setAt} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "10px 0 6px" }}>the list that was read, and how much the writer looks at each place</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, minmax(0, 1fr))", gap: 5 }}>
        {DIGITS.map((d, i) => <span key={i} style={{ textAlign: "center", padding: "10px 0 7px", borderRadius: 9, color: "var(--ink)", background: `color-mix(in srgb, var(--lab) ${Math.round(6 + w[i] * 74)}%, var(--surface))`, boxShadow: i === at ? "inset 0 0 0 2px var(--mark-neural)" : "inset 0 0 0 1px var(--border)", transition: "background var(--t-2) var(--glide)" }}><b style={{ display: "block", fontSize: 19 }}>{d}</b><span style={{ fontSize: 12, fontVariantNumeric: "tabular-nums" }}>{pct(w[i])}</span></span>)}
      </div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="it looks most at place" value={top + 1} note={pct(w[top])} color={top === at ? "var(--good)" : undefined} /><Tile label="so it writes" value={DIGITS[at]} /></div>
      <div style={{ marginTop: 16 }}><Choose label="length of the list" value={n} options={C.lengths.map((l, i) => [i, `${l} digits`] as const)} onChange={setN} /></div>
      <Bars top={1} wide={150} show={(v) => pct(v)} rows={[{ name: "one vector (32 numbers)", value: Q["32"][n], dim: true }, { name: "looks back (32 numbers)", value: C["32"][n] }]} />
      <div role="status" style={say}>With {L} digits, {pct(Q["32"][n])} come back right through one vector, and {pct(C["32"][n])} with looking back. Guessing gets 10%.</div>
    </LabBox>
  );
}
