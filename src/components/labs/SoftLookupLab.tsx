"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import { soft } from "@/lib/attend";

// A price list on a line: cups from small to large. Ask for a size that isn't on it. A hard look-up takes the nearest
// line of the list, a soft one mixes all of them, the nearer the more.

export const LIST = [[1, "espresso", 1.8], [2, "small", 2.6], [3, "medium", 3.2], [5, "large", 4.4], [6, "bowl", 5]] as const;
/** weights fall with the square of the distance; `sharp` says how fast */
export const lookUp = (at: number, sharp: number) => { const w = soft(LIST.map(([k]) => -sharp * (k - at) ** 2)); return { w, price: LIST.reduce((s, l, i) => s + w[i] * l[2], 0) }; };

export function SoftLookupLab() {
  const [at, setAt] = useState(4);
  const [sharp, setSharp] = useState(0.8);
  const { w, price } = lookUp(at, sharp), near = LIST.reduce((b, l) => (Math.abs(l[0] - at) < Math.abs(b[0] - at) ? l : b)), H = 214;
  return (
    <LabBox>
      <Plot h={H} label="Five lines of the price list and the size you ask for">
        {(W) => {
          const l = 22, r = W - 22, x = (v: number) => r2(l + ((v - 0.5) / 6) * (r - l)), b = 150;
          return (
            <>
              <line x1={l} x2={r} y1={b} y2={b} stroke="var(--border-strong)" strokeWidth={2} />
              {LIST.map(([k, n, p], i) => (
                <g key={n}>
                  <rect x={r2(x(k) - 15)} y={r2(b - 108 * w[i])} width={30} height={r2(Math.max(1, 108 * w[i]))} rx={5} fill="var(--lab)" style={{ transition: "all var(--t-2) var(--glide)" }} />
                  <text x={x(k)} y={r2(b - 108 * w[i] - 8)} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">{pct(w[i])}</text>
                  <text x={x(k)} y={b + 18} textAnchor="middle" fontSize={12.5} fill="var(--ink)">{n}</text><text x={x(k)} y={b + 35} textAnchor="middle" fontSize={12.5} fill="var(--muted)">€{p.toFixed(2)}</text>
                </g>
              ))}
              <g stroke="var(--mark-neural)" strokeWidth={2.5}><line x1={x(at)} x2={x(at)} y1={18} y2={b} strokeDasharray="4 4" /></g>
              <text x={x(at)} y={12} textAnchor={x(at) < 80 ? "start" : x(at) > W - 80 ? "end" : "middle"} fontSize={13} fontWeight={700} fill="var(--mark-neural)">you ask for this size</text>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="size you ask for" show={at.toFixed(1)} value={at} min={0.8} max={6.2} step={0.1} onChange={setAt} />
        <Slider label="how picky the look-up is" show={sharp.toFixed(1)} value={sharp} min={0} max={8} step={0.1} onChange={setSharp} />
      </div>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="hard: the nearest line" value={`€${near[2].toFixed(2)}`} note={near[1]} />
        <Tile label="soft: a mixture of all lines" value={`€${price.toFixed(2)}`} color="var(--lab)" />
      </div>
      <div role="status" style={say}>{sharp === 0 ? "Not picky at all: every line counts the same, whatever you ask for." : Math.max(...w) > 0.97 ? "So picky that it’s a hard look-up again." : "Move the size slowly. The hard answer jumps, the soft one glides."}</div>
    </LabBox>
  );
}
