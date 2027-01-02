"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Slider, Tile, row, say, pct, pathOf, r2 } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import data from "@/data/more/mixed.json";
import shown from "@/data/more/sharp.json";

// Two digits blended, and what that did in training: right answers and certainty for 50, 200 and 1,000 pictures
// (scripts/more_cases.py, part "mixed"). The ten digits come from the same test pictures as in part "sharp".
type R = { right: number; from: number; to: number; sure: number };
const D = data as unknown as { sizes: number[]; ways: Record<string, R[]> }, REAL = (shown as unknown as { real: number[][] }).real;
const W = Object.keys(D.ways), INK = ["var(--muted)", "var(--mark-space)", "var(--mark-trees)", "var(--lab)", "var(--mark-data)"];
export function BlendTwoLab() {
  const [a, setA] = useState(3), [b, setB] = useState(7), [l, setL] = useState(0.7), [k, setK] = useState(W[3]), [n, setN] = useState(0), mix = REAL[a].map((v, i) => (l * v + (1 - l) * REAL[b][i]) / 9), grid = (v: number[]) => Array.from({ length: 8 }, (_, r) => v.slice(r * 8, r * 8 + 8)), q = D.ways[k][n], base = D.ways[W[0]][n];
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={row}><div style={{ display: "flex", gap: 9, alignItems: "center", fontSize: 13.5, color: "var(--muted)" }}>first <Choose label="first digit" value={a} options={[0, 1, 3, 5].map((d) => [d, String(d)] as const)} onChange={setA} /></div><div style={{ display: "flex", gap: 9, alignItems: "center", fontSize: 13.5, color: "var(--muted)" }}>second <Choose label="second digit" value={b} options={[2, 7, 8, 9].map((d) => [d, String(d)] as const)} onChange={setB} /></div></div>
      <div style={{ margin: "12px 0" }}><Slider label="how much of the first" show={pct(l)} value={l} min={0} max={1} step={0.05} onChange={setL} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, maxWidth: 420, margin: "0 auto 6px" }}><Photo grid={grid(REAL[a].map((v) => v / 9))} label={`a ${a}`} /><Photo grid={grid(REAL[b].map((v) => v / 9))} label={`a ${b}`} /><Photo grid={grid(mix)} label={`${pct(l)} of the ${a} and ${pct(1 - l)} of the ${b}`} /></div>
      <div style={{ textAlign: "center", fontSize: 14, color: "var(--ink)", marginBottom: 16 }}>the right answer for the third one: <b>{pct(l)} “{a}”, {pct(1 - l)} “{b}”</b></div>
      <Choose label="trained with" value={k} options={W.map((w) => [w, w] as const)} onChange={setK} />
      <div style={{ height: 8 }} /><Choose label="how many pictures" value={n} options={D.sizes.map((s, i) => [i, `${s.toLocaleString("en-US")} pictures`] as const)} onChange={setN} />
      <div style={{ height: 12 }} />
      <Keys items={W.map((w, i) => ({ ink: INK[i], name: w }))} />
      <Plot h={190} label="share of new digits read right, for five ways of training and three sizes">{(w) => { const x = (i: number) => 60 + i * ((w - 90) / 2), y = (v: number) => 150 - ((v - 0.76) / 0.24) * 136; return <><Axes x={(v) => v} y={y} box={{ l: 40, r: w - 8, t: 12, b: 156 }} ys={[0.8, 0.9, 1]} fy={(v) => pct(v)} xName="pictures to learn from" />{D.sizes.map((s, i) => <text key={s} x={r2(x(i))} y={174} textAnchor="middle" fontSize={12} fill="var(--muted)">{s.toLocaleString("en-US")}</text>)}{W.map((m, j) => <path key={m} d={pathOf(D.ways[m].map((r, i) => [x(i), y(r.right)] as const))} fill="none" stroke={INK[j]} strokeWidth={m === k ? 3.4 : 1.6} opacity={m === k ? 1 : 0.6} />)}<circle cx={r2(x(n))} cy={r2(y(q.right))} r={6} fill={INK[W.indexOf(k)]} stroke="var(--canvas)" strokeWidth={2} /></>; }}</Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="read right" value={pct(q.right, 1)} note={`five starts: ${pct(q.from)} to ${pct(q.to)}`} color={q.right > base.right + 0.004 ? "var(--good)" : q.right < base.right - 0.004 ? "var(--bad)" : undefined} /><Tile label="how sure it is, on average" value={pct(q.sure)} note={q.sure > q.right + 0.03 ? "too sure" : q.sure < q.right - 0.03 ? "too modest" : "about right"} /></div>
      <div role="status" style={say}>{k === W[0] ? "The starting point: only the pictures as they are." : q.right > base.right + 0.004 ? `${((q.right - base.right) * 100).toFixed(1)} points better than without.` : q.right < base.right - 0.004 ? `${((base.right - q.right) * 100).toFixed(1)} points worse than without. ${k.includes("moved") ? "These digits are always centred and fill the picture, so moving cuts pieces off." : "In eight by eight pixels, a covered piece is a big loss."}` : "No difference to speak of."}</div>
    </LabBox>
  );
}
