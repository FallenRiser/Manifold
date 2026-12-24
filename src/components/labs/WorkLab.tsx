"use client";

import { useState } from "react";
import { M } from "@/components/Math";

// T(n) = a T(n/b) + n^d, drawn as work per level. Each level has a times as many calls, each on n/b
// items, so its work is the level above times a / b^d. Growing bars: the leaves win. Shrinking: the top
// wins. Equal: every level pays, and there are log n of them.

const PRESETS = [
  { name: "merge sort", a: 2, b: 2, d: 1 },
  { name: "binary search", a: 1, b: 2, d: 0 },
  { name: "tree walk", a: 2, b: 2, d: 0 },
  { name: "three-way multiply", a: 3, b: 2, d: 1 },
  { name: "one half, scan", a: 1, b: 2, d: 1 },
];
const power = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2));
const tex = (p: number) => (p < 1e-9 ? "1" : Math.abs(p - 1) < 1e-9 ? "n" : `n^{${power(p)}}`);

export function WorkLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [{ a, b, d }, set] = useState(PRESETS[0]);
  const [levels, setLevels] = useState(5);
  const n = b ** levels;
  const rows = Array.from({ length: levels + 1 }, (_, i) => ({ calls: a ** i, size: n / b ** i, work: a ** i * (n / b ** i) ** d }));
  const most = Math.max(...rows.map((r) => r.work)), total = rows.reduce((s, r) => s + r.work, 0);
  const crit = Math.log(a) / Math.log(b), ratio = a / b ** d;
  const same = Math.abs(ratio - 1) < 1e-9;
  const verdict = same
    ? `Every level does the same work, so multiply one level by the number of levels.`
    : ratio > 1 ? "Each level does more than the one above. The bottom one decides." : "Each level does less than the one above. The top one decides.";
  const answer = same ? (d === 0 ? "\\log n" : `${tex(d)}\\log n`) : ratio > 1 ? tex(crit) : tex(d);
  const nice = (v: number) => (v >= 1000 ? v.toLocaleString("en-US", { maximumFractionDigits: 0 }) : String(Math.round(v * 10) / 10));

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {PRESETS.map((p) => {
          const on = p.a === a && p.b === b && p.d === d;
          return <button key={p.name} className={`pick${on ? " on" : ""}`} style={on ? undefined : { background: "var(--surface-2)" }} aria-pressed={on} onClick={() => set(p)}>{p.name}</button>;
        })}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: "8px 24px", marginBottom: 16 }}>
        <Slide label={`calls made: a = ${a}`} min={1} max={5} value={a} set={(v) => set({ name: "", a: v, b, d })} accent={accent} />
        <Slide label={`each on n / b: b = ${b}`} min={2} max={4} value={b} set={(v) => set({ name: "", a, b: v, d })} accent={accent} />
        <Slide label={`own work nᵈ: d = ${d}`} min={0} max={2} value={d} set={(v) => set({ name: "", a, b, d: v })} accent={accent} />
        <Slide label={`levels below the top: ${levels}`} min={2} max={6} value={levels} set={setLevels} accent={accent} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "6px 12px", alignItems: "center", fontSize: 13.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
        <span style={head}>calls × size</span><span style={head}>work on this level</span><span style={{ ...head, textAlign: "right" }}>&nbsp;</span>
        {rows.map((r, i) => (
          <span key={i} style={{ display: "contents" }}>
            <span style={{ whiteSpace: "nowrap" }}>{nice(r.calls)} × {nice(r.size)}</span>
            <span style={{ height: 20, borderRadius: 6, background: "var(--surface-2)", overflow: "hidden" }}><i style={{ display: "block", height: "100%", width: `${(r.work / most) * 100}%`, borderRadius: 6, background: accent }} /></span>
            <b style={{ textAlign: "right" }}>{nice(r.work)}</b>
          </span>
        ))}
      </div>
      <div style={{ marginTop: 16, fontSize: 17, color: "var(--ink)", overflowX: "auto", overflowY: "hidden" }}>
        <M>{`T(n) = ${a === 1 ? "" : a}T(n/${b}) + ${tex(d)} \\;\\Rightarrow\\; \\Theta(${answer})`}</M>
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 6, lineHeight: 1.55 }}>
        {verdict} For n = {nice(n)} the total is {nice(total)}.
      </div>
    </div>
  );
}

const head: React.CSSProperties = { fontSize: 12, color: "var(--muted)" };
function Slide({ label, min, max, value, set, accent }: { label: string; min: number; max: number; value: number; set: (v: number) => void; accent: string }) {
  return (
    <label style={{ fontSize: 13.5, color: "var(--muted)" }}>{label}
      <input type="range" min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: accent, marginTop: 3 }} />
    </label>
  );
}
