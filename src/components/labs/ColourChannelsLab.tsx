"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, signed } from "@/components/labKit";
import { ColourPhoto, Photo } from "@/components/pixDraw";
import { colours } from "@/lib/photos";
import type { Grid } from "@/lib/convo";

// A colour photograph is three pictures: red, green and blue. A window goes through all three at once. Here it's a window
// of a single pixel with one weight for each colour, so that only the mixing is left.

const PICS = { cat: colours("cat"), cup: colours("cup") };
export const mix = (rgb: Grid[], w: number[]) => rgb[0].map((r, y) => r.map((_, x) => rgb.reduce((s, c, k) => s + w[k] * c[y][x], 0)));

export function ColourChannelsLab() {
  const [pic, setPic] = useState<"cat" | "cup">("cup");
  const [w, setW] = useState([0.3, 0.6, 0.1]);
  const rgb = PICS[pic], out = useMemo(() => mix(PICS[pic], w), [pic, w]), sum = w.reduce((a, b) => a + b, 0), minus = w.some((v) => v < 0);
  const set = (i: number) => (v: number) => setW(w.map((x, j) => (i === j ? v : x)));
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="photograph" value={pic} options={[["cup", "the cup"], ["cat", "the cat"]] as const} onChange={setPic} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(128px, 1fr))", gap: 12, margin: "16px 0" }}>
        <div><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>all three</div><ColourPhoto rgb={rgb} label="the photograph in colour" /></div>
        {["red", "green", "blue"].map((n, i) => <div key={n}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>only {n}</div><ColourPhoto rgb={rgb} on={[0, 1, 2].map((k) => k === i)} label={`only the ${n} part`} /></div>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>{["red", "green", "blue"].map((n, i) => <Slider key={n} label={`weight of ${n}`} show={signed(w[i], 1)} value={w[i]} min={-2} max={2} step={0.1} onChange={set(i)} />)}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, margin: "16px 0", alignItems: "center" }}>
        <div style={{ flex: "1 1 190px", maxWidth: 300 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>one map out of three</div><Photo grid={out} signed={minus} max={minus ? 0.8 : Math.max(0.3, sum)} label="the mixture" /></div>
        <div className="picks" style={{ flex: "1 1 200px" }}>{([["grey", [0.3, 0.6, 0.1]], ["what’s red", [1.5, -0.8, -0.8]], ["what’s blue", [-0.8, -0.6, 1.8]], ["red against green", [1, -1, 0]]] as const).map(([n, v]) => <button key={n} className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setW([...v])}>{n}</button>)}</div>
      </div>
      <div style={row}><Tile label="weights of this window" value={3} note="one for each colour" /><Tile label="a window of 3 by 3 would have" value={27} note="9 for each colour" /></div>
      <div role="status" style={say}>{minus ? "Weights below 0 let one colour speak against another. Grey areas nearly vanish, coloured ones stay." : "All weights are above 0, so it’s a kind of grey picture."}</div>
    </LabBox>
  );
}
