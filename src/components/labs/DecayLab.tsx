"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { mulberry32, normal } from "@/lib/fit";

// Two weights that the data doesn't care about: their slopes are pure noise, large for one and small for the other. Decay ought
// to shrink both alike. 2,000 steps of Adam, once with the pull added to the slope (L2), once with the pull applied directly (AdamW).

export const SD = [3, 0.03];
export function run(how: "l2" | "w", decay: number, seed = 1, steps = 2000) {
  const r = mulberry32(seed), w = [1, 1], m = [0, 0], v = [0, 0], lr = 0.001, tail = [0, 0];
  for (let t = 1; t <= steps; t++) for (let i = 0; i < 2; i++) {
    const g = normal(r) * SD[i] + (how === "l2" ? decay * w[i] : 0);
    m[i] = 0.9 * m[i] + 0.1 * g; v[i] = 0.999 * v[i] + 0.001 * g * g;
    if (how === "w") w[i] -= lr * decay * w[i];
    w[i] -= (lr * (m[i] / (1 - 0.9 ** t))) / (Math.sqrt(v[i] / (1 - 0.999 ** t)) + 1e-8);
    if (t > steps - 200) tail[i] += w[i] / 200;
  }
  return tail;
}
/** the mean over 20 runs */
export const typical = (how: "l2" | "w", decay: number) => { const a = [0, 0]; for (let s = 1; s <= 20; s++) run(how, decay, s).forEach((x, i) => { a[i] += x / 20; }); return a; };

export function DecayLab() {
  const [how, setHow] = useState<"l2" | "w">("l2");
  const [d, setD] = useState(3);
  const decay = how === "l2" ? [0, 0.001, 0.003, 0.01, 0.03, 0.1][d] : [0, 0.1, 0.3, 1, 2, 3][d];
  const w = useMemo(() => typical(how, decay), [how, decay]);
  return (
    <LabBox accent="var(--c-data)">
      <Choose label="where the pull goes in" value={how} options={[["l2", "added to the slope (L2)"], ["w", "straight on the weight (AdamW)"]] as const} onChange={setHow} />
      <div style={{ margin: "12px 0" }}><Slider label="strength of the pull" show={decay} value={d} min={0} max={5} step={1} onChange={setD} /></div>
      <div style={{ fontSize: 14, color: "var(--muted)" }}>Both weights started at 1. After 2,000 steps:</div>
      <Bars top={1.2} wide={128} ink="var(--lab)" show={(v) => v.toFixed(2)} rows={[{ name: "weight with loud slopes", value: w[0] }, { name: "weight with quiet slopes", value: w[1] }]} />
      <div role="status" style={say}>{decay === 0 ? "No pull, so both just wander around their start." : Math.abs(w[0] - w[1]) > 0.12 ? <>The same strength for both, and the loud weight shrank far less. Adam divided the pull by the size of the noise.</> : <>Both weights shrink alike, whatever their slopes look like.</>}</div>
    </LabBox>
  );
}
