"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { Cells } from "@/components/pixDraw";
import { pool, type Grid } from "@/lib/convo";

// A map with a few strong answers, made smaller by pooling. Then the picture moves by a pixel or two.

const SPOTS: [number, number, number][] = [[1, 1, 9], [2, 5, 6], [5, 2, 7], [6, 6, 4]];
export const map = (shift: number): Grid => { const g = Array.from({ length: 8 }, () => new Array(8).fill(0)); SPOTS.forEach(([y, x, v]) => { if (x + shift < 8) g[y][x + shift] = v; }); return g; };
export const kept = (how: "max" | "mean", k: number, shift: number) => { const a = pool(map(0), k, how).flat(), b = pool(map(shift), k, how).flat(); return a.filter((v, i) => Math.abs(v - b[i]) < 1e-9).length / a.length; };

export function PoolShiftLab() {
  const [how, setHow] = useState<"max" | "mean">("max");
  const [k, setK] = useState<2 | 4 | 8>(2);
  const [shift, setShift] = useState(0);
  const m = map(shift), out = pool(m, k, how), same = kept(how, k, shift);
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}><Choose label="kind of pooling" value={how} options={[["max", "keep the largest"], ["mean", "take the mean"]] as const} onChange={setHow} /><Choose label="size of the squares" value={k} options={[[2, "squares of 2"], [4, "squares of 4"], [8, "the whole map"]] as const} onChange={setK} /></div>
      <div style={{ marginTop: 12 }}><Slider label="move the picture to the right by" show={shift === 1 ? "1 pixel" : `${shift} pixels`} value={shift} min={0} max={2} step={1} onChange={setShift} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "18px 28px", margin: "16px 0", alignItems: "center" }}>
        <div style={{ flex: "2 1 220px", maxWidth: 300 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>a map with four strong answers</div><Cells grid={m} top={9} label="the map" signed /></div>
        <div style={{ flex: "1 1 130px", maxWidth: k === 2 ? 190 : k === 4 ? 110 : 64 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>after pooling</div><Cells grid={out} top={how === "max" ? 9 : 9 / k} digits={how === "max" ? 0 : 1} signed wide={46} label="the smaller map" /></div>
      </div>
      <div style={row}><Tile label="numbers left" value={`${out.length * out[0].length} of 64`} /><Tile label="unchanged by the move" value={`${Math.round(same * out.length * out[0].length)} of ${out.length * out[0].length}`} color={shift && same === 1 ? "var(--good)" : undefined} /></div>
      <div role="status" style={say}>{shift === 0 ? "Now move the picture and see which numbers stay." : same === 1 ? "Nothing has changed. After this pooling, the network can’t tell that the picture moved." : `Some answers have crossed the border between two squares. Pooling forgives a small move only if it stays inside a square.`}</div>
    </LabBox>
  );
}
