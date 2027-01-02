"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, r2, pct } from "@/components/labKit";

// One post, five answers, one of them in the wrong place. Every post is an arrow: how much it's about space, how much about cars.

export const POSTS: [string, number, number][] = [["about rockets", 0.9, 0.15], ["about satellites", 0.8, 0.3], ["about the moon", 0.95, 0.05], ["about orbits", 0.85, 0.2], ["about gearboxes", 0.1, 0.95]], ME: [number, number] = [0.8, 0.25];
export function weigh(sharp: number | null, bad: number) { const P = POSTS.map(([n, a, b], i) => [n, ...(i === 4 ? [a, b] : [a, b])] as [string, number, number]), use = [...P.slice(0, 5 - Math.max(1, bad)), ...Array.from({ length: bad }, (_, i) => [P[4][0] + (i ? ` (${i + 1})` : ""), P[4][1], P[4][2]] as [string, number, number])], s = use.map(([, a, b]) => (sharp === null ? 0 : sharp * (a * ME[0] + b * ME[1]))), m = Math.max(...s), e = s.map((v) => Math.exp(v - m)), t = e.reduce((p, q) => p + q, 0), w = e.map((v) => v / t); return { use, w, out: [0, 1].map((k) => use.reduce((q, u, i) => q + w[i] * (u[k + 1] as number), 0)) }; }

export function OwnWeightLab() {
  const [how, setHow] = useState<"mean" | "own">("mean");
  const [sharp, setSharp] = useState(5);
  const [bad, setBad] = useState(1);
  const q = weigh(how === "mean" ? null : sharp, bad), space = q.out[0] / (q.out[0] + q.out[1]), wrong = q.w.reduce((s, v, i) => s + (i >= q.use.length - bad ? v : 0), 0);
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="how the answers are weighed" value={how} options={[["mean", "all the same"], ["own", "each by how well it fits"]] as const} onChange={setHow} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 11 }}><Slider label="answers that landed here by mistake" show={bad} value={bad} min={1} max={4} step={1} onChange={setBad} /><Slider label="how strictly it judges" show={how === "mean" ? "not at all" : sharp} value={sharp} min={0} max={12} step={0.5} onChange={setSharp} disabled={how === "mean"} /></div>
      <div style={{ display: "grid", gap: 8, margin: "17px 0" }}>{q.use.map(([n], i) => { const w = i >= q.use.length - bad; return <div key={n} style={{ display: "grid", gridTemplateColumns: "minmax(0, 11em) 1fr 3em", gap: 11, alignItems: "center", fontSize: 14 }}><span style={{ textAlign: "right" }}>{n}</span><span style={{ height: 24, borderRadius: 7, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: 2, borderRadius: 7, width: pct(q.w[i], 1), background: w ? "var(--bad)" : "var(--lab)", transition: "width var(--t-2) var(--glide)" }} /></span><b>{pct(q.w[i])}</b></div>; })}</div>
      <div style={row}><Tile label="the mixture is about space by" value={pct(space)} color={space > 0.75 ? "var(--good)" : space < 0.55 ? "var(--bad)" : undefined} note={`about cars by ${pct(1 - space)}`} /><Tile label="weight of the misplaced ones" value={pct(wrong)} /></div>
      <div role="status" style={say}>{how === "mean" ? "The answer about gearboxes counts as much as each of the others." : sharp === 0 ? "Without any strictness, it’s the mean again." : wrong < 0.1 ? "What doesn’t fit is hardly heard any more." : "The misplaced ones are turned down, but not off. Be stricter, or watch how several of them add up."} My own post: space {r2(ME[0])}, cars {r2(ME[1])}.</div>
    </LabBox>
  );
}
