"use client";

import { useState } from "react";
import D from "@/data/neo/rematch.json";
import { HAZ, Plot, r2, SAFE, say } from "@/components/capstone/neo";

// Eight ways to rank asteroids, each on the same twenty deals. Pick any two and they play each other.

const NAME = ["Chance", "Flag the biggest", "One-flyby forest, averaged", "One-flyby forest, worst flyby", "Logistic regression", "Decision tree", "Random forest", "Boosting"];
const ROWS = D.asteroid.deals;
const mean = (m: number) => ROWS.reduce((s, r) => s + r[m], 0) / ROWS.length;

export function NeoBoardLab() {
  const [pair, setPair] = useState<[number, number]>([2, 7]);
  const [turn, setTurn] = useState<0 | 1>(0);
  const pick = (m: number) => { if (pair.includes(m)) return; setPair((p) => (turn ? [p[0], m] : [m, p[1]])); setTurn((t) => (t ? 0 : 1)); };
  const [a, b] = mean(pair[0]) <= mean(pair[1]) ? pair : [pair[1], pair[0]], wins = ROWS.filter((r) => r[b] > r[a]).length, gap = mean(b) - mean(a);

  return (
    <div className="not-prose">
      <div style={{ display: "grid", gap: 5 }}>
        {NAME.map((t, m) => {
          const on = pair.includes(m), color = m === b ? HAZ : m === a ? SAFE : "var(--muted)";
          return (
            <button key={t} onClick={() => pick(m)} aria-pressed={on} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2px 12px", textAlign: "left", padding: "7px 12px", borderRadius: 12, cursor: "pointer", background: on ? `color-mix(in oklab, ${color} 17%, var(--surface))` : "var(--surface-2)", outline: on ? `2px solid ${color}` : "none", outlineOffset: -2, transition: "background-color var(--t-2)" }}>
              <span style={{ flex: "0 1 215px", fontSize: 14, fontWeight: on ? 700 : 500, color: "var(--ink)" }}>{t}</span>
              <Plot h={24} style={{ flex: "1 1 200px" }} label={`${t}: mean ${mean(m).toFixed(3)}`}>{(w) => <><line x1={0} x2={w} y1={12} y2={12} stroke="var(--border)" />{ROWS.map((r, i) => <circle key={i} cx={r2((r[m] / 0.76) * (w - 12) + 6)} cy={12} r={5} fill={color} opacity={on ? 0.62 : 0.4} />)}</>}</Plot>
              <b style={{ fontSize: 14, color: "var(--ink)", fontVariantNumeric: "tabular-nums", width: 46, textAlign: "right" }}>{mean(m).toFixed(3)}</b>
            </button>
          );
        })}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 8 }}>Each dot is one deal of the asteroids into train and test. The number is the average PR-AUC of twenty.</div>
      <div role="status" style={say}><b>{NAME[b]}</b> beats <b>{NAME[a].toLowerCase()}</b> in <b>{wins} of 20</b> deals, by {gap.toFixed(3)} on average.</div>
    </div>
  );
}
