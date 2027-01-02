"use client";

import { useState } from "react";
import { LabBox, Axes, Keys, Plot, Slider, Tile, row, say, pathOf, r2, signed } from "@/components/labKit";

// One weight, a wide valley with a narrow deep hole on its side. The second curve says, for every place, how bad it gets
// within a given distance: that's what sharpness-aware minimisation makes small. Calculated live.
const F = (x: number) => 0.32 + 0.09 * (x - 1.2) ** 2 - 0.62 * Math.exp(-((x + 0.9) ** 2) / 0.012);
const G = Array.from({ length: 481 }, (_, i) => -2.2 + i * 0.01);
export const fine = (x: number, r: number) => { let m = -1; for (let k = -10; k <= 10; k++) m = Math.max(m, F(x + (k / 10) * r)); return m; };
const lowest = (f: (x: number) => number) => G.reduce((b, x) => (f(x) < f(b) ? x : b), G[0]), DEEP = lowest(F);
export function FlatValleyLab() {
  const [r, setR] = useState(0), W = (x: number) => (r ? fine(x, r) : F(x)), at = lowest(W), wide = at > 0, moved = fine(at, 0.15);
  return (
    <LabBox accent="var(--c-data)">
      <Slider label="how far around it looks for the worst" show={r ? `±${r.toFixed(2)}` : "not at all"} value={r} min={0} max={0.4} step={0.01} onChange={setR} />
      <div style={{ height: 10 }} />
      <Keys items={[{ ink: "var(--mark-space)", name: "the loss" }, { ink: "var(--mark-data)", name: "the worst loss nearby" }, { ink: "var(--mark-data)", name: "its lowest point", dot: true }]} />
      <Plot h={240} label="a loss with a narrow hole and a wide valley, and the worst loss in the neighbourhood of every point">{(w) => {
        const b = { l: 38, r: w - 10, t: 12, b: 200 }, x = (v: number) => b.l + ((v + 2.2) / 4.8) * (b.r - b.l), y = (v: number) => b.b - (v / 1.5) * (b.b - b.t);
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[-2, -1, 0, 1, 2]} ys={[0, 0.5, 1, 1.5]} xName="the weight" />
            {r > 0 && <rect x={r2(x(at - r))} y={b.t} width={r2(x(at + r) - x(at - r))} height={b.b - b.t} fill="var(--mark-data)" opacity={0.12} />}
            <path d={pathOf(G.map((v) => [x(v), y(F(v))] as const))} fill="none" stroke="var(--mark-space)" strokeWidth={2.4} />
            {r > 0 && <path d={pathOf(G.map((v) => [x(v), y(W(v))] as const))} fill="none" stroke="var(--mark-data)" strokeWidth={2.4} />}
            <circle cx={r2(x(at))} cy={r2(y(W(at)))} r={7} fill="var(--mark-data)" stroke="var(--canvas)" strokeWidth={2} />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 12 }}><Tile label="the weight it chooses" value={signed(at, 2)} note={wide ? "in the wide valley" : "in the narrow hole"} /><Tile label="loss there" value={F(at).toFixed(2)} /><Tile label="if the weight is off by 0.15" value={moved.toFixed(2)} color={moved < 0.45 ? "var(--good)" : "var(--bad)"} note="in the worse direction" /></div>
      <div role="status" style={say}>{r === 0 ? `The lowest point of all is the hole at ${signed(DEEP, 2)}. Ordinary descent likes it, if it gets there. But a step of 0.15 to the side, and you’re up on the rim.` : !wide ? "The hole gets shallower. Its walls are already in the picture." : "The hole is filled in. The lowest point is now in the wide valley. There the loss is a little higher, but it stays where it is if something shifts."}</div>
    </LabBox>
  );
}
