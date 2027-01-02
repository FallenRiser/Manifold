"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Tile, Keys, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/practiceFacts.json";

// Training is stopped halfway and carried on from a file. What was in the file? (scripts/practice_cases.py, part "resume", ten starts)

export const F = facts.resume as unknown as Record<string, Record<string, { curve: number[]; right: number }>>;
const KINDS = [["everything saved", "everything"], ["optimiser forgotten", "without the optimiser"], ["schedule forgotten", "without the schedule"], ["only the weights", "only the weights"]] as const;
const TEXT: Record<string, string> = {
  "everything saved": "Not a trace of the break. The two curves lie on top of each other, to the last digit.",
  "optimiser forgotten": "The optimiser starts with an empty memory. There’s a small jolt, and at the end it’s nearly forgotten.",
  "schedule forgotten": "The step size had already been cooled down, and now it’s back at the full height. The network is shaken awake, and there isn’t enough time to calm down again.",
  "only the weights": "Both mistakes at once. It’s the most common way to save a model, because for using it, the weights are enough. For carrying on, they aren’t.",
};

export function CarryOnLab() {
  const [opt, setOpt] = useState<"SGD" | "Adam">("SGD");
  const [kind, setKind] = useState<string>("only the weights");
  const a = F[opt]["no stop"], b = F[opt][kind], H = 260, top = opt === "SGD" ? 0.8 : 0.4;
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px" }}><Choose label="optimiser" value={opt} options={[["SGD", "SGD with momentum"], ["Adam", "AdamW"]] as const} onChange={setOpt} /><Choose label="what was saved" value={kind} options={KINDS} onChange={setKind} /></div>
      <div style={{ marginTop: 12 }}><Keys items={[{ ink: "var(--ink)", name: "never stopped" }, { ink: "var(--lab)", name: "stopped after 300 steps, then carried on" }]} /></div>
      <Plot h={H} label="Loss on new digits, with and without a break">
        {(w) => { const r = w - 8, x = (v: number) => 40 + (v / 600) * (r - 40), y = (v: number) => 14 + (1 - Math.min(v, top) / top) * (H - 58), p = (c: number[], from = 0) => c.map((v, i) => [x((i + 1) * 10), y(v)] as const).slice(from).map(([u, v], i) => `${i ? "L" : "M"}${r2(u)} ${r2(v)}`).join(""); return <><Axes x={x} y={y} box={{ l: 40, r, t: 14, b: H - 44 }} xs={[0, 150, 300, 450, 600]} ys={opt === "SGD" ? [0, 0.2, 0.4, 0.6, 0.8] : [0, 0.1, 0.2, 0.3, 0.4]} xName="steps, loss on new digits upwards" /><line x1={r2(x(300))} x2={r2(x(300))} y1={14} y2={H - 44} stroke="var(--bad)" strokeDasharray="4 4" /><path d={p(a.curve)} fill="none" stroke="var(--ink)" strokeWidth={2} opacity={0.75} /><path d={p(b.curve, 29)} fill="none" stroke="var(--lab)" strokeWidth={2.8} strokeLinejoin="round" /></>; }}
      </Plot>
      <div style={{ ...row, marginTop: 12 }}><Tile label="never stopped" value={pct(a.right, 1)} /><Tile label="after the break" value={pct(b.right, 1)} color={a.right - b.right > 0.01 ? "var(--bad)" : "var(--good)"} note="new digits right, mean of ten starts" /></div>
      <div role="status" style={say}>{TEXT[kind]}</div>
    </LabBox>
  );
}
