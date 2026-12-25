"use client";

import { useMemo, useState } from "react";
import { Axes, doIt, Keys, LabBox, pair, Plot, row, signed, Slider, Tile } from "@/components/labKit";
import { dot, mean, mulberry32, normal } from "@/lib/fit";

// Twenty least-squares fits, each on a fresh sample from the same world: y = 2·x₁ + 2·x₂ + noise.
// The 40 feature values stay put; a and b are orthogonal with mean 0 and spread 1, so x₂ = r·a + √(1-r²)·b
// has a correlation of exactly r with x₁ = a. Then the estimates are
//   b₂ = 2 + (b·e)/(n√(1-r²)),   b₁ = 2 + (a·e)/n - r·(b₂ - 2)

const N = 40, FITS = 20;
const { A, B } = (() => {
  const rand = mulberry32(5), centre = (v: number[]) => { const m = mean(v), c = v.map((t) => t - m), s = Math.sqrt(dot(c, c) / N); return c.map((t) => t / s); };
  const A = centre(Array.from({ length: N }, () => normal(rand))), raw = centre(Array.from({ length: N }, () => normal(rand))), k = dot(A, raw) / N;
  return { A, B: centre(raw.map((v, i) => v - k * A[i])) };
})();

export function MulticollinearityLab() {
  const [r, setR] = useState(0);
  const [draw, setDraw] = useState(0);
  const noise = useMemo(() => { const rand = mulberry32(900 + draw); return Array.from({ length: FITS }, () => { const e = Array.from({ length: N }, () => normal(rand)); return [dot(A, e) / N, dot(B, e) / N]; }); }, [draw]);
  const vif = 1 / (1 - r * r), fits = noise.map(([ea, eb]) => { const d2 = eb * Math.sqrt(vif), d1 = ea - r * d2; return [2 + d1, 2 + d2]; });
  const rows: [string, number[], string, number][] = [["weight 1", fits.map((f) => f[0]), "var(--mark-regression)", 2], ["weight 2", fits.map((f) => f[1]), "var(--mark-classification)", 2], ["their sum", fits.map((f) => f[0] + f[1]), "var(--mark-neural)", 4]];
  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <span className="font-display" style={{ fontSize: 15, fontWeight: 600 }}>The same fit, on 20 different samples</span>
        <button style={doIt} onClick={() => setDraw((v) => v + 1)}>20 new samples</button>
      </div>
      <Keys items={[{ ink: "var(--ink)", name: "the true value", dash: true }]} />
      <div style={pair}>
        <Plot h={210} label={`Two features with correlation ${r.toFixed(2)}`}>{(w) => {
          const box = { l: 24, r: w - 6, t: 6, b: 182 }, x = (v: number) => (box.l + box.r) / 2 + v * ((box.r - box.l) / 5.6), y = (v: number) => (box.t + box.b) / 2 - v * 31;
          return (
            <>
              <Axes x={x} y={y} box={box} />
              {A.map((a, i) => <circle key={i} cx={x(a).toFixed(1)} cy={y(r * a + Math.sqrt(1 - r * r) * B[i]).toFixed(1)} r={3.8} fill="var(--ink)" fillOpacity={0.6} />)}
              <text x={(box.l + box.r) / 2} y={201} textAnchor="middle" fontSize={12.5} fill="var(--muted)">feature 1</text>
              <text x={12} y={94} textAnchor="middle" fontSize={12.5} fill="var(--muted)" transform="rotate(-90 12 94)">feature 2</text>
            </>
          );
        }}</Plot>
        <Plot h={210} label="The two weights and their sum in 20 fits">{(w) => {
          const l = 8, x = (v: number) => l + 6 + ((v + 1.5) / 7) * (w - l - 20);
          return (
            <>
              {rows.map(([name, v, ink, truth], k) => (
                <g key={name}>
                  <text x={l} y={18 + k * 62} fontSize={13} fill="var(--ink)">{name}</text>
                  <rect x={l} y={25 + k * 62} width={w - l - 6} height={24} rx={6} fill="var(--canvas)" stroke="var(--border-strong)" />
                  <line x1={x(truth)} x2={x(truth)} y1={25 + k * 62} y2={49 + k * 62} stroke="var(--ink)" strokeDasharray="4 3" />
                  {v.map((t, i) => <circle key={i} cx={x(Math.max(-1.4, Math.min(5.4, t))).toFixed(1)} cy={37 + k * 62} r={4.6} fill={ink} fillOpacity={0.55} />)}
                </g>
              ))}
              {[0, 2, 4].map((v) => <text key={v} x={x(v)} y={194} textAnchor="middle" fontSize={12} fill="var(--muted)">{v}</text>)}
            </>
          );
        }}</Plot>
      </div>
      <div style={{ margin: "8px 0 12px" }}><Slider label="Correlation between the two features" show={r.toFixed(2)} value={r} min={0} max={0.99} step={0.01} onChange={setR} /></div>
      <div style={row}>
        <Tile label="VIF" value={vif.toFixed(1)} color={vif > 10 ? "var(--t-bad)" : undefined} />
        <Tile label="weight 1 runs from" value={<>{signed(Math.min(...rows[0][1]), 1)} to {signed(Math.max(...rows[0][1]), 1)}</>} />
        <Tile label="the sum runs from" value={<>{signed(Math.min(...rows[2][1]), 1)} to {signed(Math.max(...rows[2][1]), 1)}</>} />
      </div>
    </LabBox>
  );
}
