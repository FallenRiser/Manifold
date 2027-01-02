"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import facts from "@/data/practiceFacts.json";

// 1,200 digits, drawn in batches: in the order in which they lie on the disk (all zeros first), or shuffled.

const N = 1200, L = facts.loop as unknown as Record<string, { right: number }>;
export function batches(size: number, mixed: boolean, seed = 4) {
  const y = Array.from({ length: N }, (_, i) => Math.floor(i / 120));
  if (mixed) { const r = mulberry32(seed); for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [y[i], y[j]] = [y[j], y[i]]; } }
  return Array.from({ length: Math.ceil(N / size) }, (_, b) => y.slice(b * size, (b + 1) * size));
}
const ink = (c: number) => `hsl(${c * 36 + 12} 72% 55%)`;

export function BatchOrderLab() {
  const [mix, setMix] = useState<"no" | "yes">("no");
  const [size, setSize] = useState(32);
  const B = batches(size, mix === "yes"), kinds = B.map((b) => new Set(b).size), mean = kinds.reduce((a, b) => a + b, 0) / B.length, last = B[B.length - 1].length;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="order" value={mix} options={[["no", "as they lie on the disk"], ["yes", "shuffled"]] as const} onChange={setMix} />
      <div style={{ marginTop: 12 }}><Slider label="pictures in each batch" show={size} value={size} min={8} max={128} step={8} onChange={setSize} /></div>
      <div role="img" aria-label="The first ten batches, one row each, one dot for each picture in the colour of its digit" style={{ margin: "14px 0 8px", display: "grid", gap: 5 }}>
        {B.slice(0, 10).map((b, i) => <div key={i} style={{ display: "flex", gap: 2.5, height: 13 }}>{b.slice(0, 64).map((c, j) => <span key={j} style={{ flex: "0 1 13px", borderRadius: 4, background: ink(c), transition: "background var(--t-2) var(--glide)" }} />)}{b.length > 64 && <span style={{ fontSize: 11, lineHeight: "13px", color: "var(--muted)" }}>…</span>}</div>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 11px", fontSize: 13, color: "var(--muted)" }}>{Array.from({ length: 10 }, (_, c) => <span key={c}><span aria-hidden style={{ display: "inline-block", width: 9, height: 9, borderRadius: 3, background: ink(c), marginRight: 4 }} />{c}</span>)}</div>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="different digits in a batch" value={mean.toFixed(1)} note="on average" color={mean < 3 ? "var(--bad)" : undefined} />
        <Tile label="batches in one round" value={B.length} note={last < size ? `the last has only ${last}` : "all of them full"} />
        <Tile label="new digits right" value={pct(L[mix === "yes" ? "right" : "in order"].right, 1)} note="after 400 steps with 32 each" color={mix === "yes" ? "var(--good)" : "var(--bad)"} />
      </div>
      <div role="status" style={say}>{mix === "no" ? "For whole stretches, the network sees nothing but one digit. So it learns “always say 0”, then “always say 1”, and forgets what it knew." : last < size ? `Every batch is a fair little picture of everything. But look at the last one: only ${last}. Its mean jumps around more, and batch norm can stumble over it. drop_last=True leaves it out.` : "Every batch is a fair little picture of everything."}</div>
    </LabBox>
  );
}
