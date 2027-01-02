"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { draw, guess, net, T } from "@/lib/diffuse";
import { home } from "./CloudBackLab";

// Two networks for the same ring. One learned to undo noise, the other one learned the straight way from each noise point to a data
// point. With how few steps does each one get there? Live.

export function flow(steps: number, r: () => number) { const M = net("flow"); let x = [bell(r), bell(r)]; const way = [x]; for (let i = 0; i < steps; i++) { const v = guess(M, x, (i / steps) * T); x = x.map((q, j) => q + v[j] / steps); way.push(x); } return way; }
export const crowd = (kind: "straight" | "noise", steps: number, seed: number, n = 220) => { const r = mulberry32(seed * 11 + 2), M = net("ring"); return Array.from({ length: n }, () => (kind === "straight" ? flow(steps, r) : draw(M, 2, r, { steps, dice: 0 }))); };

export function StraightPathsLab() {
  const [kind, setKind] = useState<"straight" | "noise">("noise");
  const [steps, setSteps] = useState(4);
  const [s, setS] = useState(1);
  const W = useMemo(() => crowd(kind, steps, s), [kind, steps, s]), ends = W.map((w) => home(w[steps])), good = ends.filter((e) => e.near).length / ends.length, hit = new Set(ends.filter((e) => e.near).map((e) => e.a)).size, H = 340;
  const bent = W.map((w) => w.slice(1).reduce((q, p, i) => q + Math.hypot(p[0] - w[i][0], p[1] - w[i][1]), 0) / Math.max(0.05, Math.hypot(w[steps][0] - w[0][0], w[steps][1] - w[0][1]))).sort((a, b) => a - b)[Math.floor(W.length / 2)];
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="what the network learned" value={kind} options={[["noise", "undo the noise (diffusion)"], ["straight", "the straight way (flow matching)"]] as const} onChange={setKind} />
      <div style={{ marginTop: 11 }}><Slider label="steps" show={steps} value={steps} min={1} max={40} step={1} onChange={setSteps} /></div>
      <Plot h={H} label="Ways from the noise to the ring" style={{ marginTop: 10 }}>
        {(w) => { const k = Math.min(w, H) / 5, x = (v: number) => r2(Math.max(1, Math.min(w - 1, w / 2 + v * k))), y = (v: number) => r2(Math.max(1, Math.min(H - 1, H / 2 - v * k))); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={x((2 / 1.5) * Math.cos((i * Math.PI) / 4))} cy={y((2 / 1.5) * Math.sin((i * Math.PI) / 4))} r={r2(0.16 * k)} fill="var(--good)" opacity={0.28} />)}{W.slice(0, 40).map((q, i) => <path key={i} d={q.map((v, j) => `${j ? "L" : "M"}${x(v[0])} ${y(v[1])}`).join("")} fill="none" stroke="var(--lab)" strokeWidth={1} opacity={0.5} />)}{W.slice(0, 40).map((q, i) => <circle key={`s${i}`} cx={x(q[0][0])} cy={y(q[0][1])} r={2} fill="var(--muted)" />)}{W.map((q, i) => <circle key={`e${i}`} cx={x(q[steps][0])} cy={y(q[steps][1])} r={2.8} fill="var(--mark-neural)" opacity={0.8} />)}</>; }}
      </Plot>
      <button className="pick" onClick={() => setS(s + 1)} style={{ background: "var(--surface-2)", margin: "10px 0 12px" }}>other noise</button>
      <div style={row}><Tile label="points that end in a cluster" value={`${Math.round(good * 100)}%`} color={good > 0.85 ? "var(--good)" : good < 0.5 ? "var(--bad)" : undefined} /><Tile label="clusters reached" value={`${hit} of 8`} /><Tile label="detour" value={`${bent.toFixed(2)} times`} note="length of the way against the straight line" /></div>
      <div role="status" style={say}>{steps === 1 ? "One step. Each point jumps to the mean of everything it could become, and that lies in the middle." : steps < 6 ? "Few steps mean long straight pieces. Whoever has to take a bend gets carried out of it." : "With enough steps, both get there. Compare how bent their ways are."}</div>
    </LabBox>
  );
}
