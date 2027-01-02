"use client";

import { useState } from "react";
import { LabBox, Slider, Choose, Tile, Plot, Axes, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/deskFacts.json";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";

// Twenty patients, one measurement. Healthy ones lie around 12, sick ones around 17 (a made-up column with the same trouble as the 30
// real ones). The model learned with the mean and the spread of everybody. Which numbers scale the batch in use?

export const CELLS = facts.cells as unknown as Record<string, number>;
const MU = 13.9, SD = 3.1, CUT = 0.18;                       // of the training data, and where the model draws its line after scaling
export function ward(sick: number, own: boolean, seed = 3) { const r = mulberry32(seed), n = Math.round(20 * sick), P = Array.from({ length: 20 }, (_, i) => ({ sick: i < n, x: (i < n ? 17 : 12) + bell(r) * 1.7 })), m = own ? P.reduce((s, p) => s + p.x, 0) / 20 : MU, d = own ? Math.sqrt(P.reduce((s, p) => s + (p.x - m) ** 2, 0) / 20) : SD; return { P: P.map((p) => ({ ...p, z: (p.x - m) / d, says: (p.x - m) / d > CUT })), line: m + CUT * d }; }

export function WardScaleLab() {
  const [sick, setSick] = useState(0.4);
  const [own, setOwn] = useState<"stored" | "own">("own");
  const q = ward(sick, own === "own"), ok = q.P.filter((p) => p.says === p.sick).length, H = 190;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="scaled with" value={own} options={[["stored", "the stored mean and spread"], ["own", "the mean and spread of this batch"]] as const} onChange={setOwn} />
      <div style={{ marginTop: 11 }}><Slider label="sick patients in this batch" show={pct(sick)} value={sick} min={0} max={1} step={0.05} onChange={setSick} /></div>
      <Plot h={H} label="twenty patients on a scale, with the line that the model draws" style={{ marginTop: 11 }}>
        {(w) => { const x = (v: number) => 14 + ((v - 7) / 15) * (w - 28); return <><Axes x={x} y={() => 0} box={{ l: 0, r: w, t: 0, b: H - 40 }} xs={[8, 12, 16, 20]} xName="size of the cells" /><rect x={r2(x(q.line))} y={0} width={r2(Math.max(0, w - x(q.line)))} height={H - 40} fill="var(--mark-neural)" opacity={0.13} /><line x1={r2(x(q.line))} x2={r2(x(q.line))} y1={0} y2={H - 40} stroke="var(--ink)" strokeWidth={2} style={{ transition: "all var(--t-2) var(--glide)" }} />{q.P.map((p, i) => <g key={i}><circle cx={r2(x(p.x))} cy={22 + (i % 7) * 18} r={7.5} fill={p.sick ? "var(--mark-neural)" : "var(--mark-data)"} />{p.says !== p.sick && <circle cx={r2(x(p.x))} cy={22 + (i % 7) * 18} r={11} fill="none" stroke="var(--bad)" strokeWidth={2.4} />}</g>)}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 11px" }}>Orange: really sick. Yellow: healthy. To the right of the line, the model says “sick”. Red ring: a mistake.</div>
      <div style={row}><Tile label="right in this batch" value={`${ok} of 20`} color={ok >= 18 ? "var(--good)" : ok < 14 ? "var(--bad)" : undefined} /><Tile label="the real data, 30 columns" value={pct(own === "stored" ? CELLS["scaled with the stored numbers"] : sick >= 0.75 ? CELLS["each batch by itself, a ward with 90% sick"] : sick <= 0.15 ? CELLS["each batch by itself, a screening with 5% sick"] : CELLS["each batch by itself, mixed patients"])} note={own === "stored" ? "any mixture" : sick >= 0.75 ? "a ward, 90% sick" : sick <= 0.15 ? "a screening, 5% sick" : "mixed patients"} /></div>
      <div role="status" style={say}>{own === "stored" ? "The line stays where it was in training. It doesn’t matter who happens to be in the batch." : sick > 0.75 ? "Nearly everybody is sick, so the batch’s mean is high, and the line has moved along with it. Sick people are declared healthy because they’re average here." : sick < 0.2 ? "Nearly everybody is healthy, and the line moves down until some of them count as sick." : "As long as the mixture is as in training, you don’t notice anything. That’s what makes it dangerous."}</div>
    </LabBox>
  );
}
