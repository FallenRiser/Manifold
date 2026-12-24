"use client";

import { useState } from "react";
import { GraphDraw } from "@/components/drawings";

// Two inputs, two hidden ReLU units, one linear output, no biases. Forwards the picture shows the values, backwards the blame of
// each unit and the derivative for each weight. One step changes all six weights. Loss: half the squared error.

export type Net = { W: number[][]; v: number[] };
export const FIRST: Net = { W: [[1, -1], [1, 1]], v: [2, 1] };
export const TARGET = 3, ETA = 0.02;
export function pass({ W, v }: Net, x: number[]) {
  const z = W.map((w) => w[0] * x[0] + w[1] * x[1]), h = z.map((a) => Math.max(0, a)), out = v[0] * h[0] + v[1] * h[1], e = out - TARGET;
  const blame = z.map((a, i) => (a > 0 ? e * v[i] : 0));
  return { z, h, out, e, loss: (e * e) / 2, blame, dv: h.map((a) => e * a), dW: blame.map((b) => x.map((a) => b * a)) };
}
export function step(n: Net, x: number[]): Net {
  const p = pass(n, x);
  return { W: n.W.map((w, i) => w.map((a, j) => a - ETA * p.dW[i][j])), v: n.v.map((a, i) => a - ETA * p.dv[i]) };
}

const AT: Record<string, [number, number]> = { x1: [0, 0], x2: [0, 1.7], h1: [1.75, 0], h2: [1.75, 1.7], y: [3.3, 0.85] };
const ORANGE = "var(--c-neural)";
const show = (v: number) => { const t = Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 100) / 100; return (Object.is(t, -0) ? 0 : t).toString().replace("-", "−"); };

export function BlameLab() {
  const [net, setNet] = useState(FIRST);
  const [x, setX] = useState([2, 1]);
  const [back, setBack] = useState(false);
  const [steps, setSteps] = useState(0);
  const p = pass(net, x), off = p.z.map((a) => a <= 0);
  const edge = (i: number, j: number) => show(back ? p.dW[i][j] : net.W[i][j]), out = (i: number) => show(back ? p.dv[i] : net.v[i]);
  const g = `x1>h1:${edge(0, 0)} x1>h2:${edge(1, 0)}@0.27 x2>h1:${edge(0, 1)}@0.27 x2>h2:${edge(1, 1)} h1>y:${out(0)} h2>y:${out(1)}`;
  const note: Record<string, string> = back
    ? { h1: show(p.blame[0]), h2: show(p.blame[1]), y: show(p.e) }
    : { x1: show(x[0]), x2: show(x[1]), h1: show(p.h[0]), h2: show(p.h[1]), y: show(p.out) };
  const dead = (u: string, v: string) => [u, v].some((n) => (n === "h1" && off[0]) || (n === "h2" && off[1]));
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "center" }}>
        {x.map((v, j) => (
          <label key={j} style={{ flex: "1 1 120px", fontSize: 14, color: "var(--ink)" }}>input {j + 1}: <b>{show(v)}</b>
            <input type="range" min={-3} max={3} step={1} value={v} onChange={(e) => setX(x.map((a, i) => (i === j ? Number(e.target.value) : a)))} style={{ width: "100%", accentColor: ORANGE, marginTop: 4 }} />
          </label>
        ))}
        <div className="picks" style={{ ["--ask" as string]: ORANGE }}>
          {([[false, "forwards"], [true, "backwards"]] as const).map(([b, t]) => <button key={t} className={`pick${back === b ? " on" : ""}`} style={back === b ? undefined : { background: "var(--surface-2)" }} aria-pressed={back === b} onClick={() => setBack(b)}>{t}</button>)}
        </div>
      </div>
      <div style={{ margin: "14px 0 4px" }}>
        <GraphDraw g={g} at={AT} unit={92} max={450} noteSize={16} accent={ORANGE} above={["x1", "h1"]} sub={(n) => note[n]}
          label={back ? `derivatives of the loss: into h1 ${edge(0, 0)} and ${edge(0, 1)}, into h2 ${edge(1, 0)} and ${edge(1, 1)}, into y ${out(0)} and ${out(1)}` : `inputs ${x.map(show).join(" and ")}, hidden units ${p.h.map(show).join(" and ")}, output ${show(p.out)}`}
          tone={(n) => ((n === "h1" && off[0]) || (n === "h2" && off[1]) ? "dim" : n === "y" ? "on" : "soft")} edgeTone={(u, v) => (dead(u, v) ? "dim" : undefined)} />
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)" }}>{back ? "On the arrows: how fast the loss grows with that weight. Beside the units: their blame." : "On the arrows: the weights. Beside the units: what they send on."}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
        <button className="btn btn-fam" onClick={() => { setNet(step(net, x)); setSteps(steps + 1); }}>Take one step</button>
        <button className="btn" disabled={!steps} onClick={() => { setNet(FIRST); setSteps(0); }}>First weights again</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>The output is <b>{show(p.out)}</b> and should be {TARGET}. Loss: <b>{show(p.loss)}</b>{steps ? `, after ${steps} ${steps === 1 ? "step" : "steps"}` : ""}.</div>
        <div>{off[0] && off[1] ? "Both hidden units are off. Nothing can learn from this input." : off[0] || off[1] ? `h${off[0] ? 1 : 2} is off: its sum is ${show(p.z[off[0] ? 0 : 1])}. No weight into it or out of it learns from this input.` : "Both hidden units are on, so all six weights learn."}</div>
      </div>
    </div>
  );
}
