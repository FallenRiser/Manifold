"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Keys, Plot, Slider, Tile, doIt, row, say, r2 } from "@/components/labKit";
import { CLUB, friendsOf } from "@/lib/friends";
import { mulberry32 } from "@/lib/fit";
import data from "@/data/more/walks.json";

// Random walks through the karate club, and the map of its 34 people made from many such walks
// (scripts/more_cases.py, part "walks"). The walks here are rolled live.
const D = data as unknown as { club: Record<string, { map: [number, number][] }> };
const F = friendsOf(CLUB.side.length, CLUB.edges), INK = ["var(--mark-space)", "var(--mark-data)"];
export function walk(from: number, long: number, seed: number) { const u = mulberry32(seed * 131 + from * 7 + 1), w = [from]; while (w.length < long) { const f = F[w[w.length - 1]]; w.push(f[Math.floor(u() * f.length)]); } return w; }
/** pushes dots apart until none hides another */
function spread(P: number[][], W: number, H: number, gap: number) {
  const Q = P.map(([a, b]) => [a * W, b * H]);
  for (let r = 0; r < 60; r++) for (let i = 0; i < Q.length; i++) for (let j = 0; j < i; j++) { const dx = Q[i][0] - Q[j][0] || 0.1, dy = Q[i][1] - Q[j][1] || 0.1, d = Math.hypot(dx, dy); if (d < gap) { const k = (gap - d) / d / 2; Q[i][0] += dx * k; Q[i][1] += dy * k; Q[j][0] -= dx * k; Q[j][1] -= dy * k; } }
  return Q.map(([a, b]) => [Math.max(0, Math.min(W, a)), Math.max(0, Math.min(H, b))]);
}
export function WalkWordsLab() {
  const [from, setFrom] = useState(0), [seed, setSeed] = useState(1), [long, setLong] = useState(8), [view, setView] = useState(0), w = useMemo(() => walk(from, long, seed), [from, long, seed]), P = view ? D.club["any friend alike"].map.map(([a, b]) => [0.5 + a * 0.44, 0.5 + b * 0.44]) : CLUB.at, lo = [0, 1].map((k) => Math.min(...P.map((p) => p[k]))), hi = [0, 1].map((k) => Math.max(...P.map((p) => p[k]))), same = w.filter((i) => CLUB.side[i] === CLUB.side[from]).length;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="picture" value={view} options={[[0, "the friendships"], [1, "the map made from walks"]] as const} onChange={setView} />
      <div style={{ ...row, alignItems: "center", margin: "12px 0" }}><button type="button" style={doIt} onClick={() => setSeed(seed + 1)}>Walk again</button><Slider label="length of the walk" show={`${long} people`} value={long} min={3} max={20} step={1} onChange={setLong} /></div>
      <Keys items={[{ ink: INK[0], name: "stayed with the instructor", dot: true }, { ink: INK[1], name: "left with the president", dot: true }, { ink: "var(--ink)", name: "this walk" }]} />
      <Plot h={300} label={view ? "34 people placed by who turns up near whom in random walks" : "34 people and their friendships, with one random walk"}>{(W) => {
        const Q = spread(P.map((q) => [0, 1].map((k) => (q[k] - lo[k]) / (hi[k] - lo[k]))), W - 44, 260, 23), X = (i: number) => r2(22 + Q[i][0]), Y = (i: number) => r2(20 + Q[i][1]);
        return (
          <>
            {CLUB.edges.map(([a, b], k) => <line key={k} x1={X(a)} y1={Y(a)} x2={X(b)} y2={Y(b)} stroke="var(--border-strong)" strokeWidth={1} opacity={view ? 0.35 : 0.7} />)}
            {w.slice(1).map((b, k) => <line key={k} x1={X(w[k])} y1={Y(w[k])} x2={X(b)} y2={Y(b)} stroke="var(--ink)" strokeWidth={2.6} opacity={r2(0.35 + (0.65 * (k + 1)) / w.length)} />)}
            {CLUB.side.map((s, i) => <g key={i} onClick={() => setFrom(i)} style={{ cursor: "pointer" }}><circle cx={X(i)} cy={Y(i)} r={i === from ? 13 : 10} fill={INK[s]} stroke={w.includes(i) ? "var(--ink)" : "var(--canvas)"} strokeWidth={w.includes(i) ? 2.5 : 1.5} /><text x={X(i)} y={Y(i) + 4} textAnchor="middle" fontSize={10.5} fontWeight={650} fill="var(--canvas)">{i + 1}</text></g>)}
          </>
        );
      }}</Plot>
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "10px 0 6px" }}>the walk, written as a sentence:</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{w.map((i, k) => <span key={k} style={{ fontSize: 15, fontWeight: 650, padding: "4px 9px", borderRadius: 8, background: `color-mix(in srgb, ${INK[CLUB.side[i]]} 26%, var(--canvas))`, color: "var(--ink)" }}>{i + 1}</span>)}</div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="from the same side as the first" value={`${same} of ${w.length}`} /></div>
      <div role="status" style={say}>{view ? "Nobody told it who belongs to which side. People who turn up in the same walks ended up close together, and the two sides fall apart by themselves." : `Tap a person to start there. Most walks stay on one side for a while, because there are more friendships within than between.`}</div>
    </LabBox>
  );
}
