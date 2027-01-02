"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, row, say, r2, pathOf, Keys } from "@/components/labKit";

// Adam's step when the slope is 1 every time. It ought to be exactly the step size. Without the correction, both fading means
// start at 0 and are too small, but not equally, and the step is their ratio.

export const raw = (t: number, b1: number, b2: number) => (1 - b1 ** t) / Math.sqrt(1 - b2 ** t);
export const worst = (b1: number, b2: number) => { let top = 0, at = 1; for (let t = 1; t <= 5000; t++) { const v = raw(t, b1, b2); if (v > top) { top = v; at = t; } } return { top, at }; };

export function FirstStepsLab() {
  const [b2, setB2] = useState(0.999);
  const [t, setT] = useState(1);
  const b1 = 0.9, H = 270, box = { l: 46, t: 24, b: H - 42 }, N = 200, w0 = raw(t, b1, b2), top = worst(b1, b2);
  return (
    <LabBox accent="var(--c-data)">
      <Choose label="how slowly the squares fade" value={b2} options={[[0.9, "0.9"], [0.99, "0.99"], [0.999, "0.999 (usual)"]] as const} onChange={setB2} />
      <div style={{ marginTop: 12 }}><Slider label="step number" show={t} value={t} min={1} max={N} step={1} onChange={setT} /></div>
      <div style={{ marginTop: 8 }}><Keys items={[{ ink: "var(--mark-neural)", name: "without the correction" }, { ink: "var(--mark-regression)", name: "with it" }]} /></div>
      <Plot h={H} label="Size of Adam's step over the first 200 steps, as a multiple of the step size">
        {(w) => {
          const r = w - 12, x = (v: number) => box.l + ((v - 1) / (N - 1)) * (r - box.l), y = (v: number) => box.b - (v / 7.5) * (box.b - box.t);
          return (
            <>
              <Axes x={x} y={y} box={{ ...box, r }} xs={[1, 50, 100, 150, 200]} ys={[0, 1, 2, 3, 4, 5, 6, 7]} xName="step number" yName="step, compared with the step size you chose" />
              <line x1={box.l} x2={r} y1={r2(y(1))} y2={r2(y(1))} stroke="var(--mark-regression)" strokeWidth={2.6} />
              <path d={pathOf(Array.from({ length: N }, (_, i) => [x(i + 1), y(raw(i + 1, b1, b2))] as const))} fill="none" stroke="var(--mark-neural)" strokeWidth={2.6} />
              <circle cx={r2(x(t))} cy={r2(y(w0))} r={7} fill="var(--mark-neural)" stroke="var(--canvas)" strokeWidth={2} />
              <circle cx={r2(x(t))} cy={r2(y(1))} r={7} fill="var(--mark-regression)" stroke="var(--canvas)" strokeWidth={2} />
            </>
          );
        }}
      </Plot>
      <div style={row}>
        <Tile label="mean of the slopes" value={(1 - b1 ** t).toFixed(3)} note="should be 1" />
        <Tile label="mean of their squares" value={(1 - b2 ** t).toFixed(3)} note="should be 1" />
        <Tile label="step without correction" value={`${w0.toFixed(2)} ×`} note={`largest: ${top.top.toFixed(2)} × at step ${top.at}`} color={w0 > 1.5 ? "var(--bad)" : undefined} />
      </div>
      <div role="status" style={say}>{w0 > 1.5 ? "Too large. The squares start even further below their true value than the slopes, and you divide by their root." : w0 < 0.9 ? "Too small." : "Close to what you asked for."}</div>
    </LabBox>
  );
}
