"use client";

import { useMemo, useState } from "react";
import { Axes, Keys, LabBox, pair, pathOf, Plot, row, Slider, Tile } from "@/components/labKit";
import { dot, leastSquares, legendre, mulberry32, normal, rmse } from "@/lib/fit";

// Real 5-fold cross-validation: 40 points from a known curve plus noise, polynomials of degree 1 to 11,
// each fitted five times on four fifths of the points and scored on the fifth it hasn't seen.
// The sample is an ordinary one: out of 250 seeds, its validation curve is the second closest to the median curve.

const N = 40, FOLDS = 5, DMAX = 11, NOISE = 0.25;
const truth = (t: number) => 0.6 * Math.sin(5 * t) + 0.4 * t;
const columns = (t: number, d: number) => legendre(2 * t - 1, d);

function run() {
  const rand = mulberry32(107);
  const xs = Array.from({ length: N }, () => rand()), ys = xs.map((t) => truth(t) + NOISE * normal(rand)), all = xs.map((_, i) => i);
  return {
    xs, ys,
    rows: Array.from({ length: DMAX }, (_, k) => {
      const d = k + 1, w = leastSquares(xs.map((t) => columns(t, d)), ys);
      let miss = 0;
      for (let f = 0; f < FOLDS; f++) {
        const seen = all.filter((i) => i % FOLDS !== f), v = leastSquares(seen.map((i) => columns(xs[i], d)), seen.map((i) => ys[i]));
        for (const i of all) if (i % FOLDS === f) miss += (dot(columns(xs[i], d), v) - ys[i]) ** 2;
      }
      return { w, train: rmse(xs.map((t) => dot(columns(t, d), w)), ys), cv: Math.sqrt(miss / N) };
    }),
  };
}

export function CrossValidationLab() {
  const [d, setD] = useState(1);
  const { xs, ys, rows } = useMemo(run, []);
  const now = rows[d - 1];
  return (
    <LabBox>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>The error you see, and the error you&rsquo;ll get</div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "training error" }, { ink: "var(--mark-neural)", name: "validation error, averaged over 5 folds" }]} />
      <div style={pair}>
        <Plot h={240} label="Training and validation error for polynomial degrees 1 to 11">{(w) => {
          const box = { l: 40, r: w - 8, t: 10, b: 200 };
          const x = (k: number) => box.l + 14 + ((k - 1) / (DMAX - 1)) * (box.r - box.l - 28), y = (e: number) => box.b - ((e - 0.15) / 0.42) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={box} xs={[1, 3, 5, 7, 9, 11]} ys={[0.2, 0.3, 0.4, 0.5]} fy={(v) => v.toFixed(1)} xName="degree of the polynomial" />
              <line x1={x(d)} x2={x(d)} y1={box.t} y2={box.b} stroke="var(--muted)" strokeDasharray="3 3" />
              <path d={pathOf(rows.map((r, i) => [x(i + 1), y(r.train)] as const))} fill="none" stroke="var(--mark-regression)" strokeWidth={2.4} />
              <path d={pathOf(rows.map((r, i) => [x(i + 1), y(r.cv)] as const))} fill="none" stroke="var(--mark-neural)" strokeWidth={2.4} />
              <circle cx={x(d)} cy={y(now.train)} r={5} fill="var(--mark-regression)" />
              <circle cx={x(d)} cy={y(now.cv)} r={5} fill="var(--mark-neural)" />
            </>
          );
        }}</Plot>
        <Plot h={240} label={`The degree ${d} fit through all 40 points`}>{(w) => {
          const box = { l: 8, r: w - 8, t: 10, b: 200 };
          const x = (t: number) => box.l + 8 + t * (box.r - box.l - 16), y = (v: number) => box.b - 6 - ((Math.max(-0.8, Math.min(1.2, v)) + 0.8) / 2) * (box.b - box.t - 12);
          return (
            <>
              <Axes x={x} y={y} box={box} xName={`the degree ${d} fit to all ${N} points`} />
              {xs.map((t, i) => <circle key={i} cx={x(t).toFixed(1)} cy={y(ys[i]).toFixed(1)} r={3.4} fill="var(--ink)" fillOpacity={0.5} />)}
              <path d={pathOf(Array.from({ length: 81 }, (_, i) => [x(i / 80), y(dot(columns(i / 80, d), now.w))] as const))} fill="none" stroke="var(--mark-regression)" strokeWidth={2.6} />
            </>
          );
        }}</Plot>
      </div>
      <div style={{ margin: "10px 0 12px" }}><Slider label="Degree" show={d} value={d} min={1} max={DMAX} step={1} onChange={setD} /></div>
      <div style={row}>
        <Tile label="training error" value={now.train.toFixed(3)} color="var(--t-regression)" />
        <Tile label="validation error" value={now.cv.toFixed(3)} color="var(--t-neural)" />
        <Tile label="the gap" value={(now.cv - now.train).toFixed(3)} />
      </div>
    </LabBox>
  );
}
