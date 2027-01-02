"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { big } from "@/lib/say";
import facts from "@/data/attnFacts.json";

// Time to read a text once, measured on an ordinary processor with three threads: one layer of attention with 4 heads
// against one GRU, both with 64 numbers (scripts/attn_cases.py, part "cost").

const R = (facts.cost as unknown as { read: [number, number, number][] }).read;

export function SquareBillLab() {
  const [i, setI] = useState(3);
  const [n, a, g] = R[i], H = 270, top = Math.max(...R.flatMap((r) => [r[1], r[2]]));
  return (
    <LabBox>
      <Plot h={H} label="Time to read a text, by its length">
        {(w) => {
          const box = { l: 56, r: w - 12, t: 24, b: H - 42 }, lo = 0.1, x = (v: number) => box.l + (Math.log2(v / 128) / 6) * (box.r - box.l), y = (v: number) => box.b - (Math.log10(Math.max(lo, v) / lo) / Math.log10((top * 1.5) / lo)) * (box.b - box.t), path = (k: 1 | 2) => R.map((r, j) => `${j ? "L" : "M"}${r2(x(r[0]))} ${r2(y(r[k]))}`).join("");
          return (
            <>
              <Axes x={x} y={y} box={box} xs={R.map((r) => r[0])} ys={[0.1, 1, 10, 100, 1000].filter((v) => v < top * 1.5)} fx={(v) => (w < 460 && Math.log2(v) % 2 === 0 ? "" : big(v))} fy={(v) => `${big(v)} ms`} xName="words in the text" yName="time" />
              <path d={path(1)} fill="none" stroke="var(--mark-neural)" strokeWidth={2.8} strokeLinejoin="round" /><path d={path(2)} fill="none" stroke="var(--lab)" strokeWidth={2.8} strokeLinejoin="round" />
              {R.map((r, j) => <g key={j}><circle cx={r2(x(r[0]))} cy={r2(y(r[1]))} r={j === i ? 6.5 : 3.5} fill="var(--mark-neural)" /><circle cx={r2(x(r[0]))} cy={r2(y(r[2]))} r={j === i ? 6.5 : 3.5} fill="var(--lab)" /></g>)}
            </>
          );
        }}
      </Plot>
      <Slider label="words in the text" show={big(n)} value={i} min={0} max={R.length - 1} step={1} onChange={setI} />
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="attention" value={`${a < 10 ? a.toFixed(1) : big(Math.round(a))} ms`} color="var(--mark-neural)" note={i ? `${(a / R[i - 1][1]).toFixed(1)} times as much as for half the text` : undefined} />
        <Tile label="GRU" value={`${g < 10 ? g.toFixed(1) : big(Math.round(g))} ms`} color="var(--lab)" note={i ? `${(g / R[i - 1][2]).toFixed(1)} times as much as for half the text` : undefined} />
        <Tile label="numbers in the table of scores" value={big(4 * n * n)} note="four heads" />
      </div>
      <div role="status" style={say}>{a < g ? "Attention is faster here: all words are worked out side by side, while the GRU goes one by one." : "Now the square has caught up with it."}</div>
    </LabBox>
  );
}
