"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Tile, row, say, pathOf, r2 } from "@/components/labKit";
import { collapse } from "@/lib/bestpath";
import data from "@/data/more/timetable.json";

// Three ways to train the same network on rows of signals (scripts/more_cases.py, part "timetable"): what it says at every moment.
type Way = { wrong: number; "steps with a symbol": number };
const D = data as unknown as { steps: number; ways: Record<string, Way>; show: Record<string, number[][][]>; truth: { order: number[]; when: number[] }[] };
const INK = ["var(--muted)", "var(--mark-space)", "var(--mark-data)", "var(--mark-trees)", "var(--mark-neural)", "var(--mark-rl)"];
export function SpikesLab() {
  const W = Object.keys(D.ways), [k, setK] = useState(W[W.length - 1]), [n, setN] = useState(0), P = D.show[k][n], T = D.truth[n], arg = P.map((r) => r.indexOf(Math.max(...r))), out = collapse(arg.map((c) => (c ? String(c) : "_"))), right = out.join("") === T.order.join("");
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="how it was trained" value={k} options={W.map((w) => [w, w] as const)} onChange={setK} />
      <div style={{ height: 8 }} />
      <Choose label="recording" value={n} options={D.truth.map((_, i) => [i, `recording ${i + 1}`] as const)} onChange={setN} />
      <div style={{ height: 12 }} />
      <Keys items={[1, 2, 3, 4, 5].map((c) => ({ ink: INK[c], name: `symbol ${c}` }))} />
      <Plot h={210} label={`What the network says at each of ${D.steps} moments`}>{(w) => {
        const b = { l: 40, r: w - 10, t: 34, b: 176 }, x = (t: number) => b.l + (t / (D.steps - 1)) * (b.r - b.l), y = (v: number) => b.b - v * (b.b - b.t), runs: { c: number; a: number; z: number }[] = [];
        T.when.forEach((c, t) => { const q = runs[runs.length - 1]; if (q && q.c === c && T.when[t - 1] === c) q.z = t; else runs.push({ c, a: t, z: t }); });
        return (
          <>
            {runs.filter((q) => q.c).map((q, i) => <g key={i}><rect x={r2(x(q.a - 0.4))} y={6} width={r2(x(q.z + 0.4) - x(q.a - 0.4))} height={18} rx={5} fill={INK[q.c]} opacity={0.85} /><text x={r2((x(q.a) + x(q.z)) / 2)} y={19.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--surface)">{q.c}</text></g>)}
            <Axes x={x} y={y} box={b} xs={[0, 10, 20, 30, 39]} ys={[0, 0.5, 1]} xName="moment" />
            {[1, 2, 3, 4, 5].map((c) => <path key={c} d={pathOf(P.map((r, t) => [x(t), y(r[c])] as const))} fill="none" stroke={INK[c]} strokeWidth={2.4} strokeLinejoin="round" />)}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="it reads" value={<span style={{ fontSize: 22 }}>{out.join(" ") || "–"}</span>} color={right ? "var(--good)" : "var(--bad)"} /><Tile label="right would be" value={<span style={{ fontSize: 22 }}>{T.order.join(" ")}</span>} /><Tile label="wrong symbols, over 1,000 recordings" value={`${Math.round(D.ways[k].wrong * 100)}%`} /></div>
      <div role="status" style={say}>{k === W[W.length - 1] ? "Short spikes, and silence in between. It decided by itself where to speak up. Nobody told it when a symbol begins or ends." : k.startsWith("a guess") ? "It was told that all symbols are equally long and fill the whole recording. That’s wrong, and it learned something wrong." : "It says a symbol for as long as it lasts. Each short doubt in the middle cuts it in two, and then the symbol is read twice."}</div>
    </LabBox>
  );
}
