"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, num } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { DIGITS } from "@/lib/convo";

// A digit, twice as large, cut into tiles and laid in a row. Shuffled, the row holds the same tiles in another order.

type Grid = number[][];
const SIDE = 16;
const large = (P: Grid): Grid => P.flatMap((r) => { const q = r.flatMap((v) => [v, v]); return [q, [...q]]; });
export const cut = (P: Grid, t: number) => Array.from({ length: (SIDE / t) ** 2 }, (_, k) => { const y = Math.floor(k / (SIDE / t)) * t, x = (k % (SIDE / t)) * t; return P.slice(y, y + t).map((r) => r.slice(x, x + t)); });
export function order(n: number, seed: number) { const o = Array.from({ length: n }, (_, i) => i); if (!seed) return o; const r = mulberry32(seed); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; }

export function TileWordsLab() {
  const [t, setT] = useState(4);
  const [seed, setSeed] = useState(0);
  const [i, setI] = useState(5);
  const D = DIGITS(), W = cut(large(D[i].px), t), o = order(W.length, seed), n = SIDE / t;
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px" }}><Choose label="tiles" value={t} options={[[8, "8 by 8"], [4, "4 by 4"], [2, "2 by 2"]] as const} onChange={setT} /><div style={{ flex: "1 1 200px" }}><Slider label="another digit" show={seed ? "a …?" : `a ${D[i].y}`} value={i} min={0} max={D.length - 1} step={1} onChange={setI} /></div></div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${n}, 1fr)`, gap: t === 2 ? 3 : 6, width: "min(100%, 270px)", margin: "16px auto" }}>{o.map((k, j) => <Photo key={j} grid={W[k]} max={1} label={`tile ${k + 1}`} style={{ borderRadius: 4 }} />)}</div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 6 }}>As a sentence, the way the network reads it:</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 13 }}>{o.map((k, j) => <span key={j} style={{ width: t === 2 ? 19 : 30 }}><Photo grid={W[k]} max={1} label="" style={{ borderRadius: 3 }} /></span>)}</div>
      <div style={{ display: "flex", gap: 9, marginBottom: 12 }}><button className="pick" onClick={() => setSeed(seed + 1)} style={{ background: "var(--surface-2)" }}>shuffle the tiles</button><button className="pick" disabled={!seed} onClick={() => setSeed(0)} style={{ background: "var(--surface-2)" }}>back in order</button></div>
      <div style={row}><Tile label="words" value={W.length} /><Tile label="numbers per word" value={t * t} /><Tile label="pairs that look at each other" value={num(W.length ** 2)} /></div>
      <div role="status" style={say}>{seed ? "The same tiles, in another order. A transformer without vectors for the places sees no difference at all." : t === 8 ? "Four large words. Cheap, but each one is a small picture that has to be understood in one go." : t === 2 ? "64 tiny words. Each one says hardly anything by itself, and there are 4,096 pairs." : "16 words. You can still see strokes and corners in them."}</div>
    </LabBox>
  );
}
