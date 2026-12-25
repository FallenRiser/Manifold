"use client";

import { useMemo, useState } from "react";
import { Axes, Keys, LabBox, pair, pathOf, Plot, row, Slider, Tile } from "@/components/labKit";
import { dot, leastSquares, mean, mulberry32, normal, rmse, spread } from "@/lib/fit";

// Real 5-fold cross-validation over 36 penalties, for a degree 9 ridge fit to 30 points. The columns are
// standardised inside each fold, so nothing leaks. Of 120 samples this one's curve is the closest to the median.

const N = 30, DEGREE = 9, FOLDS = 5, STEPS = 36, LAMBDAS = Array.from({ length: STEPS }, (_, i) => 10 ** (-4 + (i * 7) / (STEPS - 1)));
const truth = (t: number) => 0.6 * Math.sin(5 * t) + 0.4 * t, GRID = Array.from({ length: 81 }, (_, i) => i / 80);
const powers = (t: number) => Array.from({ length: DEGREE }, (_, k) => (2 * t - 1) ** (k + 1));
const show = (v: number) => (v >= 100 ? v.toFixed(0) : v >= 1 ? v.toFixed(1) : v >= 0.01 ? v.toFixed(2) : v.toFixed(4));

function fit(xs: number[], ys: number[], lam: number) {
  const A = xs.map(powers), mu = A[0].map((_, j) => mean(A.map((r) => r[j]))), sd = A[0].map((_, j) => spread(A.map((r) => r[j])));
  const columns = (t: number) => [1, ...powers(t).map((v, j) => (v - mu[j]) / sd[j])], w = leastSquares(xs.map(columns), ys, lam);
  return (t: number) => dot(columns(t), w);
}

function run() {
  const rand = mulberry32(41), xs = Array.from({ length: N }, () => rand()), ys = xs.map((t) => truth(t) + 0.25 * normal(rand)), all = xs.map((_, i) => i);
  const rows = LAMBDAS.map((lam) => {
    let miss = 0;
    for (let f = 0; f < FOLDS; f++) {
      const seen = all.filter((i) => i % FOLDS !== f), h = fit(seen.map((i) => xs[i]), seen.map((i) => ys[i]), lam);
      for (const i of all) if (i % FOLDS === f) miss += (h(xs[i]) - ys[i]) ** 2;
    }
    const h = fit(xs, ys, lam);
    return { train: rmse(xs.map(h), ys), cv: Math.sqrt(miss / N), curve: GRID.map(h) };
  });
  return { xs, ys, rows, best: rows.reduce((b, r, i) => (r.cv < rows[b].cv ? i : b), 0) };
}

export function LambdaCVLab() {
  const [k, setK] = useState(0);
  const { xs, ys, rows, best } = useMemo(run, []), now = rows[k];
  return (
    <LabBox>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Which penalty would you pick?</div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "training error" }, { ink: "var(--mark-neural)", name: "validation error, averaged over 5 folds" }]} />
      <div style={pair}>
        <Plot h={240} label="Training and validation error for penalties from 0.0001 to 1000">{(w) => {
          const box = { l: 38, r: w - 8, t: 10, b: 200 };
          const x = (i: number) => box.l + 10 + (i / (STEPS - 1)) * (box.r - box.l - 20), y = (e: number) => box.b - ((e - 0.1) / 0.4) * (box.b - box.t);
          return (
            <>
              <Axes x={(v) => x(((v + 4) / 7) * (STEPS - 1))} y={y} box={box} xs={[-4, -2, 0, 2]} fx={(v) => String(10 ** v)} ys={[0.2, 0.3, 0.4]} fy={(v) => v.toFixed(1)} xName="penalty λ, ten times more at each step" />
              <line x1={x(k)} x2={x(k)} y1={box.t} y2={box.b} stroke="var(--muted)" strokeDasharray="3 3" />
              <path d={pathOf(rows.map((r, i) => [x(i), y(r.train)] as const))} fill="none" stroke="var(--mark-regression)" strokeWidth={2.4} />
              <path d={pathOf(rows.map((r, i) => [x(i), y(r.cv)] as const))} fill="none" stroke="var(--mark-neural)" strokeWidth={2.4} />
              <circle cx={x(k)} cy={y(now.train)} r={5} fill="var(--mark-regression)" />
              <circle cx={x(k)} cy={y(now.cv)} r={5} fill="var(--mark-neural)" />
            </>
          );
        }}</Plot>
        <Plot h={240} label="The degree 9 fit at this penalty">{(w) => {
          const box = { l: 8, r: w - 8, t: 10, b: 200 };
          const x = (t: number) => box.l + 8 + t * (box.r - box.l - 16), y = (v: number) => box.b - 6 - ((Math.max(-1, Math.min(1.3, v)) + 1) / 2.3) * (box.b - box.t - 12);
          return (
            <>
              <Axes x={x} y={y} box={box} xName="the degree 9 fit · dashed: the truth" />
              <path d={pathOf(GRID.map((t) => [x(t), y(truth(t))] as const))} fill="none" stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" />
              {xs.map((t, i) => <circle key={i} cx={x(t).toFixed(1)} cy={y(ys[i]).toFixed(1)} r={3.6} fill="var(--ink)" fillOpacity={0.5} />)}
              <path d={pathOf(GRID.map((t, i) => [x(t), y(now.curve[i])] as const))} fill="none" stroke="var(--mark-regression)" strokeWidth={2.6} />
            </>
          );
        }}</Plot>
      </div>
      <div style={{ margin: "10px 0 12px" }}><Slider label="Penalty λ" show={show(LAMBDAS[k])} value={k} min={0} max={STEPS - 1} step={1} onChange={setK} /></div>
      <div style={row}>
        <Tile label="training error" value={now.train.toFixed(3)} color="var(--t-regression)" />
        <Tile label="validation error" value={now.cv.toFixed(3)} color="var(--t-neural)" note={k === best ? "the lowest there is" : undefined} />
      </div>
      <button onClick={() => setK(best)} style={{ marginTop: 12, background: "transparent", border: "1px solid var(--border-strong)", borderRadius: 10, padding: "8px 14px", fontSize: 13.5, color: "var(--ink)", cursor: "pointer" }}>Show the one cross-validation picks</button>
    </LabBox>
  );
}
