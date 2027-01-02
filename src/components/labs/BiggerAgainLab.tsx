"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, r2 } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { DIGITS } from "@/lib/convo";

// An 8 by 8 map gets twice as large: by copying, by blending, or by stamping a window onto the larger picture.

type Grid = number[][];
export function stamp(P: Grid, k: number, stride = 2): Grid {
  const h = (P.length - 1) * stride + k, w = (P[0].length - 1) * stride + k, out = Array.from({ length: h }, () => new Array<number>(w).fill(0));
  P.forEach((r, y) => r.forEach((v, x) => { for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) out[y * stride + i][x * stride + j] += v; }));
  return out;
}
export const copy = (P: Grid): Grid => P.flatMap((r) => { const q = r.flatMap((v) => [v, v]); return [q, [...q]]; });
export function blend(P: Grid): Grid {
  const n = P.length, m = P[0].length, at = (v: number, k: number) => { const p = Math.max(0, Math.min(k - 1, (v + 0.5) / 2 - 0.5)), a = Math.floor(p); return [a, Math.min(k - 1, a + 1), p - a]; };
  return Array.from({ length: 2 * n }, (_, y) => Array.from({ length: 2 * m }, (_, x) => { const [a, b, v] = at(y, n), [c, d, w] = at(x, m); return (1 - v) * ((1 - w) * P[a][c] + w * P[a][d]) + v * ((1 - w) * P[b][c] + w * P[b][d]); }));
}
/** how unevenly a flat picture comes out, inside the edges: smallest and largest value */
export function evenness(f: (P: Grid) => Grid) { const q = f(Array.from({ length: 8 }, () => new Array(8).fill(1))), k = 4, v = q.slice(k, -k).flatMap((r) => r.slice(k, -k)); return [Math.min(...v), Math.max(...v)]; }
const HOW = { copy: { name: "copy", f: copy }, blend: { name: "blend", f: blend }, two: { name: "stamp, window 2", f: (P: Grid) => stamp(P, 2) }, three: { name: "stamp, window 3", f: (P: Grid) => stamp(P, 3) }, four: { name: "stamp, window 4", f: (P: Grid) => stamp(P, 4) } } as const;

export function BiggerAgainLab() {
  const [what, setWhat] = useState<"digit" | "flat">("digit");
  const [how, setHow] = useState<keyof typeof HOW>("copy");
  const P = what === "flat" ? Array.from({ length: 8 }, () => new Array<number>(8).fill(0.6)) : DIGITS()[6].px, out = HOW[how].f(P), top = Math.max(...out.flat()), [lo, hi] = evenness(HOW[how].f);
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px" }}><Choose label="picture" value={what} options={[["digit", "a digit"], ["flat", "a flat grey"]] as const} onChange={setWhat} /><Choose label="how to enlarge" value={how} options={Object.entries(HOW).map(([k, v]) => [k as keyof typeof HOW, v.name] as const)} onChange={setHow} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 18, alignItems: "center", maxWidth: 520, margin: "17px auto" }}>{([[`before: 8 by 8`, P, 1], [`after: ${out.length} by ${out[0].length}`, out, Math.max(1, top)]] as const).map(([n, g, m]) => <figure key={n} style={{ margin: 0 }}><Photo grid={g as Grid} max={m} label={n} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{n}</figcaption></figure>)}</div>
      <div style={row}><Tile label="a flat picture of 1s becomes" value={lo === hi ? `${r2(lo)} everywhere` : `${r2(lo)} to ${r2(hi)}`} note="away from the edges" color={lo === hi ? "var(--good)" : "var(--bad)"} /><Tile label="weights to learn" value={how === "copy" || how === "blend" ? "0" : { two: 4, three: 9, four: 16 }[how]} note="for one map" /></div>
      <div role="status" style={say}>{how === "three" ? "The stamps overlap at every second row and column. That gives a checkerboard, even where the picture is completely flat." : how === "four" ? "Each inner place gets exactly four stamps. No pattern. The edges get fewer and turn darker." : how === "two" ? "The stamps lie exactly side by side. With equal weights, it’s the same as copying." : how === "blend" ? "Soft transitions. It looks sharper than it is: not a single detail has been added." : "Each number becomes four equal ones. Blocky, but honest."}</div>
    </LabBox>
  );
}
