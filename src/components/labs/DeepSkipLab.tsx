"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import facts from "@/data/convFacts.json";

// The same convolutional network with 5, 13 and 29 layers, with and without a skip round every two of them
// (scripts/conv_cases.py, part "depth"; mean of three starts).

const D = facts.depth as unknown as Record<string, { mean: number; loss: number; starts: number[] }>;
export const at = (L: number, kind: "plain" | "skip") => D[`${L} ${kind}`];

export function DeepSkipLab() {
  const [L, setL] = useState<5 | 13 | 29>(5);
  const p = at(L, "plain"), s = at(L, "skip"), top = Math.max(...[5, 13, 29].flatMap((l) => [at(l, "plain").loss, at(l, "skip").loss]));
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="layers" value={L} options={[[5, "5 layers"], [13, "13 layers"], [29, "29 layers"]] as const} onChange={setL} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14 }}>loss on the <b>training</b> pictures, at the end (lower is better)</div>
      <Bars top={top} wide={118} show={(v) => v.toFixed(3)} ink="var(--mark-neural)" rows={[{ name: "one after the other", value: p.loss }, { name: "with skips", value: s.loss }]} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 12 }}>new pictures read correctly</div>
      <Bars top={1} wide={118} show={(v) => pct(v, 1)} rows={[{ name: "one after the other", value: p.mean }, { name: "with skips", value: s.mean }]} />
      <div style={row}><Tile label="the skips bring" value={`${((s.mean - p.mean) * 100).toFixed(1)} points`} color={s.mean > p.mean + 0.01 ? "var(--good)" : undefined} note="on new pictures" /></div>
      <div role="status" style={say}>{p.loss > 1.5 * s.loss + 0.02 ? "The deep one without skips is worse on its own training pictures. So it isn’t learning by heart. It can’t be trained." : "At this depth, there’s little between them."}</div>
    </LabBox>
  );
}
