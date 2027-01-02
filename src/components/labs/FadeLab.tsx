"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { sci } from "@/components/labs/LayerSlopeLab";
import facts from "@/data/seqFacts.json";

// How much of the gradient is left n steps before the end, measured in untrained networks with 32 numbers of memory
// (scripts/seq_cases.py, part "fade"; mean of five starts).

const F = facts.fade as unknown as Record<string, number[]>;
export const left = (name: string, back: number) => F[name][back];
const INK: Record<string, string> = { RNN: "var(--mark-neural)", "RNN, large": "var(--bad)", GRU: "var(--mark-trees)", LSTM: "var(--mark-space)", "LSTM, forget 1": "var(--mark-data)", "LSTM, forget 2": "var(--mark-data)", "LSTM, forget 3": "var(--mark-data)" };
const sup = (e: number) => (e === 0 ? "1" : `10${String(e).replace(/[-0-9]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)])}`);

export function FadeLab({ names, labels, steps = 20 }: { names: string[]; labels?: Record<string, string>; steps?: number }) {
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(names.map((n) => [n, true])));
  const [back, setBack] = useState(steps);
  const H = 290, box = { l: 48, t: 24, b: H - 44 }, name = (n: string) => labels?.[n] ?? n;
  const live = names.filter((n) => on[n]), ink = (n: string) => (names.filter((q) => INK[q] === INK[n]).length > 1 ? `color-mix(in srgb, ${INK[n]} ${[45, 70, 100][names.filter((q) => INK[q] === INK[n]).indexOf(n)]}%, var(--ink))` : INK[n]);
  return (
    <LabBox>
      <div className="picks" role="group" aria-label="networks to show">
        {names.map((n) => <button key={n} className="pick" aria-pressed={on[n]} onClick={() => setOn({ ...on, [n]: !on[n] })} style={{ background: "var(--surface-2)", boxShadow: on[n] ? `inset 0 0 0 2px ${ink(n)}` : undefined, opacity: on[n] ? 1 : 0.6 }}><span aria-hidden style={{ display: "inline-block", width: 10, height: 10, borderRadius: 5, background: ink(n), marginRight: 7 }} />{name(n)}</button>)}
      </div>
      <Plot h={H} label="What is left of the gradient, step by step back in time" style={{ marginTop: 10 }}>
        {(w) => {
          const r = w - 10, x = (v: number) => box.l + (v / 59) * (r - box.l), y = (v: number) => box.t + ((1 - Math.max(-12, Math.min(1, Math.log10(v)))) / 13) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={(e) => y(10 ** e)} box={{ ...box, r }} xs={[0, 10, 20, 30, 40, 50]} ys={[-12, -9, -6, -3, 0]} fy={sup} xName="steps back in time" yName="left of the gradient" />
              <line x1={r2(x(back))} x2={r2(x(back))} y1={box.t} y2={box.b} stroke="var(--ink)" strokeDasharray="3 4" />
              {live.map((n) => { const p = F[n].map((v, i) => [x(i), y(v), v]).filter((q) => q[2] > 1e-12); return <g key={n}><path d={p.map((q, i) => `${i ? "L" : "M"}${r2(q[0])} ${r2(q[1])}`).join("")} fill="none" stroke={ink(n)} strokeWidth={2.4} strokeLinejoin="round" />{F[n][back] > 1e-12 && <circle cx={r2(x(back))} cy={r2(y(F[n][back]))} r={5} fill={ink(n)} stroke="var(--surface)" strokeWidth={2} />}</g>; })}
            </>
          );
        }}
      </Plot>
      <Slider label="steps back" show={back} value={back} min={0} max={59} step={1} onChange={setBack} />
      <div style={{ ...row, marginTop: 10 }}>{live.map((n) => <Tile key={n} label={name(n)} value={F[n][back] < 1e-30 ? "nothing" : sci(F[n][back])} color={ink(n)} />)}</div>
      <div role="status" style={say}>{back === 0 ? "At the last step everybody hears the whole lesson. That’s 1." : `${back} step${back > 1 ? "s" : ""} back. Each line on the scale is a factor of 1,000.`}</div>
    </LabBox>
  );
}
