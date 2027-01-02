"use client";

import { useMemo, useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2, pathOf, Keys, pct } from "@/components/labKit";

// One weight between -1 and 1. In 99 of 100 steps the slope is -1, once it's +110. On average that's +0.11, so the best place
// is -1, on the left. Adam without memory for the slope (b1 = 0), and AMSGrad, which never lets the divisor shrink.

export function drift(b2: number, keep: boolean, steps = 3000) {
  let x = 0, v = 0, top = 0; const out = [0];
  for (let t = 1; t <= steps; t++) {
    const g = t % 100 === 1 ? 110 : -1;
    v = b2 * v + (1 - b2) * g * g; top = Math.max(top, v);
    x = Math.max(-1, Math.min(1, x - ((0.1 / Math.sqrt(t)) * g) / (Math.sqrt(keep ? top : v) + 1e-8)));
    if (t % 10 === 0) out.push(x);
  }
  return out;
}
export const FADES = [0.5, 0.8, 0.9, 0.95, 0.99, 0.995, 0.999];

export function ForgetLab() {
  const [k, setK] = useState(2);
  const b2 = FADES[k], a = useMemo(() => drift(b2, false), [b2]), b = useMemo(() => drift(b2, true), [b2]), H = 270, box = { l: 50, t: 24, b: H - 42 };
  return (
    <LabBox accent="var(--c-data)">
      <Slider label="how slowly the squares fade" show={b2} value={k} min={0} max={FADES.length - 1} step={1} onChange={setK} />
      <div style={{ marginTop: 8 }}><Keys items={[{ ink: "var(--mark-neural)", name: "Adam" }, { ink: "var(--mark-regression)", name: "AMSGrad" }, { ink: "var(--mark-trees)", name: "best place", dash: true }]} /></div>
      <Plot h={H} label="Where the weight stands over 3,000 steps">
        {(w) => {
          const r = w - 12, x = (v: number) => box.l + (v / 3000) * (r - box.l), y = (v: number) => box.b - ((v + 1.15) / 2.3) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={{ ...box, r }} xs={[0, 1000, 2000, 3000]} ys={[-1, -0.5, 0, 0.5, 1]} fy={(v) => String(v).replace("-", "−")} xName="step" yName="where the weight stands" />
              <line x1={box.l} x2={r} y1={r2(y(-1))} y2={r2(y(-1))} stroke="var(--mark-trees)" strokeWidth={2.4} strokeDasharray="7 5" />
              {[[b, "var(--mark-regression)"], [a, "var(--mark-neural)"]].map(([p, ink]) => <path key={ink as string} d={pathOf((p as number[]).map((v, i) => [x(i * 10), y(v)] as const))} fill="none" stroke={ink as string} strokeWidth={2.6} />)}
            </>
          );
        }}
      </Plot>
      <div style={row}>
        <Tile label="Adam ends at" value={a[a.length - 1].toFixed(2).replace("-", "−")} color={a[a.length - 1] > 0 ? "var(--bad)" : "var(--good)"} />
        <Tile label="AMSGrad ends at" value={b[b.length - 1].toFixed(2).replace("-", "−")} color={b[b.length - 1] > 0 ? "var(--bad)" : "var(--good)"} />
        <Tile label="of the large slope, left in the mean just before the next" value={pct(b2 ** 99, b2 ** 99 < 0.01 ? 2 : 0)} />
      </div>
      <div role="status" style={say}>{a[a.length - 1] > 0 ? "Adam has forgotten the one large slope long before the next one comes. It follows the many small ones, the wrong way." : "The memory is long enough now. The large slope still counts when the small ones come."}</div>
    </LabBox>
  );
}
