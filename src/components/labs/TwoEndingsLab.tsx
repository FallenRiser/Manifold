"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";

// The same beginning, two possible endings: a stroke bends to the left or to the right. Which single picture has the smallest
// squared error?

const A = ["00011000", "00011000", "00011000", "00011000", "00110000", "01100000", "11000000", "10000000"], B = A.map((r) => [...r].reverse().join(""));
const P = (r: string[]) => r.map((l) => [...l].map(Number));
export const mix = (t: number) => P(A).map((r, i) => r.map((v, j) => (1 - t) * v + t * P(B)[i][j]));
const err = (x: number[][], y: number[][]) => x.reduce((s, r, i) => s + r.reduce((a, v, j) => a + (v - y[i][j]) ** 2, 0), 0) / 64;
/** mean error of a picture if the right-hand ending comes with chance p */
export const cost = (t: number, p: number) => (1 - p) * err(mix(t), P(A)) + p * err(mix(t), P(B));

export function TwoEndingsLab() {
  const [p, setP] = useState(0.5);
  const [t, setT] = useState(0);
  const c = cost(t, p), best = cost(p, p);
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, maxWidth: 520, margin: "0 auto 16px" }}>
        {([["it bends left", P(A), 1 - p], ["your picture", mix(t), null], ["it bends right", P(B), p]] as const).map(([n, g, q]) => <figure key={n} style={{ margin: 0, opacity: q === null ? 1 : 0.35 + 0.65 * q }}><Photo grid={g as number[][]} max={1} label={n} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{n}{q !== null && <b style={{ display: "block", color: "var(--ink)" }}>{pct(q)}</b>}</figcaption></figure>)}
      </div>
      <Slider label="what your picture shows" show={t === 0 ? "left only" : t === 1 ? "right only" : `${pct(1 - t)} left, ${pct(t)} right`} value={t} min={0} max={1} step={0.05} onChange={setT} />
      <Slider label="how often it bends to the right" show={pct(p)} value={p} min={0} max={1} step={0.05} onChange={setP} />
      <div style={{ ...row, marginTop: 12 }}><Tile label="squared error of your picture" value={c.toFixed(3)} color={c < best + 0.0015 ? "var(--good)" : undefined} /><Tile label="the best possible" value={best.toFixed(3)} /><Tile label="could your picture be real?" value={t === 0 || t === 1 ? "yes" : "no"} color={t === 0 || t === 1 ? "var(--good)" : "var(--bad)"} /></div>
      <div role="status" style={say}>{c < best + 0.0015 && t > 0 && t < 1 ? "The best score of all, for a picture that never occurs: both endings, half transparent." : t === 0 || t === 1 ? "A clean picture. But in the other case it’s completely wrong, and the squared error punishes that hard." : "Neither left nor right. Move on until the error is smallest."}</div>
    </LabBox>
  );
}
