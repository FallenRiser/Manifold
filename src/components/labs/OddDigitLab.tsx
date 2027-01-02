"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";
import facts from "@/data/genFacts.json";

// Trained on nine digits. How well does the rebuilding error give the tenth away? AUC: the chance that a strange digit gets a
// larger error than a normal one (scripts/gen_cases.py, part "odd").

export const O = facts.odd as unknown as { network: number[]; pca: number[]; nearest: number[]; means: Record<string, number> };
const WAY = { network: "autoencoder", pca: "PCA with 12 numbers", nearest: "distance to the nearest training digit" } as const;
type Way = keyof typeof WAY;

export function OddDigitLab() {
  const [d, setD] = useState(1);
  const [way, setWay] = useState<Way>("network");
  const v = O[way][d];
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="what measures strangeness" value={way} options={(Object.keys(WAY) as Way[]).map((k) => [k, WAY[k]] as const)} onChange={setWay} />
      <div role="group" aria-label="the digit that was left out of training" style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 6, alignItems: "end", height: 190, margin: "20px 0 0", position: "relative" }}>
        <div aria-hidden style={{ position: "absolute", left: 0, right: 0, bottom: `${26 + 0.5 * 160}px`, borderTop: "2px dashed var(--border-strong)" }} />
        {O[way].map((q, i) => <button key={i} onClick={() => setD(i)} aria-pressed={i === d} aria-label={`${i}: ${q.toFixed(2)}`} style={{ border: 0, background: "transparent", padding: 0, cursor: "pointer", color: "var(--ink)", position: "relative" }}><span style={{ display: "block", height: `${(q * 160).toFixed(1)}px`, borderRadius: "8px 8px 0 0", background: q < 0.7 ? "var(--bad)" : "var(--lab)", opacity: i === d ? 1 : 0.42, transition: "height var(--t-3) var(--glide), opacity var(--t-2)" }} /><b style={{ display: "block", height: 26, lineHeight: "26px" }}>{i}</b></button>)}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 13px" }}>The digit that never came up in training. Dashed: pure guessing, 0.50.</div>
      <div style={row}><Tile label={`the ${d} is noticed with`} value={v.toFixed(2)} note="AUC, 1 is perfect" color={v > 0.9 ? "var(--good)" : v < 0.7 ? "var(--bad)" : undefined} />{(Object.keys(WAY) as Way[]).map((k) => <Tile key={k} label={`${WAY[k]}, mean`} value={O.means[k].toFixed(2)} />)}</div>
      <div role="status" style={say}>{way === "nearest" ? `No training at all. The ${d} simply lies far away from everything that’s known.` : v < 0.75 ? `The ${d} slips through. It can be made of parts that other digits have, so it’s rebuilt well, although it never came up.` : v > 0.93 ? `The ${d} stands out clearly. What it learned from the others doesn’t help to draw one.` : `The ${d} is usually noticed, but not reliably.`}</div>
    </LabBox>
  );
}
