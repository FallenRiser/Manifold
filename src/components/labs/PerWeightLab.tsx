"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, say, num } from "@/components/labKit";
import { Bars } from "@/components/textDraw";

// Two words. One is in every batch, one only in every nth. When a word is there, its weight has a slope of size 1. Plain
// descent gives every slope the same step; AdaGrad divides by the root of the sum of that weight's own squared slopes.

export const seen = (t: number, every: number) => Math.floor((t - 1) / every) + 1;
export const stepOf = (how: "plain" | "ada", t: number, every: number) => (how === "plain" ? 0.1 : 0.1 / Math.sqrt(seen(t, every)));
export const travelled = (how: "plain" | "ada", t: number, every: number) => { const n = seen(t, every); if (how === "plain") return 0.1 * n; let s = 0; for (let i = 1; i <= n; i++) s += 0.1 / Math.sqrt(i); return s; };

export function PerWeightLab() {
  const [how, setHow] = useState<"plain" | "ada">("plain");
  const [t, setT] = useState(200);
  const [every, setEvery] = useState(50);
  const a = [stepOf(how, t, 1), stepOf(how, t, every)], w = [travelled(how, t, 1), travelled(how, t, every)];
  return (
    <LabBox accent="var(--c-data)">
      <Choose label="optimiser" value={how} options={[["plain", "plain descent"], ["ada", "AdaGrad"]] as const} onChange={setHow} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", margin: "12px 0" }}>
        <Slider label="batches so far" show={num(t)} value={t} min={1} max={1000} step={1} onChange={setT} />
        <Slider label="the rare word is in every" show={every === 1 ? "batch" : `${every}th batch`} value={every} min={1} max={200} step={1} onChange={setEvery} />
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)" }}>Size of the next step, when the word turns up</div>
      <Bars top={0.1} wide={110} ink="var(--lab)" show={(v) => v.toFixed(3)} rows={[{ name: "the", value: a[0] }, { name: "goalie", value: a[1] }]} />
      <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 12 }}>How far each weight can have moved so far</div>
      <Bars top={Math.max(...w)} wide={110} ink="var(--lab)" show={(v) => v.toFixed(2)} rows={[{ name: "the", value: w[0], note: `seen ${num(seen(t, 1))}×` }, { name: "goalie", value: w[1], note: `seen ${num(seen(t, every))}×` }]} />
      <div role="status" style={say}>{how === "plain" ? <>Same step for both. So &ldquo;the&rdquo; has come {(w[0] / w[1]).toFixed(0)} times as far.</> : <>The rare word takes steps that are {(a[1] / a[0]).toFixed(1)} times as large. &ldquo;The&rdquo; has come {(w[0] / w[1]).toFixed(1)} times as far.</>}</div>
    </LabBox>
  );
}
