"use client";

import { useState } from "react";

// One ruler with three scales: log odds, odds, probability. The marks of all three stand where they belong on the log odds
// scale. One more unit of a feature moves you by its weight, always the same distance on the ruler.

export const sigma = (z: number) => 1 / (1 + Math.exp(-z));
const W = 400, R = 5, X = (z: number) => Math.round((W / 2 + (z / R) * (W / 2 - 14)) * 10) / 10;
const ODDS: [number, string][] = [[1 / 100, "1/100"], [1 / 10, "1/10"], [1 / 3, "1/3"], [1, "1"], [3, "3"], [10, "10"], [100, "100"]];
const PROBS = [0.01, 0.05, 0.2, 0.5, 0.8, 0.95, 0.99];
const show = (v: number, d = 1) => (Math.round(v * 10 ** d) / 10 ** d || 0).toFixed(d).replace("-", "−");
const pct = (p: number) => `${show(100 * p, p < 0.095 || p > 0.905 ? 1 : 0)}%`;
const odds = (z: number) => { const o = Math.exp(z); return o >= 1 ? show(o, o < 10 ? 2 : 0) : show(o, o < 0.1 ? 3 : 2); };

export function LogOddsRulerLab() {
  const [start, setStart] = useState(-2);
  const [w, setW] = useState(1);
  const end = start + w, [p, q] = [sigma(start), sigma(end)];
  const rail = (y: number) => <path d={`M10 ${y}H${W - 10}`} stroke="var(--border-strong)" strokeWidth={1.5} />;
  const tick = (z: number, y: number) => <path key={z} d={`M${X(z)} ${y - 5}V${y + 5}`} stroke="var(--border-strong)" strokeWidth={1.4} />;
  const mark = (z: number, y: number, text: string) => <text key={`${y} ${text}`} x={X(z)} y={y + 21} fontSize={15.5} textAnchor="middle" fill="var(--muted)" stroke="var(--surface)" strokeWidth={5} paintOrder="stroke" strokeLinejoin="round">{text}</text>;
  const LOG = [-4, -2, 0, 2, 4], logit = (v: number) => Math.log(v / (1 - v));
  const slider: React.CSSProperties = { width: "100%", accentColor: "var(--c-classification)", marginTop: 4 };
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
        <label style={{ flex: "1 1 170px", fontSize: 14, color: "var(--ink)" }}>start: log odds <b>{show(start)}</b><input type="range" min={-4} max={4} step={0.1} value={start} onChange={(e) => setStart(Number(e.target.value))} style={slider} /></label>
        <label style={{ flex: "1 1 170px", fontSize: 14, color: "var(--ink)" }}>weight of the feature: <b>{show(w)}</b><input type="range" min={-1} max={1} step={0.1} value={w} onChange={(e) => setW(Number(e.target.value))} style={slider} /></label>
      </div>
      <svg viewBox={`0 0 ${W} 214`} data-still role="img" aria-label={`log odds go from ${show(start)} to ${show(end)}, the probability from ${pct(p)} to ${pct(q)}`} style={{ display: "block", width: "100%", maxWidth: 560, height: "auto", margin: "12px auto 0" }}>
        <rect x={Math.min(X(start), X(end))} y={24} width={Math.abs(X(end) - X(start))} height={160} fill="color-mix(in srgb, var(--mark-classification) 22%, transparent)" />
        <text x={10} y={16} fontSize={15.5} fontWeight={650} fill="var(--ink)">log odds</text>
        {rail(32)}{LOG.map((z) => tick(z, 32))}
        <text x={10} y={82} fontSize={15.5} fontWeight={650} fill="var(--ink)">odds</text>
        {rail(98)}{ODDS.map(([o]) => tick(Math.log(o), 98))}
        <text x={10} y={148} fontSize={15.5} fontWeight={650} fill="var(--ink)">probability</text>
        {rail(164)}{PROBS.map((v) => tick(logit(v), 164))}
        {[start, end].map((z, i) => <line key={i} x1={X(z)} y1={24} x2={X(z)} y2={184} stroke={i ? "var(--mark-classification)" : "var(--ink)"} strokeWidth={2.4} strokeDasharray={i ? undefined : "5 4"} />)}
        {LOG.map((z) => mark(z, 32, show(z, 0)))}{ODDS.map(([o, t]) => mark(Math.log(o), 98, t))}{PROBS.map((v) => mark(logit(v), 164, String(v)))}
        <text x={Math.max(56, Math.min(W - 56, X(end)))} y={206} fontSize={15.5} fontWeight={650} textAnchor="middle" fill="var(--c-classification)">{w === 0 ? "" : "one unit more"}</text>
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>Odds: {odds(start)} → {odds(end)}. That&rsquo;s times <b>{show(Math.exp(w), 2)}</b>, wherever you start.</div>
        <div>Probability: {pct(p)} → {pct(q)}. That&rsquo;s <b>{show(100 * (q - p), 1)}</b> percentage points.</div>
      </div>
    </div>
  );
}
