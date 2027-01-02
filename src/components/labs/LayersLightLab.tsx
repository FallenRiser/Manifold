"use client";

import { useRef, useState } from "react";
import { LabBox, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { Photo } from "@/components/pixDraw";
import { DIGITS, look, place, type Grid } from "@/lib/convo";

// Draw a digit on 8 by 8 pixels and see every map of a small trained network light up, live.

const blank = (): Grid => Array.from({ length: 8 }, () => new Array(8).fill(0));

export function LayersLightLab() {
  const [px, setPx] = useState<Grid>(() => DIGITS()[14].px);
  const held = useRef(false), box = useRef<HTMLDivElement>(null);
  const r = look("conv any", place(px, 6, 6)), best = r.chances.indexOf(Math.max(...r.chances)), empty = px.flat().every((v) => v === 0);
  const draw = (e: React.PointerEvent) => { const b = box.current!.getBoundingClientRect(), x = Math.floor(((e.clientX - b.left) / b.width) * 8), y = Math.floor(((e.clientY - b.top) / b.height) * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return; setPx((p) => p.map((q, i) => q.map((v, j) => (i === y && j === x ? 1 : Math.abs(i - y) + Math.abs(j - x) === 1 ? Math.max(v, 0.35) : v)))); };
  const strip = (maps: Grid[], name: string) => { const top = Math.max(1e-6, ...maps.map((m) => Math.max(...m.flat()))); return (
    <div style={{ marginTop: 14 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>{name}</div><div style={{ display: "grid", gridTemplateColumns: "repeat(8, minmax(0, 1fr))", gap: 5 }}>{maps.map((m, i) => <Photo key={i} grid={m} max={top} label={`map ${i + 1}`} style={{ borderRadius: 5 }} />)}</div></div>); };
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 190px", maxWidth: 240 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>draw here</div>
          <div ref={box} role="application" aria-label="a drawing field of 8 by 8 pixels" onPointerDown={(e) => { held.current = true; e.currentTarget.setPointerCapture(e.pointerId); draw(e); }} onPointerMove={(e) => held.current && draw(e)} onPointerUp={() => { held.current = false; }} style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 2, touchAction: "none", cursor: "crosshair", background: "var(--border-strong)", padding: 2, borderRadius: 10 }}>{px.flat().map((v, i) => <span key={i} style={{ aspectRatio: "1", borderRadius: 3, background: `rgb(${Math.round(v * 255)} ${Math.round(v * 255)} ${Math.round(v * 255)})` }} />)}</div>
          <div className="picks" style={{ marginTop: 10 }}><button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setPx(blank())}>empty</button>{[0, 6, 8, 14].map((i) => <button key={i} className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setPx(DIGITS()[i].px)}>a {DIGITS()[i].y}</button>)}</div>
        </div>
        <div style={{ flex: "2 1 250px", minWidth: 0 }}><div style={{ fontSize: 13, color: "var(--muted)" }}>what it thinks</div><Bars top={1} wide={20} show={(v) => pct(v)} rows={r.chances.map((v, i) => ({ name: String(i), value: v, dim: i !== best }))} /></div>
      </div>
      {strip(r.first, "layer 1: eight maps of 20 by 20, one for each window")}
      {strip(r.small, "after pooling: 10 by 10")}
      {strip(r.second, "layer 2: sixteen maps, made from all eight below")}
      <div role="status" style={say}>{empty ? "An empty field. Draw something, large and in the middle, about as thick as a finger." : <>It reads a <b>{best}</b>, {pct(r.chances[best])} sure.</>}</div>
    </LabBox>
  );
}
