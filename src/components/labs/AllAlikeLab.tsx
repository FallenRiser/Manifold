"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import { CLUB, friendsOf } from "@/lib/friends";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";

// Everybody in the club starts with two random numbers, so a place in the plane. In each round, everybody moves to the mean of
// themselves and their friends. A shortcut keeps a share of the starting place.

const F = friendsOf(34, CLUB.edges), START = (() => { const r = mulberry32(9); return Array.from({ length: 34 }, () => [bell(r), bell(r)]); })();
export function places(rounds: number, keep: number) { let z = START; for (let k = 0; k < rounds; k++) z = z.map((v, i) => [0, 1].map((c) => keep * START[i][c] + (1 - keep) * (F[i].reduce((s, j) => s + z[j][c], v[c]) / (F[i].length + 1)))); return z; }
export const apart = (z: number[][]) => { let s = 0, n = 0; for (let i = 0; i < z.length; i++) for (let j = 0; j < i; j++) { s += Math.hypot(z[i][0] - z[j][0], z[i][1] - z[j][1]); n++; } return s / n; };

export function AllAlikeLab() {
  const [k, setK] = useState(0);
  const [keep, setKeep] = useState(0);
  const z = places(k, keep), d = apart(z) / apart(START), H = 340;
  return (
    <LabBox accent="var(--c-neural)">
      <Slider label="rounds" show={k} value={k} min={0} max={30} step={1} onChange={setK} />
      <Slider label="how much of the start each one keeps" show={pct(keep)} value={keep} min={0} max={0.5} step={0.05} onChange={setKeep} />
      <Plot h={H} label={`34 people as places in the plane after ${k} rounds`} style={{ marginTop: 12 }}>
        {(w) => { const s = Math.min(w, H) / 5.4, x = (v: number) => r2(w / 2 + v * s), y = (v: number) => r2(H / 2 - v * s); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{CLUB.edges.map(([a, b]) => <line key={`${a} ${b}`} x1={x(z[a][0])} y1={y(z[a][1])} x2={x(z[b][0])} y2={y(z[b][1])} stroke="var(--border-strong)" strokeWidth={0.8} opacity={0.6} />)}{z.map((p, i) => <circle key={i} cx={x(p[0])} cy={y(p[1])} r={7} fill={CLUB.side[i] ? "var(--mark-data)" : "var(--mark-neural)"} stroke="var(--surface)" strokeWidth={1.2} style={{ transition: "cx var(--t-3) var(--glide), cy var(--t-3) var(--glide)" }} />)}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 11px" }}>Colours: the side that each one went to later. The places at the start are pure chance.</div>
      <div style={row}><Tile label="mean distance between two people" value={pct(d, d < 0.1 ? 1 : 0)} note="of the distance at the start" color={d < 0.05 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{k === 0 ? "Random places. The two colours are completely mixed." : keep > 0 && k > 10 ? "Whoever keeps a bit of the start never gets lost in the crowd entirely." : k <= 4 ? "Friends move closer to each other. The two sides are beginning to separate, out of pure chance and friendships." : k <= 12 ? "It’s getting tight. The two sides can still be told apart, but the distances are tiny." : "One heap. What anybody started with is as good as gone."}</div>
    </LabBox>
  );
}
