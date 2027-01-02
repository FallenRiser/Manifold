"use client";

import { useEffect, useRef, useState } from "react";

// The parts most labs are made of: a plot that keeps its lettering readable at any width, a slider, a
// number tile, a row of choices and the sentence that says what just happened. A lab sets its colour with
// <LabBox accent="var(--c-...)">.

export const r2 = (n: number) => Math.round(n * 100) / 100;
export const num = (n: number) => n.toLocaleString("en-US");
export const pct = (v: number, d = 0) => `${(v * 100).toFixed(d)}%`;
/** a number with a real minus sign */
export const signed = (v: number, d = 2, plus = false) => { const t = Math.abs(v).toFixed(d); return (+t === 0 ? "" : v < 0 ? "\u2212" : plus ? "+" : "") + t; };

/** the card a lab sits in; inside a LabFrame its own outline goes away */
export function LabBox({ accent = "var(--c-regression)", children }: { accent?: string; children: React.ReactNode }) {
  return <div style={{ ["--lab" as string]: accent, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: "18px 18px 20px", margin: "1.9rem 0" }}>{children}</div>;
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
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} disabled={disabled} onChange={(e) => onChange(+e.target.value)} style={{ width: "100%", display: "block", height: 26, accentColor: "var(--lab, var(--mark-space))" }} />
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
    <div className="picks" role="group" aria-label={label} style={{ ["--ask" as string]: "var(--lab, var(--mark-space))" }}>
      {options.map(([k, t]) => <button key={k} className={`pick${value === k ? " on" : ""}`} aria-pressed={value === k} onClick={() => onChange(k)} style={value === k ? undefined : { background: "var(--surface-2)" }}>{t}</button>)}
    </div>
  );
}

const plainNum = (v: number) => String(v).replace("-", "\u2212");
/** The ground of a plot, with numbers along the two edges. */
export function Axes({ x, y, box, xs = [], ys = [], xName, yName, fx = plainNum, fy = plainNum }: {
  x: (v: number) => number; y: (v: number) => number; box: { l: number; r: number; t: number; b: number };
  xs?: number[]; ys?: number[]; xName?: string; yName?: string; fx?: (v: number) => string; fy?: (v: number) => string;
}) {
  return (
    <g>
      <rect x={box.l} y={box.t} width={r2(box.r - box.l)} height={r2(box.b - box.t)} rx={8} fill="var(--canvas)" stroke="var(--border-strong)" />
      {ys.map((v) => <g key={v}><line x1={box.l} x2={box.r} y1={r2(y(v))} y2={r2(y(v))} stroke="var(--border)" /><text x={box.l - 7} y={r2(y(v) + 4)} textAnchor="end" fontSize={12} fill="var(--muted)">{fy(v)}</text></g>)}
      {xs.map((v) => <text key={v} x={r2(x(v))} y={box.b + 16} textAnchor="middle" fontSize={12} fill="var(--muted)">{fx(v)}</text>)}
      {xName && <text x={r2((box.l + box.r) / 2)} y={box.b + 33} textAnchor="middle" fontSize={12.5} fill="var(--muted)">{xName}</text>}
      {yName && <text x={box.l} y={box.t - 7} fontSize={12.5} fill="var(--muted)">{yName}</text>}
    </g>
  );
}

export const pathOf = (pts: readonly (readonly [number, number])[]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)} ${b.toFixed(1)}`).join("");

/** The key to a plot: a short line in each colour with its name. */
export function Keys({ items }: { items: readonly { ink: string; name: React.ReactNode; dash?: boolean; dot?: boolean }[] }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "3px 16px", fontSize: 13, color: "var(--muted)", margin: "0 0 10px" }}>
      {items.map((k, i) => (
        <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <svg width={k.dot ? 10 : 20} height={10} aria-hidden="true">
            {k.dot ? <circle cx={5} cy={5} r={4} fill={k.ink} /> : <line x1={1} x2={19} y1={5} y2={5} stroke={k.ink} strokeWidth={2.6} strokeDasharray={k.dash ? "4 3" : undefined} />}
          </svg>
          {k.name}
        </span>
      ))}
    </div>
  );
}

/** two plots side by side, one above the other on a phone */
export const pair: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 270px), 1fr))", gap: 16 };
/** a button that does something, as opposed to one that chooses */
export const doIt: React.CSSProperties = { background: "var(--cta)", color: "var(--cta-text)", border: 0, borderRadius: 10, padding: "9px 16px", fontSize: 14, fontWeight: 550, cursor: "pointer" };
