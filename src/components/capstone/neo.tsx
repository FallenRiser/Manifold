"use client";

import { useEffect, useRef, useState } from "react";

// Shared pieces of the asteroid capstone's labs: the rocks, the plot that keeps its lettering readable at
// any width, a slider, a number tile and the size-by-distance map. Orange is hazardous and indigo is
// harmless everywhere. A lab that happens on the night sky puts <Sky> around itself.

export const HAZ = "var(--mark-neural)", SAFE = "var(--mark-space)";
export const r2 = (n: number) => Math.round(n * 100) / 100;
export const num = (n: number) => n.toLocaleString("en-US");
export const pct = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`;
/** width in metres of an asteroid of absolute magnitude h, at NASA's usual 14% reflectivity */
export const metres = (h: number) => { const m = (1329 / Math.sqrt(0.14)) * 10 ** (-h / 5) * 1000; return m >= 100 ? Math.round(m / 10) * 10 : Math.round(m); };
/** NASA's distance limit, 0.05 AU, in million km */
export const LIMIT = 7.48;

/** The always-dark ground. `dark` switches every ink inside it to its night step. */
export function Sky({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div className="dark on-sky" style={{ padding: "18px 18px 20px", ...style }}>{children}</div>;
}

const shapes = new Map<number, string>();
/** a lumpy outline of radius 1, always the same for the same seed */
function outline(seed: number) {
  const had = shapes.get(seed);
  if (had) return had;
  let a = (seed * 2654435761) | 0;
  const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const n = 10, squash = 0.72 + rnd() * 0.25, p = Array.from({ length: n }, (_, i) => { const w = ((i + rnd() * 0.5) / n) * 2 * Math.PI, r = 0.8 + rnd() * 0.25; return [Math.cos(w) * r, Math.sin(w) * r * squash]; });
  const mid = (i: number) => { const q = p[i % n], s = p[(i + 1) % n]; return `${r2((q[0] + s[0]) / 2)} ${r2((q[1] + s[1]) / 2)}`; };
  const d = `M${mid(0)}` + p.map((_, i) => `Q${r2(p[(i + 1) % n][0])} ${r2(p[(i + 1) % n][1])} ${mid(i + 1)}`).join("") + "Z";
  shapes.set(seed, d);
  return d;
}

/** One asteroid, drawn inside an svg. */
export function Rock({ x, y, r, seed, fill, ring }: { x: number; y: number; r: number; seed: number; fill: string; ring?: string }) {
  return (
    <g transform={`translate(${r2(x)} ${r2(y)})`}>
      {ring && <circle r={r2(r + 6)} fill="none" stroke={ring} strokeWidth={2.5} />}
      <g transform={`scale(${r2(r)}) rotate(${(seed * 47) % 360})`}>
        <path d={outline(seed)} fill={fill} />
        <circle cx={-0.3} cy={-0.18} r={0.17} fill="#000" opacity={0.2} />
        <circle cx={0.32} cy={0.16} r={0.12} fill="#000" opacity={0.2} />
        <circle cx={0.02} cy={0.36} r={0.08} fill="#000" opacity={0.2} />
      </g>
    </g>
  );
}

/** An svg as wide as its place, drawn one unit to a pixel, so lettering keeps its size on a phone. */
export function Plot({ h, label, children, style }: { h: number; label: string; children: (w: number) => React.ReactNode; style?: React.CSSProperties }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(620);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const see = () => { if (el.clientWidth) setW(el.clientWidth); };
    see();
    const o = new ResizeObserver(see);
    o.observe(el);
    return () => o.disconnect();
  }, []);
  return (
    <div ref={box} style={{ width: "100%", minWidth: 0, ...style }}>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} role="img" aria-label={label} style={{ display: "block", overflow: "visible" }}>{children(w)}</svg>
    </div>
  );
}

export function Slider({ label, show, value, min, max, step, onChange, disabled }: { label: string; show: React.ReactNode; value: number; min: number; max: number; step: number; onChange: (v: number) => void; disabled?: boolean }) {
  return (
    <label style={{ display: "block", flex: "1 1 220px", minWidth: 0, fontSize: 14, color: "var(--muted)", lineHeight: 1.45 }}>
      <span style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 3 }}>
        <span>{label}</span>
        <b style={{ color: "var(--ink)", fontVariantNumeric: "tabular-nums", textAlign: "right", whiteSpace: "nowrap" }}>{show}</b>
      </span>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(+e.target.value)} style={{ width: "100%", display: "block", height: 26, accentColor: "var(--mark-space)" }} />
    </label>
  );
}

export function Tile({ label, value, note, color }: { label: React.ReactNode; value: React.ReactNode; note?: React.ReactNode; color?: string }) {
  return (
    <div style={{ flex: "1 1 128px", minWidth: 0, background: "var(--surface-2)", borderRadius: 12, padding: "10px 13px" }}>
      <div style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.35 }}>{label}</div>
      <div className="font-display" style={{ fontSize: 25, lineHeight: 1.25, color: color ?? "var(--ink)", fontVariantNumeric: "tabular-nums" }}>{value}</div>
      {note && <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.4 }}>{note}</div>}
    </div>
  );
}

export const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 10 };
/** the sentence under a lab that says what just happened */
export const say: React.CSSProperties = { fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 12, padding: "11px 14px", marginTop: 12, minHeight: 46 };

/** Choices side by side; `aria-pressed` carries the state. */
export function Choose<T extends string | number>({ options, value, onChange, label }: { options: readonly (readonly [T, string])[]; value: T | null; onChange: (v: T) => void; label: string }) {
  return (
    <div className="picks" role="group" aria-label={label} style={{ ["--ask" as string]: "var(--mark-space)" }}>
      {options.map(([k, t]) => <button key={k} className={`pick${value === k ? " on" : ""}`} aria-pressed={value === k} onClick={() => onChange(k)} style={value === k ? undefined : { background: "var(--surface-2)" }}>{t}</button>)}
    </div>
  );
}

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
export type Axes = { nx: number; ny: number; x1: number; y0: number; y1: number };
export const cellAt = (map: string, a: Axes, i: number, j: number) => DIGITS.indexOf(map[j * a.nx + i]) / 61;

/** A model's hazard score over distance (across) and size (big rocks on top). Equal neighbours become one bar. */
export function ScoreMap({ map, axes, w, h, pad = { l: 44, r: 6, t: 8, b: 36 }, xName, children }: {
  map: string; axes: Axes; w: number; h: number; pad?: { l: number; r: number; t: number; b: number }; xName: string;
  children?: (x: (d: number) => number, y: (m: number) => number) => React.ReactNode;
}) {
  const { nx, ny, x1, y0, y1 } = axes, pw = w - pad.l - pad.r, ph = h - pad.t - pad.b, bars: React.ReactNode[] = [];
  const x = (d: number) => r2(pad.l + (d / x1) * pw), y = (m: number) => r2(pad.t + ((m - y0) / (y1 - y0)) * ph);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; ) {
    let k = i + 1;
    while (k < nx && map[j * nx + k] === map[j * nx + i]) k++;
    const v = cellAt(map, axes, i, j);
    bars.push(<rect key={`${j}-${i}`} x={r2(pad.l + (i / nx) * pw)} y={r2(pad.t + (j / ny) * ph)} width={r2(((k - i) / nx) * pw + 0.6)} height={r2(ph / ny + 0.6)} fill={`color-mix(in oklab, ${HAZ} ${Math.round(v * 100)}%, var(--field-space))`} />);
    i = k;
  }
  const xs = x1 > 50 ? [0, 25, 50, 75] : [0, 10, 20, 30, 40], ys = [18, 20, 22, 24];
  return (
    <>
      <g data-still="" shapeRendering="crispEdges">{bars}</g>
      {xs.map((d) => <text key={d} x={x(d)} y={h - pad.b + 16} textAnchor={d === x1 ? "end" : "middle"} fontSize={12} fill="var(--muted)">{d}</text>)}
      {ys.map((m) => <text key={m} x={pad.l - 6} y={y(m) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">{metres(m) >= 1000 ? `${(metres(m) / 1000).toFixed(1)} km` : `${metres(m)} m`}</text>)}
      <text x={pad.l + pw / 2} y={h - 3} textAnchor="middle" fontSize={12.5} fill="var(--muted)">{xName}</text>
      {children?.(x, y)}
    </>
  );
}
