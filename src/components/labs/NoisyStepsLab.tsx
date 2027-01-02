"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { LANDS, OPTS, walk, type P2 } from "@/lib/optim";
import { Ground, pathD, px, py } from "@/components/labs/DescentLab";
import { mulberry32, normal } from "@/lib/fit";

// Plain descent in the valley, but the slope is only estimated from a batch: noise of size 3 for one example, falling with the
// square root of the batch. One path is drawn; the tiles are means over 60 paths. The average is a fading one (0.98).

export const ONE = 3, STEPS = 300;
export const noisy = (seed: number, batch: number, rate: number) => { const r = mulberry32(seed), s = ONE / Math.sqrt(batch); return walk(LANDS.valley, OPTS.sgd.parts, { rate, steps: STEPS, noise: () => [normal(r) * s, normal(r) * s] as P2 }); };
export const fade = (path: P2[], k = 0.98) => { let e = path[0]; return path.map((p, i) => (e = i ? [k * e[0] + (1 - k) * p[0], k * e[1] + (1 - k) * p[1]] : p)); };
export const ends = (batch: number, rate: number, n = 60) => { let a = 0, b = 0; const f = LANDS.valley.f; for (let s = 1; s <= n; s++) { const p = noisy(s, batch, rate), e = fade(p); a += f(p[p.length - 1]) / n; b += f(e[e.length - 1]) / n; } return { last: a, mean: b }; };

export function NoisyStepsLab({ average = false }: { average?: boolean }) {
  const [e, setE] = useState(average ? 0 : 2);
  const [q, setQ] = useState(3);
  const batch = 2 ** e, rate = [0.003, 0.006, 0.01, 0.02, 0.03, 0.05][q];
  const path = useMemo(() => noisy(4, batch, rate), [batch, rate]), end = useMemo(() => ends(batch, rate), [batch, rate]), avg = useMemo(() => fade(path), [path]);
  const last = path[path.length - 1], m = avg[avg.length - 1];
  return (
    <LabBox accent="var(--c-data)">
      <Ground land="valley" label="A noisy path into the valley">
        <path d={pathD(path)} fill="none" stroke="var(--mark-regression)" strokeWidth={1.6} opacity={average ? 0.55 : 0.9} />
        {average && <path d={pathD(avg)} fill="none" stroke="var(--mark-neural)" strokeWidth={3} />}
        <circle cx={px(last[0])} cy={py(last[1])} r={7} fill="var(--mark-regression)" stroke="var(--canvas)" strokeWidth={2} />
        {average && <circle cx={px(m[0])} cy={py(m[1])} r={7} fill="var(--mark-neural)" stroke="var(--canvas)" strokeWidth={2} />}
      </Ground>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="examples in a batch" show={batch} value={e} min={0} max={8} step={1} onChange={setE} />
        <Slider label="step size" show={rate} value={q} min={0} max={5} step={1} onChange={setQ} />
      </div>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label={`height after ${STEPS} steps`} value={end.last.toFixed(3)} note="mean of 60 runs" />
        {average ? <Tile label="height of the average point" value={end.mean.toFixed(3)} note="mean of 60 runs" color="var(--c-neural)" /> : <Tile label="examples looked at" value={(batch * STEPS).toLocaleString("en-US")} />}
      </div>
      <div role="status" style={say}>{average ? (end.mean < end.last ? `The average lies ${r2(end.last / end.mean).toFixed(1)} times lower than the last point.` : "The average is still dragging the start along.") : end.last > 0.2 ? "The ball never comes to rest. It keeps being pushed around the bottom." : end.last > 0.02 ? "It trembles near the bottom." : "Nearly as quiet as with the exact slope."}</div>
    </LabBox>
  );
}
