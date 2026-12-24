"use client";

import { useState } from "react";
import { TreeDraw } from "@/components/drawings";

// A tree of fifteen nodes and a goal you can move. Depth-first search with a limit of 0, then 1, 2 and 3, each time from the
// root again. The rounds are worked out by running them, and so is the count for breadth-first search.

const TREE = "A(B(D(H,I),E(J,K)),C(F(L,M),G(N,O)))";
const KIDS: Record<string, string[]> = { A: ["B", "C"], B: ["D", "E"], C: ["F", "G"], D: ["H", "I"], E: ["J", "K"], F: ["L", "M"], G: ["N", "O"] };
const DEPTH = (n: string) => Math.floor(Math.log2("ABCDEFGHIJKLMNO".indexOf(n) + 1 + 1e-9));
const PURPLE = "var(--c-theory)";

/** the nodes that depth-first search takes with this limit, up to the goal */
export function round(limit: number, goal: string): string[] {
  const out: string[] = [];
  const go = (n: string, d: number): boolean => { out.push(n); return n === goal || (d < limit && (KIDS[n] ?? []).some((k) => go(k, d + 1))); };
  go("A", 0);
  return out;
}
export const rounds = (goal: string) => { const all: string[][] = []; for (let l = 0; !all.some((r) => r.includes(goal)); l++) all.push(round(l, goal)); return all; };

export function DeepeningLab() {
  const [goal, setGoal] = useState("M");
  const [k, setK] = useState(0);
  const all = rounds(goal), flat = all.flatMap((r, l) => r.map((n) => ({ n, l }))), at = k ? flat[k - 1] : null, limit = at ? at.l : 0;
  const before = all.slice(0, limit).reduce((s, r) => s + r.length, 0), mine = all[limit].slice(0, k - before), over = k === flat.length;
  const wide = "ABCDEFGHIJKLMNO".indexOf(goal) + 1;
  return (
    <div className="not-prose">
      <TreeDraw t={TREE} gap={23} max={450} accent={PURPLE} label={`a tree with fifteen nodes, the goal is ${goal}, the limit is ${limit}`} onPick={(v) => { setGoal(v); setK(0); }}
        tone={(v) => (at?.n === v ? "on" : v === goal ? "warm" : DEPTH(v) > limit ? "dim" : mine.includes(v) ? "soft" : undefined)} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
        <button className="btn btn-fam" disabled={over} onClick={() => setK(k + 1)}>Next node</button>
        <button className="btn" disabled={over} onClick={() => setK(before + all[limit].length === k && !over ? k + all[limit + 1].length : before + all[limit].length)}>Finish the round</button>
        <button className="btn" disabled={!k} onClick={() => setK(0)}>Start again</button>
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 10 }}>The orange node is the goal. Tap another one to move it.</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <div>{k === 0 ? "Nothing taken yet. The first limit is 0: only the root." : <>Limit <b>{limit}</b>: {mine.join(" ")}</>}</div>
        <div>Taken in all rounds: {[...all.slice(0, limit).map((r) => r.length), mine.length].join(" + ")}{limit > 0 && <> = <b>{k}</b></>}.</div>
        {over && <div><b>Found {goal} at depth {DEPTH(goal)}.</b> Breadth-first search would have taken {wide}.</div>}
      </div>
    </div>
  );
}
