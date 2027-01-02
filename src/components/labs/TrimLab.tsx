"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, Keys, row, say, r2, pct, num } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import facts from "@/data/practiceFacts.json";

// Cut weights out of a trained network, or keep each with fewer bits. Five networks, new digits (practice_cases.py, "trim").

export const T = facts.trim as unknown as { shares: number[]; cut: Record<string, number[]>; bits: Record<string, number>; weights: number };
const W = (() => { const r = mulberry32(11); return Array.from({ length: 16 * 30 }, () => { const u = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()); return Math.round(u * 1000) / 1000; }); })();
const RANK = (() => { const o = W.map((v, i) => [Math.abs(v), i]).sort((a, b) => a[0] - b[0]), k = Array(W.length).fill(0); o.forEach(([, i], p) => (k[i] = p / W.length)); return k as number[]; })();
const WAYS = [["smallest", "the smallest", "var(--mark-regression)"], ["smallest, trained on", "the smallest, then trained a bit more", "var(--good)"], ["at random", "any, by lot", "var(--bad)"]] as const;

export function TrimLab() {
  const [mode, setMode] = useState<"cut" | "bits">("cut");
  const [i, setI] = useState(5);
  const [b, setB] = useState(4);
  const bits = [2, 3, 4, 6, 8][b], share = T.shares[i], top = 2 ** (bits - 1) - 1, stepOf = 3.2 / Math.max(top, 1);
  const seen = W.map((v, k) => (mode === "cut" ? (RANK[k] < share ? 0 : v) : Math.max(-top, Math.min(top, Math.round(v / stepOf))) * stepOf));
  const acc = mode === "cut" ? T.cut.smallest[i] : T.bits[bits], H = 250, size = mode === "cut" ? T.weights * (1 - share) : T.weights;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="how to make it smaller" value={mode} options={[["cut", "cut weights out"], ["bits", "keep fewer bits"]] as const} onChange={setMode} />
      <div style={{ marginTop: 12 }}>{mode === "cut" ? <Slider label="share of the weights cut out" show={pct(share)} value={i} min={0} max={T.shares.length - 1} step={1} onChange={setI} /> : <Slider label="bits for each weight" show={bits} value={b} min={0} max={4} step={1} onChange={setB} />}</div>
      <div role="img" aria-label="A part of the weights" style={{ display: "grid", gridTemplateColumns: "repeat(30, 1fr)", gap: 1.5, margin: "14px 0" }}>
        {seen.map((v, k) => <span key={k} style={{ aspectRatio: "1", borderRadius: 2, background: v === 0 ? "var(--surface-2)" : `color-mix(in srgb, ${v > 0 ? "var(--mark-regression)" : "var(--mark-neural)"} ${Math.round(14 + Math.min(1, Math.abs(v) / 2.4) * 86)}%, var(--surface))`, transition: "background var(--t-2) var(--glide)" }} />)}
      </div>
      {mode === "cut" ? <>
        <Keys items={WAYS.map(([, name, ink]) => ({ ink, name }))} />
        <Plot h={H} label="Share right against the share of weights cut out">
          {(w) => { const r = w - 10, x = (v: number) => 46 + v * (r - 46), y = (v: number) => 14 + (1 - v) * (H - 58); return <><Axes x={x} y={y} box={{ l: 46, r, t: 14, b: H - 44 }} xs={[0, 0.2, 0.4, 0.6, 0.8, 1]} ys={[0, 0.25, 0.5, 0.75, 1]} fx={(v) => pct(v)} fy={(v) => pct(v)} xName="cut out, new digits right upwards" />{WAYS.map(([k, , ink]) => <path key={k} d={T.cut[k].map((v, j) => `${j ? "L" : "M"}${r2(x(T.shares[j]))} ${r2(y(v))}`).join("")} fill="none" stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />)}<line x1={r2(x(share))} x2={r2(x(share))} y1={14} y2={H - 44} stroke="var(--ink)" strokeDasharray="4 4" />{WAYS.map(([k, , ink]) => <circle key={k} cx={r2(x(share))} cy={r2(y(T.cut[k][i]))} r={5} fill={ink} stroke="var(--surface)" strokeWidth={2} />)}</>; }}
        </Plot>
      </> : <div style={{ display: "grid", gap: 6 }}>{["8", "6", "4", "3", "2"].map((q) => <div key={q} style={{ display: "grid", gridTemplateColumns: "4em 1fr 3.6em", gap: 10, alignItems: "center", fontSize: 13.5, opacity: +q === bits ? 1 : 0.5 }}><span style={{ textAlign: "right" }}>{q} bits</span><span style={{ height: 15, borderRadius: 5, width: pct(T.bits[q], 1), background: "var(--lab)" }} /><b>{pct(T.bits[q], 1)}</b></div>)}</div>}
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="weights left" value={num(Math.round(size))} note={`of ${num(T.weights)}`} />
        <Tile label="new digits right" value={pct(acc, 1)} color={acc > 0.95 ? "var(--good)" : "var(--bad)"} />
        {mode === "cut" ? <Tile label="after 200 more steps" value={pct(T.cut["smallest, trained on"][i], 1)} color={T.cut["smallest, trained on"][i] > 0.95 ? "var(--good)" : "var(--bad)"} /> : <Tile label="space, against 32 bits" value={`${(32 / bits).toFixed(bits === 3 || bits === 6 ? 1 : 0)} times less`} />}
      </div>
      <div role="status" style={say}>{mode === "bits" ? bits >= 6 ? "No difference that you could measure. The network never needed all those digits." : bits === 4 ? "15 different values for each weight, and it loses one point." : bits === 3 ? "7 different values. Now it hurts." : "Only −, 0 and +, and nearly everything rounds to 0. It’s guessing." : share === 0 ? "Nothing cut yet." : share <= 0.6 ? "Most weights are close to 0 and hardly matter. Taking them out costs next to nothing." : share <= 0.8 ? "It begins to hurt. But look at the green line: a little more training, and the remaining weights take over the work." : "Too much. Even with more training it can’t recover."}</div>
    </LabBox>
  );
}
