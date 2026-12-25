"use client";

import { useState } from "react";
import G from "@/data/neo/gate.json";
import { metres, num, pct, Plot, r2, say, Slider } from "@/components/capstone/neo";

// Throw out the small rocks a little at a time and score speed and distance on what's left.
// The two lines only appear as far as the reader has gone.

const speed = "var(--mark-clustering)", dist = "var(--mark-neural)";

export function NeoNarrowLab() {
  const [i, setI] = useState(0);
  const [far, setFar] = useState(0);
  const [h, n, rate, v, d] = G[i];
  const move = (k: number) => { setI(k); setFar((f) => Math.max(f, k)); };

  return (
    <div className="not-prose">
      <Slider label="Keep only asteroids at least this wide" show={`${num(metres(h))} m`} value={i} min={0} max={G.length - 1} step={1} onChange={move} />
      <Plot h={248} style={{ marginTop: 10 }} label={`Keeping asteroids of ${metres(h)} metres and more: speed scores ${v}, distance scores ${d}`}>
        {(w) => {
          const x = (k: number) => r2(40 + (k / (G.length - 1)) * (w - 56)), y = (s: number) => r2(206 - ((s - 0.44) / 0.26) * 190);
          const line = (c: number) => G.slice(0, far + 1).map((g, k) => `${k ? "L" : "M"}${x(k)} ${y(g[c])}`).join("");
          const apart = Math.abs(y(v) - y(d)) < 18 ? (v > d ? -9 : 9) : 0;
          return (
            <>
              {[0.45, 0.5, 0.55, 0.6, 0.65].map((s) => <g key={s}><line x1={40} x2={w - 16} y1={y(s)} y2={y(s)} stroke={s === 0.5 ? "var(--ink)" : "var(--border)"} strokeDasharray={s === 0.5 ? "5 4" : undefined} opacity={s === 0.5 ? 0.6 : 1} /><text x={34} y={y(s) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">{s.toFixed(2)}</text></g>)}
              <text x={w - 18} y={y(0.5) + 16} textAnchor="end" fontSize={12.5} fill="var(--muted)">a coin flip</text>
              <g data-still=""><path d={line(3)} fill="none" stroke={speed} strokeWidth={3} /><path d={line(4)} fill="none" stroke={dist} strokeWidth={3} /></g>
              <line x1={x(i)} x2={x(i)} y1={10} y2={206} stroke="var(--border-strong)" />
              <circle cx={x(i)} cy={y(v)} r={6.5} fill={speed} /><circle cx={x(i)} cy={y(d)} r={6.5} fill={dist} />
              {([[v, "speed", apart], [d, "distance", -apart]] as const).map(([s, t, o]) => <text key={t} x={x(i) > w * 0.52 ? x(i) - 12 : x(i) + 12} y={y(s) + 5 + o} textAnchor={x(i) > w * 0.52 ? "end" : "start"} fontSize={14} fontWeight={700} fill="var(--ink)" stroke="var(--surface)" strokeWidth={4} paintOrder="stroke">{t} {s.toFixed(3)}</text>)}
              <text x={x(0)} y={228} fontSize={12.5} fill="var(--muted)">nearly every rock</text><text x={w - 16} y={228} textAnchor="end" fontSize={12.5} fill="var(--muted)">only giants</text>
            </>
          );
        }}
      </Plot>
      <div role="status" style={say}>{num(n)} flybys left, <b>{pct(rate)}</b> of them hazardous. {v > d + 0.004 ? <>Speed separates better.</> : d > v + 0.004 ? <><b>Distance separates better.</b></> : <>Dead level.</>}{v < 0.53 ? " Speed is now close to a coin flip." : ""}</div>
    </div>
  );
}
