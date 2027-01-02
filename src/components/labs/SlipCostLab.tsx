"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/deskFacts.json";
import { prepare, rasterise, read, rows8, top, type How } from "@/lib/desk";

// A chain that's right, with one slip in it. The picture and the answer are live, the bars are 300 drawings and five networks
// (scripts/desk_cases.py, part "slips").

type S = Record<string, { right: number; "how sure": number }>;
export const SLIPS = facts.slips as unknown as S;
const TWO = rasterise([[[0.38, 0.33], [0.46, 0.25], [0.58, 0.28], [0.58, 0.4], [0.37, 0.74], [0.63, 0.74]]]);
const turned = (v: number[], f: (y: number, x: number) => number) => v.map((_, k) => v[f(Math.floor(k / 8), k % 8)]);
export const slipped = (name: string): number[] => {
  const h: Record<string, How> = { "not cropped": { cropped: false }, "stretched to fill the square": { keep: false }, "pushed into the corner": { centre: false }, "ink as it was drawn": { matched: false } }, v = prepare(TWO, h[name] ?? {});
  return name.startsWith("numbers") ? v.map((q) => q / 16) : name.startsWith("black") ? v.map((q) => 1 - q) : name.startsWith("rows") ? turned(v, (y, x) => x * 8 + y) : name === "upside down" ? turned(v, (y, x) => (7 - y) * 8 + x) : name === "mirrored" ? turned(v, (y, x) => y * 8 + 7 - x) : v;
};

export function SlipCostLab() {
  const K = Object.keys(SLIPS), [k, setK] = useState(K[0]), v = slipped(k), q = top(read(v));
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22 }}>
        <div style={{ width: 168, margin: "0 auto" }}><Photo grid={rows8(v)} max={1} label={`a 2, ${k}`} /><div style={{ fontSize: 14.5, marginTop: 9, textAlign: "center" }}>A 2. It says <b style={{ color: q.digit === 2 ? "var(--good)" : "var(--bad)" }}>{q.digit}</b>, {pct(q.sure)} sure.</div></div>
        <div style={{ flex: "1 1 290px", display: "grid", gap: 4 }}>{K.map((n) => <button key={n} onClick={() => setK(n)} aria-pressed={k === n} style={{ display: "grid", gridTemplateColumns: "minmax(0, 12.5em) 1fr 3em", gap: 10, alignItems: "center", fontSize: 13.5, padding: "4px 7px", borderRadius: 8, border: `2px solid ${k === n ? "var(--lab)" : "transparent"}`, background: "none", color: "var(--ink)", cursor: "pointer", textAlign: "left" }}><span>{n}</span><span style={{ height: 16, borderRadius: 5, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: 2, width: pct(SLIPS[n].right, 1), borderRadius: 5, background: n === K[0] ? "var(--good)" : "var(--lab)" }} /></span><b>{pct(SLIPS[n].right)}</b></button>)}</div>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label="right, 300 drawings" value={pct(SLIPS[k].right)} color={SLIPS[k].right < 0.45 ? "var(--bad)" : undefined} /><Tile label="how sure it says it is" value={pct(SLIPS[k]["how sure"])} color={SLIPS[k]["how sure"] > 0.75 && SLIPS[k].right < 0.45 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{k === K[0] ? "This is how it should look. Now build in one single slip." : SLIPS[k]["how sure"] > 0.9 ? "More certain than ever, and practically always wrong. Its certainty warns of nothing here." : SLIPS[k]["how sure"] < 0.3 ? "Here, at least, it says that it doesn’t know. That’s the kind of slip you notice." : "No error message, no warning. Only wrong answers in a confident voice."}</div>
    </LabBox>
  );
}
