"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { split, tally, cosine } from "@/lib/cafe";

// Two texts, three ways of turning them into counts, and how alike the two rows of numbers are (cosine of the counts).
// 1 means the model can't tell the texts apart, 0 means that it sees nothing in common.

export const PAIRS: { key: string; name: string; a: string; b: string }[] = [
  { key: "order", name: "Same words, other order", a: "the coffee was good not bad", b: "the coffee was bad not good" },
  { key: "sense", name: "Same meaning, other words", a: "hot coffee and fast service", b: "warm tea friendly waiter" },
  { key: "typo", name: "A typing mistake", a: "great cake and great coffee", b: "great cake and great cofee" },
];
export const WAYS: { name: string; cut: (t: string) => string[] }[] = [
  { name: "single words", cut: split },
  { name: "pairs of words", cut: (t) => { const w = split(t); return w.slice(1).map((v, i) => `${w[i]} ${v}`); } },
  { name: "three letters", cut: (t) => split(t).flatMap((w) => { const s = `_${w}_`; return Array.from({ length: s.length - 2 }, (_, i) => s.slice(i, i + 3)); }) },
];
export const alike = (a: string, b: string, k: number) => cosine(tally(WAYS[k].cut(a)), tally(WAYS[k].cut(b)));

const box: React.CSSProperties = { width: "100%", font: "15px/1.5 inherit", color: "var(--ink)", background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 10, padding: "8px 12px" };

export function WhatSurvivesLab() {
  const [pair, setPair] = useState("order");
  const [a, setA] = useState(PAIRS[0].a);
  const [b, setB] = useState(PAIRS[0].b);
  const s = WAYS.map((_, k) => alike(a, b, k)), n = split(a).length && split(b).length;
  const blind = WAYS.filter((_, k) => s[k] > 0.9995), none = WAYS.filter((_, k) => s[k] === 0);
  const list = (w: typeof WAYS) => w.map((x) => x.name).join(" and ");
  return (
    <LabBox>
      <Choose label="which two texts" value={pair} options={PAIRS.map((p) => [p.key, p.name] as const)} onChange={(k) => { const p = PAIRS.find((q) => q.key === k)!; setPair(k); setA(p.a); setB(p.b); }} />
      <div style={{ display: "grid", gap: 8, margin: "14px 0 12px" }}>
        <input aria-label="first text" style={box} value={a} maxLength={90} onChange={(e) => { setA(e.target.value); setPair(""); }} />
        <input aria-label="second text" style={box} value={b} maxLength={90} onChange={(e) => { setB(e.target.value); setPair(""); }} />
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)" }}>How alike the two are, if you count…</div>
      <Bars top={1} wide={112} show={(v) => v.toFixed(2)} rows={WAYS.map((w, k) => ({ name: w.name, value: s[k] }))} />
      <div role="status" style={say}>
        {!n ? "Type two texts." : a === b ? "The two texts are the same." : blind.length ? <>For somebody who counts {list(blind)}, these are <b>one and the same text</b>.</> : none.length ? <>For somebody who counts {list(none)}, these two have <b>nothing in common</b>.</> : "Every way sees some likeness, and none sees the same amount."}
      </div>
    </LabBox>
  );
}
