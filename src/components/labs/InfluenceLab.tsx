"use client";

import { useRef, useState } from "react";
import { Axes, Keys, LabBox, pathOf, Plot, row, Tile } from "@/components/labKit";

// Fourteen points in a tidy line and one you can move. Everything is refitted as you drag: leverage is
// 1/n + (x - x̄)²/Sxx, and Cook's distance is e²/(2s²) · h/(1-h)².

const FIXED = Array.from({ length: 14 }, (_, i) => { const x = 2 + (i / 13) * 6; return { x, y: 3 + 1.5 * x + Math.sin(i * 4.3) * 1.5 }; });
type P = { x: number; y: number };
function fit(pts: P[]) {
  const n = pts.length, mx = pts.reduce((s, p) => s + p.x, 0) / n, my = pts.reduce((s, p) => s + p.y, 0) / n, sxx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  const m = pts.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / sxx;
  return { m, b: my - m * mx, mx, sxx };
}
const WITHOUT = fit(FIXED), clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function InfluenceLab() {
  const [p, setP] = useState<P>({ x: 5, y: 10.5 });
  const held = useRef(false);
  const pts = [...FIXED, p], { m, b, mx, sxx } = fit(pts), gap = p.y - (m * p.x + b), h = 1 / 15 + (p.x - mx) ** 2 / sxx;
  const s2 = pts.reduce((s, q) => s + (q.y - m * q.x - b) ** 2, 0) / 13, cook = ((gap * gap) / (2 * s2)) * (h / (1 - h) ** 2);
  return (
    <LabBox>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>One point against fourteen</div>
      <Keys items={[{ ink: "var(--mark-neural)", name: "the point you can drag", dot: true }, { ink: "var(--mark-regression)", name: "the fitted line" }, { ink: "var(--ink)", name: "the line without your point", dash: true }]} />
      <Plot h={290} label="A scatter with one point that can be dragged anywhere">{(w) => {
        const box = { l: 6, r: w - 6, t: 6, b: 284 }, x = (v: number) => box.l + 14 + (v / 14) * (box.r - box.l - 28), y = (v: number) => box.b - 12 - ((v + 5) / 32) * (box.b - box.t - 24);
        const line = (f: { m: number; b: number }) => pathOf([[x(0), y(f.b)], [x(14), y(f.b + 14 * f.m)]]);
        const to = (e: React.PointerEvent<SVGElement>) => {
          const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect();
          setP({ x: clamp(((e.clientX - r.left - box.l - 14) / (box.r - box.l - 28)) * 14, 0, 14), y: clamp(((box.b - 12 - (e.clientY - r.top)) / (box.b - box.t - 24)) * 32 - 5, -5, 27) });
        };
        const key = (e: React.KeyboardEvent) => {
          const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
          if (d) { e.preventDefault(); setP((q) => ({ x: clamp(q.x + d[0], 0, 14), y: clamp(q.y + d[1], -5, 27) })); }
        };
        return (
          <>
            <Axes x={x} y={y} box={box} />
            <path d={line(WITHOUT)} stroke="var(--ink)" strokeWidth={1.8} strokeDasharray="5 4" fill="none" />
            <path d={line({ m, b })} stroke="var(--mark-regression)" strokeWidth={2.8} fill="none" />
            <line x1={x(p.x)} x2={x(p.x)} y1={y(p.y)} y2={y(m * p.x + b)} stroke="var(--mark-neural)" strokeWidth={2} strokeDasharray="3 3" />
            {FIXED.map((q, i) => <circle key={i} cx={x(q.x).toFixed(1)} cy={y(q.y).toFixed(1)} r={4.2} fill="var(--ink)" fillOpacity={0.6} />)}
            <circle cx={x(p.x).toFixed(1)} cy={y(p.y).toFixed(1)} r={8} fill="var(--mark-neural)" stroke="var(--canvas)" strokeWidth={2} />
            <circle cx={x(p.x)} cy={y(p.y)} r={24} fill="transparent" style={{ cursor: "grab", touchAction: "none" }} tabIndex={0} role="slider" aria-label="The point you can drag" aria-valuenow={Math.round(p.x * 10) / 10} aria-valuetext={`x ${p.x.toFixed(1)}, y ${p.y.toFixed(1)}`}
              onPointerDown={(e) => { held.current = true; e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={(e) => { if (held.current) to(e); }} onPointerUp={() => { held.current = false; }} onPointerCancel={() => { held.current = false; }} onKeyDown={key} />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="leverage" value={h.toFixed(2)} note="how far out in x" />
        <Tile label="gap to the line" value={Math.abs(gap).toFixed(1)} note="the residual" />
        <Tile label="Cook&rsquo;s distance" value={cook.toFixed(2)} note="how much it moves the fit" color={cook > 1 ? "var(--t-bad)" : undefined} />
        <Tile label="slope" value={m.toFixed(2)} note={`${WITHOUT.m.toFixed(2)} without it`} color="var(--t-regression)" />
      </div>
    </LabBox>
  );
}
