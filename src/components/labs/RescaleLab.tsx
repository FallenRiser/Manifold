"use client";

import { useState } from "react";

// Six salaries on a number line, and the same six after one of four ways to rescale them. The sixth can be pulled far out.
// Everything below the first line is computed from the six numbers.

export const FIVE = [30, 33, 35, 38, 44];
export const WAYS = ["min-max", "z-score", "decimal", "median and quartiles"] as const;
type Way = (typeof WAYS)[number];
const WINDOW: Record<Way, [number, number, number]> = { "min-max": [0, 1, 0.25], "z-score": [-3, 3, 1], decimal: [0, 1, 0.25], "median and quartiles": [-1, 5, 1] };

/** what is taken away, and what counts as 1 afterwards */
export function rule(way: Way, xs: number[]): { minus: number; unit: number } {
  const s = [...xs].sort((a, b) => a - b), n = s.length, mean = s.reduce((a, b) => a + b, 0) / n;
  const mid = (v: number[]) => (v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2);
  if (way === "min-max") return { minus: s[0], unit: s[n - 1] - s[0] };
  if (way === "z-score") return { minus: mean, unit: Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / n) };
  if (way === "decimal") { let u = 1; while (Math.max(...s.map(Math.abs)) / u >= 1) u *= 10; return { minus: 0, unit: u }; }
  return { minus: mid(s), unit: mid(s.slice(Math.ceil(n / 2))) - mid(s.slice(0, Math.floor(n / 2))) };
}

const W = 400, L = 16, R = W - 16;
const show = (v: number, d = 2) => (Math.round(v * 10 ** d) / 10 ** d || 0).toString().replace("-", "−");
const r1 = (v: number) => Math.round(v * 10) / 10;
const BLUE = "var(--mark-regression)", WARM = "var(--mark-neural)";

export function RescaleLab() {
  const [x, setX] = useState(60);
  const [way, setWay] = useState<Way>("min-max");
  const all = [...FIVE, x], { minus, unit } = rule(way, all), to = (v: number) => (v - minus) / unit;
  const [lo, hi, step] = WINDOW[way];
  const X = (v: number) => r1(L + (v / 400) * (R - L)), Z = (v: number) => r1(L + ((v - lo) / (hi - lo)) * (R - L));
  const out = to(x) > hi, ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  const first = to(FIVE[0]), last = to(FIVE[4]);
  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-metrics)" }}>
        {WAYS.map((w) => <button key={w} className={`pick${way === w ? " on" : ""}`} style={way === w ? undefined : { background: "var(--surface-2)" }} aria-pressed={way === w} onClick={() => setWay(w)}>{w}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>the sixth salary: <b>{x}</b> thousand
        <input type="range" min={45} max={400} step={5} value={x} onChange={(e) => setX(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-metrics)", marginTop: 4 }} />
      </label>
      <svg viewBox={`0 0 ${W} 206`} data-still role="img" aria-label={`six salaries and their rescaled values: the first five run from ${show(first)} to ${show(last)}, the sixth is ${show(to(x))}`} style={{ display: "block", width: "100%", maxWidth: 560, height: "auto", margin: "12px auto 0" }}>
        <text x={L} y={14} fontSize={15.5} fontWeight={650} fill="var(--ink)">before</text>
        <path d={`M${L} 48H${R}`} stroke="var(--border-strong)" strokeWidth={1.6} />
        {[0, 100, 200, 300, 400].map((t) => <g key={t}><path d={`M${X(t)} 44V52`} stroke="var(--border-strong)" strokeWidth={1.4} /><text x={t === 0 ? L - 4 : t === 400 ? R + 8 : X(t)} y={35} fontSize={15.5} textAnchor={t === 0 ? "start" : t === 400 ? "end" : "middle"} fill="var(--muted)">{t}</text></g>)}
        <path d={`M${L} 152H${R}`} stroke="var(--border-strong)" strokeWidth={1.6} />
        {ticks.map((t) => <g key={t}><path d={`M${Z(t)} 148V156`} stroke="var(--border-strong)" strokeWidth={1.4} /><text x={t === lo ? L - 6 : t === hi ? R + 8 : Z(t)} y={174} fontSize={15.5} textAnchor={t === lo ? "start" : t === hi ? "end" : "middle"} fill="var(--muted)">{show(t)}</text></g>)}
        <text x={L} y={200} fontSize={15.5} fontWeight={650} fill="var(--ink)">after</text>
        {all.map((v, i) => { const off = i === 5 && out; return <path key={i} d={`M${X(v)} 48L${off ? R + 6 : Z(to(v))} ${off ? 132 : 152}`} stroke={i === 5 ? WARM : BLUE} strokeWidth={1.3} opacity={0.6} fill="none" />; })}
        {all.map((v, i) => <g key={i}>
          <circle cx={X(v)} cy={48} r={5.5} fill={i === 5 ? WARM : BLUE} stroke="var(--surface)" strokeWidth={1.2} />
          {!(i === 5 && out) && <circle cx={Z(to(v))} cy={152} r={5.5} fill={i === 5 ? WARM : BLUE} stroke="var(--surface)" strokeWidth={1.2} />}
        </g>)}
        {out && <text x={R + 6} y={126} fontSize={15.5} fontWeight={650} textAnchor="end" fill="var(--c-neural)">{show(to(x), 1)}, far off to the right →</text>}
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>new = (old − {show(minus)}) / {show(unit)}</div>
        <div>The five others now run from <b>{show(first, 3)}</b> to <b>{show(last, 3)}</b>. So the largest difference between them is <b>{show(last - first, 3)}</b>.</div>
      </div>
    </div>
  );
}
