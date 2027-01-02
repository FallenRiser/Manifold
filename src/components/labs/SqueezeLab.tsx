"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/seqFacts.json";

// A reader packs a list of digits into one vector, a writer has to unpack it. Share of digits that come back right, for
// three sizes of the vector (scripts/seq_tasks.py, part "squeeze"; mean of three starts, trained on lengths 1 to 16).

const S = facts.squeeze as unknown as { lengths: number[] } & Record<string, number[]>;
const SIZES = [32, 64, 128] as const, INK = { 32: "var(--mark-neural)", 64: "var(--mark-data)", 128: "var(--lab)" };

export function SqueezeLab() {
  const [size, setSize] = useState<32 | 64 | 128>(32);
  const [at, setAt] = useState(2);
  const H = 250, L = S.lengths[at], p = S[String(size)][at], whole = p ** L;
  return (
    <LabBox>
      <Choose label="numbers in the vector" value={size} options={SIZES.map((s) => [s, `${s} numbers`] as const)} onChange={setSize} />
      <Plot h={H} label="Share of digits that come back, by length of the list" style={{ marginTop: 10 }}>
        {(w) => {
          const box = { l: 46, r: w - 12, t: 24, b: H - 44 }, x = (v: number) => box.l + ((v - 1) / 20) * (box.r - box.l), y = (v: number) => box.t + (1 - v) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={box} xs={S.lengths} ys={[0, 0.25, 0.5, 0.75, 1]} fy={(v) => pct(v)} xName="digits in the list" yName="digits that come back right" />
              <line x1={box.l} x2={box.r} y1={r2(y(0.1))} y2={r2(y(0.1))} stroke="var(--muted)" strokeDasharray="4 4" /><text x={box.l + 8} y={r2(y(0.1) - 5)} fontSize={12} fill="var(--muted)">guessing</text>
              {SIZES.map((s) => <g key={s} opacity={s === size ? 1 : 0.35}><path d={S[String(s)].map((v, i) => `${i ? "L" : "M"}${r2(x(S.lengths[i]))} ${r2(y(v))}`).join("")} fill="none" stroke={INK[s]} strokeWidth={s === size ? 3 : 2} strokeLinejoin="round" />{S[String(s)].map((v, i) => <circle key={i} cx={r2(x(S.lengths[i]))} cy={r2(y(v))} r={i === at && s === size ? 6.5 : 3.5} fill={INK[s]} />)}</g>)}
            </>
          );
        }}
      </Plot>
      <Slider label="digits in the list" show={L} value={at} min={0} max={S.lengths.length - 1} step={1} onChange={setAt} />
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="each digit comes back right" value={pct(p)} color={INK[size]} />
        <Tile label="so of a list of this length" value={`${(p * L).toFixed(1)} of ${L}`} note="digits right, on average" />
      </div>
      <div role="status" style={say}>{L > 16 ? "Longer than anything it was trained on." : p > 0.98 ? "It fits. The vector holds the whole list." : whole > 0.2 ? "It starts to spill over." : "The list doesn’t fit any more. A larger vector helps, and then it’s full again a little later."}</div>
    </LabBox>
  );
}
