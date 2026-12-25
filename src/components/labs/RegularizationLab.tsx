"use client";

import { useMemo, useState } from "react";
import { Axes, Keys, LabBox, pathOf, Plot, row, Slider, Tile } from "@/components/labKit";
import { dot, leastSquares, mean, mulberry32, normal, rmse, spread } from "@/lib/fit";

// Real ridge regression: a degree 10 polynomial, columns standardised, on 12 points made from a straight
// line plus noise. The error on new points is exact, because the line is known: the average squared
// distance between the curve and the line, plus the noise nobody can predict.
// Of 400 samples this one's errors are the closest to the median at every λ.

const DEGREE = 10, NOISE = 0.35, LINE = (x: number) => 2.4 + 0.64 * x;
const LAMBDAS = [0, 1e-6, 1e-4, 0.01, 0.1, 1, 10, 100, 1000, 10000];
const NAMES = ["0", "0.000001", "0.0001", "0.01", "0.1", "1", "10", "100", "1,000", "10,000"];
const XS = Array.from({ length: 12 }, (_, i) => i + 1), GRID = Array.from({ length: 111 }, (_, i) => 1 + i / 10);
const powers = (x: number) => Array.from({ length: DEGREE }, (_, k) => ((x - 6.5) / 5.5) ** (k + 1));

export function RegularizationLab() {
  const [k, setK] = useState(0);
  const { ys, runs } = useMemo(() => {
    const rand = mulberry32(375), ys = XS.map((x) => LINE(x) + NOISE * normal(rand)), A = XS.map(powers);
    const mu = A[0].map((_, j) => mean(A.map((r) => r[j]))), sd = A[0].map((_, j) => spread(A.map((r) => r[j])));
    const columns = (x: number) => [1, ...powers(x).map((v, j) => (v - mu[j]) / sd[j])];
    return {
      ys,
      runs: LAMBDAS.map((lam) => {
        const w = leastSquares(XS.map(columns), ys, lam), curve = GRID.map((x) => dot(columns(x), w));
        return { curve, train: rmse(XS.map((x) => dot(columns(x), w)), ys), fresh: Math.sqrt(mean(curve.map((v, i) => (v - LINE(GRID[i])) ** 2)) + NOISE ** 2), big: Math.max(...w.slice(1).map(Math.abs)) };
      }),
    };
  }, []);
  const now = runs[k];
  return (
    <LabBox>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Ten powers of x, twelve points, one penalty</div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "the fit" }, { ink: "var(--ink)", name: "the line the points came from", dash: true }]} />
      <Plot h={260} label={`The degree 10 fit with penalty ${NAMES[k]}`}>{(w) => {
        const box = { l: 34, r: w - 6, t: 8, b: 224 };
        const x = (v: number) => box.l + 14 + ((v - 1) / 11) * (box.r - box.l - 28), y = (v: number) => box.b - ((v - 1.5) / 10) * (box.b - box.t);
        return (
          <>
            <Axes x={x} y={y} box={box} xs={[1, 3, 5, 7, 9, 11]} ys={[2, 4, 6, 8, 10]} />
            <path d={pathOf([[x(1), y(LINE(1))], [x(12), y(LINE(12))]])} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" fill="none" />
            <path d={pathOf(GRID.map((v, i) => [x(v), y(now.curve[i])] as const))} fill="none" stroke="var(--mark-regression)" strokeWidth={2.8} />
            {XS.map((v, i) => <circle key={v} cx={x(v).toFixed(1)} cy={y(ys[i]).toFixed(1)} r={4.4} fill="var(--ink)" fillOpacity={0.75} />)}
          </>
        );
      }}</Plot>
      <div style={{ margin: "6px 0 12px" }}><Slider label="Penalty λ" show={NAMES[k]} value={k} min={0} max={LAMBDAS.length - 1} step={1} onChange={setK} /></div>
      <div style={row}>
        <Tile label="error on the 12 points" value={now.train.toFixed(2)} />
        <Tile label="error on new points" value={now.fresh.toFixed(2)} color="var(--t-neural)" />
        <Tile label="largest weight" value={now.big < 0.005 ? "0.00" : now.big.toFixed(now.big > 20 ? 0 : 2)} />
      </div>
    </LabBox>
  );
}
