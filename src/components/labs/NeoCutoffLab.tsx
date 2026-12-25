"use client";

import { useState } from "react";
import D from "@/data/neo/cutoff.json";
import { HAZ, num, pct, Plot, r2, SAFE, say, Slider } from "@/components/capstone/neo";

// The model gives every asteroid a score. Somebody has to say where "look at this one" starts. The reader
// prices a miss, tunes the cut-off on the training asteroids, and only then meets the test ones.

const [HTRAIN, HTEST] = D.hazards, EACH = 20;

function Dots({ n, color, hollow }: { n: number; color: string; hollow?: boolean }) {
  return <>{Array.from({ length: Math.round(n / EACH) }, (_, i) => <span key={i} style={{ width: 9, height: 9, borderRadius: 5, background: hollow ? "transparent" : color, boxShadow: hollow ? `inset 0 0 0 1.8px ${color}` : undefined }} />)}</>;
}
const group: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 3, alignContent: "flex-start", minHeight: 24 };

export function NeoCutoffLab() {
  const [i, setI] = useState(49);
  const [price, setPrice] = useState(10);
  const [used, setUsed] = useState<number | null>(null);
  const cost = D.train.map(([hit, bad]) => (HTRAIN - hit) * price + bad), low = cost.indexOf(Math.min(...cost)), [hit, bad] = D.train[i], missed = HTRAIN - hit;
  const t = used === null ? null : D.test[used];

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 26px" }}>
        <Slider label="Missing one hazard is as bad as this many false alarms" show={price} value={price} min={1} max={50} step={1} onChange={(v) => { setPrice(v); setUsed(null); }} />
        <Slider label="Flag every asteroid that scores at least" show={D.cut[i].toFixed(2)} value={i} min={0} max={D.cut.length - 1} step={1} onChange={(v) => { setI(v); setUsed(null); }} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14, margin: "16px 0 12px" }}>
        <div><div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 6 }}><b style={{ color: "var(--ink)" }}>{num(hit)}</b> hazards caught, <b style={{ color: "var(--ink)" }}>{num(missed)}</b> missed</div><div style={group}><Dots n={hit} color={HAZ} /><Dots n={missed} color={HAZ} hollow /></div></div>
        <div><div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 6 }}><b style={{ color: "var(--ink)" }}>{num(bad)}</b> false alarms</div><div style={group}><Dots n={bad} color={SAFE} /></div></div>
      </div>
      <Plot h={132} label={`Cost at every cut-off when a miss costs ${price} false alarms. The cheapest cut-off is ${D.cut[low]}`}>
        {(w) => {
          const top = Math.max(...cost), x = (k: number) => r2(8 + (k / (cost.length - 1)) * (w - 16)), y = (c: number) => r2(100 - (c / top) * 84);
          return (
            <>
              <path data-still="" d={`M${x(0)} 100${cost.map((c, k) => `L${x(k)} ${y(c)}`).join("")}L${x(98)} 100Z`} fill="var(--mark-space)" opacity={0.22} />
              <path data-still="" d={cost.map((c, k) => `${k ? "L" : "M"}${x(k)} ${y(c)}`).join("")} fill="none" stroke="var(--mark-space)" strokeWidth={3} />
              <circle cx={x(low)} cy={y(cost[low])} r={7} fill="var(--mark-good)" /><text x={x(low) + (low > 70 ? -12 : 12)} y={y(cost[low]) - 9} textAnchor={low > 70 ? "end" : "start"} fontSize={13} fontWeight={700} fill="var(--ink)" stroke="var(--surface)" strokeWidth={4} paintOrder="stroke">cheapest</text>
              <line x1={x(i)} x2={x(i)} y1={8} y2={100} stroke="var(--ink)" strokeWidth={2} />
              <text x={8} y={117} fontSize={12.5} fill="var(--muted)">flag nearly all</text><text x={w - 8} y={117} textAnchor="end" fontSize={12.5} fill="var(--muted)">flag nearly none</text><text x={w / 2} y={130} textAnchor="middle" fontSize={12.5} fill="var(--muted)">total cost at each cut-off</text>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
        <button className="btn" onClick={() => { setI(low); setUsed(null); }}>Go to the cheapest</button>
        <button className="btn btn-main" onClick={() => setUsed(i)}>Use {D.cut[i].toFixed(2)} on the test asteroids</button>
      </div>
      <div role="status" style={say}>{t ? <>On {num(D.asteroids[1])} asteroids it had never seen: <b>{t[0]} of {HTEST}</b> hazards caught ({pct(t[0] / HTEST)}), with <b>{num(t[1])}</b> false alarms. Flagging the biggest until it catches as many costs {num(D.size[used!])}.</> : <>One dot is {EACH} training asteroids. This cut-off costs {num(missed * price + bad)}. The cheapest costs {num(cost[low])}.</>}</div>
    </div>
  );
}
