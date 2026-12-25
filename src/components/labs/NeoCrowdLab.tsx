"use client";

import { useState } from "react";
import D from "@/data/neo/crowd.json";
import { Plot, say, ScoreMap, Slider } from "@/components/capstone/neo";

// The same fully grown trees, one at first and then a crowd. The map of their average settles down.

export function NeoCrowdLab() {
  const [i, setI] = useState(0);
  const [far, setFar] = useState(0);
  const s = D.steps[i];
  return (
    <div className="not-prose">
      <Slider label="Trees voting" show={s.trees} value={i} min={0} max={D.steps.length - 1} step={1} onChange={(k) => { setI(k); setFar((f) => Math.max(f, k)); }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 12 }}>
        <Plot h={258} style={{ flex: "1.5 1 300px" }} label={`Average hazard score of ${s.trees} trees by size and distance`}>{(w) => <ScoreMap map={s.map} axes={D.axes} w={w} h={258} xName="passed at this many million km" />}</Plot>
        <div style={{ flex: "1 1 210px", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 9 }}>
          {D.steps.map((t, k) => (
            <div key={t.trees} style={{ display: "grid", gridTemplateColumns: "72px 1fr 46px", gap: 8, alignItems: "center", fontSize: 13.5, color: k === i ? "var(--ink)" : "var(--muted)", fontWeight: k === i ? 700 : 450 }}>
              <span style={{ textAlign: "right" }}>{t.trees} tree{t.trees > 1 ? "s" : ""}</span>
              <span style={{ height: 13, borderRadius: 7, background: "var(--surface-2)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", borderRadius: 7, width: k <= far ? `${(t.test / 0.55) * 100}%` : 0, background: k === i ? "var(--mark-space)" : "color-mix(in oklab, var(--mark-space) 50%, var(--surface-2))", transition: "width var(--t-4) var(--glide)" }} /></span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{k <= far ? t.test.toFixed(3) : "?"}</span>
            </div>
          ))}
        </div>
      </div>
      <div role="status" style={say}>{i === 0 ? "One tree, grown until every training row has a box of its own. It's sure of itself everywhere, and it scores worse than the size rule." : i < 3 ? `${s.trees} trees that disagree. Where they do, the average lands in between.` : i < D.steps.length - 1 ? "The splinters are gone. What the trees agree on is left." : `Three times the trees, and ${(s.test - D.steps[i - 1].test).toFixed(3)} more. The crowd has nothing left to add.`}</div>
    </div>
  );
}
