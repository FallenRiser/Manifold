"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { Photo } from "@/components/pixDraw";
import { DIGITS, type Grid } from "@/lib/convo";
import facts from "@/data/convFacts.json";

// A digit, bent in the ways that networks are trained with, and what each way brought with 5, 20 and 100 pictures for each
// digit (scripts/conv_cases.py, part "bend"; mean of five starts).

const B = facts.bend as unknown as Record<string, { mean: number }>;
/** reads a picture at a place between pixels */
const at = (P: Grid, y: number, x: number) => { const a = Math.floor(y), b = Math.floor(x), f = y - a, g = x - b, v = (i: number, j: number) => P[i]?.[j] ?? 0; return (1 - f) * ((1 - g) * v(a, b) + g * v(a, b + 1)) + f * ((1 - g) * v(a + 1, b) + g * v(a + 1, b + 1)); };
export function bend(P: Grid, turn: number, dx: number, dy: number, mirror: boolean): Grid {
  const a = (turn * Math.PI) / 180, m = 3.5, out = Array.from({ length: 24 }, (_, i) => Array.from({ length: 24 }, (_, j) => { const y = (i + 0.5) / 3 - 0.5 - m - dy, x0 = (j + 0.5) / 3 - 0.5 - m - dx, x = mirror ? -x0 : x0; return at(P, Math.sin(a) * x + Math.cos(a) * y + m, Math.cos(a) * x - Math.sin(a) * y + m); }));
  return out;
}
export const WAYS: [string, string][] = [["nothing", "pictures as they are"], ["move", "moved a little"], ["turn", "turned a little"], ["move turn", "moved and turned"], ["rub", "a square rubbed out"], ["mirror", "mirrored"]];

export function BendDigitsLab() {
  const [k, setK] = useState(12);
  const [turn, setTurn] = useState(12);
  const [dx, setDx] = useState(0);
  const [mirror, setMirror] = useState(false);
  const [n, setN] = useState<5 | 20 | 100>(5);
  const d = DIGITS(), rows = WAYS.map(([w, t]) => ({ name: t, value: B[`${n} ${w}`].mean, dim: w === "mirror" })), best = rows.reduce((a, b) => (b.value > a.value ? b : a));
  return (
    <LabBox accent="var(--c-clustering)">
      <div className="picks" role="group" aria-label="digit">{d.map((q, i) => (i % 2 ? null : <button key={i} className={`pick${k === i ? " on" : ""}`} onClick={() => setK(i)} style={k === i ? { ["--ask" as string]: "var(--lab)" } : { background: "var(--surface-2)" }}>{q.y}</button>))}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, margin: "14px 0", alignItems: "center" }}>
        <div style={{ flex: "1 1 130px", maxWidth: 170 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>as it was</div><Photo grid={bend(d[k].px, 0, 0, 0, false)} max={1} label={`the digit ${d[k].y}`} /></div>
        <div style={{ flex: "1 1 130px", maxWidth: 170 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>bent</div><Photo grid={bend(d[k].px, turn, dx, 0, mirror)} max={1} label={`the digit ${d[k].y}, bent`} /></div>
        <div style={{ flex: "2 1 200px", minWidth: 0, display: "grid", gap: 8 }}><Slider label="turn" show={`${turn}°`} value={turn} min={-180} max={180} step={4} onChange={setTurn} /><Slider label="move" show={`${dx} px`} value={dx} min={-3} max={3} step={0.5} onChange={setDx} /><Choose label="mirror" value={mirror ? "yes" : "no"} options={[["no", "as it is"], ["yes", "mirrored"]] as const} onChange={(v) => setMirror(v === "yes")} /></div>
      </div>
      <Choose label="pictures for each digit in training" value={n} options={[[5, "5 pictures of each digit"], [20, "20 of each"], [100, "100 of each"]] as const} onChange={setN} />
      <Bars top={1} wide={142} show={(v) => pct(v, 1)} rows={rows} />
      <div style={row}><Tile label="best with this many pictures" value={best.name} note={pct(best.value, 1)} color="var(--lab)" /><Tile label="gain over “as they are”" value={`${((best.value - rows[0].value) * 100).toFixed(1)} points`} /></div>
      <div role="status" style={say}>{Math.abs(turn) > 60 ? `Is that still a ${d[k].y}? If you turn a 6 far enough, it’s a 9, and the label is wrong.` : mirror ? `A mirrored ${d[k].y}. ${[2, 3, 4, 5, 6, 7, 9].includes(d[k].y) ? "Nobody writes it like this, so it teaches something that isn’t true." : "This one hardly changes. Most others do."}` : "Still the same digit, and yet a new picture for the network."}</div>
    </LabBox>
  );
}
