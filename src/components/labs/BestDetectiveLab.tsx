"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2, pct } from "@/components/labKit";

// Real numbers come from one bell curve, forged ones from another. The best possible detective says p / (p + q) at each place.

const Z = Array.from({ length: 561 }, (_, i) => -7 + i * 0.025), M = 0.5, SD = 1;
const n = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / 2 / s / s) / s / Math.sqrt(2 * Math.PI);
export function game(m: number, s: number) {
  let js = 0, right = 0;
  for (const z of Z) { const p = n(z, M, SD), q = n(z, m, s), a = (p + q) / 2; js += ((p > 1e-300 ? p * Math.log(p / a) : 0) + (q > 1e-300 ? q * Math.log(q / a) : 0)) / 2 * 0.025; right += Math.max(p, q) / 2 * 0.025; }
  return { js, right, value: 2 * js - 2 * Math.log(2) };
}

export function BestDetectiveLab() {
  const [m, setM] = useState(-2);
  const [s, setS] = useState(0.6);
  const g = game(m, s), H = 260;
  return (
    <LabBox accent="var(--c-dimred)">
      <Plot h={H} label="Real and forged numbers, and what the best detective says at each place">
        {(w) => { const x = (z: number) => ((z + 5) / 10) * w, y = (v: number) => 148 - v * 190, P = Z.filter((z) => z >= -5 && z <= 5), d = (z: number) => { const p = n(z, M, SD), q = n(z, m, s); return p / (p + q + 1e-300); }; const area = (mm: number, ss: number) => `M0 148` + P.map((z) => `L${r2(x(z))} ${r2(Math.max(4, y(n(z, mm, ss))))}`).join("") + `L${w} 148Z`; return <>
          <path d={area(M, SD)} fill="var(--good)" opacity={0.38} /><path d={area(m, s)} fill="var(--bad)" opacity={0.38} style={{ transition: "d var(--t-1) linear" }} />
          <line x1={0} x2={w} y1={148} y2={148} stroke="var(--border-strong)" />
          <rect x={0} y={166} width={w} height={68} rx={7} fill="var(--canvas)" stroke="var(--border)" />
          <line x1={0} x2={w} y1={200} y2={200} stroke="var(--border-strong)" strokeDasharray="4 4" />
          <path d={P.map((z, i) => `${i ? "L" : "M"}${r2(x(z))} ${r2(230 - d(z) * 60)}`).join("")} fill="none" stroke="var(--lab)" strokeWidth={3} />
          <text x={7} y={181} fontSize={12} fill="var(--muted)">“real”</text><text x={7} y={229} fontSize={12} fill="var(--muted)">“fake”</text>
          <text x={w / 2} y={251} textAnchor="middle" fontSize={12.5} fill="var(--muted)">what the best detective says at each place</text>
        </>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "3px 0 9px" }}>Green: real numbers. Red: forged ones.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="move the forgery" show={m.toFixed(1).replace("-", "−")} value={m} min={-4} max={4} step={0.1} onChange={setM} /><Slider label="its spread" show={s.toFixed(1)} value={s} min={0.2} max={2} step={0.1} onChange={setS} /></div>
      <div style={{ ...row, marginTop: 11 }}><Tile label="the best detective is right in" value={pct(g.right, 1)} color={g.right < 0.55 ? "var(--good)" : undefined} note="50% would be tossing a coin" /><Tile label="Jensen–Shannon divergence" value={g.js.toFixed(3)} note="between 0 and 0.693" /><Tile label="value of the game" value={g.value.toFixed(2).replace("-", "−")} note="the lowest is −1.39" /></div>
      <div role="status" style={say}>{g.js < 0.002 ? "A perfect forgery. The violet line is flat at one half, and even the best detective can only guess." : g.js > 0.66 ? "The two hardly touch. The detective is certain nearly everywhere, and its line is flat again, only at the very top and at the very bottom." : "Where green is higher, it says “real”, and where red is higher, “fake”. In between, it hesitates."}</div>
    </LabBox>
  );
}
