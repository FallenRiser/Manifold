"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";

// How a number is kept in 32 or 16 bits: one bit for the sign, some for the size, the rest for the digits.

export type Kind = "float32" | "bfloat16" | "float16";
export const FORM: Record<Kind, { size: number; digits: number }> = { float32: { size: 8, digits: 23 }, bfloat16: { size: 8, digits: 7 }, float16: { size: 5, digits: 10 } };
/** the nearest number that this format has */
export function keep(v: number, k: Kind) {
  const { size, digits } = FORM[k], bias = 2 ** (size - 1) - 1, a = Math.abs(v);
  if (a === 0) return 0;
  const e = Math.max(Math.floor(Math.log2(a)), 1 - bias), unit = 2 ** (e - digits), q = a / unit, f = Math.floor(q), n = q - f > 0.5 || (q - f === 0.5 && f % 2) ? f + 1 : f, out = n * unit;
  return Math.sign(v) * (out >= 2 ** (bias + 1) ? Infinity : out);
}
export const gap = (v: number, k: Kind) => { const { size, digits } = FORM[k]; return 2 ** (Math.max(Math.floor(Math.log2(Math.abs(v))), 2 - 2 ** (size - 1)) - digits); };
const sup = (n: number) => String(n).replace(/./g, (c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] ?? "⁻");
const show = (v: number) => { if (v === 0) return "0"; if (!isFinite(v)) return "∞"; const a = Math.abs(v); if (a >= 0.01 && a < 1e5) return String(+v.toPrecision(7)); const e = Math.floor(Math.log10(a)); return `${+(v / 10 ** e).toPrecision(4)} × 10${sup(e)}`; };
const VALUES = [["a weight", 0.123456], ["one plus a small step", 1.0004], ["a large score", 70000], ["a gradient", 3e-6], ["a tiny gradient", 2e-9]] as const;

export function HalfDigitsLab() {
  const [k, setK] = useState<Kind>("float16");
  const [i, setI] = useState("1");
  const [f, setF] = useState(0);
  const v = VALUES[+i][1], got = keep(v * 2 ** f, k) / 2 ** f, off = isFinite(got) ? Math.abs(got - v) / v : 1, { size, digits } = FORM[k];
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="format" value={k} options={[["float32", "float32"], ["bfloat16", "bfloat16"], ["float16", "float16"]] as const} onChange={setK} />
      <div role="img" aria-label={`1 bit for the sign, ${size} for the size, ${digits} for the digits`} style={{ display: "flex", gap: 2, margin: "14px 0 6px", height: 26 }}>
        {Array.from({ length: 32 }, (_, b) => { const kind = b === 0 ? "var(--mark-neural)" : b <= size ? "var(--mark-data)" : b <= size + digits ? "var(--mark-regression)" : null; return <span key={b} style={{ flex: 1, borderRadius: 3, background: kind ?? "transparent", border: kind ? 0 : "1px dashed var(--border-strong)", transition: "background var(--t-2) var(--glide)" }} />; })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 16px", fontSize: 13, color: "var(--muted)", marginBottom: 14 }}>{[["1 for the sign", "var(--mark-neural)"], [`${size} for how large`, "var(--mark-data)"], [`${digits} for the digits`, "var(--mark-regression)"]].map(([t, c]) => <span key={t}><span aria-hidden style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: c, marginRight: 5 }} />{t}</span>)}</div>
      <Choose label="number" value={i} options={VALUES.map(([n, x], j) => [String(j), `${n}, ${show(x)}`] as const)} onChange={setI} />
      <div style={{ marginTop: 12 }}><Slider label="multiply by this before storing, divide afterwards" show={f ? `2${sup(f)} = ${(2 ** f).toLocaleString("en-US")}` : "1, so not at all"} value={f} min={0} max={16} step={1} onChange={setF} /></div>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="you write" value={show(v)} />
        <Tile label="it keeps" value={isFinite(got) ? show(got) : "infinity"} color={off > 0.05 ? "var(--bad)" : "var(--good)"} />
        <Tile label="the next number it knows is further by" value={isFinite(got) ? show(gap(Math.max(v * 2 ** f, 1e-45), k) / 2 ** f) : "–"} />
      </div>
      <div role="status" style={say}>{!isFinite(got) ? "Too large. This format ends at 65,504, and what comes after is infinity. One such score, and the loss is nan." : got === 0 ? "Too small. It becomes 0, and a gradient of 0 teaches nothing. Try multiplying first." : off > 0.05 ? "It’s still there, but only roughly." : v === 1.0004 && got === 1 ? "The step has vanished. 1 plus a small step is still 1, so with steps like this the weight would never move." : "Close enough for training."}</div>
    </LabBox>
  );
}
