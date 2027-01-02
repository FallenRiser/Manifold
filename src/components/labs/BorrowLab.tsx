"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import facts from "@/data/convFacts.json";

// Learn 5 to 9 from a few pictures, with a network that already knows 0 to 4 or with one that knows nothing
// (scripts/conv_cases.py, part "borrow"; mean of five starts, new pictures of 5 to 9).

const B = facts.borrow as unknown as Record<string, Record<string, { mean: number; starts: number[] }>>;
export const WAYS = { nearest: "the most similar picture", "from nothing": "network from nothing", "borrowed, frozen": "borrowed, only the last layer learns", "borrowed, trained on": "borrowed, everything learns on" } as const;
export const at = (n: number, way: keyof typeof WAYS) => B[String(n)][way].mean;

export function BorrowLab() {
  const [n, setN] = useState<1 | 3 | 10 | 50>(3);
  const w = Object.keys(WAYS) as (keyof typeof WAYS)[], best = w.reduce((a, b) => (at(n, b) > at(n, a) ? b : a));
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="pictures of each new digit" value={n} options={[[1, "1 picture of each"], [3, "3 of each"], [10, "10 of each"], [50, "50 of each"]] as const} onChange={setN} />
      <div style={{ marginTop: 12 }}><Bars top={1} wide={156} show={(v) => pct(v, 1)} rows={w.map((k) => ({ name: WAYS[k], value: at(n, k), dim: k === "nearest", note: `(${pct(Math.min(...B[String(n)][k].starts))} to ${pct(Math.max(...B[String(n)][k].starts))})` }))} /></div>
      <div style={row}><Tile label="best here" value={WAYS[best]} color="var(--lab)" /><Tile label="borrowing against starting from nothing" value={`${((Math.max(at(n, "borrowed, frozen"), at(n, "borrowed, trained on")) - at(n, "from nothing")) * 100).toFixed(1)} points`} /></div>
      <div role="status" style={say}>{n * 5} training pictures in all. In brackets: the worst and the best of five starts. Guessing gets 20%.</div>
    </LabBox>
  );
}
