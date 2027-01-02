"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { grid, NETS, through, wrong, type Net } from "@/lib/gen";
import { DIGITS } from "@/lib/convo";

// 128 units, and a price for each one that's on. A digit is put together from the few strokes whose units are on.
// Two networks: one whose units may only add ink, and one whose units may also take it away.

type S = { enc: Net; W: number[][]; b: number[] };
export type Kind = "strokes" | "sparse";
const N = (kind: Kind) => NETS[kind] as S;
export function units(x: number[], kind: Kind = "strokes") { const h = through(N(kind).enc, x); return h.map((v, i) => [v, i] as [number, number]).filter(([v]) => v > 1e-3).sort((a, b) => b[0] - a[0]); }
export function build(on: [number, number][], kind: Kind = "strokes") { const out = [...N(kind).b]; on.forEach(([v, i]) => N(kind).W.forEach((r, p) => (out[p] += v * r[i]))); return out; }

export function SparseUnitsLab() {
  const [n, setN] = useState(0);
  const [k, setK] = useState(99);
  const [kind, setKind] = useState<Kind>("strokes");
  const D = DIGITS(), d = D[n % D.length], x = d.px.flat(), on = units(x, kind), use = on.slice(0, k), y = build(use, kind), big = on[0]?.[0] ?? 1;
  const pic = (i: number) => { const w = N(kind).W.map((r) => r[i]), m = Math.max(...w.map(Math.abs)); return Array.from({ length: 8 }, (_, a) => w.slice(a * 8, a * 8 + 8).map((v) => Math.round((v / m) * 100) / 100)); };
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ marginBottom: 14 }}><Choose label="what a unit may do" value={kind} options={[["strokes", "only add ink"], ["sparse", "add ink and take it away"]] as const} onChange={(v) => { setKind(v); setK(99); }} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="another digit" show={`a ${d.y}`} value={n} min={0} max={Math.min(D.length, 30) - 1} step={1} onChange={(v) => { setN(v); setK(99); }} /><Slider label="use only the strongest units" show={Math.min(k, on.length)} value={Math.min(k, on.length)} min={0} max={on.length} step={1} onChange={setK} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, margin: "16px 0", alignItems: "center" }}>
        <figure style={{ margin: 0, width: 116 }}><Photo grid={d.px} max={1} label={`the digit ${d.y}`} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>the digit</figcaption></figure>
        <div style={{ flex: "1 1 250px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(54px, 1fr))", gap: 7 }}>{on.map(([v, i], j) => <span key={i} style={{ opacity: j < k ? 1 : 0.22, transition: "opacity var(--t-2)" }}><Photo grid={pic(i)} signed={kind === "sparse"} max={1} label={`stroke of unit ${i + 1}, strength ${v.toFixed(1)}`} style={{ borderRadius: 6 }} /><span style={{ display: "block", height: 5, marginTop: 3, borderRadius: 3, background: "var(--lab)", width: `${((v / big) * 100).toFixed(0)}%` }} /></span>)}</div>
        <figure style={{ margin: 0, width: 116 }}><Photo grid={grid(y)} max={1} label="put together from the strokes" /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>put together</figcaption></figure>
      </div>
      <div style={row}><Tile label="units that are on" value={on.length} note="of 128" /><Tile label="used" value={use.length} /><Tile label="mistake" value={wrong(y, x).toFixed(3)} color={wrong(y, x) < 0.02 ? "var(--good)" : undefined} /></div>
      <div role="status" style={say}>{use.length === 0 ? "Without any unit, there’s only what all digits have in common." : use.length < on.length / 2 ? kind === "sparse" ? "Even the strongest ones alone aren’t much to look at." : "The strongest strokes alone already show what it’s meant to be." : kind === "sparse" ? "Blue adds, orange takes away. Together they’re exact. One by one, they say nothing to a human eye." : "Pieces of strokes from a common kit. Each digit takes other ones."}</div>
    </LabBox>
  );
}
