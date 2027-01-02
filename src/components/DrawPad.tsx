"use client";

import { useRef, useState } from "react";
import type { Stroke } from "@/lib/desk";

// A place to write a digit with the mouse, a pen or a finger. Strokes are kept as points from 0 to 1, so they can be drawn again in any
// size and with any pen.

export function DrawPad({ strokes, onChange, pen = 9, label, hint = "write here" }: { strokes: Stroke[]; onChange: (s: Stroke[]) => void; pen?: number; label: string; hint?: string }) {
  const box = useRef<SVGSVGElement>(null), now = useRef<Stroke | null>(null);
  const [live, setLive] = useState<Stroke | null>(null);
  const at = (e: React.PointerEvent): [number, number] => { const r = box.current!.getBoundingClientRect(), f = (v: number) => Math.max(0.02, Math.min(0.98, v)); return [f((e.clientX - r.left) / r.width), f((e.clientY - r.top) / r.height)]; };
  const down = (e: React.PointerEvent) => { box.current?.setPointerCapture(e.pointerId); now.current = [at(e)]; setLive(now.current); };
  const move = (e: React.PointerEvent) => { if (!now.current) return; const p = at(e), q = now.current[now.current.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.012) return; now.current = [...now.current, p]; setLive(now.current); };
  const up = () => { if (now.current) onChange([...strokes, now.current.length > 1 ? now.current : [now.current[0], [now.current[0][0] + 0.004, now.current[0][1]]]]); now.current = null; setLive(null); };
  const d = (s: Stroke) => s.map(([x, y], i) => `${i ? "L" : "M"}${(x * 160).toFixed(1)} ${(y * 160).toFixed(1)}`).join("");
  const all = live ? [...strokes, live] : strokes;
  return (
    <svg ref={box} viewBox="0 0 160 160" role="img" aria-label={label} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ width: "100%", display: "block", background: "var(--po-paper, #f8f0dd)", borderRadius: 12, touchAction: "none", cursor: "crosshair", boxShadow: "inset 0 0 0 1.5px color-mix(in srgb, var(--po-ink, #27304a) 30%, transparent)" }}>
      {!all.length && <text x={80} y={84} fontSize={11} textAnchor="middle" fill="var(--po-soft, #5c5a55)">{hint}</text>}
      {all.map((s, i) => <path key={i} d={d(s)} fill="none" stroke="var(--po-ink, #27304a)" strokeWidth={pen} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}
