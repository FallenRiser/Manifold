"use client";

import { useState } from "react";
import D from "@/data/neo/known.json";
import { HAZ, num, Plot, r2, say, Slider } from "@/components/capstone/neo";

// The same model with only the first k flybys of every asteroid on record. The curve appears as far as the
// reader has gone.

export function NeoKnownLab() {
  const [i, setI] = useState(0);
  const [far, setFar] = useState(0);
  const k = D.k[i], before = i ? D.pr[i] - D.pr[i - 1] : 0;
  return (
    <div className="not-prose">
      <Slider label="Flybys on record for each asteroid, at most" show={k} value={i} min={0} max={D.k.length - 1} step={1} onChange={(v) => { setI(v); setFar((f) => Math.max(f, v)); }} />
      <Plot h={236} style={{ marginTop: 10 }} label={`With at most ${k} flybys on record the model scores ${D.pr[i]}`}>
        {(w) => {
          const x = (n: number) => r2(44 + ((n - 1) / 14) * (w - 66)), y = (v: number) => r2(192 - ((v - 0.4) / 0.32) * 176), upto = D.k.slice(0, far + 1);
          return (
            <>
              {[0.4, 0.5, 0.6, 0.7].map((v) => <g key={v}><line x1={40} x2={w - 10} y1={y(v)} y2={y(v)} stroke="var(--border)" /><text x={34} y={y(v) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">{v.toFixed(1)}</text></g>)}
              <g data-still="">{upto.length > 1 && <path d={upto.map((n, m) => `${m ? "L" : "M"}${x(n)} ${y(D.high[m])}`).join("") + [...upto].reverse().map((n, m) => `L${x(n)} ${y(D.low[far - m])}`).join("") + "Z"} fill="var(--mark-space)" opacity={0.2} />}
                <path d={upto.map((n, m) => `${m ? "L" : "M"}${x(n)} ${y(D.pr[m])}`).join("")} fill="none" stroke="var(--mark-space)" strokeWidth={3} />{upto.map((n, m) => <circle key={n} cx={x(n)} cy={y(D.pr[m])} r={m === i ? 8 : 4.5} fill={m === i ? HAZ : "var(--mark-space)"} />)}</g>
              {D.k.map((n) => <text key={n} x={x(n)} y={211} textAnchor="middle" fontSize={12} fontWeight={n === k ? 700 : 400} fill={n === k ? "var(--ink)" : "var(--muted)"}>{n}</text>)}
              <text x={(40 + w) / 2} y={231} textAnchor="middle" fontSize={12.5} fill="var(--muted)">flybys on record</text>
            </>
          );
        }}
      </Plot>
      <div role="status" style={say}>{k === 1 ? <>On the day an asteroid is found, there&rsquo;s one flyby. PR-AUC <b>{D.pr[0].toFixed(3)}</b>.</> : <>PR-AUC <b>{D.pr[i].toFixed(3)}</b>, {before >= 0 ? "+" : "−"}{Math.abs(before).toFixed(3)} over the step before.</>} Among today&rsquo;s test asteroids, {num(D.groups[0][2])} have just one.</div>
    </div>
  );
}
