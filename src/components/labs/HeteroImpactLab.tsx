"use client";

import { useMemo, useState } from "react";
import { Axes, Choose, LabBox, pathOf, Plot, row, Slider, Tile } from "@/components/labKit";
import { mulberry32, normal } from "@/lib/fit";

// What uneven noise does to the standard error of a slope, worked out exactly for 60 evenly spaced x.
//   honest: Var(b) = Σ (x-x̄)² σᵢ² / Sxx²          (the sandwich, with the true variances inside)
//   usual:  Var(b) ≈ E[s²] / Sxx,  E[s²] = Σ σᵢ² (1-hᵢ) / (n-2)
// The usual interval then holds the true slope with probability 2Φ(1.96 · usual/honest) - 1.
// Where the noise sits decides everything: a plain fan costs 10% of the width, noise at both ends 35%,
// and noise in the middle makes the usual interval nearly twice as wide as it needs to be.

const N = 60, SLOPE = 2, XS = Array.from({ length: N }, (_, i) => i / (N - 1)), SXX = XS.reduce((s, x) => s + (x - 0.5) ** 2, 0);
const SHAPES = { fan: (x: number) => x, ends: (x: number) => 2 * Math.abs(x - 0.5), middle: (x: number) => 1 - 2 * Math.abs(x - 0.5) } as const;
type Shape = keyof typeof SHAPES;
const Z = (() => { const rand = mulberry32(12); return XS.map(() => normal(rand)); })();
const phi = (z: number) => { const t = 1 / (1 + 0.2316419 * z), d = 0.3989423 * Math.exp((-z * z) / 2); return 1 - d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); };

export function HeteroImpactLab() {
  const [shape, setShape] = useState<Shape>("fan");
  const [k, setK] = useState(0);
  const { sd, usual, honest } = useMemo(() => {
    const sd = XS.map((x) => 0.5 * (1 - k) + k * SHAPES[shape](x));
    const s2 = XS.reduce((s, x, i) => s + sd[i] ** 2 * (1 - 1 / N - (x - 0.5) ** 2 / SXX), 0) / (N - 2);
    return { sd, usual: Math.sqrt(s2 / SXX), honest: Math.sqrt(XS.reduce((s, x, i) => s + ((x - 0.5) * sd[i]) ** 2, 0)) / SXX };
  }, [shape, k]);
  const holds = 2 * phi((1.96 * usual) / honest) - 1;
  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span className="font-display" style={{ fontSize: 15, fontWeight: 600 }}>Where is the noise?</span>
        <Choose label="Where the noise sits" value={shape} onChange={setShape} options={[["fan", "on the right"], ["ends", "at both ends"], ["middle", "in the middle"]] as const} />
      </div>
      <Plot h={190} label="60 points around a line, with the band their noise fills">{(w) => {
        const box = { l: 6, r: w - 6, t: 6, b: 184 };
        const x = (v: number) => box.l + 12 + v * (box.r - box.l - 24), y = (v: number) => box.b - ((v + 2.6) / 7.2) * (box.b - box.t);
        const side = (s: number) => XS.map((v, i) => [x(v), y(SLOPE * v + s * 1.96 * sd[i])] as const);
        return (
          <>
            <Axes x={x} y={y} box={box} />
            <path d={`${pathOf(side(1))}L${pathOf(side(-1).reverse()).slice(1)}Z`} fill="var(--mark-warn)" fillOpacity={0.22} />
            <path d={pathOf([[x(0), y(0)], [x(1), y(SLOPE)]])} stroke="var(--mark-regression)" strokeWidth={2.6} fill="none" />
            {XS.map((v, i) => <circle key={i} cx={x(v).toFixed(1)} cy={y(SLOPE * v + sd[i] * Z[i]).toFixed(1)} r={3.2} fill="var(--ink)" fillOpacity={0.6} />)}
          </>
        );
      }}</Plot>
      <div style={{ margin: "8px 0 14px" }}><Slider label="How uneven the noise is" show={`${Math.round(k * 100)}%`} value={k} min={0} max={1} step={0.05} onChange={setK} /></div>
      <Plot h={112} label={`The usual interval is ${(3.92 * usual).toFixed(2)} wide, the honest one ${(3.92 * honest).toFixed(2)}`}>{(w) => {
        const l = 74, x = (v: number) => l + ((v - 1.2) / 1.6) * (w - l - 10);
        const bar = (se: number, y: number, name: string, ink: string) => (
          <g>
            <text x={0} y={y + 13} fontSize={13.5} fill="var(--ink)">{name}</text>
            <rect x={x(SLOPE - 1.96 * se).toFixed(1)} y={y} width={(x(SLOPE + 1.96 * se) - x(SLOPE - 1.96 * se)).toFixed(1)} height={17} rx={8.5} fill={ink} fillOpacity={0.85} />
          </g>
        );
        return (
          <>
            {[1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75].filter((_, i) => w > 420 || i % 2).map((v) => <text key={v} x={x(v).toFixed(1)} y={108} textAnchor="middle" fontSize={12} fill="var(--muted)">{v}</text>)}
            <line x1={x(SLOPE)} x2={x(SLOPE)} y1={6} y2={92} stroke="var(--ink)" strokeDasharray="4 3" />
            {bar(usual, 14, "Usual", "var(--mark-regression)")}
            {bar(honest, 56, "Honest", "var(--mark-neural)")}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="usual ÷ honest width" value={(usual / honest).toFixed(2)} />
        <Tile label="the usual “95%” interval really holds" value={holds > 0.999 ? "over 99.9%" : `${(holds * 100).toFixed(holds > 0.98 ? 1 : 0)}%`} color={Math.abs(holds - 0.95) < 0.015 ? undefined : "var(--t-bad)"} />
      </div>
    </LabBox>
  );
}
