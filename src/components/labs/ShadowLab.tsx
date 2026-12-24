"use client";

import { useState } from "react";
import { Arrow, Handle, Plane, planeOf, Tags, type V } from "@/components/plane";

// The shadow of a point on a line, with the light straight across the line or at 45 degrees to it. Directions are whole
// numbers and b moves in halves, so every coordinate of the shadow is a multiple of 0.05 and is shown exactly.

type Mat = [number, number, number, number];                       // by rows: a b / c d
const dot = (u: V, v: V) => u[0] * v[0] + u[1] * v[1];
const minus = (u: V, v: V): V => [u[0] - v[0], u[1] - v[1]];
const len = (v: V) => Math.hypot(v[0], v[1]);
const at = (A: Mat, v: V): V => [A[0] * v[0] + A[1] * v[1], A[2] * v[0] + A[3] * v[1]];
const zero = (v: number) => Math.abs(v) < 1e-9;
const show = (v: number) => String(Math.round(v * 100) / 100 || 0).replace("-", "−");
const pair = (v: V) => `(${show(v[0])}, ${show(v[1])})`;

/** P = a nᵀ / nᵀa. With n = a the light is perpendicular to the line. The other n is a turned by 45° and as long as the diagonal. */
function shadow(a: V, slant: boolean): Mat {
  const n: V = slant ? [a[0] - a[1], a[1] + a[0]] : a, d = dot(n, a);
  return [(a[0] * n[0]) / d, (a[0] * n[1]) / d, (a[1] * n[0]) / d, (a[1] * n[1]) / d];
}
/** b, Pb, PPb, ... */
function chain(P: Mat, b: V, times: number): V[] {
  const out = [b];
  for (let i = 0; i < times; i++) out.push(at(P, out[i]));
  return out;
}

const LINES: V[] = [[1, 0], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [0, 1], [-1, 3], [-1, 2], [-1, 1], [-2, 1], [-3, 1]];
const PL = planeOf([-4.6, 4.6], [-4.6, 4.6], 36);
const B = "var(--mark-regression)", S = "var(--mark-fundamentals)", E = "var(--mark-neural)";

export function ShadowLab() {
  const [k, setK] = useState(2);
  const [b, setB] = useState<V>([1, 3]);
  const [s, setS] = useState(-1.5);
  const [slant, setSlant] = useState(false);
  const [times, setTimes] = useState(1);
  const a = LINES[k], u: V = [a[0] / len(a), a[1] / len(a)];
  const P = shadow(a, slant), path = chain(P, b, times), p = path[1], e = minus(b, p);
  const q: V = [s * u[0], s * u[1]], far = len(minus(b, q)), near = len(e);
  const right = zero(dot(e, a)), on = zero(near), symmetric = zero(P[1] - P[2]);
  const moved = Math.max(...path.slice(2).map((v, i) => len(minus(v, path[i + 1]))), 0);
  // the side of the line where b is, for the labels and the mark of the right angle. The names of q and of the error go to different sides of p
  const away = s >= dot(p, u) ? 1 : -1;
  const side: V = on ? [-u[1], u[0]] : [e[0] / near, e[1] / near];
  const mid: V = [(b[0] + p[0]) / 2, (b[1] + p[1]) / 2], c = 0.3;
  const corner = ([[u[0] * c, u[1] * c], [(u[0] + side[0]) * c, (u[1] + side[1]) * c], [side[0] * c, side[1] * c]] as V[]).map((d, i) => `${i ? "L" : "M"}${PL.X(p[0] + d[0])} ${PL.Y(p[1] + d[1])}`).join("");
  const slide = (label: React.ReactNode, name: string, value: number, set: (x: number) => void, min: number, max: number, step: number) => (
    <label style={{ display: "block", flex: "1 1 190px", fontSize: 14, color: "var(--ink)" }}>{label}
      <input type="range" aria-label={name} min={min} max={max} step={step} value={value} onChange={(ev) => set(Number(ev.target.value))} style={{ width: "100%", accentColor: "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {[["light straight across the line", false], ["slanted light", true]].map(([name, v]) => (
          <button key={String(name)} className={`pick${slant === v ? " on" : ""}`} style={slant === v ? undefined : { background: "var(--surface-2)" }} aria-pressed={slant === v} onClick={() => { setSlant(v as boolean); setTimes(1); }}>{name}</button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px" }}>
        {slide(<>turn the line: through <b>{pair(a)}</b></>, "direction of the line", k, (v) => { setK(v); setTimes(1); }, 0, LINES.length - 1, 1)}
        {slide(<>slide q along the line: <b>{show(s)}</b></>, "position of q on the line", s, setS, -4, 4, 0.25)}
      </div>
      <Plane p={PL} label={`b = ${pair(b)}, its shadow p = ${pair(p)} on the line through ${pair(a)}, and another point q = ${pair(q)} of the line`} max={400} drag still>
        <line x1={PL.X(-8 * u[0])} y1={PL.Y(-8 * u[1])} x2={PL.X(8 * u[0])} y2={PL.Y(8 * u[1])} stroke="var(--ink)" strokeWidth={2} />
        <Arrow p={PL} from={q} to={b} ink="var(--muted)" w={1.8} dash head={false} />
        <Arrow p={PL} to={b} ink={B} />
        <Arrow p={PL} to={p} ink={S} w={5} />
        {!on && <Arrow p={PL} from={p} to={b} ink={E} w={3} dash head={false} />}
        {right && near > 0.45 && <path d={corner} fill="none" stroke="var(--ink)" strokeWidth={1.6} />}
        <circle cx={PL.X(q[0])} cy={PL.Y(q[1])} r={6} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2.4} />
        <Tags p={PL} labels={[{ at: p, from: [p[0] + side[0], p[1] + side[1]], text: "p", gap: 17 }, { at: b, from: [b[0] - side[0], b[1] - side[1]], text: "b", gap: 20 }, { at: q, from: [q[0] - away * u[0], q[1] - away * u[1]], text: "q", gap: 17 }, near > 0.9 && { at: mid, from: [mid[0] + away * u[0], mid[1] + away * u[1]], text: "error", size: 14.5, gap: 7 }]} />
        <Handle p={PL} at={b} set={(v) => { if (len(v) <= 3.25) { setB(v); setTimes(1); } }} label="the point b" ink={B} />
      </Plane>
      <button className="btn btn-fam" disabled={times >= 5} onClick={() => setTimes(times + 1)}>Project again</button>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <div><b>From b to p: {show(near)}. From b to q: {show(far)}</b>, {zero(far - near) ? "the same" : far > near ? "so q is further away" : "so q is closer than the shadow"}.</div>
        <div>b has the length {show(len(b))}, and p has {show(len(p))}.</div>
        <div>{on ? "b is on the line, so it’s its own shadow." : right ? "The error stands at a right angle to the line." : "The error doesn’t stand at a right angle to the line."}</div>
        <div>P has the rows ({show(P[0])}, {show(P[1])}) and ({show(P[2])}, {show(P[3])}), {symmetric ? "symmetric" : "not symmetric"}.</div>
        <div style={{ color: "var(--muted)" }}>{path.map(pair).join(" → ")}{times > 1 ? (zero(moved) ? ": after the first time nothing moves" : `: it still moves by ${show(moved)}`) : ""}</div>
      </div>
    </div>
  );
}
