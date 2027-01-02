"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import data from "@/data/more/kinds.json";

// A family of 24 and six kinds of links; a sixth of the facts was hidden (scripts/more_cases.py, part "kinds").
type Way = { first: number; "first three": number; "by kind": Record<string, [number, number]> };
const D = data as unknown as { facts: number; ways: Record<string, Way> };
const W = Object.keys(D.ways), KIND = Object.keys(D.ways[W[0]]["by kind"]);
const WHY: Record<string, string> = {
  "parent of": "One way only, from old to young. An arrow is made for that.", "child of": "The same arrow, turned round.", "grandparent of": "The parent’s arrow twice, one after the other. The model has found that out by itself.",
  "married to": "If Ada is married to Ben, Ben is married to Ada. An arrow can’t point both ways, unless it has length zero, and then everybody would be married to themselves.", "sibling of": "It works both ways as well, so the arrow shrinks, and it no longer says who.", "aunt or uncle of": "Sibling, then parent. With a worthless arrow for siblings, that’s just “parent”, so it always names the person’s own children first.",
};
export function KindArrowsLab() {
  const [k, setK] = useState(KIND[0]), [w, setW] = useState(W[0]), q = D.ways[w];
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="what stands for a kind of link" value={w} options={W.map((n) => [n, n] as const)} onChange={setW} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "16px 0 8px" }}>How often is the hidden answer its first choice, out of 24 people?</div>
      {KIND.map((n) => { const [v, c] = q["by kind"][n]; return (
        <button key={n} type="button" onClick={() => setK(n)} aria-pressed={n === k} style={{ display: "grid", gridTemplateColumns: "minmax(108px, 150px) 1fr 52px", gap: 10, alignItems: "center", width: "100%", background: n === k ? "var(--surface-2)" : "none", border: 0, borderRadius: 9, padding: "6px 8px", cursor: "pointer", color: "var(--ink)", fontSize: 14, textAlign: "left" }}>
          <span style={{ fontWeight: n === k ? 700 : 500 }}>{n}</span><span style={{ height: 16, borderRadius: 6, background: "color-mix(in srgb, var(--border-strong) 45%, transparent)", display: "block" }}><span style={{ display: "block", height: "100%", width: pct(v, 1), minWidth: 3, borderRadius: 6, background: v < 0.5 ? "var(--bad)" : "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></span><b style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }} title={`${c} hidden facts`}>{pct(v)}</b>
        </button>); })}
      <div style={{ ...row, marginTop: 12 }}><Tile label="all kinds, first choice" value={pct(q.first)} note="guessing gets about 4%" /><Tile label="among the first three" value={pct(q["first three"])} /></div>
      <div role="status" style={say}>{w === W[0] ? WHY[k] : q["by kind"][k][0] > D.ways[W[0]]["by kind"][k][0] ? "A table can turn, mirror and stretch, so it can also express links that work both ways." : "The table can do it too, but it has 256 numbers to learn from a handful of facts, not 16. So it’s a little less certain here."}</div>
    </LabBox>
  );
}
