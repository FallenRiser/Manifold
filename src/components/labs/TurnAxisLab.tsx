"use client";

import { useState } from "react";
import { Plane, planeOf, type V } from "@/components/plane";

// Eight centred points and an axis that turns. Every point drops onto the axis at a right angle. The variance along the axis and
// the mean squared distance from it are measured from the points, the best angle from their covariance matrix.

export const RAW: V[] = [[1, 1], [2, 3], [3, 2], [4, 4], [5, 3], [6, 6], [7, 5], [8, 6]];
export function centred(up: number): V[] {
  const m = [0, 1].map((k) => RAW.reduce((s, p) => s + p[k], 0) / RAW.length);
  return RAW.map(([x, y]) => [x - m[0], (y - m[1]) * up]);
}
export function spread(pts: V[], deg: number) {
  const a = (deg * Math.PI) / 180, u: V = [Math.cos(a), Math.sin(a)], z = pts.map((p) => p[0] * u[0] + p[1] * u[1]);
  const along = z.reduce((s, v) => s + v * v, 0) / pts.length, off = pts.reduce((s, p, i) => s + (p[0] - z[i] * u[0]) ** 2 + (p[1] - z[i] * u[1]) ** 2, 0) / pts.length;
  return { u, z, along, off };
}
/** the larger eigenvalue of the covariance matrix, and the angle of its direction in degrees */
export function best(pts: V[]) {
  const s = (f: (p: V) => number) => pts.reduce((t, p) => t + f(p), 0) / pts.length, a = s((p) => p[0] ** 2), b = s((p) => p[0] * p[1]), c = s((p) => p[1] ** 2);
  return { value: (a + c) / 2 + Math.hypot((a - c) / 2, b), deg: ((Math.atan2(2 * b, a - c) / 2) * 180) / Math.PI };
}

const P = planeOf([-4.8, 4.8], [-4.8, 4.8], 41), VIOLET = "var(--c-dimred)";
const show = (v: number) => (Math.round(v * 100) / 100).toFixed(2);

export function TurnAxisLab() {
  const [deg, setDeg] = useState(0);
  const [up, setUp] = useState(1);
  const pts = centred(up), s = spread(pts, deg), top = best(pts), all = s.along + s.off, at = Math.round(top.deg), hit = Math.abs(((deg - at + 270) % 180) - 90) < 0.5;
  const end = (t: number): V => [t * s.u[0], t * s.u[1]], bar = (v: number, ink: string) => <div style={{ width: `${(100 * v) / all}%`, background: ink, transition: "width var(--t-1) linear" }} />;
  return (
    <div className="not-prose">
      <div className="picks" style={{ ["--ask" as string]: VIOLET }}>
        {([[1, "as measured"], [2, "second feature in half units"]] as const).map(([v, t]) => <button key={v} className={`pick${up === v ? " on" : ""}`} style={up === v ? undefined : { background: "var(--surface-2)" }} aria-pressed={up === v} onClick={() => setUp(v)}>{t}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)", marginTop: 12 }}>direction of the axis: <b>{deg}°</b>
        <input type="range" min={0} max={179} step={1} value={deg} onChange={(e) => setDeg(Number(e.target.value))} style={{ width: "100%", accentColor: VIOLET, marginTop: 4 }} />
      </label>
      <button className="btn btn-fam" style={{ marginTop: 8 }} onClick={() => setDeg((at + 180) % 180)}>Best direction</button>
      <Plane p={P} still label={`eight points and an axis at ${deg} degrees`}>
        <line x1={P.X(end(-7)[0])} y1={P.Y(end(-7)[1])} x2={P.X(end(7)[0])} y2={P.Y(end(7)[1])} stroke="var(--mark-dimred)" strokeWidth={2.8} />
        {pts.map((p, i) => <line key={`d${i}`} x1={P.X(p[0])} y1={P.Y(p[1])} x2={P.X(end(s.z[i])[0])} y2={P.Y(end(s.z[i])[1])} stroke="var(--mark-neural)" strokeWidth={2} />)}
        {pts.map((p, i) => <circle key={`p${i}`} cx={P.X(p[0])} cy={P.Y(p[1])} r={6.5} fill="var(--ink)" stroke="var(--surface)" strokeWidth={1.5} />)}
        {pts.map((_, i) => <circle key={`z${i}`} cx={P.X(end(s.z[i])[0])} cy={P.Y(end(s.z[i])[1])} r={5} fill="var(--mark-dimred)" stroke="var(--surface)" strokeWidth={1.5} />)}
      </Plane>
      <div role="img" aria-label={`along the axis ${show(s.along)}, off the axis ${show(s.off)}`} style={{ display: "flex", gap: 2, height: 16, borderRadius: 8, overflow: "hidden" }}>{bar(s.along, "var(--mark-dimred)")}{bar(s.off, "var(--mark-neural)")}</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <div><b style={{ color: VIOLET }}>Variance along the axis: {show(s.along)}</b>, that&rsquo;s {Math.round((100 * s.along) / all)}%.</div>
        <div><b style={{ color: "var(--c-neural)" }}>Mean squared distance from it: {show(s.off)}</b>.</div>
        <div>Together {show(all)}. {hit ? "No direction does better." : `The best direction catches ${show(top.value)}.`}</div>
      </div>
    </div>
  );
}
