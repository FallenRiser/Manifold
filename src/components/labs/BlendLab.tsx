"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { mulberry32, normal } from "@/lib/fit";

// Six forecasts of the same number, mixed with weights that have to stay positive and add up to 1. A and D are honest, the
// others lean to one side. Every day the mixture is judged by its squared error, and the weights take one step.

const LEAN = [0, 2.5, 1.2, 0, 3, 1.8], SD = [0.5, 1, 1, 0.5, 1, 1];
export type How = "add" | "project" | "multiply";
export const NAMES: Record<How, string> = { add: "subtract the slope", project: "subtract, then put it back", multiply: "multiply" };
export const RATE: Record<How, number> = { add: 0.02, project: 0.02, multiply: 0.15 };
/** the nearest point whose numbers are at least 0 and add up to 1 */
export function onto(w: number[]) { const u = [...w].sort((a, b) => b - a); let c = 0, cut = 0; u.forEach((x, i) => { c += x; const t = (c - 1) / (i + 1); if (x > t) cut = t; }); return w.map((x) => Math.max(x - cut, 0)); }
export function run(how: How, days: number, seed = 2) {
  const r = mulberry32(seed); let w = LEAN.map(() => 1 / 6); const out = [w];
  for (let k = 1; k <= days; k++) {
    const p = LEAN.map((b, i) => b + normal(r) * SD[i]), e = w.reduce((s, x, i) => s + x * p[i], 0), g = p.map((x) => 2 * e * x);
    if (how === "multiply") { const u = w.map((x, i) => x * Math.exp(-RATE.multiply * Math.max(-30, Math.min(30, g[i])))), s = u.reduce((a, b) => a + b, 0); w = u.map((x) => x / s); }
    else { w = w.map((x, i) => x - RATE[how] * g[i]); if (how === "project") w = onto(w); }
    out.push(w);
  }
  return out;
}
export const wrongness = (w: number[]) => { const b = w.reduce((s, x, i) => s + x * LEAN[i], 0); return b * b + w.reduce((s, x, i) => s + (x * SD[i]) ** 2, 0) + (w.reduce((a, x) => a + x, 0) - 1) ** 2 * 100; };

export function BlendLab() {
  const [how, setHow] = useState<How>("add");
  const [day, setDay] = useState(0);
  const path = useMemo(() => run(how, 120), [how]), w = path[day], sum = w.reduce((a, b) => a + b, 0), neg = w.filter((x) => x < -0.0005).length;
  return (
    <LabBox accent="var(--c-data)">
      <Choose label="how a step changes the weights" value={how} options={(Object.keys(NAMES) as How[]).map((k) => [k, NAMES[k]] as const)} onChange={setHow} />
      <div style={{ margin: "12px 0" }}><Slider label="days" show={day} value={day} min={0} max={120} step={1} onChange={setDay} /></div>
      <Bars top={0.7} wide={96} ink="var(--lab)" show={(v) => v.toFixed(3).replace("-", "−")} rows={w.map((v, i) => ({ name: `forecast ${"ABCDEF"[i]}`, value: v, dim: !!LEAN[i] }))} />
      <div style={row}>
        <Tile label="the weights add up to" value={sum.toFixed(3)} color={Math.abs(sum - 1) > 0.005 ? "var(--bad)" : "var(--good)"} />
        <Tile label="weights below 0" value={neg} color={neg ? "var(--bad)" : "var(--good)"} />
      </div>
      <div role="status" style={say}>{neg || Math.abs(sum - 1) > 0.005 ? "These aren’t shares any more. A mixture can’t contain minus 3% of something." : day === 0 ? "All six start with the same share." : how === "multiply" ? "Multiplying can make a weight tiny, but never negative. Dividing by the sum brings the total back to 1." : how === "project" ? "Every step leaves the allowed region a little, and the repair brings it back. Some weights are exactly 0 now." : "Still allowed, so far."}</div>
    </LabBox>
  );
}
