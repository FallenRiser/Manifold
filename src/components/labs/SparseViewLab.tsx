"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { big } from "@/lib/say";

// Patterns of who may look at whom, for 24 words that mustn't look ahead. Counted: open pairs, and how many layers it takes
// until news from the second word can have reached the last one (the first is too easy: in one pattern everybody sees it).

export const N = 24;
export type View = "all" | "near" | "steps" | "post";
export const may = (v: View, w: number) => (i: number, j: number) => j <= i && (v === "all" || i - j < w || (v === "steps" && (i - j) % w === 0) || (v === "post" && (j === 0 || i % w === w - 1)));
export function reach(v: View, w: number, n = N) { const f = may(v, w); let has = Array.from({ length: n }, (_, i) => i === 1), k = 0; while (!has[n - 1] && k < n) { has = has.map((h, i) => h || has.some((g, j) => g && f(i, j))); k++; } return k; }
export const open = (v: View, w: number, n = N) => { const f = may(v, w); let c = 0; for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) if (f(i, j)) c++; return c; };
const NAMES: Record<View, string> = { all: "everything", near: "only near words", steps: "near, and every few steps", post: "near, and a few posts" };

export function SparseViewLab() {
  const [v, setV] = useState<View>("all");
  const [w, setW] = useState(5);
  const f = may(v, w), p = open(v, w), all = open("all", w), k = reach(v, w);
  return (
    <LabBox>
      <Choose label="the pattern" value={v} options={(Object.keys(NAMES) as View[]).map((q) => [q, NAMES[q]] as const)} onChange={setV} />
      <div style={{ marginTop: 12 }}><Slider label="how many near words" show={w} value={w} min={2} max={12} step={1} onChange={setW} disabled={v === "all"} /></div>
      <div role="img" aria-label={`${p} of ${all} pairs are open`} style={{ display: "grid", gridTemplateColumns: `repeat(${N}, 1fr)`, gap: 1.5, maxWidth: 380, margin: "14px auto" }}>
        {Array.from({ length: N * N }, (_, q) => { const i = Math.floor(q / N), j = q % N; return <span key={q} style={{ aspectRatio: "1", borderRadius: 2.5, background: j > i ? "transparent" : f(i, j) ? "var(--lab)" : "var(--surface-2)", transition: "background var(--t-2) var(--glide)" }} />; })}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginBottom: 10 }}>row: who asks, column: who answers. Filled: allowed</div>
      <div style={row}>
        <Tile label="pairs to work out" value={`${p} of ${all}`} note={`with 10,000 words: ${big(v === "all" ? 50005000 : v === "near" ? 10000 * w : v === "steps" ? Math.round(10000 * (w + 5000 / w)) : Math.round(10000 * (w + 1) + 50005000 / w))}`} />
        <Tile label="layers until the last word can know the second" value={k} color={k > 3 ? "var(--bad)" : "var(--good)"} />
      </div>
      <div role="status" style={say}>{v === "all" ? "One layer is enough for any news. The price is a full triangle, and it grows with the square." : v === "near" ? "Cheap, but news travels only a few words for each layer, like a whisper down a line." : v === "steps" ? "Jumps in steps of the same size let news travel fast, for more pairs." : "A few words see everything, and everybody sees the first word. They pass the news on."}</div>
    </LabBox>
  );
}
