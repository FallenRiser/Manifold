"use client";

import { useMemo, useState } from "react";
import { LabBox, Axes, Plot, Slider, Tile, row, say, pct, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// Ten trained networks that differ only in their bend: for negative numbers the slope is a, for positive ones 1. The weights
// are the first start of each (scripts/second_cases.py, part "bend"); the coloured ground is worked out here from them.
type Layer = [number[][], number[]];
const B = facts.bend as unknown as { slopes: number[]; score: [number, number, number][]; nets: Record<string, Layer[]>; dots: [number, number, number][] };
export function say2(net: Layer[], a: number, p: number[]) {
  let v = p;
  net.forEach(([W, b], k) => { const z = W.map((r, i) => r.reduce((s, w, j) => s + w * v[j], b[i])); v = k < net.length - 1 ? z.map((q) => (q > 0 ? q : a * q)) : z; });
  return v[0];
}
const NX = 46, NY = 30;
export function BendDialLab() {
  const [i, setI] = useState(0), a = B.slopes[i], [mean, lo, hi] = B.score[i], net = B.nets[String(a)];
  const ground = useMemo(() => Array.from({ length: NX * NY }, (_, k) => 1 / (1 + Math.exp(-say2(net, a, [-1.6 + ((k % NX) + 0.5) * (4.2 / NX), -1.1 + (Math.floor(k / NX) + 0.5) * (2.7 / NY)])))), [net, a]);
  return (
    <LabBox accent="var(--c-neural)">
      <Slider label="slope on the left side of the bend (on the right it’s 1)" show={String(a).replace("-", "−")} value={i} min={0} max={B.slopes.length - 1} step={1} onChange={setI} />
      <div style={{ display: "grid", gridTemplateColumns: "minmax(110px, 1fr) minmax(0, 3fr)", gap: 14, marginTop: 10, alignItems: "end" }}>
        <Plot h={150} label={`The bend: slope ${a} on the left, 1 on the right`}>{(w) => {
          const x = (v: number) => w / 2 + v * (w / 2 - 8), y = (v: number) => 75 - v * 62;
          return <><rect x={0} y={4} width={w} height={142} rx={8} fill="var(--canvas)" stroke="var(--border-strong)" /><line x1={0} x2={w} y1={75} y2={75} stroke="var(--border)" /><line x1={r2(w / 2)} x2={r2(w / 2)} y1={4} y2={146} stroke="var(--border)" /><path d={`M${r2(x(-1))} ${r2(y(-a))}L${r2(x(0))} 75L${r2(x(1))} ${r2(y(1))}`} fill="none" stroke="var(--lab)" strokeWidth={3} strokeLinejoin="round" /></>;
        }}</Plot>
        <Plot h={260} label={`Two moons and where the network with this bend puts the border. ${pct(mean)} right`}>{(w) => {
          const b = { l: 2, r: w - 2, t: 2, b: 258 }, x = (v: number) => b.l + ((v + 1.6) / 4.2) * (b.r - b.l), y = (v: number) => b.b - ((v + 1.1) / 2.7) * (b.b - b.t), cw = (b.r - b.l) / NX, ch = (b.b - b.t) / NY;
          return (
            <>
              <Axes x={x} y={y} box={b} />
              {ground.map((p, k) => <rect key={k} x={r2(b.l + (k % NX) * cw)} y={r2(b.b - (Math.floor(k / NX) + 1) * ch)} width={r2(cw)} height={r2(ch)} fill={p > 0.5 ? "var(--mark-data)" : "var(--mark-space)"} opacity={r2(0.08 + 0.3 * Math.abs(p - 0.5) * 2)} shapeRendering="crispEdges" />)}
              {B.dots.map(([u, v, c], k) => <circle key={k} cx={r2(x(u))} cy={r2(y(v))} r={3.6} fill={c ? "var(--mark-data)" : "var(--mark-space)"} stroke="var(--canvas)" strokeWidth={0.8} />)}
            </>
          );
        }}</Plot>
      </div>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="right on 4,000 new points" value={pct(mean, 1)} color={mean > 0.95 ? "var(--good)" : mean < 0.88 ? "var(--bad)" : undefined} note={`five starts: ${pct(lo, 1)} to ${pct(hi, 1)}`} />
        <Tile label="weights must blow the bend up" value={a === 1 ? "never" : `${r2(1 / (1 - a)) < 10 ? r2(1 / (1 - a)) : Math.round(1 / (1 - a))}×`} note={a === 1 ? "there is no bend" : "to make a full ReLU of it"} />
      </div>
      <div role="status" style={say}>{a === 1 ? "No bend at all. Three layers, and still one straight border." : a === 0.99 ? "A bend you can’t see. The network could use it, but it would need weights 100 times as large, and it doesn’t get there in this time." : a >= 0.8 ? "You need good eyes to see this bend, and it’s enough. The border curls around both moons." : a === 0 ? "This is ReLU. It’s no better here than the nearly straight ones." : a === -1 ? "A full V: the size without the sign. It works as well." : a < 0 ? "Works too, but not from every start." : "More bend, and nothing changes any more."}</div>
    </LabBox>
  );
}
