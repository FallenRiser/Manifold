"use client";

import { useState } from "react";

// Walk along a curve. The strip below shows the sign of the slope, and at a critical point the verdict comes
// from the signs on both sides, never from the second derivative.

type Fn = { name: React.ReactNode; key: string; f: (x: number) => number; d: (x: number) => number; at: number[]; x0: number; x1: number; y0: number; y1: number; start: number };
const FNS: Fn[] = [
  { key: "x^3", name: <>x<sup>3</sup></>, f: (x) => x ** 3, d: (x) => 3 * x * x, at: [0], x0: -1.6, x1: 1.6, y0: -4, y1: 4, start: -1 },
  { key: "x^4", name: <>x<sup>4</sup></>, f: (x) => x ** 4, d: (x) => 4 * x ** 3, at: [0], x0: -1.6, x1: 1.6, y0: -1, y1: 5, start: -1 },
  { key: "x^3 − 3x", name: <>x<sup>3</sup> − 3x</>, f: (x) => x ** 3 - 3 * x, d: (x) => 3 * x * x - 3, at: [-1, 1], x0: -2.4, x1: 2.4, y0: -4, y1: 4, start: -2 },
  { key: "x^4 − 4x^3", name: <>x<sup>4</sup> − 4x<sup>3</sup></>, f: (x) => x ** 4 - 4 * x ** 3, d: (x) => 4 * x * x * (x - 3), at: [0, 3], x0: -1.2, x1: 4.4, y0: -32, y1: 16, start: -1 },
  { key: "x^(2/3)", name: <>x<sup>2/3</sup></>, f: (x) => Math.cbrt(x) ** 2, d: (x) => (2 / 3) / Math.cbrt(x), at: [0], x0: -1.6, x1: 1.6, y0: -0.4, y1: 1.6, start: -1 },
];
// the text steps, not the mark steps: the strip has words on it
const UP = "var(--c-fundamentals)", DOWN = "var(--c-neural)";
const W = 420, H = 250, L = 12, R = 12, T = 12, FOOT = 208;
const r1 = (v: number) => Math.round(v * 10) / 10;

export function SlopeSignLab() {
  const [k, setK] = useState(0);
  const [x, setX] = useState(-1);
  const q = FNS[k], hit = q.at.find((c) => Math.abs(c - x) < 1e-9);
  const X = (v: number) => r1(L + ((v - q.x0) / (q.x1 - q.x0)) * (W - L - R)), Y = (v: number) => r1(T + ((q.y1 - v) / (q.y1 - q.y0)) * (FOOT - 14 - T));
  const xs = Array.from({ length: 241 }, (_, i) => q.x0 + (i / 240) * (q.x1 - q.x0));
  const cuts = [q.x0, ...q.at, q.x1], sign = (i: number) => (q.d((cuts[i] + cuts[i + 1]) / 2) > 0 ? 1 : -1);
  const missing = k === 4 && hit === 0, slope = q.d(x);
  let say = slope > 0 ? "Going up." : "Going down.";
  if (hit !== undefined) {
    const i = q.at.indexOf(hit), a = sign(i), b = sign(i + 1);
    const kind = a > 0 && b < 0 ? "up before, down after: a local maximum" : a < 0 && b > 0 ? "down before, up after: a local minimum" : `${a > 0 ? "up" : "down"} before and ${a > 0 ? "up" : "down"} after: neither, just a ledge`;
    say = `${missing ? "That makes it a critical point too. " : ""}The curve goes ${kind}.`;
  }
  const t = (q.x1 - q.x0) * 0.13;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {FNS.map((v, i) => <button key={v.key} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-label={v.key} aria-pressed={k === i} onClick={() => { setK(i); setX(FNS[i].start); }}>{v.name}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>x = <b>{x.toFixed(1).replace("-", "−")}</b>
        <input type="range" min={Math.ceil(q.x0 * 10) / 10} max={Math.floor(q.x1 * 10) / 10} step={0.1} value={x} onChange={(e) => setX(Math.round(Number(e.target.value) * 10) / 10)} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
      </label>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`${q.key} with its tangent at ${x}, and the sign of its slope below`}>
        <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="var(--border-strong)" />
        <polyline points={xs.map((v) => `${X(v)},${Y(q.f(v))}`).join(" ")} fill="none" stroke="var(--ink)" strokeWidth={2.5} />
        {!missing && <line x1={X(x - t)} x2={X(x + t)} y1={Y(q.f(x) - slope * t)} y2={Y(q.f(x) + slope * t)} stroke={hit !== undefined ? "var(--mark-regression)" : slope > 0 ? UP : DOWN} strokeWidth={4} strokeLinecap="round" />}
        <circle cx={X(x)} cy={Y(q.f(x))} r={6} fill="var(--ink)" stroke="var(--surface)" strokeWidth={2} />
        {cuts.slice(0, -1).map((c, i) => {
          const s = sign(i), a = X(c) + (i ? 2 : 0), b = X(cuts[i + 1]) - 2;
          return (
            <g key={i}>
              <rect x={a} y={FOOT} width={r1(b - a)} height={24} rx={6} fill={s > 0 ? UP : DOWN} />
              <text x={r1((a + b) / 2)} y={FOOT + 17} fontSize={15} fontWeight={700} textAnchor="middle" fill="var(--surface)">{s > 0 ? "+ up" : "− down"}</text>
            </g>
          );
        })}
        <path d={`M${X(x)} ${FOOT + 27}l-7 11h14z`} fill="var(--ink)" />
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8 }}>
        slope <b>{missing ? "doesn't exist" : (Math.round(slope * 100) / 100 || 0).toString().replace("-", "−")}</b>. {say}
      </div>
    </div>
  );
}
