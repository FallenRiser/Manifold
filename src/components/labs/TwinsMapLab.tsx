"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Tile, row, say, r2, pct } from "@/components/labKit";
import { stored } from "@/lib/trays";

// 300 digits that the network has never seen, at any place on the canvas, laid out by their first two main directions. Before
// training, and after learning from pairs without a single label (scripts/see_cases.py, part "twins").

type P = [number, number, number];
const INK = ["#e4572e", "#f2a541", "#cdb93a", "#8cc152", "#2ea87e", "#35b5c9", "#4a7fe0", "#8e6bd6", "#d568b2", "#8f8a80"];
/** how often one of the five nearest neighbours on the map is the same digit */
export function company(M: P[]) { let s = 0; M.forEach((a, i) => { const d = M.map((b, j) => [j === i ? 9 : Math.hypot(a[0] - b[0], a[1] - b[1]), b[2]] as const).sort((p, q) => p[0] - q[0]).slice(0, 5); s += d.filter((q) => q[1] === a[2]).length / 5; }); return s / M.length; }

export function TwinsMapLab() {
  const [k, setK] = useState<"before" | "after">("before");
  const [y, setY] = useState<number | null>(null);
  const M = stored<P[]>(`map ${k}`), H = 350, c = company(M);
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="network" value={k} options={[["before", "before training"], ["after", "after, without any labels"]] as const} onChange={setK} />
      <Plot h={H} label={`300 digits as dots, ${k} training`} style={{ marginTop: 12 }}>
        {(w) => { const x = (v: number) => r2(w / 2 + v * (w / 2 - 14)), z = (v: number) => r2(H / 2 - v * (H / 2 - 14)); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{M.map((p, i) => <g key={i} opacity={y === null || p[2] === y ? 1 : 0.13} style={{ transition: "opacity var(--t-2) linear" }}><circle cx={x(p[0])} cy={z(p[1])} r={8} fill={INK[p[2]]} style={{ transition: "cx var(--t-3) var(--glide), cy var(--t-3) var(--glide)" }} /><text x={x(p[0])} y={r2(z(p[1]) + 3.7)} fontSize={10.5} fontWeight={700} textAnchor="middle" fill="#111">{p[2]}</text></g>)}</>; }}
      </Plot>
      <div className="picks" role="group" aria-label="show only one digit" style={{ margin: "12px 0" }}>{Array.from({ length: 10 }, (_, i) => <button key={i} className={`pick${y === i ? " on" : ""}`} aria-pressed={y === i} onClick={() => setY(y === i ? null : i)} style={{ ["--ask" as string]: "var(--lab)", ...(y === i ? {} : { background: "var(--surface-2)" }), padding: "5px 11px" }}>{i}</button>)}</div>
      <div style={row}><Tile label="of the five nearest neighbours, the same digit" value={pct(c)} note="by chance: about 10%" color={c > 0.5 ? "var(--good)" : undefined} /><Tile label="labels used in training" value="0" /></div>
      <div role="status" style={say}>{k === "before" ? "Random weights. What lies close together here mostly has equally much ink or lies in a similar place." : "The same digits drift together, although nobody ever said which is which. The colours only came in afterwards. And it’s only a flat map of 64 numbers: some clumps that overlap here are apart in reality."}</div>
    </LabBox>
  );
}
