"use client";

import { useState } from "react";
import { Snippet } from "@/components/Snippet";
import { parseTree, treeSpots, type Tree } from "@/components/drawings";

// One walk round the outside of a tree. It passes every node three times: on the left (arriving), from
// below (between its two sides) and on the right (leaving). Which of the three passes prints is all that
// separates preorder, inorder and postorder. The dot stands exactly where the recursion is.

const TREES = [
  { name: "numbers", t: "6(3(5,1(8)),2(,7))" },
  { name: "an expression", t: "×(+(a,2),−(b,c))" },
];
const WHEN = [
  { name: "before: preorder", code: "def walk(t):\n    if t is None:\n        return\n    print(t.value)\n    walk(t.left)\n    walk(t.right)" },
  { name: "between: inorder", code: "def walk(t):\n    if t is None:\n        return\n    walk(t.left)\n    print(t.value)\n    walk(t.right)" },
  { name: "after: postorder", code: "def walk(t):\n    if t is None:\n        return\n    walk(t.left)\n    walk(t.right)\n    print(t.value)" },
];
const DOING = ["arriving at", "between the two sides of", "leaving"];
const R = 16, GAP = 46, GY = 62, OFF = 8;

type Stop = { path: string; v: string; pass: number };
function stops(t: Tree | undefined, path = ""): Stop[] {
  if (!t) return [];
  const at = (pass: number) => ({ path, v: t.v, pass });
  return [at(0), ...stops(t.l, path + "L"), at(1), ...stops(t.r, path + "R"), at(2)];
}

export function TreeWalkLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [when, setWhen] = useState(0);
  const [at, setAt] = useState(8);
  const t = parseTree(TREES[pick].t);
  const spots = treeSpots(t), walk = stops(t), last = walk.length;
  const by = new Map(spots.map((s) => [s.path, s]));
  const X = (p: string) => 26 + by.get(p)!.x * GAP, Y = (p: string) => 24 + by.get(p)!.y * GY;
  const W = 52 + (spots.length - 1) * GAP, H = 54 + Math.max(...spots.map((s) => s.y)) * GY;
  const where = (s: Stop) => (s.pass === 1 ? [X(s.path), Y(s.path) + R + OFF] : [X(s.path) + (s.pass ? 1 : -1) * (R + OFF), Y(s.path)]);
  const line = (some: Stop[]) => some.map((s, i) => `${i ? "L" : "M"}${where(s).join(" ")}`).join(" ");

  const done = walk.slice(0, at), now = done[at - 1];
  const out = done.filter((s) => s.pass === when);
  const printed = new Set(out.map((s) => s.path));
  const next = walk.findIndex((s, i) => i >= at && s.pass === when);
  const seg = (name: string, on: boolean, go: () => void) => (
    <button key={name} className={`pick${on ? " on" : ""}`} style={on ? undefined : { background: "var(--surface-2)" }} aria-pressed={on} onClick={go}>{name}</button>
  );

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {WHEN.map((w, i) => seg(w.name, i === when, () => setWhen(i)))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ flex: "1.4 1 280px", width: "100%", minWidth: 0, maxWidth: 430, height: "auto" }} role="img" aria-label={now ? `The walk is ${DOING[now.pass]} ${now.v}` : "The walk hasn't started"}>
          {spots.filter((s) => s.path).map((s) => <line key={s.path} x1={X(s.path.slice(0, -1))} y1={Y(s.path.slice(0, -1))} x2={X(s.path)} y2={Y(s.path)} stroke="var(--border-strong)" strokeWidth={1.8} />)}
          <path d={line(walk)} fill="none" stroke="var(--border-strong)" strokeWidth={1.4} strokeDasharray="2 5" strokeLinejoin="round" />
          {at > 0 && <path d={line(done)} fill="none" stroke={accent} strokeWidth={2.4} strokeLinejoin="round" opacity={0.75} data-still="" />}
          {spots.map((s) => {
            const on = printed.has(s.path);
            return (
              <g key={s.path || "root"}>
                <circle cx={X(s.path)} cy={Y(s.path)} r={R} fill={on ? accent : "var(--surface)"} stroke={now?.path === s.path ? "var(--ink)" : on ? accent : "var(--border-strong)"} strokeWidth={now?.path === s.path ? 2.6 : 1.8} />
                <text x={X(s.path)} y={Y(s.path) + 5} textAnchor="middle" fontSize={15} fontWeight={600} fontFamily="ui-monospace, monospace" fill={on ? "var(--surface)" : "var(--ink)"}>{s.v}</text>
              </g>
            );
          })}
          {now && <circle cx={where(now)[0]} cy={where(now)[1]} r={6.5} fill="var(--c-neural)" stroke="var(--surface)" strokeWidth={2} />}
        </svg>
        <div style={{ flex: "1 1 220px", minWidth: 0 }}>
          <Snippet>{WHEN[when].code}</Snippet>
          <div role="status" style={{ fontSize: 14, color: "var(--ink)", minHeight: 21 }}>
            {!now ? "Not started." : at === last ? "Back at the root, finished." : `Now ${DOING[now.pass]} ${now.v}${now.pass === when ? ", so it prints" : ""}.`}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", margin: "12px 0", minHeight: 34 }}>
        <span style={{ fontSize: 13.5, color: "var(--muted)", marginRight: 4 }}>printed:</span>
        {out.length === 0 && <span style={{ fontSize: 14, color: "var(--muted)" }}>nothing yet</span>}
        {out.map((s) => <span key={s.path} style={{ font: "600 15px ui-monospace, monospace", padding: "4px 9px", borderRadius: 8, background: "var(--surface-2)", color: "var(--ink)" }}>{s.v}</span>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={at === last} onClick={() => setAt(at + 1)}>Step</button>
        <button className="btn" disabled={next < 0} onClick={() => setAt(next + 1)}>To the next print</button>
        <button className="btn" onClick={() => setAt(at === last ? 0 : last)}>{at === last ? "Restart" : "Run it all"}</button>
        <span className="picks" style={{ marginLeft: "auto", ["--ask" as string]: accent }}>
          {TREES.map((x, i) => seg(x.name, i === pick, () => { setPick(i); setAt(0); }))}
        </span>
      </div>
    </div>
  );
}
