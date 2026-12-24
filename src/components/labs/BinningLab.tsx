"use client";

import { useState } from "react";

// Twelve values on a line, cut into k bins by equal width or by equal depth. Every value is then replaced by the mean of its
// bin, and the readout says how much that costs.

export const VALUES = [3, 5, 6, 8, 9, 11, 12, 14, 17, 20, 23, 60];
type Way = "equal width" | "equal depth";
export type Bin = { from: number; to: number; rows: number[] };

/** a value on an edge belongs to the bin above it, and the largest value to the last bin */
export function bins(way: Way, k: number): Bin[] {
  const n = VALUES.length, lo = VALUES[0], hi = VALUES[n - 1];
  if (way === "equal width") {
    const w = (hi - lo) / k;
    return Array.from({ length: k }, (_, i) => ({ from: lo + i * w, to: lo + (i + 1) * w, rows: VALUES.filter((v) => Math.min(k - 1, Math.floor((v - lo) / w + 1e-9)) === i) }));
  }
  const cut = Array.from({ length: k + 1 }, (_, i) => Math.round((i * n) / k)), edge = (i: number) => (i === 0 ? lo : i === k ? hi : (VALUES[cut[i] - 1] + VALUES[cut[i]]) / 2);
  return Array.from({ length: k }, (_, i) => ({ from: edge(i), to: edge(i + 1), rows: VALUES.slice(cut[i], cut[i + 1]) }));
}
export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
export const cost = (all: Bin[]) => all.reduce((s, b) => s + (b.rows.length ? b.rows.reduce((t, v) => t + (v - mean(b.rows)) ** 2, 0) : 0), 0);

const W = 400, X = (v: number) => Math.round((14 + ((v - 0) / 63) * (W - 28)) * 10) / 10;
const show = (v: number, d = 1) => (Math.round(v * 10 ** d) / 10 ** d).toString();
const INK = ["var(--mark-regression)", "var(--mark-neural)"];

export function BinningLab() {
  const [way, setWay] = useState<Way>("equal width");
  const [k, setK] = useState(3);
  const all = bins(way, k), counts = all.map((b) => b.rows.length), empty = counts.filter((c) => !c).length;
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", alignItems: "center" }}>
        <div className="picks" style={{ ["--ask" as string]: "var(--c-metrics)" }}>
          {(["equal width", "equal depth"] as const).map((w) => <button key={w} className={`pick${way === w ? " on" : ""}`} style={way === w ? undefined : { background: "var(--surface-2)" }} aria-pressed={way === w} onClick={() => setWay(w)}>{w}</button>)}
        </div>
        <label style={{ flex: "1 1 150px", fontSize: 14, color: "var(--ink)" }}>number of bins: <b>{k}</b>
          <input type="range" min={1} max={6} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-metrics)", marginTop: 4 }} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} 178`} role="img" aria-label={`twelve values in ${k} bins with ${counts.join(", ")} rows`} style={{ display: "block", width: "100%", maxWidth: 560, height: "auto", margin: "14px auto 0" }}>
        {all.map((b, i) => <rect key={i} x={X(b.from)} y={20} width={Math.round((X(b.to) - X(b.from)) * 10) / 10} height={62} fill={`color-mix(in srgb, ${INK[i % 2]} 15%, transparent)`} stroke={INK[i % 2]} strokeWidth={1.4} />)}
        {VALUES.map((v) => { const i = all.findIndex((b) => b.rows.includes(v)); return <path key={v} d={`M${X(v)} 52L${X(mean(all[i].rows))} 118`} stroke={INK[i % 2]} strokeWidth={1.2} opacity={0.65} />; })}
        {VALUES.map((v) => { const i = all.findIndex((b) => b.rows.includes(v)); return <circle key={v} cx={X(v)} cy={52} r={5.5} fill={INK[i % 2]} stroke="var(--surface)" strokeWidth={1.2} />; })}
        <path d={`M${X(0)} 118H${X(63)}`} stroke="var(--border-strong)" strokeWidth={1.5} />
        {all.map((b, i) => b.rows.length > 0 && <circle key={i} cx={X(mean(b.rows))} cy={118} r={8} fill={INK[i % 2]} stroke="var(--surface)" strokeWidth={1.5} />)}
        {[0, 20, 40, 60].map((t) => <g key={t}><path d={`M${X(t)} 114V122`} stroke="var(--border-strong)" strokeWidth={1.3} /><text x={X(t)} y={144} fontSize={15.5} textAnchor="middle" fill="var(--muted)">{t}</text></g>)}
        <text x={X(0)} y={13} fontSize={15.5} fill="var(--muted)">the values, and their bins</text>
        <text x={X(0)} y={169} fontSize={15.5} fill="var(--muted)">what&rsquo;s left: one mean for each bin</text>
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>Rows in each bin: <b>{counts.join(", ")}</b>.{empty ? ` ${empty === 1 ? "One bin is" : `${empty} bins are`} empty.` : ""} {way === "equal width" ? `Each bin is ${show(57 / k)} wide.` : ""}</div>
        <div>Squared error, if every value becomes the mean of its bin: <b>{show(cost(all), 1)}</b></div>
      </div>
    </div>
  );
}
