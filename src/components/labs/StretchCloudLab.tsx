"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import facts from "@/data/diffFacts.json";
import { N } from "@/lib/diffuse";

// A round bell curve goes through six layers. In each one, half of the numbers stay as they are and decide how the other half is
// stretched and shifted (scripts/diff_cases.py, part "stretch").

export const F = facts.stretch as unknown as { "log-likelihood": number; "of a single bell curve": number; "there and back, largest error": number };
const S = () => N.stretch as [number, number][][];

export function StretchCloudLab() {
  const [k, setK] = useState(0);
  const P = S(), n = P.length - 1, a = Math.floor(k), t = k - a, p = P[a].map((q, i) => { const z = P[Math.min(n, a + 1)][i]; return [q[0] + t * (z[0] - q[0]), q[1] + t * (z[1] - q[1])]; }), H = 320, hue = (q: [number, number]) => `hsl(${Math.round((Math.atan2(q[1], q[0]) / Math.PI) * 180 + 180)} 68% 52%)`;
  return (
    <LabBox accent="var(--c-dimred)">
      <Slider label="through the layers" show={k === 0 ? "the bell curve" : k === n ? "all six" : `layer ${Math.ceil(k)} of ${n}`} value={k} min={0} max={n} step={0.05} onChange={setK} />
      <Plot h={H} label="The cloud on its way through the layers" style={{ marginTop: 10 }}>
        {(w) => { const s = Math.min(w / 6.4, H / 5.4), x = (v: number) => r2(Math.max(2, Math.min(w - 2, w / 2 + v * s))), y = (v: number) => r2(Math.max(2, Math.min(H - 2, H / 2 - v * s))); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" /><line x1={0} x2={r2(w)} y1={H / 2} y2={H / 2} stroke="var(--border)" /><line x1={r2(w / 2)} x2={r2(w / 2)} y1={0} y2={H} stroke="var(--border)" />{p.map((q, i) => <circle key={i} cx={x(q[0])} cy={y(q[1])} r={3.6} fill={hue(P[0][i])} />)}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 11px" }}>Each point keeps its colour. Neighbours in the bell curve stay neighbours.</div>
      <div style={row}><Tile label="mean log-likelihood of new points" value={F["log-likelihood"].toFixed(2).replace("-", "−")} color="var(--good)" note={`a single bell curve: ${F["of a single bell curve"].toFixed(2).replace("-", "−")}`} /><Tile label="there and back again, off by at most" value={F["there and back, largest error"].toExponential(0).replace("e-", " · 10^−")} /></div>
      <div role="status" style={say}>{k === 0 ? "The simplest cloud there is. You can draw from it, and you know its density everywhere." : k < n ? "Stretched here, squeezed there, but never torn and never folded over itself. So every step can be undone exactly." : "Two crescents. Look at the thin thread between them: a cloud in one piece can’t be stretched into two pieces without a bridge."}</div>
    </LabBox>
  );
}
