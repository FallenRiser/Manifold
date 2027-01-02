"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, pair, row, say, pct, r2 } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import data from "@/data/more/touching.json";

// Round cells that touch, and three ways of saying which pixel belongs to which (scripts/more_cases.py, part "touching").
type Show = { px: string[]; true: string[]; ways: Record<string, string[]>; arrows: number[][] };
const D = data as unknown as { ways: Record<string, Record<string, { "counted right": number; "cells found": number }>>; show: Show[] };
const W = [["pieces that hang together", "pieces that hang together"], ["cut at the narrow places", "cut at the narrow places"], ["arrows to the middle", "arrows to the middle"]] as const;
const INK = ["var(--mark-space)", "var(--mark-data)", "var(--mark-clustering)", "var(--mark-classification)", "var(--c-dimred)", "var(--c-data)", "var(--c-neural)", "var(--c-clustering)"], S = 32;
const kinds = (m: string[]) => new Set(m.join("").replace(/\./g, "")).size;
/** pixels coloured by the thing they're said to belong to, with a line where two things meet */
function Groups({ map, label, arrows }: { map: string[]; label: string; arrows?: number[][] }) {
  const at = (r: number, c: number) => map[r]?.[c] ?? ".", col = (k: string) => INK[(k.charCodeAt(0) - 97) % INK.length];
  return (
    <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={label} style={{ width: "100%", display: "block", borderRadius: 8, background: "var(--surface-2)" }} shapeRendering="crispEdges">
      {map.flatMap((line, r) => [...line].map((k, c) => (k === "." ? null : <rect key={`${r}-${c}`} x={c} y={r} width={1.02} height={1.02} fill={col(k)} opacity={arrows ? 0.45 : 0.9} />)))}
      {map.flatMap((line, r) => [...line].flatMap((k, c) => (k === "." ? [] : [[0, 1], [1, 0]].map(([a, b]) => { const o = at(r + a, c + b); return o === "." || o === k ? null : <line key={`${r}-${c}-${a}`} x1={c + b} y1={r + a} x2={c + 1} y2={r + 1} stroke="var(--canvas)" strokeWidth={0.45} />; }))))}
      {arrows && <g shapeRendering="auto" stroke="var(--ink)" strokeWidth={0.16}>{map.flatMap((line, r) => [...line].map((k, c) => { if (k === "." || (r + c) % 2) return null; const dx = arrows[r][c], dy = arrows[r + S][c]; return dx || dy ? <g key={`${r}-${c}`}><line x1={c + 0.5} y1={r + 0.5} x2={r2(c + 0.5 + dx)} y2={r2(r + 0.5 + dy)} opacity={0.5} /><circle cx={c + 0.5} cy={r + 0.5} r={0.17} fill="var(--ink)" stroke="none" /></g> : null; }))}</g>}
    </svg>
  );
}
export function TouchingCellsLab() {
  const [i, setI] = useState(0), [w, setW] = useState<string>(W[0][0]), [show, setShow] = useState(true), s = D.show[i], m = s.ways[w], n = kinds(m), real = kinds(s.true), q = D.ways.touching[w], arrows = w === W[2][0];
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="how pixels are put together" value={w} options={W} onChange={setW} />
      <div style={{ height: 8 }} />
      <Choose label="picture" value={i} options={D.show.map((_, k) => [k, `picture ${k + 1}`] as const)} onChange={setI} />
      <div style={{ ...pair, marginTop: 16, maxWidth: 640, marginInline: "auto" }}>
        <div><div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 5 }}>what the camera sees</div><Photo grid={s.px.map((r) => [...r].map((v) => +v / 9))} label={`cells under a microscope, picture ${i + 1}`} /></div>
        <div><div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 5 }}>one colour for each thing found</div><Groups map={m} label={`${n} things found`} arrows={arrows && show ? s.arrows : undefined} /></div>
      </div>
      {arrows && <button type="button" className="pick" style={{ background: "var(--surface-2)", marginTop: 12 }} onClick={() => setShow(!show)}>{show ? "Hide the arrows" : "Show the arrows"}</button>}
      <div style={{ ...row, marginTop: 12 }}><Tile label="counted here" value={`${n} of ${real}`} color={n === real ? "var(--good)" : "var(--bad)"} /><Tile label="pictures counted right" value={pct(q["counted right"])} note="300 new ones, all with cells that touch" /><Tile label="cells found" value={pct(q["cells found"])} note="overlap above one half" /></div>
      <div role="status" style={say}>{w === W[0][0] ? (n < real ? "Every pixel is labelled rightly as “cell”, and yet the count is wrong. Whatever touches becomes one." : "Nothing touches here, so it works.") : w === W[1][0] ? (n === real ? "The narrow waists give the border away. No network needed for this step." : "It cut at the wrong places: a waist that isn’t one, or none where two cells overlap a lot.") : "Every pixel says where the middle of its own cell is. Pixels that point to the same spot belong together, even at the border."}</div>
    </LabBox>
  );
}
