"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";

// Three clouds, and at every place an arrow: in which direction does the density grow fastest? Worked out exactly, for clouds that
// are blurred with more or less noise. Click anywhere and follow the arrows.

const C = [[-1.5, -0.8, 0.4], [1.6, -0.6, 0.35], [0.1, 1.5, 0.25]] as const;         // middle and share of each cloud
export const SD = 0.22;
/** the slope of the logarithm of the density, when noise of this strength has been added */
export function arrow(x: number, y: number, s: number) {
  const v = SD * SD + s * s, w = C.map(([a, b, p]) => Math.log(p) - ((x - a) ** 2 + (y - b) ** 2) / 2 / v), m = Math.max(...w), e = w.map((q) => Math.exp(q - m)), t = e.reduce((a, b) => a + b, 0);
  return [e.reduce((q, k, i) => q + (k / t) * (C[i][0] - x), 0) / v, e.reduce((q, k, i) => q + (k / t) * (C[i][1] - y), 0) / v];
}
/** follow the arrows, with less and less noise, to the end */
export function follow(x: number, y: number, s: number, cool = true) { const way = [[x, y]]; let S = s; for (let i = 0; i < 160; i++) { const v = SD * SD + S * S, [a, b] = arrow(x, y, S); x += 0.12 * v * a; y += 0.12 * v * b; if (cool) S *= 0.965; way.push([x, y]); } return way; }

export function ArrowFieldLab() {
  const [s, setS] = useState(0.6);
  const [p, setP] = useState<[number, number]>([-0.2, -1.6]);
  const way = follow(p[0], p[1], s), end = way[way.length - 1], [ax, ay] = arrow(p[0], p[1], s), H = 340, near = Math.min(...C.map(([a, b]) => Math.hypot(a - end[0], b - end[1])));
  return (
    <LabBox accent="var(--c-dimred)">
      <Plot h={H} label="Arrows that point to where the data is denser">
        {(w) => {
          const k = Math.min(w / 6.4, H / 5.2), X = (v: number) => w / 2 + v * k, Y = (v: number) => H / 2 - v * k - 8, nx = Math.max(9, Math.round(w / 38)), ny = 10;
          return (
            <g onPointerDown={(e) => { const b = (e.currentTarget.ownerSVGElement ?? e.currentTarget).getBoundingClientRect(); setP([(e.clientX - b.left - w / 2) / k, -(e.clientY - b.top - H / 2 + 8) / k]); }} style={{ cursor: "crosshair" }}>
              <rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />
              {C.map(([a, b, q], i) => [3, 2, 1].map((m) => <circle key={`${i}${m}`} cx={r2(X(a))} cy={r2(Y(b))} r={r2(Math.sqrt(SD * SD + s * s) * m * k * 0.8)} fill="var(--good)" opacity={0.07 + 0.09 * q} style={{ transition: "r var(--t-2) var(--glide)" }} />))}
              {Array.from({ length: nx * ny }, (_, i) => { const px = ((i % nx) + 0.5) / nx * w, py = (Math.floor(i / nx) + 0.5) / ny * H, [a, b] = arrow((px - w / 2) / k, -(py - H / 2 + 8) / k, s), l = Math.hypot(a, b), u = Math.min(15, 5 + Math.log1p(l) * 5) / (l || 1); return <g key={i} stroke="var(--lab)" strokeWidth={1.5} opacity={0.55}><line x1={r2(px)} y1={r2(py)} x2={r2(px + a * u)} y2={r2(py - b * u)} /><circle cx={r2(px + a * u)} cy={r2(py - b * u)} r={2} fill="var(--lab)" stroke="none" /></g>; })}
              <path d={way.map((q, i) => `${i ? "L" : "M"}${r2(X(q[0]))} ${r2(Y(q[1]))}`).join("")} fill="none" stroke="var(--mark-neural)" strokeWidth={2.6} strokeLinejoin="round" />
              <circle cx={r2(X(p[0]))} cy={r2(Y(p[1]))} r={6} fill="var(--ink)" /><circle cx={r2(X(end[0]))} cy={r2(Y(end[1]))} r={7} fill="var(--mark-neural)" stroke="var(--surface)" strokeWidth={2} />
            </g>
          );
        }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 10px" }}>Click anywhere. Green: where the data lies, blurred. Orange: the way along the arrows, while the noise is turned down.</div>
      <Slider label="noise" show={s.toFixed(2)} value={s} min={0} max={2} step={0.05} onChange={setS} />
      <div style={{ ...row, marginTop: 11 }}><Tile label="the arrow at your point" value={`${ax.toFixed(1)}, ${ay.toFixed(1)}`.replace(/-/g, "−")} note={`length ${Math.hypot(ax, ay).toFixed(1)}`} /><Tile label="the way ends" value={near < 0.15 ? "in a cloud" : "somewhere in between"} color={near < 0.15 ? "var(--good)" : "var(--bad)"} /></div>
      <div role="status" style={say}>{s < 0.15 ? "Without noise, the arrows far away are huge, and between the clouds they turn round from one place to the next. A network has never seen data there and can’t learn them well." : s > 1.2 ? "With a lot of noise, the three clouds melt into one. The arrows all point to the middle, a good first direction from anywhere." : "Every place has a clear direction. That’s the use of the noise: it fills the empty space between the data."}</div>
    </LabBox>
  );
}
