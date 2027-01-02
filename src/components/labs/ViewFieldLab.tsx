"use client";

import { useState } from "react";
import { LabBox, Tile, row, say } from "@/components/labKit";
import { Cells } from "@/components/pixDraw";

// Layers on top of each other: which pixels of the picture can a unit at the top see, and by how many ways?

type L = "3" | "5" | "pool" | "gap";
export const NAMES: Record<L, string> = { "3": "window of 3", "5": "window of 5", pool: "pooling by 2", gap: "window of 3 with gaps" };
const N = 31;
/** how many ways lead from each pixel of a row to one unit in the middle of the top */
export function ways(stack: L[]) {
  let w = new Map<number, number>([[0, 1]]);
  [...stack].reverse().forEach((l) => { const at = l === "3" ? [-1, 0, 1] : l === "5" ? [-2, -1, 0, 1, 2] : l === "gap" ? [-2, 0, 2] : [0, 1], s = l === "pool" ? 2 : 1, next = new Map<number, number>(); w.forEach((v, i) => at.forEach((d) => { const j = i * s + d; next.set(j, (next.get(j) ?? 0) + v); })); w = next; });
  return w;
}
export const sees = (stack: L[]) => { const k = [...ways(stack).keys()]; return Math.max(...k) - Math.min(...k) + 1; };

export function ViewFieldLab() {
  const [stack, setStack] = useState<L[]>(["3", "3"]);
  const w = ways(stack), n = sees(stack), lo = Math.min(...w.keys()), mid = Math.round(lo + (n - 1) / 2), at = (i: number) => w.get(i - (N - 1) / 2 + mid) ?? 0, top = Math.max(...w.values());
  const grid = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => at(y) * at(x)));
  const weights = stack.reduce((s, l) => s + (l === "5" ? 25 : l === "pool" ? 0 : 9), 0);
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 6 }}>your layers, from the picture upwards (click to take one away)</div>
      <div className="picks">{stack.map((l, i) => <button key={i} className="pick on" style={{ ["--ask" as string]: "var(--lab)" }} onClick={() => setStack(stack.filter((_, j) => j !== i))}>{i + 1}. {NAMES[l]}</button>)}{stack.length === 0 && <span style={{ fontSize: 14, color: "var(--muted)" }}>none yet: a unit sees one pixel</span>}</div>
      <div className="picks" style={{ marginTop: 10 }}>{(Object.keys(NAMES) as L[]).map((l) => <button key={l} className="pick" disabled={stack.length >= 6} style={{ background: "var(--surface-2)" }} onClick={() => setStack([...stack, l])}>+ {NAMES[l]}</button>)}</div>
      <div style={{ maxWidth: 330, margin: "16px auto" }}><Cells grid={grid} top={top * top} numbers={false} signed wide={9} label={`a unit at the top sees ${n} by ${n} pixels`} /></div>
      <div style={row}><Tile label="one unit at the top sees" value={n > N ? `${n} × ${n}` : `${n} × ${n}`} color="var(--lab)" note="pixels of the picture" /><Tile label="weights for each pair of channels" value={weights} note={`one window of ${n} would have ${n * n}`} /></div>
      <div role="status" style={say}>{n > N ? "Its view is larger than this picture." : n === 1 ? "Add a layer." : "The stronger the colour, the more ways lead from this pixel to the top. The middle counts most, the rim hardly at all."}</div>
    </LabBox>
  );
}
