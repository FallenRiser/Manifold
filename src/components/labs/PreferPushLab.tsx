"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";

// Four answers to one question, with the odds the model gives them now. People preferred one over another. DPO pushes the one up
// and the other down, but less and less the further the model gets from where it started.

export const NAMES = ["short and right", "long and right", "polite nonsense", "rude"], START = [0.2, 0.3, 0.4, 0.1];
export const PAIRS: [number, number, number][] = [[0, 2, 9], [1, 2, 8], [0, 1, 6], [2, 3, 8], [0, 3, 10]];     // better, worse, so many of ten people
const BETA = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 5, 8];
const soft = (z: number[]) => { const m = Math.max(...z), e = z.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b); return e.map((v) => v / s); };
export function train(beta: number, steps: number) {
  const base = START.map(Math.log); let z = [...base];
  for (let k = 0; k < steps; k++) {
    const g = [0, 0, 0, 0];
    for (const [a, b, n] of PAIRS) { const push = (i: number, j: number, w: number) => { const d = beta * (z[i] - base[i] - (z[j] - base[j])), s = w / (1 + Math.exp(d)); g[i] += s; g[j] -= s; }; push(a, b, n / 10); push(b, a, 1 - n / 10); }
    z = z.map((v, i) => v + (0.5 / Math.max(1, beta)) * g[i]);
  }
  return soft(z);
}

export function PreferPushLab() {
  const [b, setB] = useState(3);
  const [k, setK] = useState(0);
  const beta = BETA[b], p = train(beta, k), away = p.reduce((s, v, i) => s + v * Math.log2(v / START[i]), 0);
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="steps of training" show={k} value={k} min={0} max={120} step={2} onChange={setK} /><Slider label="β, how firmly it holds on to the old model" show={beta} value={b} min={0} max={8} step={1} onChange={setB} /></div>
      <div style={{ display: "grid", gap: 11, margin: "17px 0" }}>
        {NAMES.map((n, i) => <div key={n}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14.5 }}><span>{n}</span><b style={{ fontVariantNumeric: "tabular-nums" }}>{pct(p[i])}</b></div><div style={{ position: "relative", height: 21, borderRadius: 7, background: "var(--surface-2)", marginTop: 3 }}><div style={{ position: "absolute", inset: 0, width: pct(p[i], 1), borderRadius: 7, background: p[i] >= START[i] ? "var(--good)" : "var(--bad)", opacity: 0.8, transition: "width var(--t-2) var(--glide)" }} /><div style={{ position: "absolute", top: -3, bottom: -3, left: pct(START[i], 1), borderLeft: "2.5px solid var(--ink)" }} /></div></div>)}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 11 }}>Black line: where it started. People preferred: {PAIRS.map(([a, c, n]) => `${NAMES[a]} over ${NAMES[c]} (${n} of 10)`).join(", ")}.</div>
      <div style={row}><Tile label="moved away from the old model by" value={`${away.toFixed(2)} bits`} /><Tile label="the favourite" value={NAMES[p.indexOf(Math.max(...p))]} /></div>
      <div role="status" style={say}>{k === 0 ? "Before the training, it likes polite nonsense best. It has read a lot of that." : beta <= 0.5 ? "With a small β, it runs far away from the old model. What people liked a little better gets nearly everything." : beta >= 3 ? "With a large β, it hardly moves. The old habits stay." : "The preferred answers gain, the others lose. And it stops by itself, because the pull back grows with the distance."}</div>
    </LabBox>
  );
}
