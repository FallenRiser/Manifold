"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Plot, Axes, Slider, Tile, row, say, r2, pathOf } from "@/components/labKit";
import { LANDS, OPTS, walk, type P2, type Parts } from "@/lib/optim";
import { mulberry32, normal } from "@/lib/fit";

// The same noisy valley, the same starts, three ways to change the step size over 400 steps. Heights are means over 80 runs.

export const N = 400;
export const factor = (pace: Parts["pace"], k: number) => (pace === "constant" ? 1 : (pace === "warm" ? Math.min(1, k / (N * 0.1)) : 1) * 0.5 * (1 + Math.cos((Math.PI * (k - 1)) / N)));
export const height = (pace: Parts["pace"], rate: number, runs = 80) => { let s = 0; for (let q = 1; q <= runs; q++) { const r = mulberry32(q), p = walk(LANDS.valley, { ...OPTS.sgd.parts, pace }, { rate, steps: N, noise: () => [normal(r) * 3, normal(r) * 3] as P2 }); s += (p.length > N ? LANDS.valley.f(p[N]) : 1e3) / runs; } return s; };
const NAME = { constant: "always the same", cooling: "cool down", warm: "warm up, then cool down" };

export function PaceLab() {
  const [pace, setPace] = useState<Parts["pace"]>("constant");
  const [q, setQ] = useState(2);
  const rate = [0.005, 0.01, 0.02, 0.04, 0.06][q], h = useMemo(() => height(pace, rate), [pace, rate]), base = useMemo(() => height("constant", rate), [rate]), H = 230, box = { l: 50, t: 24, b: H - 42 };
  return (
    <LabBox accent="var(--c-data)">
      <Choose label="how the step size changes" value={pace} options={(Object.keys(NAME) as Parts["pace"][]).map((k) => [k, NAME[k]] as const)} onChange={setPace} />
      <Plot h={H} label="Step size over time" style={{ marginTop: 12 }}>
        {(w) => { const r = w - 12, x = (v: number) => box.l + (v / N) * (r - box.l), y = (v: number) => box.b - (v / 0.066) * (box.b - box.t); return (<><Axes x={x} y={y} box={{ ...box, r }} xs={[0, 100, 200, 300, 400]} ys={[0, 0.02, 0.04, 0.06]} xName="step" yName="step size" /><path d={pathOf(Array.from({ length: 101 }, (_, i) => [x(i * 4), y(rate * factor(pace, Math.max(1, i * 4)))] as const))} fill="none" stroke="var(--lab)" strokeWidth={3} /></>); }}
      </Plot>
      <Slider label="largest step size" show={rate} value={q} min={0} max={4} step={1} onChange={setQ} />
      <div style={{ ...row, marginTop: 8 }}>
        <Tile label="height at the end" value={h.toFixed(4)} note="mean of 80 runs in the noisy valley" />
        <Tile label="always the same step" value={base.toFixed(4)} />
      </div>
      <div role="status" style={say}>{pace === "constant" ? "Large steps get there fast and then can't settle. Small ones settle and take for ever." : h < base * 0.6 ? `Cooling down ends ${r2(base / h).toFixed(1)} times lower than a constant step.` : "Here the change of pace brings little."}</div>
    </LabBox>
  );
}
