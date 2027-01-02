"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Tile, row, say, r2, signed } from "@/components/labKit";
import { CLUB, friendsOf, handOn } from "@/lib/friends";

// One network, three questions: about a person, about a pair, about the whole club. Only the last step differs.

const F = friendsOf(34, CLUB.edges), Z = (() => { const a = handOn(F, 0, 33, 6), b = handOn(F, 5, 24, 6), m = (v: number[]) => v.reduce((p, q) => p + q, 0) / 34; return a.map((v, i) => [v - m(a), b[i] - m(b)]); })();
const near = (a: number[], b: number[]) => (a[0] * b[0] + a[1] * b[1]) / Math.max(1e-9, Math.hypot(...a) * Math.hypot(...b));
export const PAIRS = [[0, 1], [32, 33], [0, 33], [4, 26], [23, 29]] as const;

export function ThreeQuestionsLab() {
  const [q, setQ] = useState<"node" | "link" | "graph">("node");
  const [i, setI] = useState(8);
  const [p, setP] = useState(0);
  const H = 330, [a, b] = PAIRS[p], hot = q === "node" ? [i] : q === "link" ? [a, b] : CLUB.side.map((_, k) => k), mean = [0, 1].map((k) => Z.reduce((s, z) => s + z[k], 0) / 34);
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="the question is about" value={q} options={[["node", "one person"], ["link", "two people"], ["graph", "the whole club"]] as const} onChange={setQ} />
      {q === "link" && <div style={{ marginTop: 11 }}><Choose label="which two" value={p} options={PAIRS.map(([x, y], k) => [k, `${x + 1} and ${y + 1}`] as const)} onChange={setP} /></div>}
      <Plot h={H} label="the club, with the people that the question is about" style={{ marginTop: 12 }}>
        {(w) => { const x = (k: number) => r2(22 + CLUB.at[k][0] * (w - 44)), y = (k: number) => r2(22 + CLUB.at[k][1] * (H - 44)); return <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{CLUB.edges.map(([s, t]) => <line key={`${s} ${t}`} x1={x(s)} y1={y(s)} x2={x(t)} y2={y(t)} stroke="var(--border-strong)" strokeWidth={1.2} />)}{q === "link" && <line x1={x(a)} y1={y(a)} x2={x(b)} y2={y(b)} stroke="var(--mark-data)" strokeWidth={4} strokeDasharray={F[a].includes(b) ? undefined : "7 6"} />}{CLUB.side.map((_, k) => { const on = hot.includes(k); return <g key={k} onClick={() => { setQ("node"); setI(k); }} style={{ cursor: "pointer" }}><circle cx={x(k)} cy={y(k)} r={on && q !== "graph" ? 14 : 10} fill={on ? "var(--lab)" : "var(--surface)"} stroke={on ? "var(--ink)" : "var(--border-strong)"} strokeWidth={on && q !== "graph" ? 2.4 : 1.2} style={{ transition: "r var(--t-2) var(--glide)" }} /><text x={x(k)} y={r2(y(k) + 3.7)} fontSize={10} fontWeight={650} textAnchor="middle" fill={on ? "#111" : "var(--ink)"}>{k + 1}</text></g>; })}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 12 }}>
        {q === "node" && <><Tile label={`numbers of person ${i + 1} after the rounds`} value={`${signed(Z[i][0])}, ${signed(Z[i][1])}`} /><Tile label="last step" value="a small classifier" note="on these numbers" /><Tile label="answer" value={Z[i][0] < 0 ? "side of no. 1" : "side of no. 34"} color={(Z[i][0] < 0 ? 0 : 1) === CLUB.side[i] ? "var(--good)" : "var(--bad)"} /></>}
        {q === "link" && <><Tile label="how well their numbers fit" value={signed(near(Z[a], Z[b]))} note="cosine, −1 to 1" /><Tile label="last step" value="compare the two" /><Tile label="really friends?" value={F[a].includes(b) ? "yes" : "no"} /></>}
        {q === "graph" && <><Tile label="last step" value="add up or average" note="over all 34 people" /><Tile label="the mean of all their numbers" value={mean.map((v) => signed(v)).join(", ")} /><Tile label="then" value="a small network" note="for example: will the club split?" /></>}
      </div>
      <div role="status" style={say}>{q === "node" ? "Tap a person. Their numbers contain what their friends and their friends’ friends have told them." : q === "link" ? "Nobody is asked about a link. You compare the two ends. A dashed line: they aren’t friends." : "Now a single answer is wanted for everybody together. The order of the people mustn’t matter, so only sum, mean or largest are allowed."}</div>
    </LabBox>
  );
}
