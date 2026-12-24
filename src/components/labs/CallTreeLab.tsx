"use client";

import { useState } from "react";
import { Snippet } from "@/components/Snippet";

// The tree of calls a recursive function makes, revealed in the order Python makes them. The stack at
// any moment is the path from the root to the current call. Repeated arguments share a colour, so the
// waste in a double recursion is visible.

type Node = { n: number; kids: Node[]; value: number; id: number; x: number; depth: number };
type Fn = { name: string; code: string; calls: (n: number) => number[]; join: (n: number, v: number[]) => number; max: number; start: number };

const FNS: Fn[] = [
  {
    name: "one call", max: 7, start: 5,
    code: "def f(n):\n    if n <= 1:\n        return 1\n    return n + f(n - 1)",
    calls: (n) => (n <= 1 ? [] : [n - 1]), join: (n, v) => (n <= 1 ? 1 : n + v[0]),
  },
  {
    name: "two calls", max: 6, start: 4,
    code: "def f(n):\n    if n <= 1:\n        return 1\n    return f(n - 1) + f(n - 2)",
    calls: (n) => (n <= 1 ? [] : [n - 1, n - 2]), join: (n, v) => (n <= 1 ? 1 : v[0] + v[1]),
  },
  {
    name: "halving", max: 32, start: 20,
    code: "def f(n):\n    if n <= 1:\n        return 1\n    return 1 + f(n // 2)",
    calls: (n) => (n <= 1 ? [] : [Math.floor(n / 2)]), join: (n, v) => (n <= 1 ? 1 : 1 + v[0]),
  },
];
const INKS = ["var(--mark-regression)", "var(--mark-neural)", "var(--mark-trees)", "var(--mark-dimred)", "var(--mark-clustering)", "var(--mark-classification)", "var(--mark-fundamentals)"];

function build(fn: Fn, n: number) {
  const all: Node[] = [];
  let leaf = 0;
  const go = (m: number, depth: number): Node => {
    const node: Node = { n: m, kids: [], value: 0, id: all.length, x: 0, depth };
    all.push(node);
    node.kids = fn.calls(m).map((k) => go(k, depth + 1));
    node.x = node.kids.length ? node.kids.reduce((a, k) => a + k.x, 0) / node.kids.length : leaf++;
    node.value = fn.join(m, node.kids.map((k) => k.value));
    return node;
  };
  const root = go(n, 0);
  // the run as events: each node is entered once and left once
  const run: { node: Node; leave: boolean }[] = [];
  const walk = (v: Node) => { run.push({ node: v, leave: false }); v.kids.forEach(walk); run.push({ node: v, leave: true }); };
  walk(root);
  return { all, run, leaves: Math.max(1, leaf), depth: Math.max(...all.map((v) => v.depth)) };
}

export function CallTreeLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [f, setF] = useState(1);
  const [n, setN] = useState(FNS[1].start);
  const [at, setAt] = useState(0);
  const fn = FNS[f];
  const { all, run, leaves, depth } = build(fn, n);
  const step = Math.min(at, run.length);
  const entered = new Set(run.slice(0, step).filter((e) => !e.leave).map((e) => e.node.id));
  const left = new Set(run.slice(0, step).filter((e) => e.leave).map((e) => e.node.id));
  const stack = all.filter((v) => entered.has(v.id) && !left.has(v.id));
  const deepest = depth + 1;

  const GX = Math.min(58, 560 / leaves), GY = 54, R = 17;
  const W = Math.max(300, leaves * GX + 30), H = depth * GY + 2 * R + 26;
  const X = (v: Node) => W / 2 + (v.x - (leaves - 1) / 2) * GX, Y = (v: Node) => R + 6 + v.depth * GY;
  const change = (i: number, m: number) => { setF(i); setN(m); setAt(0); };

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: accent }}>
        {FNS.map((x, i) => <button key={x.name} className={`pick${i === f ? " on" : ""}`} style={i === f ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === f} onClick={() => change(i, FNS[i].start)}>{x.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 250px", minWidth: 0 }}>
          <Snippet>{fn.code}</Snippet>
          <label style={{ fontSize: 13.5, color: "var(--muted)", display: "block" }}>f({n})
            <input type="range" min={1} max={fn.max} value={n} onChange={(e) => change(f, Number(e.target.value))} style={{ width: "100%", accentColor: accent }} />
          </label>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0" }}>
            <button className="btn" disabled={step === 0} onClick={() => setAt(step - 1)}>Back</button>
            <button className="btn btn-fam" disabled={step === run.length} onClick={() => setAt(step + 1)}>Step</button>
            <button className="btn" onClick={() => setAt(step === run.length ? 0 : run.length)}>{step === run.length ? "Restart" : "Run it all"}</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 14px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
            <span>calls so far</span><b>{entered.size}</b>
            <span>on the stack now</span><b>{stack.length ? stack.map((v) => `f(${v.n})`).join(" → ") : "nothing"}</b>
            <span>answer</span><b>{left.has(0) ? all[0].value : "not yet"}</b>
          </div>
          {step === run.length && (
            <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 8, lineHeight: 1.55 }}>
              {all.length} calls in all, but never more than {deepest} on the stack at once.
            </div>
          )}
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ flex: "1.4 1 300px", width: "100%", minWidth: 0, maxHeight: 420 }} role="img" aria-label={`The calls made by f(${n})`}>
          {all.flatMap((v) => v.kids.map((k) => (
            <line key={k.id} x1={X(v)} y1={Y(v)} x2={X(k)} y2={Y(k)} stroke="var(--border-strong)" strokeWidth={entered.has(k.id) ? 2 : 1} opacity={entered.has(k.id) ? 1 : 0.4} />
          )))}
          {all.map((v) => {
            const on = entered.has(v.id), done = left.has(v.id), live = on && !done;
            const r = Math.min(R, GX / 2 - 1.5);
            return (
              <g key={v.id} opacity={on ? 1 : 0.28}>
                <circle cx={X(v)} cy={Y(v)} r={live ? r + 2 : r} fill={on ? INKS[v.n % INKS.length] : "var(--surface-2)"} stroke={live ? "var(--ink)" : "none"} strokeWidth={2.5} />
                <text x={X(v)} y={Y(v) + 4.5} textAnchor="middle" fontSize={r < 12 ? 10 : 13} fontWeight={700} fill={on ? "var(--surface)" : "var(--muted)"}>{v.n}</text>
                {done && r >= 12 && <text x={X(v)} y={Y(v) + r + 13} textAnchor="middle" fontSize={11.5} fill="var(--muted)">= {v.value}</text>}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
