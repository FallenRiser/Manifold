"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { contours, pathD, px, py } from "@/components/labs/DescentLab";
import type { P2 } from "@/lib/optim";

// Two weights whose effects overlap by an amount c: f = (x² + y²)/2 + c·x·y. One weight at a time goes to its own lowest
// point while the other stands still: x = -c·y, then y = -c·x. Each round shrinks the distance by c².

export const START: P2 = [-2.6, 1.6];
export function rounds(c: number, n: number) { const p: P2[] = [START]; let [x, y] = START; for (let i = 0; i < n; i++) { x = -c * y; p.push([x, y]); y = -c * x; p.push([x, y]); } return p; }
export const need = (c: number) => { const f = ([x, y]: P2) => (x * x + y * y) / 2 + c * x * y; let [x, y] = START, k = 0; while (f([x, y]) > 0.001 && k < 9999) { x = -c * y; y = -c * x; k++; } return k; };

export function OneByOneLab() {
  const [c, setC] = useState(0.6);
  const [n, setN] = useState(3);
  const path = rounds(c, n), lines = useMemo(() => contours(([x, y]) => (x * x + y * y) / 2 + c * x * y, [0.05, 0.2, 0.6, 1.3, 2.4, 4, 6]), [c]), e = path[path.length - 1];
  return (
    <LabBox accent="var(--c-data)">
      <svg viewBox="0 0 640 440" role="img" aria-label="a staircase path that changes one weight at a time" style={{ width: "100%", height: "auto", display: "block", background: "var(--canvas)", borderRadius: 12, border: "1px solid var(--border)" }}>
        {lines.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--border-strong)" strokeWidth={1.4} />)}
        <path d={pathD(path)} fill="none" stroke="var(--mark-neural)" strokeWidth={3} strokeLinejoin="round" />
        {path.map(([x, y], i) => <circle key={i} cx={px(x)} cy={py(y)} r={3.4} fill="var(--mark-neural)" />)}
        <circle cx={px(e[0])} cy={py(e[1])} r={8} fill="var(--mark-neural)" stroke="var(--canvas)" strokeWidth={2} />
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="how much the two weights overlap" show={c.toFixed(2)} value={c} min={0} max={0.98} step={0.02} onChange={setC} />
        <Slider label="rounds (across, then up or down)" show={n} value={n} min={0} max={20} step={1} onChange={setN} />
      </div>
      <div style={{ ...row, marginTop: 8 }}><Tile label="rounds to get below 0.001" value={need(c)} /><Tile label="each round leaves" value={`${(c * c * 100).toFixed(0)}%`} note="of the distance" /></div>
      <div role="status" style={say}>{c < 0.05 ? "No overlap: one round, and you’re there." : c > 0.85 ? "The valley lies crosswise. Along the axes there are only tiny steps to take." : "A staircase down to the lowest point."}</div>
    </LabBox>
  );
}
