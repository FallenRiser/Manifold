"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Tile, row, say, signed } from "@/components/labKit";
import { Cells, Photo } from "@/components/pixDraw";
import { relu, slide, type Grid } from "@/lib/convo";
import { grey } from "@/lib/photos";

// Nine weights that the reader sets, and what they make of a photograph.

export const READY: Record<string, [string, Grid]> = {
  same: ["leave it", [[0, 0, 0], [0, 1, 0], [0, 0, 0]]], blur: ["blur", [[1, 1, 1], [1, 1, 1], [1, 1, 1]]], left: ["edges ↔", [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]],
  down: ["edges ↕", [[-1, -2, -1], [0, 0, 0], [1, 2, 1]]], sharp: ["sharpen", [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]], ring: ["any edge", [[-1, -1, -1], [-1, 8, -1], [-1, -1, -1]]],
};
const PHOTOS = { cat: grey("cat"), cup: grey("cup") };

export function PaintFilterLab() {
  const [W, setW] = useState<Grid>(READY.left[1]);
  const [pic, setPic] = useState<"cat" | "cup">("cat");
  const [cut, setCut] = useState<"no" | "yes">("no");
  const sum = W.flat().reduce((a, b) => a + b, 0), by = sum > 0 ? sum : 1, out = useMemo(() => { const r = slide(PHOTOS[pic], W.map((q) => q.map((v) => v / by)), 1); return cut === "yes" ? relu(r) : r; }, [W, pic, cut, by]);
  const plain = sum > 0, name = Object.entries(READY).find(([, v]) => v[1].flat().join() === W.flat().join());
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}><Choose label="photograph" value={pic} options={[["cat", "the cat"], ["cup", "the cup"]] as const} onChange={setPic} /><Choose label="after the window" value={cut} options={[["no", "show minus and plus"], ["yes", "cut off below 0 (ReLU)"]] as const} onChange={setCut} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 20px", margin: "16px 0", alignItems: "flex-start" }}>
        <div style={{ flex: "2 1 170px", minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>the photograph</div><Photo grid={PHOTOS[pic]} label={pic === "cat" ? "a cat’s face" : "a cup of coffee"} max={1} /></div>
        <div style={{ flex: "1 1 128px", minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>your window: click to change</div><Cells grid={W} top={5} signed wide={42} label="nine weights" onCell={(y, x) => setW(W.map((r, i) => r.map((v, j) => (i === y && j === x ? (v >= 3 ? -3 : v + 1) : v))))} /></div>
        <div style={{ flex: "2 1 170px", minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>the map it makes</div><Photo grid={out} signed={!plain} max={plain ? 1 : 1.6} label="the result" /></div>
      </div>
      <div className="picks">{Object.entries(READY).map(([k, [n, w]]) => <button key={k} className={`pick${name?.[0] === k ? " on" : ""}`} onClick={() => setW(w)} style={name?.[0] === k ? { ["--ask" as string]: "var(--lab)" } : { background: "var(--surface-2)" }}>{n}</button>)}</div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="the weights add up to" value={signed(sum, 0)} note={sum > 0 ? "divided by it, so the brightness stays" : "0 on every evenly bright patch"} /></div>
      <div role="status" style={say}>{sum === 0 ? "The weights add up to 0. Even areas vanish, only changes are left: blue for plus, orange for minus." : sum > 0 ? "The weights add up to more than 0, so you still see a picture." : "The weights add up to less than 0. Bright areas come out as minus."}</div>
    </LabBox>
  );
}
