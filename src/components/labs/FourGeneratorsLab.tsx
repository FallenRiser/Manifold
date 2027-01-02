"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import facts from "@/data/diffFacts.json";

// Four generators and a simple rival, all trained on the same 1,200 digits, three starts each (scripts/diff_cases.py, "four").

type Q = Record<string, number>;
export const G = facts.four as unknown as Record<string, Q>;
export const NAMES = ["a bell curve in PCA space", "VAE", "GAN", "stretched bell curve", "diffusion, 50 steps"];
const ASK: [string, string, boolean, (v: number) => string, string][] = [
  ["clear", "clearly recognised", true, (v) => `${Math.round(v * 100)}%`, "A classifier trained on real digits looks at each picture. Is it sure?"],
  ["kinds", "kinds that turn up", true, (v) => v.toFixed(1), "Ten would be: all digits equally often. (Diffusion got the order “100 of each”, so here it has an easy time.)"],
  ["far", "distance to real ones", false, (v) => v.toFixed(1), "The Fréchet distance. It counts quality and variety together, and smaller is better."],
  ["1,000 pictures, ms", "time for 1,000", false, (v) => (v < 1000 ? `${Math.round(v)} ms` : `${(v / 1000).toFixed(1)} s`), "On an ordinary processor. Here you see the price of many small steps."],
  ["training, s", "training time", false, (v) => `${Math.round(v)} s`, "All of them small networks. PCA doesn’t train at all."],
];

export function FourGeneratorsLab() {
  const [k, setK] = useState("far");
  const a = ASK.find((q) => q[0] === k)!, real = G["real digits"][k], L = NAMES.map((n) => [n, G[n][k]] as const).sort((p, q) => (a[2] ? q[1] - p[1] : p[1] - q[1])), log = k.endsWith("ms") || k.endsWith("s"), top = Math.max(...L.map((q) => q[1])), wide = (v: number) => (log ? Math.log(1 + v) / Math.log(1 + top) : v / Math.max(top, real ?? 0));
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="what counts" value={k} options={ASK.map((q) => [q[0], q[1]] as const)} onChange={setK} />
      <ol style={{ listStyle: "none", margin: "16px 0", padding: 0, position: "relative", height: 5 * 54 }}>
        {NAMES.map((n) => { const i = L.findIndex((q) => q[0] === n), v = G[n][k]; return <li key={n} style={{ position: "absolute", left: 0, right: 0, top: i * 54, transition: "top var(--t-3) var(--glide)" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14.5 }}><span><b style={{ color: "var(--muted)", marginRight: 8 }}>{i + 1}</b>{n}</span><b style={{ fontVariantNumeric: "tabular-nums" }}>{a[3](v)}</b></div><div style={{ height: 20, borderRadius: 7, background: "var(--surface-2)", marginTop: 3 }}><div style={{ height: "100%", minWidth: 3, width: `${(wide(v) * 100).toFixed(1)}%`, borderRadius: 7, background: i === 0 ? "var(--good)" : "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></div></li>; })}
      </ol>
      {real !== undefined && <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 10 }}>Real digits, for comparison: <b style={{ color: "var(--ink)" }}>{a[3](real)}</b></div>}
      <div role="status" style={say}>{a[4]}</div>
    </LabBox>
  );
}
