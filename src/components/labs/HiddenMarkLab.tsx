"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/diffFacts.json";
import { mulberry32 } from "@/lib/fit";
import { DIGITS } from "@/lib/convo";

// An invisible mark: a secret pattern that makes some pixels a touch brighter and others darker. Does it survive what people do to
// pictures? (scripts/diff_cases.py, part "mark": 597 digits, 1% false alarms)

export const M = facts.mark as unknown as { strength: number[]; found: Record<string, number[]> };
const PAT = (() => { const r = mulberry32(3); return Array.from({ length: 64 }, () => (r() < 0.5 ? -1 : 1)); })();

export function HiddenMarkLab() {
  const [i, setI] = useState(2);
  const [k, setK] = useState("untouched");
  const s = M.strength[i], d = DIGITS()[2].px, g = d.map((r, y) => r.map((v, x) => Math.max(0, Math.min(1, v + s * PAT[y * 8 + x])))), v = M.found[k][i];
  return (
    <LabBox accent="var(--c-dimred)">
      <Slider label="strength of the mark" show={s === 0 ? "none" : `${Math.round(s * 100)}% of the brightness`} value={i} min={0} max={M.strength.length - 1} step={1} onChange={setI} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, maxWidth: 460, margin: "15px auto" }}>{([["without a mark", d, false], ["with it", g, false], ["the secret pattern", Array.from({ length: 8 }, (_, y) => PAT.slice(y * 8, y * 8 + 8)), true]] as const).map(([n, p, q]) => <figure key={n} style={{ margin: 0 }}><Photo grid={p as number[][]} signed={q} max={q ? undefined : 1} label={n} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{n}</figcaption></figure>)}</div>
      <Choose label="what happened to the picture since then" value={k} options={Object.keys(M.found).map((q) => [q, q] as const)} onChange={setK} />
      <div style={{ display: "grid", gap: 6, margin: "14px 0" }}>{Object.keys(M.found).map((q) => <div key={q} style={{ display: "grid", gridTemplateColumns: "minmax(0, 13em) 1fr 3em", gap: 10, alignItems: "center", fontSize: 13.5, opacity: q === k ? 1 : 0.5 }}><span style={{ textAlign: "right" }}>{q}</span><span style={{ height: 17, borderRadius: 6, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: 2, width: pct(M.found[q][i], 1), borderRadius: 6, background: "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></span><b>{pct(M.found[q][i])}</b></div>)}</div>
      <div style={row}><Tile label="marks found again" value={pct(v)} color={v > 0.9 ? "var(--good)" : v < 0.3 ? "var(--bad)" : undefined} /><Tile label="false alarms" value="1%" note="set that way on unmarked pictures" /></div>
      <div role="status" style={say}>{s === 0 ? "No mark, so only false alarms." : v > 0.9 ? "You can’t see it, and a program that knows the pattern finds it at once." : v < 0.3 ? "Gone. A small change that nobody would notice was enough." : "Found in part. For a proof, that isn’t enough."}</div>
    </LabBox>
  );
}
