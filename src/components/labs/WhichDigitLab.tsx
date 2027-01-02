"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { grid, through, type Net } from "@/lib/mlp";
import data from "@/data/more/which.json";

// The drawer of a conditional variational autoencoder, live: four numbers for the style and one switch for the digit
// (scripts/more_cases.py, part "which").
const D = data as unknown as { net: Net; styles: number[][]; from: number[][] };
export const drawn = (digit: number, z: number[]) => through(D.net, [...z, ...Array.from({ length: 10 }, (_, k) => (k === digit ? 1 : 0))]);
const HAND = ["hand of a real 3", "hand of a real 7", "hand of a real 1"];
export function WhichDigitLab() {
  const [d, setD] = useState(3), [z, setZ] = useState<number[]>(D.styles[0].map((v) => Math.round(v * 10) / 10)), set = D.styles.findIndex((s) => s.every((v, i) => Math.abs(v - z[i]) < 0.06));
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="which digit, please?" value={d} options={Array.from({ length: 10 }, (_, k) => [k, String(k)] as const)} onChange={setD} />
      <div style={{ display: "grid", gridTemplateColumns: "minmax(120px, 190px) 1fr", gap: 18, margin: "16px 0", alignItems: "center" }}>
        <Photo grid={grid(drawn(d, z))} label={`the network's drawing of a ${d}`} />
        <div>{z.map((v, i) => <div key={i} style={{ marginBottom: 6 }}><Slider label={`style, number ${i + 1}`} show={v.toFixed(1).replace("-", "−")} value={v} min={-2.5} max={2.5} step={0.1} onChange={(q) => setZ(z.map((o, j) => (j === i ? q : o)))} /></div>)}</div>
      </div>
      <Choose label="take the style from a picture" value={set} options={HAND.map((h, i) => [i, h] as const)} onChange={(i) => setZ(D.styles[i].map((v) => Math.round(v * 10) / 10))} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "16px 0 6px" }}>All ten digits in this style:</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 4 }}>{Array.from({ length: 10 }, (_, k) => <button key={k} type="button" onClick={() => setD(k)} aria-label={`digit ${k}`} style={{ padding: 0, border: k === d ? "2px solid var(--lab)" : "2px solid transparent", borderRadius: 6, background: "none", cursor: "pointer" }}><Photo grid={grid(drawn(k, z))} label={`${k} in this style`} /></button>)}</div>
      <div style={{ height: 12 }} />
      <div style={row}><Tile label="you ask for" value={d} /><Tile label="the four numbers decide" value={<span style={{ fontSize: 17 }}>how it’s written</span>} note="slant, width, thickness, …" /></div>
      <div role="status" style={say}>{set >= 0 ? `The style of a real ${[3, 7, 1][set]}, worn by all ten digits. One hand, ten figures.` : "Two separate handles: one for what, one for how. Move a style number and watch all ten digits lean together."}</div>
    </LabBox>
  );
}
