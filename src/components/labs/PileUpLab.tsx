"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, Keys, row, say, r2, pathOf } from "@/components/labKit";

// Gradient descent in a round bowl, once with an emptied slope at each step and once with slopes that pile up.

const START = [-3.4, 1.7] as const, BENT = [1, 2.2] as const;
export function walk(lr: number, empty: boolean, steps = 40) {
  let p: number[] = [...START], g = [0, 0]; const way = [p];
  for (let i = 0; i < steps; i++) { g = p.map((v, k) => (empty ? 0 : g[k]) + BENT[k] * v); p = p.map((v, k) => v - lr * g[k]); way.push(p); }
  return way;
}
export const away = (p: number[]) => Math.hypot(p[0], p[1]);

export function PileUpLab() {
  const [lr, setLr] = useState(0.05);
  const [t, setT] = useState(40);
  const A = walk(lr, true), B = walk(lr, false), H = 270;
  return (
    <LabBox accent="var(--c-neural)">
      <Keys items={[{ ink: "var(--good)", name: "slope emptied before each step" }, { ink: "var(--bad)", name: "never emptied" }]} />
      <Plot h={H} label="Two walks down into a bowl">
        {(w) => {
          const s = Math.min(w / 9.4, H / 6.4), x = (v: number) => w / 2 + v * s, y = (v: number) => H / 2 - v * s, cut = (P: number[][]) => P.slice(0, t + 1).map((p) => [r2(x(p[0])), r2(y(p[1]))] as [number, number]);
          return (
            <>
              <clipPath id="pileup"><rect x={0} y={0} width={r2(w)} height={H} rx={12} /></clipPath>
              <g clipPath="url(#pileup)">
                <rect width={r2(w)} height={H} fill="var(--canvas)" />
                {[4.6, 3.6, 2.7, 1.9, 1.2, 0.6].map((r, i) => <ellipse key={r} cx={r2(w / 2)} cy={H / 2} rx={r2(r * s)} ry={r2((r / Math.sqrt(BENT[1])) * s)} fill="var(--lab)" opacity={0.05 + i * 0.012} />)}
                {([[B, "var(--bad)"], [A, "var(--good)"]] as const).map(([P, ink]) => { const c = cut(P); return <g key={ink}><path d={pathOf(c)} fill="none" stroke={ink} strokeWidth={2.2} strokeLinejoin="round" />{c.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={i === c.length - 1 ? 6 : 2.3} fill={ink} />)}</g>; })}
                <path d={`M${r2(w / 2 - 6)} ${H / 2}h12M${r2(w / 2)} ${H / 2 - 6}v12`} stroke="var(--ink)" strokeWidth={1.6} />
              </g>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 10 }}>
        <Slider label="steps" show={t} value={t} min={0} max={40} step={1} onChange={setT} />
        <Slider label="step size" show={lr.toFixed(2)} value={lr} min={0.01} max={0.3} step={0.01} onChange={setLr} />
      </div>
      <div style={{ ...row, marginTop: 10 }}><Tile label="away from the bottom, emptied" value={away(A[t]).toFixed(2)} color="var(--good)" /><Tile label="away from the bottom, piled up" value={away(B[t]).toFixed(2)} color="var(--bad)" /></div>
      <div role="status" style={say}>{t === 0 ? "Both start at the same place." : away(B[t]) < away(A[t]) ? "Right now the pile is even ahead. It carries on in the old direction with all its weight, and that’s what will throw it past the bottom." : "The old slopes never go away. They keep pushing in directions that made sense long ago, so the red walk swings past the bottom again and again. It’s momentum with a memory that never fades."}</div>
    </LabBox>
  );
}
