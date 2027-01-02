"use client";

import { useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import { CLUB, friendsOf, handOn } from "@/lib/friends";

// The karate club: 34 people, 78 friendships, a quarrel, and two new clubs. Tell the computer the side of two people only, and let
// the label be handed on from friend to friend.

const F = friendsOf(34, CLUB.edges);
export function verdict(a: number, b: number, rounds: number) {
  const z = handOn(F, a, b, rounds), m = z.reduce((s, v) => s + v, 0) / z.length, side = z.map((v) => (rounds === 0 ? -1 : v > m ? 1 : 0)), rest = z.map((_, i) => i).filter((i) => i !== a && i !== b);
  return { z, m, side, right: rounds ? rest.filter((i) => side[i] === CLUB.side[i]).length : 0, known: z.filter((v) => v !== 0).length };
}
const ink = (v: number) => (v < 0 ? "var(--mark-neural)" : "var(--mark-data)");

export function ClubSplitLab() {
  const [a, setA] = useState(0);
  const [b, setB] = useState(33);
  const [k, setK] = useState(0);
  const [truth, setTruth] = useState(false);
  const q = verdict(a, b, k), top = Math.max(1e-6, ...q.z.map((v) => Math.abs(v - q.m))), H = 380;
  const tap = (i: number) => { if (i === a || i === b) return; if (CLUB.side[i] === 0) setA(i); else setB(i); };
  return (
    <LabBox accent="var(--c-neural)">
      <Plot h={H} label="34 people as dots, their friendships as lines">
        {(w) => { const x = (i: number) => r2(24 + CLUB.at[i][0] * (w - 48)), y = (i: number) => r2(24 + CLUB.at[i][1] * (H - 48)); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{CLUB.edges.map(([i, j]) => <line key={`${i} ${j}`} x1={x(i)} y1={y(i)} x2={x(j)} y2={y(j)} stroke="var(--border-strong)" strokeWidth={1.3} />)}{q.z.map((v, i) => { const known = i === a || i === b, s = truth ? (CLUB.side[i] ? 1 : -1) : known ? (i === a ? -1 : 1) : k ? v - q.m : 0, strong = truth || known ? 1 : Math.min(1, 0.25 + (0.75 * Math.abs(v - q.m)) / top); return <g key={i} onClick={() => tap(i)} style={{ cursor: "pointer" }} role="button" aria-label={`person ${i + 1}`}><circle cx={x(i)} cy={y(i)} r={known ? 15 : 11} fill="var(--surface)" />{s !== 0 && <circle cx={x(i)} cy={y(i)} r={known ? 15 : 11} fill={ink(s)} opacity={r2(strong)} style={{ transition: "opacity var(--t-2) linear" }} />}<circle cx={x(i)} cy={y(i)} r={known ? 15 : 11} fill="none" stroke={known ? "var(--ink)" : "var(--border-strong)"} strokeWidth={known ? 2.6 : 1.2} /><text x={x(i)} y={r2(y(i) + 3.8)} fontSize={10.5} fontWeight={650} textAnchor="middle" fill={s !== 0 && strong > 0.5 ? "#111" : "var(--ink)"}>{i + 1}</text></g>; })}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "7px 0 10px" }}>Thick ring: the two people whose side you’ve been told. Tap somebody else to ask them instead.</div>
      <Slider label="rounds of asking friends" show={k} value={k} min={0} max={50} step={1} onChange={(v) => { setK(v); setTruth(false); }} />
      <div style={{ display: "flex", gap: 9, margin: "11px 0 12px" }}><button className="pick" aria-pressed={truth} onClick={() => setTruth(!truth)} style={{ background: "var(--surface-2)" }}>{truth ? "hide the truth" : "show how it really ended"}</button></div>
      <div style={row}><Tile label="have heard something" value={`${q.known} of 34`} /><Tile label="put on the right side" value={k ? `${q.right} of 32` : "nobody yet"} color={q.right >= 29 ? "var(--good)" : undefined} note={k ? pct(q.right / 32) : undefined} /></div>
      <div role="status" style={say}>{truth ? "This is where everybody really went after the quarrel." : k === 0 ? "You know the side of two people, and nothing about the other 32 except who their friends are." : k < 3 ? "The two sides are spreading from friend to friend. People on the edge haven’t heard anything, or they’ve heard both." : "Everybody has heard something. Whoever leans more to one side than the average is counted there."}</div>
    </LabBox>
  );
}
