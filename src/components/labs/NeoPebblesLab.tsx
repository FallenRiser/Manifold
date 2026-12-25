"use client";

import { useState } from "react";
import P from "@/data/neo/pebbles.json";
import { num, pct, Plot, r2, Rock, SAFE, HAZ, say, Sky, Slider } from "@/components/capstone/neo";

// One fixed rule, "rank by size". Small harmless rocks are poured into the file, and three measures of
// the same rule are read off. Only one of them stays put.

const SPOTS = Array.from({ length: 150 }, (_, i) => { const a = (i * 0.754877666 + 0.5) % 1, b = (i * 0.569840296 + 0.5) % 1; return [a, b]; });

export function NeoPebblesLab() {
  const [i, setI] = useState(0);
  const [extra, rate, auc, pr] = P[i], bars: [string, number, string, string][] = [["Accuracy of flagging nothing", 1 - rate, pct(1 - rate), "var(--mark-clustering)"], ["ROC-AUC of the size rule", auc, auc.toFixed(3), "var(--mark-space)"], ["PR-AUC of the size rule", pr, pr.toFixed(3), HAZ]];

  return (
    <Sky>
      <Plot h={150} label={`The file with ${num(extra)} small harmless rocks added`}>
        {(w) => (
          <>
            {SPOTS.slice(0, Math.round((i / 20) * SPOTS.length)).map(([a, b], k) => <circle key={k} cx={r2(8 + a * (w - 16))} cy={r2(8 + b * 134)} r={k % 3 ? 2.2 : 3} fill={SAFE} opacity={0.85} />)}
            {Array.from({ length: 10 }, (_, k) => <Rock key={k} x={w * (0.06 + 0.098 * k)} y={k % 2 ? 98 : 50} r={15 + ((k * 7) % 9)} seed={k + 3} fill={[2, 5, 9].includes(k) ? HAZ : SAFE} />)}
          </>
        )}
      </Plot>
      <div style={{ margin: "12px 0 14px" }}><Slider label="Small harmless rocks added to the file" show={num(extra)} value={i} min={0} max={20} step={1} onChange={setI} /></div>
      <div style={{ display: "grid", gap: 11 }}>
        {bars.map(([t, v, s, c]) => (
          <div key={t}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 4 }}><span style={{ color: "var(--muted)" }}>{t}</span><b style={{ fontVariantNumeric: "tabular-nums" }}>{s}</b></div>
            <div style={{ height: 14, borderRadius: 7, background: "var(--surface)", overflow: "hidden" }}><div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 7, background: c, transition: "width var(--t-3) var(--glide)" }} /></div>
          </div>
        ))}
      </div>
      <div role="status" style={say}>{i === 0 ? <>Only the {num(29191)} flybys in play. The size rule scores {auc} on ROC-AUC, a bit worse than a coin.</> : i === 20 ? <>That&rsquo;s the file as NASA has it. <b>The rule is the same one you started with</b>, and it now looks close to excellent on two of the three.</> : <>Nothing about the rule has changed, only the company it&rsquo;s in.</>}</div>
    </Sky>
  );
}
