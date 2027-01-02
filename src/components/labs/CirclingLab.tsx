"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2, pathOf } from "@/components/labKit";

// The smallest GAN there is: the truth is the number 0, the forger always says θ, and the detective is a straight line with slope ψ.
// Both take a step at the same time.

export function play(lr: number, gentle: number, steps = 400) {
  let t = 1.2, p = 0; const way = [[t, p]];
  for (let i = 0; i < steps; i++) { const s = 1 / (1 + Math.exp(t * p)); const dt = -p * s, dp = t * s - gentle * p; t += lr * dt; p += lr * dp; way.push([t, p]); if (Math.abs(t) > 9 || Math.abs(p) > 9) break; }
  return way;
}
export const dist = (q: number[]) => Math.hypot(q[0], q[1]);

export function CirclingLab() {
  const [lr, setLr] = useState(0.2);
  const [g, setG] = useState(0);
  const [n, setN] = useState(400);
  const way = play(lr, g), W = way.slice(0, n + 1), end = W[W.length - 1], H = 300;
  return (
    <LabBox accent="var(--c-dimred)">
      <Plot h={H} label="The way of the two players">
        {(w) => { const s = Math.min(w / 5.4, H / 4.6), x = (v: number) => w / 2 + v * s, y = (v: number) => H / 2 - v * s; return <>
          <clipPath id="circling"><rect width={r2(w)} height={H} rx={12} /></clipPath>
          <g clipPath="url(#circling)"><rect width={r2(w)} height={H} fill="var(--canvas)" /><line x1={0} x2={w} y1={H / 2} y2={H / 2} stroke="var(--border-strong)" /><line x1={r2(w / 2)} x2={r2(w / 2)} y1={0} y2={H} stroke="var(--border-strong)" />
            <path d={pathOf(W.map(([a, b]) => [r2(x(a)), r2(y(b))] as [number, number]))} fill="none" stroke="var(--lab)" strokeWidth={1.8} opacity={0.8} />
            <circle cx={r2(x(1.2))} cy={r2(H / 2)} r={5} fill="var(--ink)" /><circle cx={r2(x(end[0]))} cy={r2(y(end[1]))} r={8} fill="var(--mark-neural)" stroke="var(--surface)" strokeWidth={2} />
            <text x={r2(x(1.2) + 9)} y={H / 2 + 17} fontSize={12} fill="var(--muted)">start</text><text x={w - 8} y={H / 2 - 8} textAnchor="end" fontSize={12} fill="var(--muted)">forger, θ</text><text x={r2(w / 2 + 8)} y={16} fontSize={12} fill="var(--muted)">detective, ψ</text></g>
        </>; }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 10 }}><Slider label="step size" show={lr.toFixed(2)} value={lr} min={0.05} max={0.6} step={0.05} onChange={setLr} /><Slider label="keep the detective gentle" show={g ? g.toFixed(1) : "off"} value={g} min={0} max={1} step={0.1} onChange={setG} /><Slider label="steps" show={n} value={n} min={0} max={400} step={10} onChange={setN} /></div>
      <div style={{ ...row, marginTop: 11 }}><Tile label="away from the truth at the start" value="1.20" /><Tile label="now" value={Math.min(9.9, dist(end)).toFixed(2)} color={dist(end) < 0.1 ? "var(--good)" : dist(end) > 1.2 ? "var(--bad)" : undefined} /><Tile label="the forger says" value={end[0].toFixed(2).replace("-", "−")} note="the truth is 0" /></div>
      <div role="status" style={say}>{g === 0 ? "They chase each other in circles, and each round is a little wider. The goal lies in the middle, and neither of them ever gets there." : dist(end) < 0.1 ? "The detective is held back a little, and the circle becomes a spiral that ends in the middle." : "The spiral turns inwards. Give it more steps."}</div>
    </LabBox>
  );
}
