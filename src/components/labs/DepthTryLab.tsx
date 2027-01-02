"use client";

import { useState } from "react";
import { LabBox, Choose, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import facts from "@/data/attnFacts.json";

// The same transformer with and without its helpers, at four depths. Right verbs with four nouns in between, best of three
// step sizes, mean of three starts (scripts/attn_cases.py, part "depth").

const D = facts.depth as unknown as Record<string, { mean: number; starts: number[]; lr: number }>;
export const KINDS = ["both, before", "both, after", "only skips", "only norms", "neither"] as const;
const NAME = { "both, before": "skips, and norms before", "both, after": "skips, and norms after", "only skips": "skips, no norms", "only norms": "norms, no skips", neither: "neither" };

export function DepthTryLab({ kinds = KINDS as readonly (typeof KINDS)[number][] }: { kinds?: readonly (typeof KINDS)[number][] }) {
  const [L, setL] = useState(1);
  const r = kinds.map((k) => [k, D[`${L} ${k}`]] as const), worst = r.reduce((a, b) => (b[1].mean < a[1].mean ? b : a));
  return (
    <LabBox>
      <Choose label="blocks on top of each other" value={L} options={[[1, "1 block"], [2, "2 blocks"], [4, "4 blocks"], [8, "8 blocks"]] as const} onChange={setL} />
      <div style={{ marginTop: 14 }}><Bars top={1} wide={168} show={(v) => pct(v)} rows={r.map(([k, q]) => ({ name: NAME[k], value: q.mean, dim: q.mean < 0.9, note: `(${q.starts.filter((v) => v > 0.95).length} of 3)` }))} /></div>
      <div style={{ fontSize: 13, color: "var(--muted)" }}>right verbs, and in brackets how many of three starts solved it. A coin flip gets 50%.</div>
      <div role="status" style={say}>{worst[1].mean > 0.95 ? "At this depth, they all manage." : <>Without help, depth hurts: “{NAME[worst[0]]}” ends at {pct(worst[1].mean)}.</>}</div>
    </LabBox>
  );
}
