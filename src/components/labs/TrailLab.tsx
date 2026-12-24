"use client";

import { useState } from "react";
import { GraphDraw, parseEdges } from "@/components/drawings";

// Draw the figure without lifting the pen: tap a corner to start, then keep tapping neighbours. Every line
// can be used once. The note at a corner says how many unused lines are left there.

type Fig = { name: string; g: string; at: Record<string, [number, number]> };
const FIGS: Fig[] = [
  { name: "envelope", g: "1-2 1-3 2-3 2-4 2-5 3-4 3-5 4-5", at: { 1: [1, 0], 2: [0, 0.8], 3: [2, 0.8], 4: [0, 2.1], 5: [2, 2.1] } },
  { name: "square with a cross", g: "1-2 2-3 3-4 4-1 1-3 2-4", at: { 1: [0, 0], 2: [1.9, 0], 3: [1.9, 1.7], 4: [0, 1.7] } },
  { name: "bow tie", g: "1-2 2-3 3-1 3-4 4-5 5-3", at: { 1: [0, 0], 2: [0, 1.7], 3: [1.3, 0.85], 4: [2.6, 0], 5: [2.6, 1.7] } },
  { name: "two boxes", g: "1-2 2-3 4-5 5-6 1-4 2-5 3-6", at: { 1: [0, 0], 2: [1.3, 0], 3: [2.6, 0], 4: [0, 1.5], 5: [1.3, 1.5], 6: [2.6, 1.5] } },
];
const key = (u: string, v: string) => (u < v ? `${u}-${v}` : `${v}-${u}`);

export function TrailLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [path, setPath] = useState<string[]>([]);
  const [no, setNo] = useState("");
  const fig = FIGS[pick], edges = parseEdges(fig.g), nodes = Object.keys(fig.at);
  const used = new Set(path.slice(1).map((v, i) => key(path[i], v)));
  const free = (n: string) => edges.filter((e) => (e.u === n || e.v === n) && !used.has(key(e.u, e.v))).length;
  const here = path[path.length - 1], left = edges.length - used.size;
  const stuck = Boolean(here) && left > 0 && free(here) === 0, done = left === 0;
  const odd = nodes.filter((n) => edges.filter((e) => e.u === n || e.v === n).length % 2);

  const tap = (n: string) => {
    if (!path.length) { setPath([n]); setNo(""); return; }
    if (n === here) return;
    if (!edges.some((e) => key(e.u, e.v) === key(n, here))) { setNo(`There’s no line from ${here} to ${n}.`); return; }
    if (used.has(key(n, here))) { setNo(`The line from ${here} to ${n} is already drawn.`); return; }
    setPath([...path, n]); setNo("");
  };
  const say = no || (done ? `Done, all ${edges.length} lines in one go. You started at ${path[0]} and ended at ${here}${path[0] === here ? ", back where you began" : ""}.`
    : stuck ? `Stuck at ${here} with ${left} ${left === 1 ? "line" : "lines"} still to draw. Go back, or start somewhere else.`
    : here ? `You’re at ${here}. ${left} ${left === 1 ? "line" : "lines"} to go.` : "Tap a corner to start.");

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {FIGS.map((f, i) => <button key={f.name} className={`pick${i === pick ? " on" : ""}`} style={i === pick ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === pick} onClick={() => { setPick(i); setPath([]); setNo(""); }}>{f.name}</button>)}
      </div>
      <GraphDraw g={fig.g} at={fig.at} accent={accent} max={340} onPick={tap} above={nodes.filter((n) => fig.at[n][1] < 1)}
        tone={(n) => (n === here ? "on" : path.includes(n) ? "soft" : undefined)}
        edgeTone={(u, v) => (used.has(key(u, v)) ? "on" : undefined)}
        sub={(n) => `${free(n)} left`}
        label={`${nodes.length} corners. Drawn so far: ${path.join(", ") || "nothing"}`} />
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: no || stuck ? "var(--c-neural)" : "var(--ink)", minHeight: 46, marginTop: 10 }}>{say}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <button className="btn" disabled={!path.length} onClick={() => { setPath(path.slice(0, -1)); setNo(""); }}>Back</button>
        <button className="btn" disabled={!path.length} onClick={() => { setPath([]); setNo(""); }}>Start again</button>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>{path.join(" → ")}</span>
      </div>
      <div style={{ fontSize: 14.5, color: "var(--ink)", marginTop: 12 }}>
        corners with an odd number of lines: <b>{odd.length ? `${odd.length} (${odd.join(", ")})` : "none"}</b>
      </div>
    </div>
  );
}
