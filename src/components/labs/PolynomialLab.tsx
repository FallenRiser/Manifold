"use client";

import { useMemo, useState } from "react";
import { Axes, Choose, Keys, LabBox, pathOf, Plot, row, Tile } from "@/components/labKit";
import { dot, leastSquares, legendre, rmse } from "@/lib/fit";

// Eleven students: hours studied and test score, made from a smooth curve that peaks at 8 hours plus noise
// of 4 marks. The faint lines are the same polynomial fitted eleven more times, each time with one student
// left out, and "a score it hasn't seen" is the error on the student left out.
// Of 400 such classes this one is among the closest to the median at every degree.

const HOURS = [0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], SCORES = [35, 43, 61, 67, 65, 75, 84, 81, 82, 82, 80];
const DEGREES = [1, 2, 3, 5, 7] as const, GRID = Array.from({ length: 96 }, (_, i) => 0.5 + i / 10);
const columns = (h: number, d: number) => legendre((h - 5.25) / 4.75, d);

function study(d: number) {
  const fit = (skip: number) => { const keep = HOURS.map((_, i) => i).filter((i) => i !== skip); return leastSquares(keep.map((i) => columns(HOURS[i], d)), keep.map((i) => SCORES[i])); };
  const w = fit(-1), others = HOURS.map((_, i) => fit(i)), at = (h: number, v: number[]) => dot(columns(h, d), v);
  return {
    curve: GRID.map((h) => at(h, w)), others: others.map((v) => GRID.map((h) => at(h, v))),
    seen: rmse(HOURS.map((h) => at(h, w)), SCORES), unseen: rmse(HOURS.map((h, i) => at(h, others[i])), SCORES),
  };
}

export function PolynomialLab() {
  const [d, setD] = useState<(typeof DEGREES)[number]>(1);
  const all = useMemo(() => new Map(DEGREES.map((k) => [k, study(k)])), []), now = all.get(d)!;
  return (
    <LabBox>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <span className="font-display" style={{ fontSize: 15, fontWeight: 600 }}>Degree</span>
        <Choose label="Degree of the polynomial" value={d} onChange={setD} options={DEGREES.map((k) => [k, k === 1 ? "1 · a line" : String(k)] as const)} />
      </div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "the fit to all 11 students" }, { ink: "color-mix(in srgb, var(--mark-neural) 55%, transparent)", name: "the same, with one student left out" }]} />
      <Plot h={280} label={`Test score against hours studied, with a degree ${d} polynomial`}>{(w) => {
        const box = { l: 36, r: w - 6, t: 8, b: 238 };
        const x = (h: number) => box.l + 10 + (h / 10.5) * (box.r - box.l - 20), y = (s: number) => box.b - ((Math.max(0, Math.min(110, s)) - 0) / 110) * (box.b - box.t);
        const draw = (c: number[]) => pathOf(c.map((v, i) => [x(GRID[i]), y(v)] as const));
        return (
          <>
            <Axes x={x} y={y} box={box} xs={[0, 2, 4, 6, 8, 10]} ys={[20, 40, 60, 80, 100]} xName="hours studied" />
            {now.others.map((c, i) => <path key={i} d={draw(c)} fill="none" stroke="var(--mark-neural)" strokeWidth={1.3} strokeOpacity={0.5} />)}
            <path d={draw(now.curve)} fill="none" stroke="var(--mark-regression)" strokeWidth={2.8} />
            {HOURS.map((h, i) => <circle key={h} cx={x(h).toFixed(1)} cy={y(SCORES[i]).toFixed(1)} r={4.6} fill="var(--ink)" fillOpacity={0.8} />)}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="weights to learn" value={d + 1} />
        <Tile label="off by, on the 11 scores" value={now.seen.toFixed(1)} />
        <Tile label="off by, on a score it hasn&rsquo;t seen" value={now.unseen.toFixed(1)} color="var(--t-neural)" />
      </div>
    </LabBox>
  );
}
