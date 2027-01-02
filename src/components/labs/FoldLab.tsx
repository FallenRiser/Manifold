"use client";

import { useState } from "react";
import { LabBox, Axes, Keys, Plot, Slider, Tile, row, say, pathOf } from "@/components/labKit";

// Every layer of two ReLU units folds the line once: fold(x) = 2 relu(x) - 4 relu(x - 1/2). Folding a fold doubles the pieces.
// Beside it, one single layer: each unit can bend the line once, so m units give m + 1 pieces. Exact, nothing is trained here.
const relu = (z: number) => Math.max(0, z);
const fold = (x: number) => 2 * relu(x) - 4 * relu(x - 0.5);
export const zigzag = (x: number, layers: number) => { for (let i = 0; i < layers; i++) x = fold(x); return x; };
/** the corners of the zigzag; a single layer with m units follows the first m of them and then has to go straight on */
export const corners = (layers: number) => Array.from({ length: 2 ** layers + 1 }, (_, i) => [i / 2 ** layers, i % 2] as [number, number]);

export function FoldLab() {
  const [L, setL] = useState(2), [m, setM] = useState(3), pieces = 2 ** L, need = pieces - 1, C = corners(L), done = Math.min(m + 1, pieces);
  const end = C[done], prev = C[done - 1], slope = (end[1] - prev[1]) / (end[0] - prev[0]);
  return (
    <LabBox accent="var(--c-neural)">
      <div style={row}>
        <Slider label="layers of two units, one after the other" show={`${L} × 2 = ${2 * L} units`} value={L} min={1} max={7} step={1} onChange={setL} />
        <Slider label="units in a single wide layer" show={`${m} unit${m === 1 ? "" : "s"}`} value={m} min={1} max={130} step={1} onChange={setM} />
      </div>
      <div style={{ height: 10 }} />
      <Keys items={[{ ink: "var(--border-strong)", name: "the deep network" }, { ink: "var(--lab)", name: "as far as the wide one can follow" }]} />
      <Plot h={210} label={`A zigzag with ${pieces} straight pieces. A single layer of ${m} units can draw ${m + 1}`}>{(w) => {
        const b = { l: 14, r: w - 14, t: 14, b: 176 }, x = (v: number) => b.l + v * (b.r - b.l), y = (v: number) => b.b - 8 - v * (b.b - b.t - 16);
        // after its last bend the wide network goes on in a straight line until it leaves the picture
        const room = slope === 0 ? 1 : Math.min(1, end[0] + 0.16 / Math.abs(slope)), tail = done < pieces ? [[room, end[1] + slope * (room - end[0])]] as [number, number][] : [];
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[0, 0.25, 0.5, 0.75, 1]} />
            <path d={pathOf(C.map(([a, c]) => [x(a), y(c)] as const))} fill="none" stroke="var(--border-strong)" strokeWidth={4} strokeLinejoin="round" />
            <path d={pathOf([...C.slice(0, done + 1), ...tail].map(([a, c]) => [x(a), y(c)] as const))} fill="none" stroke="var(--lab)" strokeWidth={2.4} strokeLinejoin="round" />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="pieces of the deep network" value={pieces} note={`${2 * L} units`} />
        <Tile label="pieces a single layer can draw" value={m + 1} note={`${m} unit${m === 1 ? "" : "s"}`} />
        <Tile label="units a single layer needs for the same" value={need} color={need > 2 * L ? "var(--bad)" : undefined} />
      </div>
      <div role="status" style={say}>{m >= need ? (need > 2 * L ? `It can follow to the end now, with ${need} units instead of ${2 * L}.` : "Even. With so few pieces, depth saves nothing.") : "Add a layer, and the pieces double. Add a unit to the wide layer, and it gets one piece more."}</div>
    </LabBox>
  );
}
