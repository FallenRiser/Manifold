"use client";

import { useState } from "react";
import { Handle, Plane, planeOf } from "@/components/plane";

// Five points and their least squares line. Choose one to leave out: the line is fitted again without it, and its error is
// measured from there. The readout compares that error with the shortcut, the ordinary residual divided by 1 minus the leverage.

export const XS = [1, 2, 3, 4, 8], YS = [2, 4, 3, 5, 4];
export function fit(xs: number[], ys: number[]) {
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0), w = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / sxx;
  return { w, b: my - w * mx, h: xs.map((x) => 1 / n + (x - mx) ** 2 / sxx) };
}
const drop = (a: number[], i: number) => a.filter((_, j) => j !== i);
export const leftOut = (ys: number[], i: number) => { const f = fit(drop(XS, i), drop(ys, i)); return { ...f, e: ys[i] - f.b - f.w * XS[i] }; };

const P = planeOf([-0.4, 9], [-0.6, 7.4], 40), INK = "var(--mark-theory)", OUT = "var(--mark-neural)";
const show = (v: number) => { const t = Math.round(v * 100) / 100; return (Object.is(t, -0) ? 0 : t).toString().replace("-", "−"); };

export function LeaveOutLab() {
  const [ys, setYs] = useState(YS);
  const [i, setI] = useState(4);
  const f = fit(XS, ys), e = ys.map((y, j) => y - f.b - f.w * XS[j]), o = leftOut(ys, i);
  const line = (g: { w: number; b: number }) => ({ x1: P.X(-0.4), y1: P.Y(g.b - 0.4 * g.w), x2: P.X(9), y2: P.Y(g.b + 9 * g.w) });
  const at = (g: { w: number; b: number }) => P.Y(g.b + g.w * XS[i]);
  const all = XS.map((_, j) => leftOut(ys, j).e ** 2).reduce((a, b) => a + b, 0) / 5, train = e.reduce((a, b) => a + b * b, 0) / 5;
  return (
    <div className="not-prose">
      <div className="picks" style={{ ["--ask" as string]: "var(--c-theory)", alignItems: "center" }}>
        <span style={{ fontSize: 14, color: "var(--ink)" }}>leave out point</span>
        {XS.map((x, j) => <button key={x} className={`pick${i === j ? " on" : ""}`} style={i === j ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === j} onClick={() => setI(j)}>{j + 1}</button>)}
      </div>
      <Plane p={P} drag still ticks={2} label={`five points and two lines; point ${i + 1} is left out for the dashed one`}>
        <line {...line(f)} stroke={INK} strokeWidth={2.6} />
        <line {...line(o)} stroke={OUT} strokeWidth={2.6} strokeDasharray="7 5" />
        <line x1={P.X(XS[i]) - 4} x2={P.X(XS[i]) - 4} y1={P.Y(ys[i])} y2={at(f)} stroke={INK} strokeWidth={4} />
        <line x1={P.X(XS[i]) + 4} x2={P.X(XS[i]) + 4} y1={P.Y(ys[i])} y2={at(o)} stroke={OUT} strokeWidth={4} />
        {XS.map((x, j) => <circle key={x} cx={P.X(x)} cy={P.Y(ys[j])} r={7} fill={i === j ? OUT : "var(--ink)"} stroke="var(--surface)" strokeWidth={1.5} />)}
        {XS.map((x, j) => <text key={x} x={P.X(x)} y={P.Y(ys[j]) + (ys[j] > 6.5 ? 27 : -15)} fontSize={16} fontWeight={700} textAnchor="middle" fill="var(--ink)" style={{ paintOrder: "stroke", stroke: "var(--surface)", strokeWidth: 4 }} pointerEvents="none">{j + 1}</text>)}
        {XS.map((x, j) => <Handle key={x} p={P} at={[x, ys[j]]} set={([, y]) => setYs(ys.map((v, k) => (k === j ? y : v)))} label={`height of point ${j + 1}`} ink="var(--c-theory)" />)}
      </Plane>
      <div style={{ fontSize: 14, color: "var(--muted)" }}>Drag the points up and down.</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <div>Error of point {i + 1} with all five: <b>{show(e[i])}</b>. Left out: <b style={{ color: "var(--c-neural)" }}>{show(o.e)}</b>.</div>
        <div>The shortcut: leverage {f.h[i].toFixed(3)}, and {show(e[i])} / (1 − {f.h[i].toFixed(3)}) = {show(e[i] / (1 - f.h[i]))}.</div>
        <div>Mean of the squares: {show(train)} with all five, {show(all)} with each left out in turn.</div>
      </div>
    </div>
  );
}
