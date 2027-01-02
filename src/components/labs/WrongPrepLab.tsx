"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { DIGITS } from "@/lib/convo";
import facts from "@/data/practiceFacts.json";

// A finished network gets its pictures prepared in another way than in training. The network is the same in all rows.
// (scripts/practice_cases.py, part "prepare", five networks)

const P = facts.prepare as unknown as Record<string, { mean: number }>;
type Px = number[][];
export const WAYS: { key: string; name: string; f: (p: Px) => Px; text: string }[] = [
  { key: "as in training", name: "as in training", f: (p) => p, text: "The same steps as in training, in the same order. That’s the whole secret." },
  { key: "not shifted and scaled", name: "mean and spread forgotten", f: (p) => p.map((r) => r.map((v) => 0.38 + v * 0.5)), text: "It still works, only worse. That’s what makes it so hard to find. You’d think the model is simply not that good." },
  { key: "0 to 16 instead of 0 to 1", name: "not divided by 16", f: (p) => p.map((r) => r.map((v) => Math.min(1, v * 4))), text: "The pictures arrive 16 times too bright. Every unit gets sums it has never seen. Again: worse, not broken." },
  { key: "upside down", name: "read from the bottom up", f: (p) => [...p].reverse(), text: "Some programs count rows from the bottom. 0, 1, 3 and 8 survive it, and so nearly half are still right." },
  { key: "rows and columns swapped", name: "rows and columns swapped", f: (p) => p[0].map((_, j) => p.map((r) => r[j])), text: "Width and height mixed up, and that’s quickly done: libraries don’t agree about which comes first. For a square picture, there’s no error message." },
  { key: "dark and light swapped", name: "dark on light", f: (p) => p.map((r) => r.map((v) => 1 - v)), text: "Trained with white chalk on a black board, used with black ink on white paper. It’s worse than guessing." },
];

export function WrongPrepLab() {
  const [k, setK] = useState(1);
  const [n, setN] = useState(0);
  const D = DIGITS(), q = WAYS[k], d = D[n % D.length];
  return (
    <LabBox accent="var(--c-neural)">
      <div className="picks" role="group" aria-label="how the picture is prepared">{WAYS.map((w, i) => <button key={w.key} className={`pick${k === i ? " on" : ""}`} aria-pressed={k === i} onClick={() => setK(i)} style={{ ["--ask" as string]: "var(--lab)", ...(k === i ? {} : { background: "var(--surface-2)" }) }}>{w.name}</button>)}</div>
      <div style={{ marginTop: 12 }}><Slider label="another digit" show={`a ${d.y}`} value={n} min={0} max={Math.min(D.length, 20) - 1} step={1} onChange={setN} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, margin: "14px 0", justifyContent: "center", alignItems: "center" }}>
        {([["what it learned from", d.px], ["what it gets now", q.f(d.px)]] as const).map(([t, g]) => <figure key={t} style={{ margin: 0, width: 150 }}><Photo grid={g as Px} max={1} label={`${t}: a ${d.y}`} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{t}</figcaption></figure>)}
      </div>
      <div role="img" aria-label="Share right for each way of preparing" style={{ display: "grid", gap: 5 }}>
        {WAYS.map((w, i) => <div key={w.key} style={{ display: "grid", gridTemplateColumns: "minmax(0, 11.5em) 1fr 3.6em", gap: 10, alignItems: "center", fontSize: 13, opacity: i === k ? 1 : 0.55 }}><span style={{ textAlign: "right" }}>{w.name}</span><span style={{ height: 13, borderRadius: 5, width: pct(P[w.key].mean, 1), background: i === 0 ? "var(--good)" : "var(--lab)", transition: "opacity var(--t-2)" }} /><b>{pct(P[w.key].mean, 1)}</b></div>)}
      </div>
      <div style={{ ...row, marginTop: 13 }}><Tile label="new digits right" value={pct(P[q.key].mean, 1)} color={k ? "var(--bad)" : "var(--good)"} /><Tile label="error messages" value="none" /></div>
      <div role="status" style={say}>{q.text}</div>
    </LabBox>
  );
}
