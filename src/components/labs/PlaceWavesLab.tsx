"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2, signed } from "@/components/labKit";

// The marks for places made of waves: pairs of sine and cosine, each pair slower than the last. The dot product of two
// marks depends only on how far apart the places are.

export const wave = (place: number, d: number) => Array.from({ length: d }, (_, i) => { const f = 1000 ** (-(i - (i % 2)) / d); return i % 2 ? Math.cos(place * f) : Math.sin(place * f); });
export const alike = (a: number, b: number, d: number) => { const u = wave(a, d), v = wave(b, d); return u.reduce((s, x, i) => s + x * v[i], 0) / (d / 2); };
const D = 16, N = 40;

export function PlaceWavesLab() {
  const [at, setAt] = useState(12);
  const H = 190, cell = (v: number) => `color-mix(in srgb, ${v > 0 ? "var(--lab)" : "var(--mark-neural)"} ${Math.round(Math.abs(v) * 80)}%, var(--surface))`;
  return (
    <LabBox>
      <Slider label="place" show={at} value={at} min={0} max={N - 1} step={1} onChange={setAt} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "10px 0 6px" }}>its mark: 16 numbers, quick waves on the left, slow ones on the right</div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${D}, minmax(0, 1fr))`, gap: 3 }}>{wave(at, D).map((v, i) => <span key={i} style={{ background: cell(v), borderRadius: 6, padding: "9px 0", textAlign: "center", fontSize: 11.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums", transition: "background var(--t-1) linear" }}>{signed(v, 1)}</span>)}</div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "14px 0 6px" }}>all 40 places at once, one column for each (the framed one is yours)</div>
      <div aria-hidden style={{ display: "grid", gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>{Array.from({ length: N }, (_, p) => <span key={p} style={{ display: "grid", outline: p === at ? "2px solid var(--ink)" : undefined, zIndex: p === at ? 1 : 0 }}>{wave(p, D).map((v, i) => <span key={i} style={{ height: 8, background: cell(v) }} />)}</span>)}</div>
      <Plot h={H} label="How alike the mark of this place is to all others" style={{ marginTop: 14 }}>
        {(w) => {
          const box = { l: 34, r: w - 8, t: 24, b: H - 38 }, x = (p: number) => box.l + (p / (N - 1)) * (box.r - box.l), y = (v: number) => box.b - ((v + 0.4) / 1.4) * (box.b - box.t);
          return <><Axes x={x} y={y} box={box} xs={[0, 10, 20, 30, 39]} ys={[0, 0.5, 1]} xName="other place" yName="how alike the two marks are" /><path d={Array.from({ length: N }, (_, p) => `${p ? "L" : "M"}${r2(x(p))} ${r2(y(alike(at, p, D)))}`).join("")} fill="none" stroke="var(--lab)" strokeWidth={2.6} strokeLinejoin="round" /><circle cx={r2(x(at))} cy={r2(y(1))} r={5.5} fill="var(--mark-neural)" stroke="var(--surface)" strokeWidth={2} /></>;
        }}
      </Plot>
      <div style={row}><Tile label="alike to the next place" value={alike(at, at + 1, D).toFixed(2)} /><Tile label="to the place 5 further on" value={alike(at, at + 5, D).toFixed(2)} /><Tile label="to the place 20 further on" value={alike(at, at + 20, D).toFixed(2)} /></div>
      <div role="status" style={say}>Move the slider and watch the three numbers under the curve. They don&rsquo;t change: only the distance counts, not where you are.</div>
    </LabBox>
  );
}
