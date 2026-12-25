"use client";

import { useState } from "react";
import D from "@/data/neo/rematch.json";
import { HAZ, Plot, r2, SAFE, say } from "@/components/capstone/neo";

// Deal the asteroids into train and test again, and let the forest and boosting play the same hand.
// The first deal is the one every other number in the act uses.

const GAMES = D.flyby.deals.map((d) => [d[3], d[4]]);

export function NeoRematchLab() {
  const [n, setN] = useState(1);
  const seen = GAMES.slice(0, n), last = seen[n - 1], boost = seen.filter(([f, b]) => b > f).length, forest = seen.filter(([f, b]) => f > b).length, mean = seen.reduce((s, [f, b]) => s + b - f, 0) / n;

  return (
    <div className="not-prose">
      <Plot h={190} label={`${n} deals: the forest wins ${forest}, boosting wins ${boost}`}>
        {(w) => {
          const x = (d: number) => r2(w / 2 + (d / 0.024) * (w / 2 - 16)), used: Record<number, number> = {};
          return (
            <>
              <rect x={0} y={6} width={r2(w / 2)} height={146} fill={SAFE} opacity={0.13} rx={10} /><rect x={r2(w / 2)} y={6} width={r2(w / 2)} height={146} fill={HAZ} opacity={0.15} rx={10} />
              <text x={12} y={26} fontSize={14} fontWeight={700} fill="var(--ink)">forest ahead: {forest}</text><text x={w - 12} y={26} textAnchor="end" fontSize={14} fontWeight={700} fill="var(--ink)">boosting ahead: {boost}</text>
              <line x1={w / 2} x2={w / 2} y1={6} y2={152} stroke="var(--ink)" strokeWidth={1.5} />
              {seen.map(([f, b], i) => { const at = x(b - f), slot = Math.round(at / 17), up = (used[slot] = (used[slot] ?? -1) + 1); return <circle key={i} cx={at} cy={138 - up * 17} r={7.5} fill={b > f ? HAZ : SAFE} stroke={i === n - 1 ? "var(--ink)" : "none"} strokeWidth={2.5} />; })}
              {[-0.02, -0.01, 0, 0.01, 0.02].map((t) => <text key={t} x={x(t)} y={170} textAnchor="middle" fontSize={12} fill="var(--muted)">{t ? `${t > 0 ? "+" : "−"}${Math.abs(t).toFixed(2)}` : "level"}</text>)}
              <text x={w / 2} y={187} textAnchor="middle" fontSize={12.5} fill="var(--muted)">boosting&rsquo;s PR-AUC minus the forest&rsquo;s</text>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
        <button className="btn btn-main" disabled={n >= GAMES.length} onClick={() => setN((k) => k + 1)}>Deal again</button>
        <button className="btn" disabled={n >= GAMES.length} onClick={() => setN(GAMES.length)}>Deal all twenty</button>
        <button className="btn" onClick={() => setN(1)}>Back to one</button>
      </div>
      <div role="status" style={say}>Deal {n}: forest <b>{last[0].toFixed(3)}</b>, boosting <b>{last[1].toFixed(3)}</b>. {n === 1 ? "This is the split all the earlier pages used. On it, the forest wins." : <>Over {n} deals boosting is ahead by <b>{mean > 0 ? "" : "−"}{Math.abs(mean).toFixed(3)}</b> on average.</>}</div>
    </div>
  );
}
