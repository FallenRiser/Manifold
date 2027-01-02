"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import { draw, net } from "@/lib/diffuse";

// Three clouds that overlap, each with a label. Order one of them, and push harder and harder. Live.

export const MID = [0, 1, 2].map((i) => [0.75 * Math.cos((i * 2 * Math.PI) / 3 + Math.PI / 2), 0.75 * Math.sin((i * 2 * Math.PI) / 3 + Math.PI / 2)]);
const INK = ["var(--mark-regression)", "var(--mark-data)", "var(--mark-trees)"], NAME = ["blue", "orange", "green"];
export function order(k: number, push: number, n = 240, seed = 5) { const r = mulberry32(seed + k), M = net("clouds"); return Array.from({ length: n }, () => draw(M, 2, r, { steps: 25, dice: 1, label: k, labels: 4, push }).at(-1)!); }
export const measure = (P: number[][], k: number) => { const own = P.filter((p) => { const d = MID.map((m) => Math.hypot(p[0] - m[0], p[1] - m[1])); return d.indexOf(Math.min(...d)) === k; }).length / P.length, m = [0, 1].map((j) => P.reduce((s, p) => s + p[j], 0) / P.length), sd = Math.sqrt(P.reduce((s, p) => s + (p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2, 0) / P.length / 2); return { own, sd }; };

export function PushLabelLab() {
  const [k, setK] = useState(0);
  const [w, setW] = useState(0);
  const P = useMemo(() => order(k, w), [k, w]), q = measure(P, k), H = 330;
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="your order" value={k} options={NAME.map((n, i) => [i, n] as const)} onChange={setK} />
      <div style={{ marginTop: 11 }}><Slider label="how hard to push towards the label" show={w === 0 ? "not at all" : w} value={w} min={0} max={10} step={0.5} onChange={setW} /></div>
      <Plot h={H} label={`240 points for the order ${NAME[k]}`} style={{ marginTop: 10 }}>
        {(W) => { const s = Math.min(W, H) / 5, x = (v: number) => W / 2 + v * s, y = (v: number) => H / 2 - v * s; return <><rect width={r2(W)} height={H} rx={12} fill="var(--canvas)" />{MID.map((m, i) => [1, 2].map((q_) => <circle key={`${i}${q_}`} cx={r2(x(m[0]))} cy={r2(y(m[1]))} r={r2(0.5 * q_ * s)} fill={INK[i]} opacity={i === k ? 0.16 : 0.07} />))}{P.map((p, i) => <circle key={i} cx={r2(Math.max(2, Math.min(W - 2, x(p[0]))))} cy={r2(Math.max(2, Math.min(H - 2, y(p[1]))))} r={3} fill={INK[k]} opacity={0.85} style={{ transition: "cx var(--t-2) var(--glide), cy var(--t-2) var(--glide)" }} />)}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 11 }}><Tile label="lie nearest to the ordered cloud" value={pct(q.own)} color={q.own > 0.95 ? "var(--good)" : undefined} /><Tile label="their spread" value={q.sd.toFixed(2)} note="the real cloud: 0.50" color={q.sd < 0.3 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{w === 0 ? "This is the true cloud for this label. It overlaps with the others, and so do the samples." : w < 3 ? "Fewer and fewer points could belong to another label. And the cloud gets smaller." : "Every point is unmistakable, and they all look alike. They’ve even left the middle of the real cloud, away from the other two."}</div>
    </LabBox>
  );
}
