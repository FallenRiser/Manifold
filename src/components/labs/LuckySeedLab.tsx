"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import facts from "@/data/practiceFacts.json";

// 40 starts of network A (16 units) and 40 of network B (20 units). B is a little better on average. How often would you notice?

const S = facts.seeds as unknown as { A: number[]; B: number[] };
export const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
/** a comparison with k runs each, drawn by lot */
export function compare(k: number, seed: number) { const r = mulberry32(seed * 7919 + k), p = (a: number[]) => Array.from({ length: k }, () => a[Math.floor(r() * a.length)]); return { a: p(S.A), b: p(S.B) }; }
export function wrong(k: number, n = 20000) { const r = mulberry32(k), one = (a: number[]) => { let s = 0; for (let i = 0; i < k; i++) s += a[Math.floor(r() * a.length)]; return s; }; let c = 0; for (let i = 0; i < n; i++) if (one(S.A) >= one(S.B) - 1e-9) c++; return c / n; }

export function LuckySeedLab() {
  const [k, setK] = useState(1);
  const [t, setT] = useState(1);
  const q = compare(k, t), ma = mean(q.a), mb = mean(q.b), H = 190;
  return (
    <LabBox accent="var(--c-neural)">
      <Slider label="runs of each network" show={k} value={k} min={1} max={20} step={1} onChange={setK} />
      <Plot h={H} label="Results of 40 starts for each network, the drawn ones filled" style={{ marginTop: 10 }}>
        {(w) => {
          const x = (v: number) => 14 + ((v - 0.913) / (0.962 - 0.913)) * (w - 28);
          return (
            <>
              {([["A", S.A, q.a, ma, "var(--mark-data)", 62], ["B", S.B, q.b, mb, "var(--mark-regression)", 142]] as const).map(([n, all, got, m, ink, y]) => {
                const seen: Record<string, number> = {};
                return (
                  <g key={n}>
                    <text x={14} y={y - 40} fontSize={13} fontWeight={700} fill="var(--ink)">network {n}</text>
                    <line x1={14} x2={w - 14} y1={y + 6} y2={y + 6} stroke="var(--border-strong)" />
                    {all.map((v, i) => { const h = (seen[v] = (seen[v] ?? -1) + 1), on = got.includes(v) && h < got.filter((z) => z === v).length; return <circle key={i} cx={r2(x(v))} cy={y - h * 7} r={on ? 4.4 : 3} fill={on ? ink : "none"} stroke={ink} strokeWidth={1.2} opacity={on ? 1 : 0.5} />; })}
                    <path d={`M${r2(x(m))} ${y + 8}l-6 11h12z`} fill={ink} style={{ transition: "d var(--t-2) var(--glide)" }} />
                  </g>
                );
              })}
              {[0.92, 0.93, 0.94, 0.95, 0.96].map((v) => <text key={v} x={r2(x(v))} y={H - 10} textAnchor="middle" fontSize={12} fill="var(--muted)">{pct(v)}</text>)}
            </>
          );
        }}
      </Plot>
      <button className="pick" onClick={() => setT(t + 1)} style={{ background: "var(--surface-2)", margin: "4px 0 12px" }}>Draw again</button>
      <div style={row}>
        <Tile label="A, in this comparison" value={pct(ma, 1)} color="var(--mark-data)" />
        <Tile label="B, in this comparison" value={pct(mb, 1)} color="var(--mark-regression)" />
        <Tile label="you’d pick" value={ma === mb ? "neither" : ma > mb ? "A, wrongly" : "B"} color={ma < mb ? "var(--good)" : "var(--bad)"} />
        <Tile label="chance of not seeing that B is better" value={pct(wrong(k))} note="over 20,000 such comparisons" />
      </div>
      <div role="status" style={say}>{k === 1 ? "One run each. That’s how most comparisons on the internet are made." : k < 6 ? "Better. But the triangles still change places now and then. Draw a few more times." : "Now the triangles hardly ever change places. That’s what it takes to see a difference of half a point."}</div>
    </LabBox>
  );
}
