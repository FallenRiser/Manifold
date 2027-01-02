"use client";

import { useRef, useState } from "react";
import { LabBox, Slider, Tile, row, say, r2, pct, signed } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { attend } from "@/lib/attend";

// Four words offer a key, an arrow in the plane. The reader drags the query. Scores are dot products, weights their
// softmax, and the result is the weighted mean of the four prices.

export const KEYS: [string, [number, number], number][] = [["coffee", [2.2, 1.2], 3], ["tea", [1.4, 2.1], 2], ["cake", [-2.1, 1.3], 4], ["soup", [-0.8, -2.2], 6]];
const INK = ["var(--mark-regression)", "var(--mark-data)", "var(--mark-trees)", "var(--mark-neural)"];
export const answer = (q: number[], sharp: number) => attend(q, KEYS.map((k) => k[1]), KEYS.map((k) => [k[2]]), 1 / sharp);

export function ArrowScoresLab() {
  const [q, setQ] = useState([1.6, 1.8]);
  const [sharp, setSharp] = useState(1);
  const svg = useRef<SVGSVGElement>(null), held = useRef(false);
  const S = 320, c = S / 2, u = 48, x = (v: number) => r2(c + v * u), y = (v: number) => r2(c - v * u), a = answer(q, sharp), top = a.w.indexOf(Math.max(...a.w));
  const move = (e: React.PointerEvent) => { const b = svg.current!.getBoundingClientRect(), k = S / b.width; const lim = (v: number) => Math.max(-3.1, Math.min(3.1, v)); setQ([lim(((e.clientX - b.left) * k - c) / u), lim((c - (e.clientY - b.top) * k) / u)].map((v) => Math.round(v * 20) / 20)); };
  // the word "query" goes where no other word is: above, below, left or right of the tip
  const spot = [[0, -16], [0, 27], [-36, 5], [36, 5]].map(([a, b]) => [Math.max(22, Math.min(S - 22, x(q[0]) + a)), Math.max(13, Math.min(S - 5, y(q[1]) + b))]).map((p) => ({ p, free: Math.min(...KEYS.map(([, k]) => Math.hypot((x(k[0] * 1.14) - p[0]) / 1.8, y(k[1] * 1.14) + 4 - p[1]))) })).reduce((b, s) => (s.free > Math.min(b.free, 26) + 0.01 ? s : b)).p;
  const arrow = (v: number[], ink: string, w: number) => { const l = Math.hypot(v[0], v[1]) || 1, t = [v[0] / l, v[1] / l], X = x(v[0]), Y = y(v[1]), p = (s: number, o: number) => `${r2(X - t[0] * s - t[1] * o)} ${r2(Y + t[1] * s - t[0] * o)}`; return <><line x1={c} y1={c} x2={X} y2={Y} stroke={ink} strokeWidth={w} strokeLinecap="round" /><path d={`M${X} ${Y} L${p(11, 5)} L${p(11, -5)} Z`} fill={ink} /></>; };
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center" }}>
        <svg ref={svg} viewBox={`0 0 ${S} ${S}`} role="application" aria-label="Four keys and a query that you can drag" tabIndex={0}
          onKeyDown={(e) => { const s = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.2], ArrowDown: [0, -0.2] }[e.key]; if (s) { e.preventDefault(); setQ(q.map((v, i) => Math.max(-3.1, Math.min(3.1, Math.round((v + s[i]) * 20) / 20)))); } }}
          onPointerDown={(e) => { held.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e); }} onPointerMove={(e) => held.current && move(e)} onPointerUp={() => { held.current = false; }}
          style={{ flex: "1 1 260px", maxWidth: 340, touchAction: "none", cursor: "grab", background: "var(--canvas)", borderRadius: 14, border: "1px solid var(--border-strong)" }}>
          {[-3, -2, -1, 0, 1, 2, 3].map((v) => <g key={v} stroke="var(--border)" strokeWidth={v ? 1 : 1.6}><line x1={x(v)} x2={x(v)} y1={0} y2={S} /><line y1={y(v)} y2={y(v)} x1={0} x2={S} /></g>)}
          {KEYS.map(([n, k], i) => <g key={n} opacity={0.35 + 0.65 * a.w[i] ** 0.5}>{arrow(k, INK[i], 3)}<text x={x(k[0] * 1.14)} y={y(k[1] * 1.14) + 4} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">{n}</text></g>)}
          {arrow(q, "var(--ink)", 4)}<circle cx={x(q[0])} cy={y(q[1])} r={13} fill="var(--ink)" opacity={0.14} />
          <text x={r2(spot[0])} y={r2(spot[1])} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">query</text>
        </svg>
        <div style={{ flex: "1 1 240px", minWidth: 0 }}>
          <div style={{ fontSize: 13.5, color: "var(--muted)" }}>weight of each word, with its score</div>
          {KEYS.map(([n, k], i) => <Bars key={n} top={1} wide={54} ink={INK[i]} show={(v) => pct(v)} rows={[{ name: n, value: a.w[i], note: `(${signed(k[0] * q[0] + k[1] * q[1], 1)})` }]} />)}
        </div>
      </div>
      <div style={{ marginTop: 10 }}><Slider label="the scores are multiplied by" show={sharp} value={sharp} min={0} max={3} step={0.1} onChange={setSharp} /></div>
      <div style={{ ...row, marginTop: 10 }}><Tile label="what comes out" value={`€${a.out[0].toFixed(2)}`} note="the mean of the prices 3, 2, 4 and 6, with these weights" /><Tile label="it listens most to" value={a.w[top] < 0.251 ? "everybody" : KEYS[top][0]} note={a.w[top] < 0.251 ? "25% each" : pct(a.w[top])} color={a.w[top] < 0.251 ? undefined : INK[top]} /></div>
      <div role="status" style={say}>{sharp === 0 ? "All scores are 0 now, so everybody gets a quarter. The query plays no part." : a.w[top] > 0.95 ? "Nearly a normal look-up: one word has it all." : a.w[top] < 0.45 ? "Undecided. The price is a mixture of several." : "Turn the query, and the weights follow. Make it longer, and the choice gets sharper."}</div>
    </LabBox>
  );
}
