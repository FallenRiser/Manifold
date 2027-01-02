"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { big } from "@/lib/say";

// Three ways to get from a maps to b maps: full windows, one window for each map plus a mix of single pixels, and a narrow
// passage in between. Weights only, without biases.

export const count = (a: number, b: number, k: number) => ({ full: k * k * a * b, split: k * k * a + a * b, narrow: Math.round(a * (a / 4) + k * k * (a / 4) ** 2 + (a / 4) * b) });
const M = [16, 32, 64, 128, 256, 512];

export function SplitWindowLab() {
  const [i, setI] = useState(3);
  const [j, setJ] = useState(3);
  const [k, setK] = useState(3);
  const a = M[i], b = M[j], c = count(a, b, k);
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="maps that come in" show={a} value={i} min={0} max={5} step={1} onChange={setI} /><Slider label="maps that go out" show={b} value={j} min={0} max={5} step={1} onChange={setJ} /><Slider label="size of the window" show={`${k} × ${k}`} value={k} min={1} max={9} step={2} onChange={setK} /></div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14 }}>weights of the layer</div>
      <Bars top={Math.max(c.full, c.split, c.narrow)} wide={150} show={big} rows={[{ name: "full windows", value: c.full }, { name: "one for each map, then mix single pixels", value: c.split }, { name: "a narrow passage", value: c.narrow, dim: true }]} />
      <div style={row}><Tile label="split: times fewer" value={(c.full / c.split).toFixed(1)} color="var(--lab)" /><Tile label="narrow: times fewer" value={(c.full / c.narrow).toFixed(1)} /><Tile label="share of the mixing in the split one" value={`${Math.round((a * b * 100) / c.split)}%`} /></div>
      <div role="status" style={say}>{k === 1 ? "With windows of one pixel, there’s nothing to split: they only mix the maps." : c.full / c.split > 0.8 * k * k ? `Close to ${k * k} times fewer, which is as much as this window allows.` : "The more maps, the more the split saves."}</div>
    </LabBox>
  );
}
