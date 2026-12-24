"use client";

import { useState } from "react";

// Zoom in on 0. The window shrinks to the left and right of it while the values on both sides are read off.

const FNS: { name: React.ReactNode; key: string; f: (x: number) => number; lo: number; hi: number; say: string }[] = [
  { key: "(1 + x)^(1/x)", name: <>(1 + x)<sup>1/x</sup></>, f: (x) => Math.pow(1 + x, 1 / x), lo: 1.8, hi: 4.2, say: "Both sides close in on 2.71828." },
  { key: "sin x / x", name: "sin x / x", f: (x) => Math.sin(x) / x, lo: 0.6, hi: 1.15, say: "Both sides close in on 1." },
  { key: "(e^x − 1)/x", name: <>(e<sup>x</sup> − 1) / x</>, f: (x) => Math.expm1(x) / x, lo: 0.5, hi: 1.7, say: "Both sides close in on 1." },
  { key: "|x| / x", name: "|x| / x", f: (x) => Math.sign(x), lo: -1.5, hi: 1.5, say: "The sides never agree, however close you come: no limit." },
  { key: "sin(1/x)", name: "sin(1/x)", f: (x) => Math.sin(1 / x), lo: -1.3, hi: 1.3, say: "It keeps swinging between −1 and 1: no limit." },
];
const C = "var(--mark-fundamentals)";
const W = 420, H = 210, L = 42, R = 12, T = 12, B = 30;
const r1 = (v: number) => Math.round(v * 10) / 10;

export function LimitZoomLab() {
  const [k, setK] = useState(0);
  const [z, setZ] = useState(0.25);                         // the window reaches 10^-z to either side
  const q = FNS[k], h = Math.pow(10, -z) * 0.9;
  const X = (x: number) => r1(L + ((x + h) / (2 * h)) * (W - L - R)), Y = (y: number) => r1(T + ((q.hi - y) / (q.hi - q.lo)) * (H - T - B));
  const side = (s: number) => Array.from({ length: 260 }, (_, i) => s * h * ((i + 0.5) / 260)).map((x) => [x, q.f(x)] as const).filter(([, y]) => y >= q.lo && y <= q.hi).map(([x, y]) => `${X(x)},${Y(y)}`).join(" ");
  const at = h * 0.5, left = q.f(-at), right = q.f(at);
  const mark = (v: number) => (v < 0.001 ? <>{v.toExponential(0).split("e-")[0]} × 10<sup>−{v.toExponential(0).split("e-")[1]}</sup></> : String(Math.round(v * 1000) / 1000));
  const show = (v: number) => v.toFixed(5).replace("-", "−");

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {FNS.map((v, i) => <button key={v.key} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} aria-label={v.key} onClick={() => setK(i)}>{v.name}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>zoom: the picture reaches <b>{mark(h)}</b> to each side of 0
        <input type="range" min={0.05} max={5} step={0.05} value={z} onChange={(e) => setZ(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
      </label>
      <svg data-still viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", maxWidth: 520, height: "auto", display: "block", margin: "12px auto 0" }} role="img" aria-label={`${q.key} close to 0`}>
        <rect x={L} y={T} width={W - L - R} height={H - T - B} fill="none" stroke="var(--border)" />
        <line x1={X(0)} x2={X(0)} y1={T} y2={H - B} stroke="var(--muted)" strokeDasharray="4 4" />
        {[0.2, 0.8].map((t) => { const v = q.lo + t * (q.hi - q.lo); return <text key={t} x={L - 6} y={Y(v) + 5} fontSize={14.5} textAnchor="end" fill="var(--muted)">{v.toFixed(1).replace("-", "−")}</text>; })}
        <polyline points={side(-1)} fill="none" stroke={C} strokeWidth={2.5} />
        <polyline points={side(1)} fill="none" stroke={C} strokeWidth={2.5} />
        {[[-at, left], [at, right]].map(([x, y]) => (y >= q.lo && y <= q.hi ? <circle key={x} cx={X(x)} cy={Y(y)} r={5.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={2} /> : null))}
        <text x={X(0)} y={H - 9} fontSize={14.5} textAnchor="middle" fill="var(--muted)">0</text>
        <text x={L} y={H - 9} fontSize={14.5} fill="var(--muted)">left</text>
        <text x={W - R} y={H - 9} fontSize={14.5} textAnchor="end" fill="var(--muted)">right</text>
      </svg>
      <div role="status" style={{ display: "flex", flexWrap: "wrap", gap: "4px 24px", fontSize: 14.5, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        <span>at the left dot <b>{show(left)}</b></span>
        <span>at the right dot <b>{show(right)}</b></span>
        <span style={{ flexBasis: "100%" }}>{z < 2 ? "Zoom in further to see where the two sides go." : q.say}</span>
      </div>
    </div>
  );
}
