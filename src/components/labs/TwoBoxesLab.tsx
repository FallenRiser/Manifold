"use client";

import { useRef, useState } from "react";
import { LabBox, Tile, row, say, r2, pct } from "@/components/labKit";
import { area, common, iou, type Box } from "@/lib/boxes";

// Two boxes on squared paper. Drag one of them, or pull its corner, and watch the common area and the score.

const W = 20, H = 13, TRUE: Box = [6, 3, 14, 10];
const PRESETS: [string, Box][] = [["exactly right", [6, 3, 14, 10]], ["shifted by one", [7, 4, 15, 11]], ["half as large", [8, 5, 12, 9]], ["much too large", [1, 0, 19, 13]], ["next to it", [15, 3, 20, 10]]];
export const verdict = (v: number) => (v >= 0.9 ? "practically perfect" : v >= 0.75 ? "good" : v >= 0.5 ? "counts as found, by the usual rule" : v > 0 ? "doesn’t count" : "nothing in common");

export function TwoBoxesLab() {
  const [b, setB] = useState<Box>([8, 4, 17, 11]);
  const svg = useRef<SVGSVGElement>(null), held = useRef<{ how: "move" | "size"; x: number; y: number; b: Box } | null>(null);
  const at = (e: React.PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v)), half = (v: number) => Math.round(v * 2) / 2;
  const grab = (how: "move" | "size") => (e: React.PointerEvent) => { e.stopPropagation(); svg.current?.setPointerCapture(e.pointerId); const [x, y] = at(e); held.current = { how, x, y, b }; };
  const move = (e: React.PointerEvent) => { const h = held.current; if (!h) return; const [x, y] = at(e), dx = x - h.x, dy = y - h.y, w = h.b[2] - h.b[0], t = h.b[3] - h.b[1]; if (h.how === "move") { const l = clamp(half(h.b[0] + dx), 0, W - w), u = clamp(half(h.b[1] + dy), 0, H - t); setB([l, u, l + w, u + t]); } else setB([h.b[0], h.b[1], clamp(half(h.b[2] + dx), h.b[0] + 1, W), clamp(half(h.b[3] + dy), h.b[1] + 1, H)]); };
  const key = (e: React.KeyboardEvent) => { const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[e.key]; if (!d) return; e.preventDefault(); if (e.shiftKey) setB([b[0], b[1], clamp(b[2] + d[0], b[0] + 1, W), clamp(b[3] + d[1], b[1] + 1, H)]); else { const w = b[2] - b[0], t = b[3] - b[1], l = clamp(b[0] + d[0], 0, W - w), u = clamp(b[1] + d[1], 0, H - t); setB([l, u, l + w, u + t]); } };
  const i = common(TRUE, b), u = area(TRUE) + area(b) - i, v = iou(TRUE, b);
  return (
    <LabBox accent="var(--c-clustering)">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="application" aria-label="A true box and a guessed box that you can drag. Arrow keys move it, with shift they change its size." tabIndex={0} onKeyDown={key} onPointerMove={move} onPointerUp={() => { held.current = null; }} style={{ width: "100%", display: "block", background: "var(--canvas)", borderRadius: 12, touchAction: "none" }}>
        {Array.from({ length: W - 1 }, (_, k) => <line key={`v${k}`} x1={k + 1} x2={k + 1} y1={0} y2={H} stroke="var(--border)" strokeWidth={0.03} />)}
        {Array.from({ length: H - 1 }, (_, k) => <line key={`h${k}`} y1={k + 1} y2={k + 1} x1={0} x2={W} stroke="var(--border)" strokeWidth={0.03} />)}
        <rect x={TRUE[0]} y={TRUE[1]} width={TRUE[2] - TRUE[0]} height={TRUE[3] - TRUE[1]} fill="var(--good)" fillOpacity={0.16} stroke="var(--good)" strokeWidth={0.14} />
        {i > 0 && <rect x={Math.max(TRUE[0], b[0])} y={Math.max(TRUE[1], b[1])} width={Math.min(TRUE[2], b[2]) - Math.max(TRUE[0], b[0])} height={Math.min(TRUE[3], b[3]) - Math.max(TRUE[1], b[1])} fill="var(--lab)" fillOpacity={0.55} />}
        <rect x={b[0]} y={b[1]} width={b[2] - b[0]} height={b[3] - b[1]} fill="var(--mark-neural)" fillOpacity={0.12} stroke="var(--mark-neural)" strokeWidth={0.14} strokeDasharray="0.4 0.22" onPointerDown={grab("move")} style={{ cursor: "grab" }} />
        <circle cx={b[2]} cy={b[3]} r={0.45} fill="var(--mark-neural)" stroke="var(--surface)" strokeWidth={0.1} onPointerDown={grab("size")} style={{ cursor: "nwse-resize" }} />
      </svg>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "7px 0 11px" }}>Green: the true box. Dashed: the guess. Drag it, or pull at its corner.</div>
      <div className="picks" role="group" aria-label="examples">{PRESETS.map(([n, p]) => <button key={n} className={`pick${p.join() === b.join() ? " on" : ""}`} onClick={() => setB(p)} style={{ ["--ask" as string]: "var(--lab)", ...(p.join() === b.join() ? {} : { background: "var(--surface-2)" }) }}>{n}</button>)}</div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="common" value={r2(i)} note="squares" /><Tile label="covered by at least one" value={r2(u)} note={`${r2(area(TRUE))} + ${r2(area(b))} − ${r2(i)}`} /><Tile label="IoU, common : covered" value={pct(v)} color={v >= 0.5 ? "var(--good)" : "var(--bad)"} /></div>
      <div role="status" style={say}>{verdict(v)[0].toUpperCase() + verdict(v).slice(1)}. {v === 1 ? "Only an exact match gets 100%." : v === 0 ? "The score is 0, whether the guess is right beside it or at the other end of the picture." : area(b) > 2 * area(TRUE) ? "The guess covers the whole thing, but it also covers a lot of empty space, and that counts against it." : common(TRUE, b) === area(b) ? "Everything in the guess is right, but most of the thing is missing." : "Small shifts cost more than you’d think, because they take away at the top and add at the bottom."}</div>
    </LabBox>
  );
}
