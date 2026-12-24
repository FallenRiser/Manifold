"use client";

import { useState } from "react";

// Twelve cases in the order of their scores. Everything right of the threshold is called positive. The four counts, the usual
// ratios, the point on the ROC curve and the area under it (as the share of pairs in the right order) follow from the labels.

export const START = "NNNPNNPNPPNP";
export function counts(labels: string, k: number) {
  const yes = labels.slice(k), no = labels.slice(0, k), n = (s: string, c: string) => [...s].filter((x) => x === c).length;
  return { tp: n(yes, "P"), fp: n(yes, "N"), fn: n(no, "P"), tn: n(no, "N") };
}
/** pairs of a positive and a negative case with the positive one further right */
export const pairs = (labels: string) => [...labels].reduce((s, c, i) => s + (c === "P" ? [...labels.slice(0, i)].filter((x) => x === "N").length : 0), 0);

const N = START.length, SKY = "var(--c-metrics)";
const ratio = (a: number, b: number) => (b ? `${a}/${b} = ${(Math.round((100 * a) / b) / 100).toFixed(2)}` : `${a}/${b}, not defined`);

export function CutoffLab() {
  const [labels, setLabels] = useState(START);
  const [k, setK] = useState(6);
  const c = counts(labels, k), P = c.tp + c.fn, Q = c.fp + c.tn, right = pairs(labels);
  const flip = (i: number) => { const next = [...labels].map((x, j) => (j === i ? (x === "P" ? "N" : "P") : x)).join(""); if (next.includes("P") && next.includes("N")) setLabels(next); };
  const X = (i: number) => 24 + i * 32, S = 150, rx = (v: number) => Math.round((30 + v * S) * 10) / 10, ry = (v: number) => Math.round((12 + (1 - v) * S) * 10) / 10;
  const curve = Array.from({ length: N + 1 }, (_, i) => counts(labels, N - i)).map((m, i) => `${i ? "L" : "M"}${rx(m.fp / Q)} ${ry(m.tp / P)}`).join("");
  const box = (n: number, t: string, ok: boolean) => (
    <div style={{ borderRadius: 10, padding: "6px 10px 7px", border: `1.5px solid ${ok ? "var(--good)" : "var(--bad)"}`, background: "var(--surface)" }}>
      <b style={{ fontSize: 19, fontVariantNumeric: "tabular-nums" }}>{n}</b> <span style={{ fontSize: 13.5, color: "var(--muted)" }}>{t}</span>
    </div>
  );
  return (
    <div className="not-prose" style={{ color: "var(--ink)" }}>
      <label style={{ display: "block", fontSize: 14 }}>threshold: the <b>{N - k}</b> highest scores are called positive
        <input type="range" min={0} max={N} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} style={{ width: "100%", accentColor: SKY, marginTop: 4 }} />
      </label>
      <svg viewBox="0 0 400 66" role="group" aria-label={`twelve cases by score: ${[...labels].map((x) => (x === "P" ? "positive" : "negative")).join(", ")}; the last ${N - k} are called positive`} style={{ display: "block", width: "100%", maxWidth: 560, height: "auto", margin: "8px auto 0" }}>
        <rect x={X(k) - 16} y={2} width={Math.max(0, (N - k) * 32)} height={44} rx={8} fill={`color-mix(in srgb, ${SKY} 20%, transparent)`} />
        <path d={`M${X(k) - 16} 0V48`} stroke="var(--ink)" strokeWidth={2.4} />
        {[...labels].map((x, i) => (
          <g key={i} role="button" tabIndex={0} aria-label={`case ${i + 1}, ${x === "P" ? "positive" : "negative"}, change it`} style={{ cursor: "pointer" }} onClick={() => flip(i)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(i); } }}>
            <rect x={X(i) - 15} y={4} width={30} height={40} fill="transparent" />
            {x === "P" ? <circle cx={X(i)} cy={24} r={10} fill="var(--mark-neural)" /> : <rect x={X(i) - 9} y={15} width={18} height={18} fill="none" stroke="var(--mark-regression)" strokeWidth={2.6} />}
          </g>
        ))}
        <text x={8} y={63} fontSize={15.4} fill="var(--muted)">low score</text><text x={392} y={63} fontSize={15.4} textAnchor="end" fill="var(--muted)">high score</text>
      </svg>
      <div style={{ fontSize: 14, color: "var(--muted)", margin: "4px 0 12px" }}>Filled: really positive. Tap a case to change it.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 22px", alignItems: "center" }}>
        <div style={{ flex: "1 1 210px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {box(c.tp, "true positives", true)}{box(c.fp, "false positives", false)}{box(c.fn, "false negatives", false)}{box(c.tn, "true negatives", true)}
        </div>
        <svg viewBox="0 0 196 196" role="img" aria-label={`ROC curve, now at a false positive rate of ${c.fp} out of ${Q} and a recall of ${c.tp} out of ${P}`} style={{ flex: "1 1 180px", maxWidth: 230, height: "auto" }}>
          <path d={`${curve}L${rx(1)} ${ry(0)}L${rx(0)} ${ry(0)}Z`} fill={`color-mix(in srgb, ${SKY} 16%, transparent)`} />
          <path d={`M${rx(0)} ${ry(0)}L${rx(1)} ${ry(1)}`} stroke="var(--border-strong)" strokeWidth={1.3} strokeDasharray="4 4" />
          <path d={`M${rx(0)} ${ry(1)}V${ry(0)}H${rx(1)}`} fill="none" stroke="var(--border-strong)" strokeWidth={1.4} />
          <path d={curve} fill="none" stroke="var(--mark-metrics)" strokeWidth={2.8} strokeLinejoin="round" />
          <circle cx={rx(c.fp / Q)} cy={ry(c.tp / P)} r={6.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={1.5} />
          <text x={rx(0.5)} y={184} fontSize={13} textAnchor="middle" fill="var(--muted)">false positive rate</text>
          <text x={16} y={ry(0.5)} fontSize={13} textAnchor="middle" fill="var(--muted)" transform={`rotate(-90 16 ${ry(0.5)})`}>recall</text>
        </svg>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.7, background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 14, fontVariantNumeric: "tabular-nums" }}>
        <div>Accuracy {ratio(c.tp + c.tn, N)}. Precision <b>{ratio(c.tp, c.tp + c.fp)}</b>.</div>
        <div>Recall <b>{ratio(c.tp, P)}</b>. False positive rate {ratio(c.fp, Q)}.</div>
        <div>Pairs in the right order, for any threshold: {ratio(right, P * Q)}. That&rsquo;s the area.</div>
      </div>
    </div>
  );
}
