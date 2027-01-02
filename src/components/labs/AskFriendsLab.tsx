"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, r2 } from "@/components/labKit";
import { friendsOf, steps, type Edge } from "@/lib/friends";

// Seven people in a small village, each with a number. In every round, everybody asks their friends. Whose number can have reached
// whom by now?

const E: Edge[] = [[0, 1], [1, 2], [1, 3], [2, 3], [3, 4], [4, 5], [5, 6]], AT = [[0.06, 0.25], [0.24, 0.45], [0.42, 0.14], [0.45, 0.78], [0.64, 0.5], [0.8, 0.74], [0.95, 0.4]], START = [10, 0, 0, 0, 0, 0, 80];
const F = friendsOf(7, E);
type How = "mean" | "sum" | "largest";
export function after(k: number, how: How) { let x = START; const all = [x]; for (let i = 0; i < k; i++) { x = x.map((v, j) => { const q = [v, ...F[j].map((m) => all[i][m])]; return how === "sum" ? q.reduce((a, b) => a + b, 0) : how === "largest" ? Math.max(...q) : q.reduce((a, b) => a + b, 0) / q.length; }); all.push(x); } return all; }

export function AskFriendsLab() {
  const [k, setK] = useState(0);
  const [how, setHow] = useState<How>("mean");
  const [i, setI] = useState(3);
  const A = after(k, how), x = A[k], d = steps(F, i), top = Math.max(...x, 1), f = (v: number) => (v >= 1000 ? Math.round(v).toLocaleString("en-US") : String(r2(v))), before = A[Math.max(0, k - 1)], q = [before[i], ...F[i].map((j) => before[j])];
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="what they do with the answers" value={how} options={[["mean", "mean"], ["sum", "sum"], ["largest", "the largest"]] as const} onChange={setHow} />
      <div style={{ marginTop: 11 }}><Slider label="rounds" show={k} value={k} min={0} max={6} step={1} onChange={setK} /></div>
      <svg viewBox="0 0 640 250" role="img" aria-label="seven people with their numbers" style={{ width: "100%", display: "block", margin: "14px 0 8px" }}>{E.map(([a, b]) => <line key={`${a}${b}`} x1={AT[a][0] * 640} y1={AT[a][1] * 250} x2={AT[b][0] * 640} y2={AT[b][1] * 250} stroke={a === i || b === i ? "var(--lab)" : "var(--border-strong)"} strokeWidth={a === i || b === i ? 4 : 2.5} />)}{x.map((v, j) => <g key={j} onClick={() => setI(j)} role="button" aria-label={`person ${"ABCDEFG"[j]}`} style={{ cursor: "pointer" }}><circle cx={AT[j][0] * 640} cy={AT[j][1] * 250} r={31} fill="var(--surface)" stroke={j === i ? "var(--ink)" : d[j] <= k ? "var(--lab)" : "var(--border-strong)"} strokeWidth={j === i ? 4 : 2.5} /><circle cx={AT[j][0] * 640} cy={AT[j][1] * 250} r={29} fill="var(--lab)" opacity={r2((0.75 * v) / top)} /><text x={AT[j][0] * 640} y={AT[j][1] * 250 - 7} fontSize={13} textAnchor="middle" fill="var(--ink)" opacity={0.75}>{"ABCDEFG"[j]}</text><text x={AT[j][0] * 640} y={AT[j][1] * 250 + 13} fontSize={16} fontWeight={700} textAnchor="middle" fill="var(--ink)">{f(v)}</text></g>)}</svg>
      <div style={{ fontSize: 14.5, minHeight: 25 }}>{k === 0 ? "Tap somebody to follow their sum." : <><b>{"ABCDEFG"[i]}</b> in round {k}: {how === "largest" ? `the largest of ${q.map(f).join(", ")}` : `(${q.map(f).join(" + ")})${how === "mean" ? ` : ${q.length}` : ""}`} = <b>{f(x[i])}</b></>}</div>
      <div style={{ ...row, marginTop: 11 }}><Tile label={`${"ABCDEFG"[i]} can have heard from`} value={`${d.filter((v) => v <= k).length} of 7`} note={`everybody at most ${k} steps away`} /><Tile label="the largest number" value={f(Math.max(...x))} color={how === "sum" && k > 3 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{k === 0 ? "Only A and G have something to tell." : k < 3 ? "News travels one step per round, no faster." : how === "sum" ? "With sums, the numbers grow with every round. People with many friends grow fastest." : how === "largest" ? "The largest number wins everywhere. How many friends had it is lost." : "With means, the numbers get closer and closer to each other."}</div>
    </LabBox>
  );
}
