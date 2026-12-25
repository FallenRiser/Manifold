"use client";

import { useMemo, useState } from "react";
import { Axes, Choose, Keys, LabBox, pair, pathOf, Plot, row, say, Slider, Tile } from "@/components/labKit";
import { dot, gramInverse, leastSquares, legendre, mean } from "@/lib/fit";

// The bias and variance of a polynomial fit, worked out exactly rather than sketched. The truth is a known
// curve, n points sit evenly on [0, 1], and every sample adds fresh noise. Then
//   the average fit is the polynomial through the noiseless points, so bias² = mean (average fit - truth)²
//   variance = mean of noise² · g(XᵀX)⁻¹gᵀ
// both taken over 61 places on [0, 1], not just where the points sit.

const NOISE = 0.2, DMAX = 12, SIZES = [15, 30, 200] as const, TOP = 0.12;
const GRID = Array.from({ length: 61 }, (_, i) => i / 60);
const truth = (t: number) => 1.2 / (1 + 16 * (t - 0.35) ** 2) + 0.5 * t;
const columns = (t: number, d: number) => legendre(2 * t - 1, d);

function study(n: number, d: number) {
  const at = Array.from({ length: n }, (_, i) => i / (n - 1)), X = at.map((t) => columns(t, d));
  const w = leastSquares(X, at.map(truth)), M = gramInverse(X);
  const avg = GRID.map((t) => dot(columns(t, d), w));
  const sd = GRID.map((t) => { const g = columns(t, d); return NOISE * Math.sqrt(dot(g, M.map((r) => dot(r, g)))); });
  return { avg, sd, bias2: mean(avg.map((v, i) => (v - truth(GRID[i])) ** 2)), variance: mean(sd.map((s) => s * s)) };
}

export function BiasVarianceLab() {
  const [d, setD] = useState(2);
  const [n, setN] = useState<(typeof SIZES)[number]>(15);
  const runs = useMemo(() => Array.from({ length: DMAX }, (_, i) => study(n, i + 1)), [n]);
  const now = runs[d - 1], total = (r: { bias2: number; variance: number }) => r.bias2 + r.variance;

  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span className="font-display" style={{ fontSize: 15, fontWeight: 600 }}>Two ways to miss a curve</span>
        <Choose label="How many points each fit sees" value={n} onChange={setN} options={SIZES.map((s) => [s, `${s} points`] as const)} />
      </div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "bias²" }, { ink: "var(--mark-warn)", name: "variance" }, { ink: "var(--ink)", name: "the two together" }]} />
      <div style={pair}>
        <Plot h={240} label="Bias squared, variance and their sum for polynomial degrees 1 to 12">{(w) => {
          const box = { l: 40, r: w - 8, t: 10, b: 200 };
          const x = (k: number) => box.l + 14 + ((k - 1) / (DMAX - 1)) * (box.r - box.l - 28), y = (e: number) => box.b - (Math.min(e, TOP) / TOP) * (box.b - box.t);
          const line = (f: (r: (typeof runs)[number]) => number) => pathOf(runs.map((r, i) => [x(i + 1), y(f(r))] as const));
          return (
            <>
              <Axes x={x} y={y} box={box} xs={[1, 3, 5, 7, 9, 11]} ys={[0, 0.04, 0.08, 0.12]} fy={(v) => v.toFixed(2)} xName="degree of the polynomial" />
              <line x1={x(d)} x2={x(d)} y1={box.t} y2={box.b} stroke="var(--muted)" strokeDasharray="3 3" />
              <path d={line((r) => r.bias2)} fill="none" stroke="var(--mark-regression)" strokeWidth={2.4} />
              <path d={line((r) => r.variance)} fill="none" stroke="var(--mark-warn)" strokeWidth={2.4} />
              <path d={line(total)} fill="none" stroke="var(--ink)" strokeWidth={2.4} />
              <circle cx={x(d)} cy={y(total(now))} r={5} fill="var(--ink)" />
            </>
          );
        }}</Plot>
        <Plot h={240} label={`The average degree ${d} fit against the true curve, with the band where most fits land`}>{(w) => {
          const box = { l: 8, r: w - 8, t: 10, b: 200 };
          const x = (t: number) => box.l + 8 + t * (box.r - box.l - 16), y = (v: number) => box.b - 6 - ((Math.max(-0.35, Math.min(2.1, v)) + 0.35) / 2.45) * (box.b - box.t - 12);
          const edge = (s: number) => GRID.map((t, i) => [x(t), y(now.avg[i] + s * 1.96 * now.sd[i])] as const);
          return (
            <>
              <Axes x={x} y={y} box={box} xName="dashed: the truth · line: the average fit" />
              <path d={`${pathOf(edge(1))}L${pathOf(edge(-1).reverse()).slice(1)}Z`} fill="var(--mark-warn)" fillOpacity={0.26} />
              <path d={pathOf(GRID.map((t) => [x(t), y(truth(t))] as const))} fill="none" stroke="var(--ink)" strokeWidth={2} strokeDasharray="5 4" />
              <path d={pathOf(GRID.map((t, i) => [x(t), y(now.avg[i])] as const))} fill="none" stroke="var(--mark-regression)" strokeWidth={2.6} />
            </>
          );
        }}</Plot>
      </div>
      <div style={{ margin: "10px 0 12px" }}><Slider label="Degree" show={d} value={d} min={1} max={DMAX} step={1} onChange={setD} /></div>
      <div style={row}>
        <Tile label="bias²" value={now.bias2.toFixed(4)} color="var(--t-regression)" />
        <Tile label="variance" value={now.variance.toFixed(4)} color="var(--t-warn)" />
        <Tile label="together" value={total(now).toFixed(4)} />
      </div>
      <p style={{ ...say, marginBottom: 0 }}>The orange band is where 95 of 100 fits would land, each on a fresh sample of {n} points.</p>
    </LabBox>
  );
}
