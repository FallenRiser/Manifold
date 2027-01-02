"use client";

import { useState } from "react";
import { LabBox, Choose, Keys, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// Four ways of fitting the same loans (scripts/second_cases.py, part "addup"): what the model says on average in a group,
// and how many in that group really defaulted. 40,000 applicants the model has never seen.
type Way = { says: Record<string, number>; auc: number };
const A = facts.addup as unknown as { ways: Record<string, Way>; really: Record<string, number> };
export const WAYS = Object.keys(A.ways);
export const misfits = (k: string) => Object.keys(A.really).filter((g) => Math.abs(A.ways[k].says[g] - A.really[g]) > 0.045);
const TOLD: Record<string, string> = {
  plain: "Every group fits, give or take the luck of one sample. Nobody asked the model for that. It comes with the fit.",
  "both classes weighted equally": "The ranking hasn’t changed. But the model now says 44 in a hundred, and 19 default. These numbers are scores, not chances.",
  "a very strong penalty": "In total it still fits. But the groups are squeezed together: too high for the safe ones, too low for the risky ones.",
  "without the curve in age": "The total fits, and “late before” fits too. Age is wrong at both ends, because the model can’t say that both ends are risky.",
};

export function AddUpLab() {
  const [k, setK] = useState(WAYS[0]), w = A.ways[k], bad = misfits(k), top = 0.65;
  return (
    <LabBox accent="var(--c-classification)">
      <Choose label="how the model was fitted" value={k} options={WAYS.map((n) => [n, n] as const)} onChange={setK} />
      <div style={{ height: 12 }} />
      <Keys items={[{ ink: "var(--lab)", name: "the model says, on average" }, { ink: "var(--ink)", name: "really defaulted" }]} />
      {Object.keys(A.really).map((g) => (
        <div key={g} style={{ display: "grid", gridTemplateColumns: "minmax(88px, 130px) 1fr 86px", gap: 10, alignItems: "center", margin: "7px 0", fontSize: 13.5 }}>
          <span style={{ color: "var(--ink)" }}>{g}</span>
          <div style={{ height: 22, borderRadius: 7, background: "var(--surface-2)", position: "relative" }}>
            <span style={{ display: "block", height: "100%", width: pct(w.says[g] / top, 1), background: "var(--lab)", borderRadius: 7, transition: "width var(--t-3) var(--glide)" }} />
            <span style={{ position: "absolute", left: pct(A.really[g] / top, 1), top: -3, bottom: -3, width: 3, borderRadius: 2, background: "var(--ink)" }} />
          </div>
          <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", color: bad.includes(g) ? "var(--bad)" : "var(--ink)", fontWeight: bad.includes(g) ? 700 : 500 }}>{pct(w.says[g])} <span style={{ color: "var(--muted)", fontWeight: 400 }}>/ {pct(A.really[g])}</span></span>
        </div>
      ))}
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="ranking (AUC)" value={w.auc.toFixed(2)} />
        <Tile label="groups that don’t fit" value={bad.length} note="off by more than 4.5 points" />
      </div>
      <div role="status" style={say}>{TOLD[k]}</div>
    </LabBox>
  );
}
