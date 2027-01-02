"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";
import { Cells, Photo } from "@/components/pixDraw";
import { DIGITS, look, place, windows, type Grid } from "@/lib/convo";
import facts from "@/data/convFacts.json";

// The eight windows of a trained network's first layer, as they started and as they ended, and the map each one makes of a
// digit. Live (scripts/conv_cases.py, part "live").

const BEFORE = (facts.live as unknown as { before: Grid[] }).before;
/** how much a window changes from left to right and from top to bottom, and what its weights add up to */
export const reads = (w: Grid) => { const s = w.flat().reduce((a, b) => a + b, 0), x = w.reduce((a, r) => a + r[2] - r[0], 0), y = w[2].reduce((a, b) => a + b, 0) - w[0].reduce((a, b) => a + b, 0); return { s, x, y }; };

export function FilterMapsLab() {
  const [k, setK] = useState(0);
  const [f, setF] = useState(0);
  const [when, setWhen] = useState<"after" | "before">("after");
  const d = DIGITS(), W = when === "after" ? windows("conv any") : BEFORE, maps = look("conv any", place(d[k].px, 6, 6)).first, top = Math.max(...W.flat(2).map(Math.abs)), q = reads(W[f]), loud = Math.max(...maps.map((m) => Math.max(...m.flat())));
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="the windows" value={when} options={[["after", "after training"], ["before", "before training"]] as const} onChange={setWhen} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(66px, 1fr))", gap: 10, margin: "14px 0" }}>
        {W.map((w, i) => <button key={i} aria-pressed={i === f} aria-label={`window ${i + 1}`} onClick={() => setF(i)} style={{ border: "none", background: "none", padding: 5, borderRadius: 10, cursor: "pointer", boxShadow: i === f ? "inset 0 0 0 2.5px var(--mark-neural)" : undefined }}><Cells grid={w} top={top} numbers={false} signed wide={24} label={`window ${i + 1}`} /></button>)}
      </div>
      <div className="picks" role="group" aria-label="digit">{d.map((q_, i) => (i % 2 ? null : <button key={i} className={`pick${k === i ? " on" : ""}`} onClick={() => setK(i)} style={k === i ? { ["--ask" as string]: "var(--lab)" } : { background: "var(--surface-2)" }}>{q_.y}</button>))}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, margin: "16px 0", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 150px", maxWidth: 210 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>the picture</div><Photo grid={place(d[k].px, 6, 6)} max={1} label={`the digit ${d[k].y}`} /></div>
        <div style={{ flex: "0 1 130px", minWidth: 110 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>window {f + 1}</div><Cells grid={W[f]} top={top} digits={1} signed wide={40} label="its nine weights" /></div>
        {when === "after" && <div style={{ flex: "1 1 150px", maxWidth: 210 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>its map, after ReLU</div><Photo grid={maps[f]} max={loud || 1} label="the map of this window" /></div>}
      </div>
      <div style={row}><Tile label="weights add up to" value={q.s.toFixed(1).replace("-", "−")} /><Tile label="right minus left" value={q.x.toFixed(1).replace("-", "−")} /><Tile label="bottom minus top" value={q.y.toFixed(1).replace("-", "−")} /></div>
      <div role="status" style={say}>{when === "before" ? "Random numbers. Nobody has told them anything yet." : Math.max(...maps[f].flat()) < 0.05 * loud ? "This one stays silent for this digit." : Math.abs(q.x) > 1.6 * Math.abs(q.y) ? "This one compares left and right, so it answers to upright strokes." : Math.abs(q.y) > 1.6 * Math.abs(q.x) ? "This one compares top and bottom, so it answers to lying strokes." : "A mixture: a slanted edge, a corner, or simply “something bright is here”."}</div>
    </LabBox>
  );
}
