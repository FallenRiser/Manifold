"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { grid, NETS, through, type Net } from "@/lib/gen";

// Sixteen random numbers go into the trained forger, a digit comes out. Walk from one set of numbers to another. Live.

export const noise = (seed: number) => { const r = mulberry32(seed * 977 + 3); return Array.from({ length: 16 }, () => bell(r)); };
export const make = (z: number[]) => through(NETS.digits as Net, z);

export function NoiseWalkLab() {
  const [a, setA] = useState(1);
  const [b, setB] = useState(2);
  const [t, setT] = useState(0);
  const A = noise(a), B = noise(b), at = (q: number) => A.map((v, i) => (1 - q) * v + q * B[i]), z = at(t);
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
        <div style={{ width: 160, flex: "none" }}><Photo grid={grid(make(z))} max={1} label="what the forger draws from these numbers" /></div>
        <div style={{ flex: "1 1 260px" }}>
          <div aria-hidden style={{ display: "flex", alignItems: "center", gap: 3, height: 76, marginBottom: 6 }}>{z.map((v, i) => <span key={i} style={{ flex: 1, height: `${Math.max(4, Math.min(100, Math.abs(v) * 36)).toFixed(0)}%`, borderRadius: 4, background: v >= 0 ? "var(--lab)" : "var(--mark-neural)", transition: "height var(--t-1) linear" }} />)}</div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 8 }}>the sixteen numbers, violet: plus, orange: minus</div>
          <Slider label="from A to B" show={t === 0 ? "A" : t === 1 ? "B" : `${Math.round(t * 100)}%`} value={t} min={0} max={1} step={0.02} onChange={setT} />
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 5, margin: "15px 0 12px" }}>{Array.from({ length: 9 }, (_, i) => <button key={i} onClick={() => setT(i / 8)} aria-label={`${Math.round((i / 8) * 100)}% of the way`} style={{ border: Math.abs(t - i / 8) < 0.063 ? "2.5px solid var(--lab)" : "2.5px solid transparent", borderRadius: 9, padding: 1, background: "none", cursor: "pointer" }}><Photo grid={grid(make(at(i / 8)))} max={1} label="" style={{ borderRadius: 6 }} /></button>)}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginBottom: 12 }}><button className="pick" onClick={() => setA(a + 2)} style={{ background: "var(--surface-2)" }}>other numbers for A</button><button className="pick" onClick={() => setB(b + 2)} style={{ background: "var(--surface-2)" }}>other numbers for B</button></div>
      <div style={row}><Tile label="numbers going in" value="16" /><Tile label="pixels coming out" value="64" /></div>
      <div role="status" style={say}>{t === 0 || t === 1 ? "Nobody ever wrote this digit. Walk over to the other one." : "Halfway, the picture changes smoothly or tips over quickly. If it had only learned digits by heart, it would jump."}</div>
    </LabBox>
  );
}
