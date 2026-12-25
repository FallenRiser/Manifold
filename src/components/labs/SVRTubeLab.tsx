"use client";

import { useMemo, useState } from "react";
import { Axes, Keys, LabBox, pathOf, Plot, row, signed, Slider, Tile } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import { fitSvr } from "@/lib/svr";

// A straight-line support vector regression, solved again for every ε, next to the least-squares line
// through the same 22 points. Twenty follow a line of slope 0.46 with a little noise; two are far off it.
// The kernel is x·z + 1, so the intercept is one more weight.

const C = 10;
const DATA = (() => {
  const rand = mulberry32(11), pts = Array.from({ length: 20 }, (_, i) => { const x = (i + 0.5) / 20; return { x, y: 0.28 + 0.46 * x + (rand() - 0.5) * 0.22 }; });
  return [...pts, { x: 0.34, y: 0.82 }, { x: 0.7, y: 0.16 }];
})();
const PLAIN = (() => {
  const n = DATA.length, mx = DATA.reduce((s, p) => s + p.x, 0) / n, my = DATA.reduce((s, p) => s + p.y, 0) / n;
  const slope = DATA.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / DATA.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  return { slope, start: my - slope * mx };
})();

export function SVRTubeLab() {
  const [eps, setEps] = useState(0.02);
  const { slope, start, used } = useMemo(() => {
    const { beta } = fitSvr(DATA.map((p) => DATA.map((q) => p.x * q.x + 1)), DATA.map((p) => p.y), C, eps);
    return { slope: beta.reduce((s, b, i) => s + b * DATA[i].x, 0), start: beta.reduce((s, b) => s + b, 0), used: beta.map((b) => Math.abs(b) > 1e-6) };
  }, [eps]);
  const at = (x: number) => start + slope * x, count = used.filter(Boolean).length;
  return (
    <LabBox>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>A tube that ignores small mistakes</div>
      <Keys items={[{ ink: "var(--mark-regression)", name: "the SVR line and its tube" }, { ink: "var(--ink)", name: "ordinary least squares", dash: true }, { ink: "var(--mark-neural)", name: "support vector", dot: true }]} />
      <Plot h={270} label={`A line with a tube of half-width ${eps.toFixed(2)}, resting on ${count} of 22 points`}>{(w) => {
        const box = { l: 6, r: w - 6, t: 6, b: 264 }, x = (v: number) => box.l + 10 + v * (box.r - box.l - 20), y = (v: number) => box.b - ((v + 0.05) / 1.1) * (box.b - box.t);
        const side = (d: number) => [[x(0), y(at(0) + d)], [x(1), y(at(1) + d)]] as const;
        return (
          <>
            <Axes x={x} y={y} box={box} />
            <path d={`${pathOf(side(eps))}L${pathOf([...side(-eps)].reverse()).slice(1)}Z`} fill="var(--mark-regression)" fillOpacity={0.16} />
            <path d={pathOf([[x(0), y(PLAIN.start)], [x(1), y(PLAIN.start + PLAIN.slope)]])} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" fill="none" />
            <path d={pathOf(side(0))} stroke="var(--mark-regression)" strokeWidth={2.8} fill="none" />
            {DATA.map((p, i) => <circle key={i} cx={x(p.x).toFixed(1)} cy={y(p.y).toFixed(1)} r={used[i] ? 5.4 : 4.4} fill={used[i] ? "var(--mark-neural)" : "var(--canvas)"} stroke={used[i] ? "var(--canvas)" : "var(--muted)"} strokeWidth={1.6} />)}
          </>
        );
      }}</Plot>
      <div style={{ margin: "8px 0 12px" }}><Slider label="ε, half the width of the tube" show={eps.toFixed(2)} value={eps} min={0.02} max={0.3} step={0.01} onChange={setEps} /></div>
      <div style={row}>
        <Tile label="support vectors" value={`${count} of ${DATA.length}`} color="var(--t-neural)" />
        <Tile label="slope of this line" value={signed(slope)} color="var(--t-regression)" />
        <Tile label="least-squares slope" value={PLAIN.slope.toFixed(2)} />
      </div>
    </LabBox>
  );
}
