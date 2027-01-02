"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import facts from "@/data/genFacts.json";

// The Fréchet distance between real digits and others: what moves it, and how much does it depend on how many you take?
// (scripts/gan_cases.py, part "score")

export const S = facts.score as unknown as Record<string, number> & { "by number": Record<string, number> };
const ROWS: [string, string][] = [["real against real", "other real digits"], ["a bit of noise", "real digits with a bit of noise"], ["one digit missing", "real digits, but no 7 among them"], ["blurred", "real digits, blurred"], ["only one kind of digit", "real digits, only 3s"], ["the training pictures themselves", "the training pictures, copied"]];
const NS = Object.keys(S["by number"]);

export function MadeUpScoreLab() {
  const [k, setK] = useState(0);
  const [n, setN] = useState(0);
  const top = Math.log(1 + S["only one kind of digit"]), v = S[ROWS[k][0]];
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "grid", gap: 7 }}>{ROWS.map(([q, t], i) => <button key={q} onClick={() => setK(i)} aria-pressed={k === i} style={{ display: "grid", gridTemplateColumns: "minmax(0, 13em) 1fr 3.4em", gap: 11, alignItems: "center", border: 0, background: "transparent", padding: 0, textAlign: "left", fontSize: 14, color: "var(--ink)", cursor: "pointer", opacity: k === i ? 1 : 0.55 }}><span style={{ textAlign: "right" }}>{t}</span><span style={{ height: 20, borderRadius: 7, minWidth: 3, width: `${((Math.log(1 + S[q]) / top) * 100).toFixed(1)}%`, background: "var(--lab)" }} /><b style={{ fontVariantNumeric: "tabular-nums" }}>{S[q].toFixed(S[q] < 10 ? 2 : 0)}</b></button>)}</div>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "7px 0 0" }}>Smaller is better. The bars are drawn on a scale of factors.</div>
      <div role="status" style={say}>{v === 0 ? "The perfect score, for a thief. It has made nothing new, and the measure is delighted." : ROWS[k][0] === "one digit missing" ? "A tenth of the variety is gone, and the number hardly moves. You’d have to know what to look for." : ROWS[k][0] === "blurred" ? "People still read them all. For this measure, they’re a different world." : ROWS[k][0] === "only one kind of digit" ? "Every single one is a flawless picture. Together, they’re the worst." : "This is as good as it gets. No generator can be expected to do better than real pictures."}</div>
      <div style={{ borderTop: "1px solid var(--border)", margin: "17px 0 13px" }} />
      <Slider label="real pictures that you compare" show={NS[n]} value={n} min={0} max={NS.length - 1} step={1} onChange={setN} />
      <div style={{ ...row, marginTop: 11 }}><Tile label="distance, although all of them are real" value={S["by number"][NS[n]].toFixed(2)} color={S["by number"][NS[n]] > 1 ? "var(--bad)" : "var(--good)"} /><Tile label="with 1,000 of them" value={S["by number"]["1000"].toFixed(2)} /></div>
    </LabBox>
  );
}
