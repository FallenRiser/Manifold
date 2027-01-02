"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2 } from "@/components/labKit";

// On the way back, each layer multiplies the gradient by its own factor. With the same factor in every layer, layer l of L
// gets factor^(L - l) of what the last one gets. Drawn on a scale where each line is a factor of 1,000.

export const reach = (s: number, layers: number) => s ** (layers - 1);
export const sci = (v: number) => { if (v >= 0.01 && v < 1000) return String(+v.toPrecision(2)); const e = Math.floor(Math.log10(v)); return `${(v / 10 ** e).toFixed(1)} × 10${String(e).replace(/[-0-9]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)])}`; };

export function LayerSlopeLab() {
  const [s, setS] = useState(0.8);
  const [n, setN] = useState(10);
  const H = 270, first = reach(s, n), box = { l: 62, t: 22, b: H - 42 };
  return (
    <LabBox accent="var(--c-data)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="each layer multiplies by" show={s.toFixed(2)} value={s} min={0.2} max={2} step={0.05} onChange={setS} />
        <Slider label="layers" show={n} value={n} min={2} max={30} step={1} onChange={setN} />
      </div>
      <Plot h={H} label="How much of the gradient arrives at each layer" style={{ marginTop: 8 }}>
        {(w) => {
          const r = w - 12, bw = (r - box.l) / n, y = (v: number) => box.t + ((9 - Math.max(-12, Math.min(9, Math.log10(v)))) / 21) * (box.b - box.t);
          return (
            <>
              <Axes x={(v) => box.l + (v - 0.5) * bw} y={(e) => y(10 ** e)} box={{ ...box, r }} xs={n < 13 ? Array.from({ length: n }, (_, i) => i + 1) : [1, Math.round(n / 2), n]} ys={[-12, -9, -6, -3, 0, 3, 6, 9]} fy={(e) => (e === 0 ? "1" : `10${String(e).replace(/[-0-9]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)])}`)} xName="layer (the last one is next to the loss)" yName="size of the gradient" />
              {Array.from({ length: n }, (_, i) => { const v = s ** (n - 1 - i), a = y(v), z = y(1); return <rect key={i} x={r2(box.l + i * bw + bw * 0.14)} y={r2(Math.min(a, z) - 1)} width={r2(bw * 0.72)} height={r2(Math.abs(a - z) + 2)} rx={2} fill={v < 1e-3 || v > 1e3 ? "var(--bad)" : "var(--lab)"} />; })}
            </>
          );
        }}
      </Plot>
      <div style={row}>
        <Tile label="the first layer gets" value={sci(first)} note="of what the last one gets" />
        <Tile label="with one layer more" value={sci(first * s)} />
      </div>
      <div role="status" style={say}>{first < 1e-3 ? "The first layer hardly hears anything. It learns so slowly that it looks frozen." : first > 1e3 ? "The first layer is shouted at. One step throws its weights anywhere." : "Every layer gets a gradient that it can use."}</div>
    </LabBox>
  );
}
