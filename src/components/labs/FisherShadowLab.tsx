"use client";

import { useState } from "react";
import { Plane, planeOf, Tags, type V } from "@/components/plane";

// Two classes of six points and a direction to look along. Every point drops its shadow onto the line. How well the shadows
// separate, the best direction, the direction of the means and the direction of the largest spread all come from the points.

const SHAPE: V[] = [[-2, -2], [2, 2], [-1, 0], [1, 0], [0, -1], [0, 1]];
export const MEANS: V[] = [[-1.5, -0.5], [1.5, 0.5]];
export const PTS = MEANS.map((m) => SHAPE.map((s): V => [m[0] + s[0], m[1] + s[1]]));
const INK = ["var(--mark-regression)", "var(--mark-neural)"], TEXT = ["var(--c-regression)", "var(--c-neural)"];
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const rad = (d: number) => (d * Math.PI) / 180, deg = (r: number) => ((r * 180) / Math.PI + 180) % 180;

/** shadows along a direction: both means, the scatter inside the classes, and the ratio */
export function look(angle: number) {
  const u: V = [Math.cos(rad(angle)), Math.sin(rad(angle))], z = PTS.map((c) => c.map((p) => p[0] * u[0] + p[1] * u[1]));
  const m = z.map((c) => add(c) / c.length), inside = add(z.map((c, i) => add(c.map((v) => (v - m[i]) ** 2)))), gap2 = (m[1] - m[0]) ** 2;
  return { u, z, m, inside, gap2, J: gap2 / inside };
}
const scatter = (pts: V[], c: V) => [add(pts.map((p) => (p[0] - c[0]) ** 2)), add(pts.map((p) => (p[0] - c[0]) * (p[1] - c[1]))), add(pts.map((p) => (p[1] - c[1]) ** 2))];
const [A, B] = PTS.map((c, i) => scatter(c, MEANS[i])), W = A.map((v, i) => v + B[i]);
const D: V = [MEANS[1][0] - MEANS[0][0], MEANS[1][1] - MEANS[0][1]];
export const BEST = deg(Math.atan2(W[0] * D[1] - W[1] * D[0], W[2] * D[0] - W[1] * D[1]));
export const ALONG = deg(Math.atan2(D[1], D[0]));
const T = scatter(PTS.flat(), [0, 0]);
export const WIDEST = deg(Math.atan2(2 * T[1], T[0] - T[2]) / 2);

const p = planeOf([-5, 5], [-4, 4], 42), R = 4.6;
const show = (v: number, d = 2) => (Math.round(v * 10 ** d) / 10 ** d || 0).toString().replace("-", "−");
const r1 = (v: number) => Math.round(v * 10) / 10;

export function FisherShadowLab() {
  const [angle, setAngle] = useState(90);
  const s = look(angle), X = (z: number) => r1(200 + (z / 5) * 184), J = [BEST, ALONG, WIDEST].map((a) => look(a).J);
  const go: [string, number][] = [["along the means", ALONG], ["along the largest spread", WIDEST], ["best direction", BEST]];
  return (
    <div className="not-prose">
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>direction: <b>{show(angle, 0)}°</b>
        <input type="range" min={0} max={179} step={1} value={angle} onChange={(e) => setAngle(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-classification)", marginTop: 4 }} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 8 }}>
        {go.map(([name, a], i) => <button key={name} className={i === 2 ? "btn btn-fam" : "btn"} onClick={() => setAngle(a)}>{name}</button>)}
      </div>
      <Plane p={p} still max={440} label={`two classes of six points and a line at ${show(angle, 0)} degrees with their shadows`}>
        <line x1={p.X(-R * s.u[0])} y1={p.Y(-R * s.u[1])} x2={p.X(R * s.u[0])} y2={p.Y(R * s.u[1])} stroke="var(--ink)" strokeWidth={2} />
        {PTS.flatMap((c, k) => c.map((q, i) => <line key={`${k}${i}`} x1={p.X(q[0])} y1={p.Y(q[1])} x2={p.X(s.z[k][i] * s.u[0])} y2={p.Y(s.z[k][i] * s.u[1])} stroke={INK[k]} strokeWidth={1.2} opacity={0.6} />))}
        {PTS.flatMap((c, k) => c.map((q, i) => k === 0
          ? <circle key={`p${i}`} cx={p.X(q[0])} cy={p.Y(q[1])} r={7} fill={INK[0]} stroke="var(--surface)" strokeWidth={1.3} />
          : <rect key={`q${i}`} x={p.X(q[0]) - 6.5} y={p.Y(q[1]) - 6.5} width={13} height={13} rx={2} fill={INK[1]} stroke="var(--surface)" strokeWidth={1.3} />))}
        {MEANS.map((m, k) => <path key={k} d={`M${p.X(m[0]) - 7} ${p.Y(m[1])}h14m-7 -7v14`} stroke={INK[k]} strokeWidth={3} />)}
        <Tags p={p} labels={[{ at: [R * s.u[0] * 0.97, R * s.u[1] * 0.97], text: "w", from: [0, 0], gap: 14 }]} />
      </Plane>
      <svg viewBox="0 0 400 66" role="img" aria-label={`the shadows on the line: blue mean ${show(s.m[0])}, orange mean ${show(s.m[1])}`} data-still style={{ display: "block", width: "100%", maxWidth: 440, height: "auto", margin: "4px auto 0" }}>
        <text x={4} y={14} fontSize={15.5} fill="var(--muted)">the shadows, laid flat</text>
        <path d="M6 44H394" stroke="var(--border-strong)" strokeWidth={1.4} />
        {s.z.flatMap((c, k) => c.map((z, i) => k === 0 ? <circle key={`a${i}`} cx={X(z)} cy={37} r={6} fill={INK[0]} stroke="var(--surface)" strokeWidth={1.2} /> : <rect key={`b${i}`} x={r1(X(z) - 5.5)} y={45.5} width={11} height={11} rx={2} fill={INK[1]} stroke="var(--surface)" strokeWidth={1.2} />))}
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div>Distance of the means, squared: <b style={{ color: TEXT[1] }}>{show(s.gap2)}</b>. Scatter inside the classes: <b style={{ color: TEXT[0] }}>{show(s.inside)}</b>.</div>
        <div>First divided by second: <b>{show(s.J, 3)}</b>. The best possible is {show(J[0], 3)}.</div>
      </div>
    </div>
  );
}
