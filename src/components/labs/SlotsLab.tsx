"use client";

import { useState } from "react";

// An hour with a fixed average number of calls, cut into slots that hold one call or none. The bars are the
// binomial for that cut, the dots are the Poisson they settle on.

const C = "var(--mark-fundamentals)", DOT = "var(--mark-neural)";
const CUTS = [
  { n: 6, name: "6 slots of 10 minutes" }, { n: 12, name: "12 slots of 5 minutes" }, { n: 30, name: "30 slots of 2 minutes" },
  { n: 60, name: "60 slots of a minute" }, { n: 360, name: "360 slots of 10 seconds" }, { n: 3600, name: "3,600 slots of a second" },
];
const K = 11;                                               // values 0 to 10
const W = 400, H = 186, L = 8, R = 8, BASE = 156, TOP = 16;
const r1 = (x: number) => Math.round(x * 10) / 10;

export function SlotsLab() {
  const [rate, setRate] = useState(3);
  const [cut, setCut] = useState(0);
  const { n, name } = CUTS[cut], p = rate / n;
  const bars: number[] = [Math.pow(1 - p, n)], dots: number[] = [Math.exp(-rate)];
  for (let k = 1; k < K; k++) {
    bars.push(k > n ? 0 : (bars[k - 1] * (n - k + 1) * p) / (k * (1 - p)));
    dots.push((dots[k - 1] * rate) / k);
  }
  const top = 0.42, y = (v: number) => r1(BASE - (Math.min(v, top) / top) * (BASE - TOP));
  const slot = (W - L - R) / K, x = (k: number) => L + (k + 0.5) * slot;
  const gap = Math.max(...bars.map((b, k) => Math.abs(b - dots[k])));

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
        <Slide label={<><b>{name}</b></>} min={0} max={CUTS.length - 1} step={1} value={cut} set={setCut} text={name} />
        <Slide label={<>calls an hour, on average: <b>{rate}</b></>} min={1} max={5} step={0.5} value={rate} set={setRate} />
      </div>
      <div aria-hidden="true" style={{ display: "flex", gap: n <= 60 ? 2 : 0, height: 22, margin: "14px 0 4px", borderRadius: 7, overflow: "hidden", background: n > 60 ? "var(--border-strong)" : "none" }}>
        {n <= 60 && Array.from({ length: n }, (_, i) => <span key={i} style={{ flex: 1, background: "var(--border-strong)", borderRadius: 3 }} />)}
      </div>
      <div style={{ fontSize: 13.5, color: "var(--muted)" }}>one hour. Each slot has a call with chance {rate} ÷ {n.toLocaleString("en-US")} = {p < 0.001 ? p.toFixed(5) : p.toFixed(p < 0.1 ? 4 : 3)}, or stays empty.</div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 480, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`Chance of 0 to 10 calls, ${name}, against the Poisson values`}>
        {bars.map((b, k) => (
          <g key={k}>
            <rect x={r1(x(k) - slot * 0.36)} width={r1(slot * 0.72)} y={y(b)} height={r1(BASE - y(b))} rx={4} fill={C} style={{ transition: "y var(--t-3) var(--glide), height var(--t-3) var(--glide)" }} />
            <circle cx={r1(x(k))} cy={y(dots[k])} r={5} fill={DOT} stroke="var(--surface)" strokeWidth={2} />
            <text x={r1(x(k))} y={BASE + 18} textAnchor="middle" fontSize={14.5} fill="var(--muted)">{k}</text>
          </g>
        ))}
        <line x1={L} x2={W - R} y1={BASE} y2={BASE} stroke="var(--muted)" />
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 20px", fontSize: 13.5, color: "var(--muted)", margin: "4px 0 10px" }}>
        <span><i style={{ display: "inline-block", width: 11, height: 11, borderRadius: 3, background: C, marginRight: 7 }} />with this cut</span>
        <span><i style={{ display: "inline-block", width: 11, height: 11, borderRadius: 6, background: DOT, marginRight: 7 }} />Poisson</span>
      </div>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", fontVariantNumeric: "tabular-nums" }}>
        <span>an empty hour: <b>{bars[0].toFixed(4)}</b> (Poisson {dots[0].toFixed(4)})</span>
        <span>largest gap between a bar and its dot: <b>{gap < 0.00005 ? "under 0.0001" : gap.toFixed(4)}</b></span>
      </div>
    </div>
  );
}

function Slide({ label, min, max, step, value, set, text }: { label: React.ReactNode; min: number; max: number; step: number; value: number; set: (v: number) => void; text?: string }) {
  return (
    <label style={{ display: "block", flex: "1 1 210px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={text} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
}
