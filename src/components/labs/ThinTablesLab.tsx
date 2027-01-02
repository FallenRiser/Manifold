"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, num, pct } from "@/components/labKit";

// A large table stays as it is, and two thin ones are added: W + B·A. How many numbers have to learn?

export const count = (d: number, r: number) => ({ full: d * d, thin: 2 * d * r });

export function ThinTablesLab() {
  const [ld, setD] = useState(10);
  const [lr, setR] = useState(3);
  const d = 2 ** ld, r = 2 ** lr, c = count(d, r), side = 168, thick = Math.max(3, (r / d) * side * 1);
  const box = (w: number, h: number, ink: string, t: string) => <div style={{ textAlign: "center" }}><div style={{ width: w, height: h, background: ink, borderRadius: Math.min(8, w / 3, h / 3), transition: "width var(--t-2) var(--glide), height var(--t-2) var(--glide)", margin: "0 auto" }} /><div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 6, whiteSpace: "nowrap" }}>{t}</div></div>;
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="size of the table, d" show={`${num(d)} by ${num(d)}`} value={ld} min={6} max={12} step={1} onChange={setD} /><Slider label="how thin, r" show={r} value={lr} min={0} max={6} step={1} onChange={setR} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 18px", alignItems: "center", justifyContent: "center", margin: "20px 0 16px", minHeight: 200 }}>
        {box(side, side, "color-mix(in srgb, var(--muted) 32%, var(--surface))", "W, stays as it is")}
        <span style={{ fontSize: 26 }}>+</span>
        {box(thick, side, "var(--lab)", `B, ${num(d)} by ${r}`)}
        <span style={{ fontSize: 26 }}>·</span>
        {box(side, thick, "var(--mark-neural)", `A, ${r} by ${num(d)}`)}
      </div>
      <div style={row}><Tile label="numbers in W" value={num(c.full)} /><Tile label="numbers that learn" value={num(c.thin)} color="var(--lab)" /><Tile label="that’s a share of" value={pct(c.thin / c.full, c.thin / c.full < 0.1 ? 1 : 0)} color={c.thin >= c.full ? "var(--bad)" : "var(--good)"} /></div>
      <div role="status" style={say}>{c.thin >= c.full ? "Now the two thin tables have more numbers than the large one. Then you may as well train W itself." : r === 1 ? "One column times one row. All rows of what’s added are multiples of the same row." : "What’s added has the full size, but it can only change W in r directions. That’s called rank r."}</div>
    </LabBox>
  );
}
