"use client";

import { useState } from "react";
import { Handle, Plane, planeOf, Tags, type V } from "@/components/plane";

// The widest street between two groups of points, found exactly: the nearest points of the two hulls are two corners, or a
// corner and the foot of a perpendicular on an edge. Every candidate is tried, and the winner is checked against all points.

export const RED: V[] = [[1.5, 2], [1, 5], [3, 3.5], [2, 6.5]];
export const BLUE: V[] = [[8.5, 2], [8, 5.5], [9.2, 4]];
export type Street = { w: V; b: number; width: number; share: Map<string, number> };

const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]], dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
/** the nearest point to p on the segment from a to b, as a share of the way */
const foot = (p: V, a: V, b: V) => { const d = sub(b, a); return Math.max(0, Math.min(1, dot(sub(p, a), d) / dot(d, d))); };

/** null if no line separates the two groups. `share` holds the dual weight of every point that has one, as "r0" or "b2" */
export function street(red: V[], blue: V[]): Street | null {
  let best: { p: V; q: V; at: [string, number][]; d2: number } | null = null;
  const offer = (p: V, q: V, at: [string, number][]) => { const e = sub(p, q), d2 = dot(e, e); if (!best || d2 < best.d2 - 1e-12) best = { p, q, at, d2 }; };
  const side = (one: V[], two: V[], a: string, b: string, flip: boolean) => one.forEach((p, i) => two.forEach((s, j) => two.slice(j).forEach((t, k) => {
    const u = k ? foot(p, s, t) : 0, f: V = [s[0] + u * (t[0] - s[0]), s[1] + u * (t[1] - s[1])];
    const at: [string, number][] = [[`${a}${i}`, 1], [`${b}${j}`, 1 - u], [`${b}${j + k}`, k ? u : 0]];
    if (flip) offer(f, p, at); else offer(p, f, at);
  })));
  side(blue, red, "b", "r", false);
  side(red, blue, "r", "b", true);
  const { p, q, at, d2 } = best!;
  if (d2 < 1e-9) return null;
  const w: V = [(2 * (p[0] - q[0])) / d2, (2 * (p[1] - q[1])) / d2], b = 1 - dot(w, p);
  if (blue.some((x) => dot(w, x) + b < 1 - 1e-7) || red.some((x) => dot(w, x) + b > -1 + 1e-7)) return null;
  const share = new Map<string, number>();
  for (const [name, s] of at) if (s > 1e-9) share.set(name, (share.get(name) ?? 0) + (2 * s) / d2);
  return { w, b, width: Math.sqrt(d2), share };
}

const p = planeOf([0, 10], [0, 7.5], 44);
const INK = ["var(--mark-neural)", "var(--mark-regression)"];
const show = (v: number, d = 2) => (Math.round(v * 10 ** d) / 10 ** d || 0).toString().replace("-", "−");

export function WidestStreetLab() {
  const [at, setAt] = useState<V>([6, 4]);
  const blue = [at, ...BLUE], s = street(RED, blue);
  /** the line w·x + b = level, long enough to cross the picture */
  const line = (level: number) => { const { w, b } = s!, n = Math.hypot(...w), o: V = [((level - b) * w[0]) / n ** 2, ((level - b) * w[1]) / n ** 2], t: V = [-w[1] / n, w[0] / n]; const e = [-14, 14].map((k): V => [o[0] + k * t[0], o[1] + k * t[1]]); return e.map((q) => `${p.X(q[0])} ${p.Y(q[1])}`); };
  const [lo, mid, hi] = s ? [line(-1), line(0), line(1)] : [];
  const ring = (name: string) => s?.share.has(name);
  return (
    <div className="not-prose">
      <Plane p={p} drag still max={500} label={s ? `the widest street between the two groups is ${show(s.width)} wide` : "no straight street separates the two groups"}>
        {s && <path d={`M${lo![0]}L${lo![1]}L${hi![1]}L${hi![0]}Z`} fill="color-mix(in srgb, var(--mark-classification) 15%, transparent)" />}
        {s && [lo!, hi!].map((l, i) => <path key={i} d={`M${l[0]}L${l[1]}`} stroke="var(--mark-classification)" strokeWidth={1.6} strokeDasharray="6 5" />)}
        {s && <path d={`M${mid![0]}L${mid![1]}`} stroke="var(--mark-classification)" strokeWidth={2.8} />}
        {RED.map((q, i) => <g key={i}>{ring(`r${i}`) && <circle cx={p.X(q[0])} cy={p.Y(q[1])} r={14} fill="none" stroke="var(--ink)" strokeWidth={2} />}<rect x={p.X(q[0]) - 7.5} y={p.Y(q[1]) - 7.5} width={15} height={15} rx={2} fill={INK[0]} /></g>)}
        {blue.map((q, i) => <g key={i}>{ring(`b${i}`) && <circle cx={p.X(q[0])} cy={p.Y(q[1])} r={14} fill="none" stroke="var(--ink)" strokeWidth={2} />}<circle cx={p.X(q[0])} cy={p.Y(q[1])} r={8} fill={INK[1]} /></g>)}
        <Tags p={p} labels={[{ at, text: "drag me", from: [at[0], at[1] - 1], gap: 25, size: 18 }]} />
        <Handle p={p} at={at} set={setAt} label="the movable blue point" ink="var(--mark-regression)" step={0.25} />
      </Plane>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        {s ? <>
          <div>The street is <b>{show(s.width)}</b> wide. <b>{s.share.size}</b> of {RED.length + blue.length} points hold it (the ringed ones).</div>
          <div>w = ({show(s.w[0])}, {show(s.w[1])}), b = {show(s.b)}, and 2/|w| = {show(2 / Math.hypot(...s.w))}</div>
          <div>{ring("b0") ? <>The blue point you&rsquo;re moving is one of them, with the weight α = {show(s.share.get("b0")!, 3)}.</> : <>The blue point you&rsquo;re moving isn&rsquo;t one of them. Its weight α is 0.</>}</div>
        </> : <div><b>No straight street fits between the two groups.</b> Some points would have to stand in it, or on the wrong side.</div>}
      </div>
    </div>
  );
}
