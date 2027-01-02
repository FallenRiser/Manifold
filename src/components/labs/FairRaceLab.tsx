"use client";

import { useState } from "react";
import { LabBox, Choose, say, pct } from "@/components/labKit";
import facts from "@/data/optimFacts.json";

// Digits, two networks, and every optimiser with every step size of its grid: the loss after training, as the mean of five
// starts (scripts/optim_cases.py fair). Dark cells learned well. The best step size of each optimiser is framed.

type Row = { lr: number; loss: number; acc: number; spread: number; all: [number, number, number][] };
export const RACE = facts.fair as unknown as Record<"shallow" | "deep", Record<string, Row>>;
export const NAME: Record<string, string> = { sgd: "plain descent", momentum: "momentum", adagrad: "AdaGrad", rmsprop: "RMSProp", adam: "Adam", lion: "Lion", muon: "Muon" };
/** how many step sizes of the grid come within twice the optimiser's own best loss */
export const roomy = (r: Row) => r.all.filter((q) => q[1] <= 2 * r.loss).length;

export function FairRaceLab() {
  const [net, setNet] = useState<"shallow" | "deep">("shallow");
  const [at, setAt] = useState<[string, number] | null>(null);
  const R = RACE[net], names = Object.keys(R), cell = at && R[at[0]]?.all[at[1]];
  const shade = (l: number) => Math.round(Math.max(0, Math.min(1, (Math.log10(2.3) - Math.log10(Math.max(l, 0.03))) / (Math.log10(2.3) - Math.log10(0.03)))) * 100);
  return (
    <LabBox accent="var(--c-data)">
      <Choose label="which network" value={net} options={[["shallow", "one hidden layer, wide"], ["deep", "eight hidden layers, narrow"]] as const} onChange={(v) => { setNet(v); setAt(null); }} />
      <div style={{ fontSize: 14, color: "var(--muted)", margin: "14px 0 8px" }}>Each box is one step size, from small on the left to large on the right. The fuller the colour, the lower the loss.</div>
      {names.map((n) => (
        <div key={n} style={{ display: "grid", gridTemplateColumns: "104px minmax(0, 1fr) 58px", alignItems: "center", gap: 10, marginBottom: 5 }}>
          <span style={{ fontSize: 14, color: "var(--ink)" }}>{NAME[n]}</span>
          <span style={{ display: "grid", gridTemplateColumns: `repeat(6, minmax(0, 1fr))`, gap: 4 }}>
            {R[n].all.map(([lr, loss], i) => <button key={lr} aria-label={`${NAME[n]} with step size ${lr}: loss ${loss}`} aria-pressed={!!at && at[0] === n && at[1] === i} onClick={() => setAt([n, i])} style={{ height: 34, border: 0, borderRadius: 7, cursor: "pointer", padding: 0, fontSize: 12, color: shade(loss) > 40 ? "var(--on-data)" : "var(--ink)", fontVariantNumeric: "tabular-nums", background: `color-mix(in srgb, var(--mark-data) ${shade(loss)}%, var(--surface-2))`, outline: lr === R[n].lr ? "2.5px solid var(--ink)" : at && at[0] === n && at[1] === i ? "2px solid var(--mark-neural)" : "none", outlineOffset: -1 }}>{lr}</button>)}
          </span>
          <b style={{ fontSize: 14, textAlign: "right", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>{pct(R[n].acc, 1)}</b>
        </div>
      ))}
      <div style={{ fontSize: 13, color: "var(--muted)", textAlign: "right" }}>right on new digits, at the best step size</div>
      <div role="status" style={say}>{cell ? <>{NAME[at![0]]} with step size {cell[0]}: loss {cell[1] > 50 ? "exploded" : cell[1]}, {pct(cell[2], 1)} right on new digits.</> : "Click a box to read its result."}</div>
    </LabBox>
  );
}
