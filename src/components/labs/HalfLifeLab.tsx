"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2, pct } from "@/components/labKit";

// A bank of memories, each keeping its own fixed share at every step. Together they cover short and long distances.

const KEEP = [0.5, 0.9, 0.98, 0.996, 0.9995];
const INK = ["var(--mark-neural)", "var(--mark-data)", "var(--mark-trees)", "var(--lab)", "var(--mark-space)"];
export const halfLife = (k: number) => Math.log(0.5) / Math.log(k);
/** steps on a scale where each part is a factor of ten */
const step = (v: number) => Math.round(10 ** (v / 100) - 1);

export function HalfLifeLab() {
  const [v, setV] = useState(130);
  const [own, setOwn] = useState(20);
  const n = step(v), k = 1 - 10 ** (-own / 10), all = [...KEEP, k], H = 250;
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="steps since it was written" show={n.toLocaleString("en-US")} value={v} min={0} max={400} step={2} onChange={setV} />
        <Slider label="your own memory keeps, at each step" show={pct(k, k > 0.99 ? 2 : 1)} value={own} min={3} max={40} step={1} onChange={setOwn} />
      </div>
      <Plot h={H} label="What is left in each memory" style={{ marginTop: 10 }}>
        {(w) => {
          const box = { l: 46, r: w - 12, t: 24, b: H - 42 }, x = (q: number) => box.l + (q / 400) * (box.r - box.l), y = (p: number) => box.b - p * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={box} xs={[0, 104.1, 204.3, 304.3, 400]} fx={(q) => ({ 0: "0", 104: "10", 204: "100", 304: "1,000", 400: "10,000" })[Math.floor(q)] ?? ""} ys={[0, 0.5, 1]} fy={(p) => pct(p)} xName="steps" yName="what is left" />
              {all.map((q, i) => <path key={i} d={Array.from({ length: 101 }, (_, j) => `${j ? "L" : "M"}${r2(x(j * 4))} ${r2(y(q ** step(j * 4)))}`).join("")} fill="none" stroke={i === 5 ? "var(--ink)" : INK[i]} strokeWidth={i === 5 ? 3 : 2.2} strokeDasharray={i === 5 ? "7 4" : undefined} />)}
              <line x1={r2(x(v))} x2={r2(x(v))} y1={box.t} y2={box.b} stroke="var(--ink)" strokeDasharray="3 4" />
            </>
          );
        }}
      </Plot>
      <div style={{ ...row, marginTop: 8 }}>{all.map((q, i) => <Tile key={i} label={i === 5 ? "yours" : `keeps ${pct(q, q > 0.99 ? (q > 0.999 ? 2 : 1) : 0)}`} value={pct(q ** n, q ** n < 0.01 && q ** n > 1e-4 ? 1 : 0)} color={i === 5 ? undefined : INK[i]} note={`half is gone after ${Math.round(halfLife(q)).toLocaleString("en-US")}`} />)}</div>
      <div role="status" style={say}>{n > 1400 ? "Only the most patient memories still know anything." : n < 3 ? "Just written: everybody still has it." : "The quick ones have moved on to newer things, the slow ones still hold it."}</div>
    </LabBox>
  );
}
