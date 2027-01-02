"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, signed } from "@/components/labKit";
import { Cells } from "@/components/pixDraw";
import { slide, type Grid } from "@/lib/convo";

// A small picture of a corner, a window of nine weights and the map that grows while the window slides. Every number is shown.

export const PIC: Grid = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5], [0, 0, 5, 5, 5, 5, 5]];
export const WINDOWS: Record<string, [string, Grid]> = {
  up: ["edge, left to right", [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]],
  across: ["edge, top to bottom", [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]],
  any: ["any change", [[0, 1, 0], [1, -4, 1], [0, 1, 0]]],
  blur: ["blur", Array(3).fill(Array(3).fill(1 / 9))],
};

export function SlideWindowLab() {
  const [k, setK] = useState("up");
  const [at, setAt] = useState(6);
  const W = WINDOWS[k][1], out = slide(PIC, W), n = out[0].length, y = Math.floor(at / n), x = at % n, parts = W.flatMap((r, i) => r.map((v, j) => [v, PIC[y + i][x + j]])), top = k === "any" ? 10 : k === "blur" ? 5 : 15;
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="the window" value={k} options={Object.entries(WINDOWS).map(([a, v]) => [a, v[0]] as const)} onChange={setK} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "18px 24px", margin: "16px 0", alignItems: "flex-start" }}>
        <div style={{ flex: "3 1 230px", minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>the picture</div><Cells grid={PIC} top={6} label="the picture" mark={(i, j) => i >= y && i < y + 3 && j >= x && j < x + 3} /></div>
        <div style={{ flex: "1 1 110px", minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>the window</div><Cells grid={W} top={k === "any" ? 4 : k === "blur" ? 0.3 : 1.4} digits={k === "blur" ? 2 : 0} signed label="the nine weights" /></div>
        <div style={{ flex: "2 1 170px", minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>the map it makes</div><Cells grid={out} top={top} digits={k === "blur" ? 1 : 0} signed label="the results" mark={(i, j) => i === y && j === x} faint={(i, j) => i * n + j > at} onCell={(i, j) => setAt(i * n + j)} /></div>
      </div>
      <Slider label="place of the window" show={`${at + 1} of ${n * n}`} value={at} min={0} max={n * n - 1} step={1} onChange={setAt} />
      <div style={{ fontSize: 14, color: "var(--ink)", margin: "10px 0", lineHeight: 1.8, fontVariantNumeric: "tabular-nums" }}>{parts.filter(([a]) => a !== 0).map(([a, b], i) => <span key={i}>{i > 0 && " + "}{k === "blur" ? "⅑" : a < 0 ? `(${signed(a, 0)})` : a}·{b}</span>)} = <b>{signed(out[y][x], k === "blur" ? 1 : 0)}</b></div>
      <div style={row}><Tile label="result at this place" value={signed(out[y][x], k === "blur" ? 1 : 0)} color="var(--lab)" /><Tile label="weights" value={9} note="the same at all 25 places" /></div>
      <div role="status" style={say}>{out[y][x] === 0 ? "Nothing changes here in the direction this window looks for, so it says 0." : k === "blur" ? "A mean of nine pixels. At the border of the bright area, it’s something in between." : "The window lies across an edge, and it answers."}</div>
    </LabBox>
  );
}
