"use client";

import { useMemo, useRef, useState } from "react";
import { LabBox, Choose, Tile, row, say, r2 } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { codeMap, digitInk, grid, through } from "@/lib/gen";

// Every digit has become two numbers, so it's a point on a map. Take any point, also one where no digit lies, and let the
// decoder draw it. Two networks: one that only squeezes and rebuilds, and a variational one.

export type Kind = "squeezed only" | "with a bell curve";
export function frame(kind: Kind) { const z = codeMap(kind).z, q = (k: number, p: number) => { const s = z.map((v) => v[k]).sort((a, b) => a - b); return s[Math.floor(p * (s.length - 1))]; }; const m = 0.12; const f = [0, 1].map((k) => { const a = q(k, 0.005), b = q(k, 0.995), d = b - a; return [a - m * d, b + m * d]; }); return f as [[number, number], [number, number]]; }
/** how far the nearest digit lies, as a share of the width of the map */
export function near(kind: Kind, p: number[]) { const [[a, b], [c, d]] = frame(kind); let best = 9, y = -1; codeMap(kind).z.forEach((z, i) => { const t = Math.hypot((z[0] - p[0]) / (b - a), (z[1] - p[1]) / (d - c)); if (t < best) { best = t; y = codeMap(kind).y[i]; } }); return { far: best, y }; }

export function CodeMapLab({ both = false, first = "squeezed only" }: { both?: boolean; first?: Kind }) {
  const [kind, setKind] = useState<Kind>(first);
  const N = codeMap(kind), [[a, b], [c, d]] = useMemo(() => frame(kind), [kind]);
  const [p, setP] = useState<[number, number] | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const at = p ?? [N.z[3][0], N.z[3][1]], pic = grid(through(N.dec, at)), n = near(kind, at);
  const move = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); setP([a + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (b - a), d - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) * (d - c)]); };
  const key = (e: React.KeyboardEvent) => { const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (s) { e.preventDefault(); setP([at[0] + s[0] * (b - a) * 0.02, at[1] + s[1] * (d - c) * 0.02]); } };
  return (
    <LabBox accent="var(--c-dimred)">
      {both && <Choose label="network" value={kind} options={[["squeezed only", "only squeeze and rebuild"], ["with a bell curve", "variational"]] as const} onChange={(k) => { setKind(k); setP(null); }} />}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, marginTop: both ? 14 : 0, alignItems: "flex-start" }}>
        <div style={{ flex: "2 1 290px", minWidth: 0 }}>
          <div ref={box} role="slider" tabIndex={0} aria-label="point on the map" aria-valuetext={`${at[0].toFixed(1)}, ${at[1].toFixed(1)}`} aria-valuenow={r2(at[0])} onKeyDown={key} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => e.buttons && move(e)} style={{ position: "relative", aspectRatio: "1.15", background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 13, overflow: "hidden", cursor: "crosshair", touchAction: "none" }}>
            <svg viewBox="0 0 115 100" width="100%" height="100%" aria-hidden style={{ display: "block" }}>{N.z.map((z, i) => <text key={i} x={r2(((z[0] - a) / (b - a)) * 115)} y={r2(((d - z[1]) / (d - c)) * 100 + 1.4)} fontSize={3.9} fontWeight={700} textAnchor="middle" fill={digitInk(N.y[i])} opacity={0.85}>{N.y[i]}</text>)}</svg>
            <span aria-hidden style={{ position: "absolute", left: `${r2(((at[0] - a) / (b - a)) * 100)}%`, top: `${r2(((d - at[1]) / (d - c)) * 100)}%`, width: 26, height: 26, margin: "-13px 0 0 -13px", borderRadius: 13, border: "3px solid var(--ink)", boxShadow: "0 0 0 2px var(--canvas)", pointerEvents: "none" }} />
          </div>
          <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6 }}>Drag across the map. Each number is one digit, where the encoder put it.</div>
        </div>
        <div style={{ flex: "1 1 150px", maxWidth: 210, margin: "0 auto" }}><Photo grid={pic} max={1} label="what the decoder draws at this point" /><div style={{ fontSize: 13, color: "var(--muted)", marginTop: 6, textAlign: "center" }}>drawn from ({at[0].toFixed(1)}, {at[1].toFixed(1)})</div></div>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label="the two numbers" value={`${at[0].toFixed(1)}, ${at[1].toFixed(1)}`} /><Tile label="nearest digit on the map" value={n.y} note={n.far < 0.03 ? "right here" : n.far < 0.08 ? "a little way off" : "far away"} color={n.far < 0.08 ? undefined : "var(--bad)"} /></div>
      <div role="status" style={say}>{n.far > 0.08 ? "No digit ever came to this place. The decoder was never told what to draw here." : n.far < 0.03 ? `In the land of the ${n.y}s. Move a little: does it stay one?` : "Between the lands. What does it draw on the border?"}</div>
    </LabBox>
  );
}
