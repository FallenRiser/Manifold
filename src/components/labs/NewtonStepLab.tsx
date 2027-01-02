"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2, pathOf, doIt, signed } from "@/components/labKit";

// Newton's method on f(x) = ln(e^x + e^-x): lay a parabola with the same height, slope and curvature on the curve, and jump to
// its lowest point. x - f'/f'' = x - tanh(x) cosh(x)^2.

export const f = (x: number) => Math.log(Math.exp(x) + Math.exp(-x)), d1 = Math.tanh, d2 = (x: number) => 1 - Math.tanh(x) ** 2;
export const jump = (x: number) => x - d1(x) / d2(x);

export function NewtonStepLab() {
  const [x0, setX0] = useState(0.8);
  const [k, setK] = useState(0);
  const xs = [x0]; for (let i = 0; i < k; i++) xs.push(jump(xs[i]));
  const x = xs[k], gone = Math.abs(x) > 6, H = 290, box = { l: 44, t: 24, b: H - 42 };
  return (
    <LabBox accent="var(--c-data)">
      <Slider label="where to start" show={x0.toFixed(2)} value={x0} min={0.2} max={1.4} step={0.01} onChange={(v) => { setX0(v); setK(0); }} />
      <Plot h={H} label="the curve and the parabola that Newton's method lays on it" style={{ marginTop: 8 }}>
        {(w) => {
          const r = w - 12, X = (v: number) => box.l + ((v + 4) / 8) * (r - box.l), Y = (v: number) => box.b - ((v - 0.3) / 3.4) * (box.b - box.t);
          const line = (g: (v: number) => number) => pathOf(Array.from({ length: 121 }, (_, i) => -4 + (8 * i) / 120).filter((v) => g(v) < 3.75 && g(v) > 0.2).map((v) => [X(v), Y(g(v))] as const));
          return (
            <>
              <Axes x={X} y={Y} box={{ ...box, r }} xs={[-4, -2, 0, 2, 4]} ys={[1, 2, 3]} fx={(v) => String(v).replace("-", "−")} xName="the weight" yName="height" />
              <path d={line(f)} fill="none" stroke="var(--mark-regression)" strokeWidth={3} />
              {!gone && Math.abs(x) < 4 && <path d={line((v) => f(x) + d1(x) * (v - x) + (d2(x) / 2) * (v - x) ** 2)} fill="none" stroke="var(--mark-neural)" strokeWidth={2.2} strokeDasharray="6 5" />}
              {!gone && Math.abs(x) < 4 && <circle cx={r2(X(x))} cy={r2(Y(f(x)))} r={7.5} fill="var(--mark-neural)" stroke="var(--canvas)" strokeWidth={2} />}
              {!gone && Math.abs(jump(x)) < 4 && <circle cx={r2(X(jump(x)))} cy={r2(Y(f(x) + d1(x) * (jump(x) - x) + (d2(x) / 2) * (jump(x) - x) ** 2))} r={5} fill="none" stroke="var(--mark-neural)" strokeWidth={2.4} />}
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", gap: 10, margin: "4px 0 12px" }}><button style={doIt} disabled={gone || k > 7} onClick={() => setK(k + 1)}>Jump to the lowest point of the parabola</button></div>
      <div style={row}><Tile label="jumps" value={k} /><Tile label="weight now" value={gone ? "far away" : Math.abs(x) < 1e-3 && k ? x.toExponential(0).replace("-", "−") : signed(x, 4)} color={gone ? "var(--bad)" : undefined} note="the lowest point is at 0" /></div>
      <div role="status" style={say}>{gone ? "Every jump landed further out than the last one. The parabola fits only close by." : k === 0 ? "The dashed parabola has the same height, slope and bend as the curve at the orange point." : Math.abs(x) < 1e-3 ? "Done. The last jumps multiplied the number of right digits." : Math.abs(x) > Math.abs(xs[k - 1]) ? "That jump made it worse." : "Closer."}</div>
    </LabBox>
  );
}
