"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import { draw, net } from "@/lib/diffuse";

// Three hundred points of pure noise find their way back to the ring of eight, live, with a trained network of 13,000 weights.

export function swarm(steps: number, dice: number, seed: number, n = 260) { const r = mulberry32(seed * 7 + 1), M = net("ring"); return Array.from({ length: n }, () => draw(M, 2, r, { steps, dice })); }
export function home(p: number[]) { const x = p[0] * 1.5, y = p[1] * 1.5, a = Math.round((Math.atan2(y, x) / Math.PI) * 4 + 8) % 8; return { a, near: Math.hypot(x - 2 * Math.cos((a * Math.PI) / 4), y - 2 * Math.sin((a * Math.PI) / 4)) < 0.25 }; }

export function CloudBackLab({ choose = false }: { choose?: boolean }) {
  const [steps, setSteps] = useState(40);
  const [dice, setDice] = useState<"yes" | "no">("yes");
  const [seed, setSeed] = useState(1);
  const [at, setAt] = useState(0);
  const W = useMemo(() => swarm(steps, dice === "yes" ? 1 : 0, seed), [steps, dice, seed]);
  const k = Math.round((at / 100) * steps), now = W.map((w) => w[k]), ends = W.map((w) => home(w[steps])), hit = new Set(ends.filter((e) => e.near).map((e) => e.a)).size, good = ends.filter((e) => e.near).length / ends.length, H = 340;
  return (
    <LabBox accent="var(--c-dimred)">
      {choose && <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px", marginBottom: 12 }}><Choose label="steps" value={steps} options={[[2, "2 steps"], [5, "5"], [10, "10"], [40, "40"], [100, "100"]] as const} onChange={setSteps} /><Choose label="dice" value={dice} options={[["yes", "fresh dice at each step"], ["no", "no dice on the way"]] as const} onChange={setDice} /></div>}
      <Plot h={H} label={`${W.length} points on their way from noise to the ring`}>
        {(w) => { const s = Math.min(w, H) / 5, x = (v: number) => w / 2 + v * s, y = (v: number) => H / 2 - v * s; return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={r2(x((2 / 1.5) * Math.cos((i * Math.PI) / 4)))} cy={r2(y((2 / 1.5) * Math.sin((i * Math.PI) / 4)))} r={r2(0.16 * s)} fill="var(--good)" opacity={0.28} />)}{W.slice(0, 7).map((q, i) => <path key={`p${i}`} d={q.slice(0, k + 1).map((v, j) => `${j ? "L" : "M"}${r2(x(v[0]))} ${r2(y(v[1]))}`).join("")} fill="none" stroke="var(--mark-neural)" strokeWidth={1.5} opacity={0.75} />)}{now.map((q, i) => <circle key={i} cx={r2(Math.max(2, Math.min(w - 2, x(q[0]))))} cy={r2(Math.max(2, Math.min(H - 2, y(q[1]))))} r={i < 7 ? 4.2 : 2.8} fill={i < 7 ? "var(--mark-neural)" : "var(--lab)"} opacity={i < 7 ? 1 : 0.65} />)}</>; }}
      </Plot>
      <div style={{ marginTop: 11 }}><Slider label="time, from noise to picture" show={k === 0 ? "pure noise" : k === steps ? "done" : `step ${k} of ${steps}`} value={at} min={0} max={100} step={1} onChange={setAt} /></div>
      <div style={{ display: "flex", gap: 9, margin: "9px 0 12px" }}><button className="pick" onClick={() => { setSeed(seed + 1); setAt(0); }} style={{ background: "var(--surface-2)" }}>other noise</button><button className="pick" onClick={() => setAt(100)} style={{ background: "var(--surface-2)" }}>to the end</button></div>
      <div style={row}><Tile label="clusters reached at the end" value={`${hit} of 8`} color={hit === 8 ? "var(--good)" : "var(--bad)"} /><Tile label="points that end in a cluster" value={`${Math.round(good * 100)}%`} color={good > 0.85 ? "var(--good)" : good < 0.5 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{k === 0 ? "A round cloud of noise. Nothing in it reminds you of a ring. Now push the time slowly to the right." : k < steps * 0.5 ? "At first, the cloud only changes its rough shape. Which cluster a point will belong to is still open." : k < steps ? "Now it’s decided. Each point goes to its cluster, and only the fine work is left." : steps <= 5 ? "With so few steps, many points get stuck between the clusters." : "Eight clusters out of nothing. No detective, no game."}</div>
    </LabBox>
  );
}
