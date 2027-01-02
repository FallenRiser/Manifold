"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { Photo } from "@/components/pixDraw";
import { DIGITS, look, place, plain, weightsOf } from "@/lib/convo";

// One digit on a canvas of 20 by 20. The reader moves it, and two trained networks answer live: a plain one and a
// convolutional one (scripts/conv_cases.py, part "live").

export const answer = (kind: "plain" | "conv", where: "middle" | "any", k: number, top: number, left: number) => { const p = place(DIGITS()[k].px, top, left); return (kind === "plain" ? plain(`plain ${where}`, p) : look(`conv ${where}`, p)).chances; };

export function MoveDigitLab({ start = "middle" }: { start?: "middle" | "any" }) {
  const [k, setK] = useState(4);
  const [top, setTop] = useState(6);
  const [left, setLeft] = useState(6);
  const [where, setWhere] = useState<"middle" | "any">(start);
  const d = DIGITS(), nets = (["plain", "conv"] as const).map((n) => { const c = answer(n, where, k, top, left), best = c.indexOf(Math.max(...c)); return { n, c, best, ok: best === d[k].y }; });
  return (
    <LabBox accent="var(--c-clustering)">
      <div className="picks" role="group" aria-label="digit">{d.map((q, i) => (i % 2 ? null : <button key={i} className={`pick${k >> 1 === i >> 1 ? " on" : ""}`} aria-pressed={k >> 1 === i >> 1} onClick={() => setK(k === i ? i + 1 : i)} style={k >> 1 === i >> 1 ? { ["--ask" as string]: "var(--lab)" } : { background: "var(--surface-2)" }}>{q.y}</button>))}</div>
      <div style={{ marginTop: 10 }}><Choose label="how the two were trained" value={where} options={[["middle", "trained with digits in the middle"], ["any", "trained with digits anywhere"]] as const} onChange={setWhere} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 22px", margin: "16px 0", alignItems: "center" }}>
        <div style={{ flex: "1 1 190px", maxWidth: 260 }}><Photo grid={place(d[k].px, top, left)} max={1} label={`the digit ${d[k].y} at row ${top}, column ${left}`} /></div>
        <div style={{ flex: "2 1 240px", minWidth: 0 }}>
          {nets.map(({ n, c, best, ok }) => (
            <div key={n} style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14 }}><span style={{ color: "var(--muted)" }}>{n === "plain" ? "plain network" : "convolutional network"} ({weightsOf(`${n} ${where}`).toLocaleString("en-US")} weights)</span><b style={{ color: ok ? "var(--good)" : "var(--bad)" }}>says {best}</b></div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 4, alignItems: "end", height: 54, borderBottom: "2px solid var(--border-strong)" }}>{c.map((v, i) => <span key={i} title={`${i}: ${pct(v)}`} style={{ height: `${Math.max(2, v * 100)}%`, borderRadius: "3px 3px 0 0", background: i === d[k].y ? "var(--lab)" : "var(--mark-neural)", opacity: i === best ? 1 : 0.5, transition: "height var(--t-2) var(--glide)" }} />)}</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 4, fontSize: 12, textAlign: "center", color: "var(--muted)" }}>{c.map((_, i) => <span key={i}>{i}</span>)}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="up and down" show={top - 6 === 0 ? "middle" : `${Math.abs(top - 6)} ${top < 6 ? "up" : "down"}`} value={top} min={0} max={12} step={1} onChange={setTop} /><Slider label="left and right" show={left - 6 === 0 ? "middle" : `${Math.abs(left - 6)} ${left < 6 ? "left" : "right"}`} value={left} min={0} max={12} step={1} onChange={setLeft} /></div>
      <div role="status" style={say}>It&rsquo;s a {d[k].y}. {nets[0].ok && nets[1].ok ? "Both see it." : nets[1].ok ? "Only the convolutional network sees it." : nets[0].ok ? "Only the plain network sees it." : "Neither of them sees it."}</div>
    </LabBox>
  );
}
