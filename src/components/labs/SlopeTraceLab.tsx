"use client";

import { useState } from "react";
import { Axes, Choose, LabBox, Plot, Slider, doIt, pathOf, row, say, signed } from "@/components/labKit";

// Slide along a curve, and the slope at every place you pass is marked on a second graph below it. The slope is always the
// real quotient (f(x + h) − f(x)) / h for the step h that's set, so a large step visibly draws a slightly wrong curve.

type Fn = { key: string; name: string; f: (x: number) => number; from: number };
const FNS: Record<string, Fn> = {
  sin: { key: "sin", name: "sin x", f: Math.sin, from: -3.2 },
  sq: { key: "sq", name: "x²", f: (x) => x * x, from: -3.2 },
  cube: { key: "cube", name: "x³ − 3x", f: (x) => x ** 3 - 3 * x, from: -3.2 },
  exp: { key: "exp", name: "eˣ", f: Math.exp, from: -3.2 },
  ln: { key: "ln", name: "ln x", f: Math.log, from: 0.2 },
  abs: { key: "abs", name: "|x|", f: Math.abs, from: -3.2 },
};
const STEPS = [[1, "step 1"], [0.1, "step 0.1"], [0.001, "step 0.001"]] as const;
const TO = 3.2, D = 0.05, HIGH = 3.3, H = 206, PAD = { l: 34, r: 10, t: 22, b: 8 };
const at = (i: number) => Math.round((-3.2 + i * D) * 100) / 100;
const LAST = Math.round((TO + 3.2) / D);
/** the average slope over one step */
const rate = (f: (x: number) => number, x: number, h: number) => (f(x + h) - f(x)) / h;

export function SlopeTraceLab() {
  const [k, setK] = useState("sin");
  const [h, setH] = useState<number>(0.001);
  const [i, setI] = useState(20);
  const [seen, setSeen] = useState<number[]>([20]);
  const q = FNS[k], first = Math.round((q.from + 3.2) / D), x = at(i), m = rate(q.f, x, h);
  const go = (to: number) => { const a = Math.min(i, to), b = Math.max(i, to); setSeen((s) => [...new Set([...s, ...Array.from({ length: b - a + 1 }, (_, j) => a + j)])]); setI(to); };
  const reset = (key: string, step: number) => { const start = Math.max(20, Math.round((FNS[key].from + 3.2) / D)); setK(key); setH(step); setI(start); setSeen([start]); };

  const graph = (w: number, which: "curve" | "slope") => {
    const box = { l: PAD.l, r: w - PAD.r, t: PAD.t, b: H - PAD.b };
    const X = (v: number) => box.l + ((v + 3.2) / 6.4) * (box.r - box.l), Y = (v: number) => box.t + ((HIGH - v) / (2 * HIGH)) * (box.b - box.t);
    const inside = (v: number) => Math.abs(v) <= HIGH;
    // a line is broken where it leaves the picture, and where neighbouring slopes jump
    const runs = (pts: [number, number][]) => pts.reduce<[number, number][][]>((all, p) => { const l = all[all.length - 1], z = l?.[l.length - 1]; if (z && p[0] - z[0] < D * 1.5 && Math.abs(p[1] - z[1]) < 1) l.push(p); else all.push([p]); return all; }, []).map((r) => (r.length > 1 ? pathOf(r.map(([a, b]) => [X(a), Y(b)] as const)) : "")).join("");
    const base = <Axes x={X} y={Y} box={box} ys={[-2, 0, 2]} fy={(v) => signed(v, 0) || "0"} yName={which === "curve" ? `the curve: ${q.name}` : "its slope at every place you've passed"} />;
    if (which === "curve") {
      const pts = Array.from({ length: 321 }, (_, j) => -3.2 + j * 0.02).filter((v) => v >= q.from - 1e-9).map((v) => [v, q.f(v)] as [number, number]).filter((p) => inside(p[1]));
      const reach = (v: number) => Math.max(-HIGH, Math.min(HIGH, v)), y0 = q.f(x);
      // the line through the two points, cut off at the frame
      const cut = [-3.2, 3.2].map((v) => { const y = y0 + m * (v - x); return inside(y) || Math.abs(m) < 1e-9 ? [v, y] : [x + (reach(y) - y0) / m, reach(y)]; });
      return <g>{base}<path d={runs(pts)} fill="none" stroke="var(--ink)" strokeWidth={2.6} />
        {inside(y0) && <path d={pathOf(cut.map(([a, b]) => [X(a), Y(b)] as const))} stroke="var(--mark-regression)" strokeWidth={2.4} fill="none" />}
        {inside(y0) && <circle cx={X(x).toFixed(1)} cy={Y(y0).toFixed(1)} r={6.5} fill="var(--mark-regression)" stroke="var(--surface)" strokeWidth={2} />}
        {h > 0.01 && x + h <= 3.2 && inside(q.f(x + h)) && <circle cx={X(x + h).toFixed(1)} cy={Y(q.f(x + h)).toFixed(1)} r={5} fill="var(--surface)" stroke="var(--mark-regression)" strokeWidth={2.4} />}</g>;
    }
    const pts = [...seen].filter((j) => j >= first).sort((a, b) => a - b).map((j) => [at(j), rate(q.f, at(j), h)] as [number, number]).filter((p) => inside(p[1]));
    return <g>{base}<path d={runs(pts)} fill="none" stroke="var(--mark-fundamentals)" strokeWidth={4} strokeLinecap="round" />
      {inside(m) && <circle cx={X(x).toFixed(1)} cy={Y(m).toFixed(1)} r={6.5} fill="var(--mark-fundamentals)" stroke="var(--surface)" strokeWidth={2} />}</g>;
  };

  return (
    <LabBox accent="var(--c-fundamentals)">
      <div style={{ display: "grid", gap: 10, marginBottom: 10 }}>
        <Choose label="the curve" options={Object.values(FNS).map((v) => [v.key, v.name] as const)} value={k} onChange={(v) => reset(v, h)} />
        <Choose label="how long the step is" options={STEPS} value={h} onChange={(v) => reset(k, v)} />
      </div>
      <Plot h={H} label={`${q.name}, with the line through x = ${x} and a point one step further`}>{(w) => graph(w, "curve")}</Plot>
      <Plot h={H} label="the slopes found so far" style={{ marginTop: 6 }}>{(w) => graph(w, "slope")}</Plot>
      <div style={{ ...row, alignItems: "end", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="Where you are" show={`x = ${signed(x, 2) || "0"}`} value={i} min={first} max={LAST} step={1} onChange={go} />
        <button style={doIt} onClick={() => setSeen(Array.from({ length: LAST - first + 1 }, (_, j) => first + j))}>Trace it all</button>
      </div>
      <div role="status" style={{ ...say, fontVariantNumeric: "tabular-nums" }}>
        One step of {h} to the right changes the height by {signed(q.f(x + h) - q.f(x), h < 0.01 ? 6 : 3) || "0"}. Slope: <b>{signed(m, 3) || "0"}</b>
      </div>
    </LabBox>
  );
}
