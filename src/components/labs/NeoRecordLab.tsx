"use client";

import { useState } from "react";
import D from "@/data/neo/flybys.json";
import { HAZ, LIMIT, num, Plot, r2, Rock, SAFE, say, Sky } from "@/components/capstone/neo";

// Sixteen big asteroids. Turn over their recorded flybys one at a time and call it whenever you like.

export function NeoRecordLab() {
  const [at, setAt] = useState(0);
  const [k, setK] = useState(1);
  const [call, setCall] = useState<number | null>(null);
  const [tally, setTally] = useState({ right: 0, games: 0, looked: 0 });
  const a = D[at], shown = call === null ? a.miss.slice(0, k) : a.miss, close = Math.min(...a.miss.slice(0, k)), all = Math.min(...a.miss);
  const decide = (c: number) => { setCall(c); setTally((t) => ({ right: t.right + (c === a.hazard ? 1 : 0), games: t.games + 1, looked: t.looked + k })); };
  const next = () => { setAt((i) => (i + 1) % D.length); setK(1); setCall(null); };

  return (
    <Sky>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 16px", fontSize: 14.5 }}>
        <span><b>{a.name.replace(/^.*\(|\)$/g, "")}</b>, {num(a.metres)} m wide</span>
        <span style={{ color: "var(--muted)" }}>{call === null ? `flyby ${k} of ${a.miss.length} on record` : `all ${a.miss.length} flybys`}</span>
      </div>
      <Plot h={218} style={{ marginTop: 8 }} label={`Closest recorded pass so far: ${close} million kilometres`}>
        {(w) => {
          const x = (d: number) => r2(26 + (d / 76) * (w - 46)), lane = (i: number) => r2(30 + (i / Math.max(1, a.miss.length - 1)) * 134);
          return (
            <>
              <rect x={26} y={12} width={r2(x(LIMIT) - 26)} height={170} fill={HAZ} opacity={0.16} />
              <line x1={x(LIMIT)} x2={x(LIMIT)} y1={12} y2={182} stroke={HAZ} strokeWidth={1.5} strokeDasharray="5 4" />
              <circle cx={12} cy={96} r={11} fill="var(--mark-regression)" /><text x={12} y={124} textAnchor="middle" fontSize={12} fill="var(--muted)">Earth</text>
              {a.miss.map((m, i) => i < shown.length && (
                <g key={i} opacity={call !== null && i >= k ? 0.6 : 1}><line x1={26} x2={x(m)} y1={lane(i)} y2={lane(i)} stroke="var(--border-strong)" strokeWidth={1.5} /><Rock x={x(m)} y={lane(i)} r={8.5} seed={at + 2} fill={m === Math.min(...shown) ? HAZ : "#9d99c9"} /></g>
              ))}
              {[0, 25, 50, 75].map((t) => <text key={t} x={x(t)} y={199} textAnchor="middle" fontSize={12} fill="var(--muted)">{t}</text>)}
              <text x={x(38)} y={215} textAnchor="middle" fontSize={12.5} fill="var(--muted)">million km from Earth</text>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
        {call === null ? <>
          <button className="btn" disabled={k >= a.miss.length} onClick={() => setK((n) => n + 1)}>Look at another flyby</button>
          <button className="btn btn-main" onClick={() => decide(1)}>Call it hazardous</button>
          <button className="btn btn-main" onClick={() => decide(0)}>Call it harmless</button>
        </> : <button className="btn btn-main" onClick={next}>Next asteroid</button>}
      </div>
      <div role="status" style={say}>
        {call === null ? <>Closest pass so far: <b>{close} million km</b>.{tally.games > 0 && <> You&rsquo;ve been right {tally.right} times out of {tally.games}.</>}</>
          : <><b style={{ color: a.hazard ? HAZ : SAFE }}>{call === a.hazard ? "Right" : "Wrong"}: it&rsquo;s {a.hazard ? "hazardous" : "harmless"}.</b> {all < close ? <>Its closest pass was {all} million km, still in the pile you didn&rsquo;t turn over.</> : <>Its closest pass was {all} million km.</>} You&rsquo;re {tally.right} for {tally.games}, looking at {(tally.looked / tally.games).toFixed(1)} flybys each.</>}
      </div>
    </Sky>
  );
}
