"use client";

import { useState } from "react";
import { GraphDraw, parseEdges, type Edge } from "@/components/drawings";

// Depth-first search from node 1, smallest neighbour first, one event at a time: look along an edge, or
// finish a node and back up. Every edge gets its name from the start and finish times when it is first
// looked at. The bars show each node's time from start to finish. They nest or miss, and never overlap.

const G = `1>2 1>5 1>6 2>3 2>4 3>1 4>3 5>4 5>6 6>7 7>5`;
const AT: Record<string, [number, number]> = { 1: [1.6, 0], 2: [1.15, 1], 3: [0, 1.85], 4: [1.45, 2.1], 5: [3.1, 0.85], 6: [2.45, 1.75], 7: [3.45, 2.3] };
const NODES = Object.keys(AT);

type Run = { stack: string[]; start: Record<string, number>; end: Record<string, number>; name: Record<string, string>; said: string };

/** the search as a list of states, one per event */
function play(arrows: boolean): Run[] {
  const es = parseEdges(G);
  const near = (u: string) => es.flatMap((e) => (e.u === u ? [e.v] : !arrows && e.v === u ? [e.u] : [])).sort();
  const id = (u: string, v: string) => (arrows || es.some((e) => e.u === u && e.v === v) ? `${u}>${v}` : `${v}>${u}`);
  let s: Run = { stack: ["1"], start: { 1: 1 }, end: {}, name: {}, said: "Node 1 starts at time 1." };
  let clock = 1;
  const out = [s];
  const put = (n: Partial<Run>) => { s = { ...s, ...n }; out.push(s); };
  const visit = (u: string) => {
    for (const v of near(u)) {
      const e = id(u, v), mark = (kind: string) => ({ name: { ...s.name, [e]: kind } }), look = `${u} ${arrows ? "→" : "to"} ${v}`;
      if (s.name[e]) continue;
      if (!(v in s.start)) {
        put({ ...mark("tree"), stack: [...s.stack, v], start: { ...s.start, [v]: ++clock }, said: `${look}: ${v} is new, so go there. A tree edge.` });
        visit(v);
      } else if (!(v in s.end)) put({ ...mark("back"), said: `${look}: ${v} is still open, below us on the stack. A back edge, so there's a cycle.` });
      else if (s.start[v] > s.start[u]) put({ ...mark("forward"), said: `${look}: ${v} is finished, and it started after ${u}. A forward edge.` });
      else put({ ...mark("cross"), said: `${look}: ${v} was finished before ${u} started. A cross edge.` });
    }
    const up = s.stack[s.stack.length - 2];
    put({ stack: s.stack.slice(0, -1), end: { ...s.end, [u]: ++clock }, said: `Nothing left at ${u}. It finishes at time ${clock}${up ? `, back up to ${up}` : ", and the search is over"}.` });
  };
  visit("1");
  return out;
}
const RUNS = [play(true), play(false)];

export function DepthLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [way, setWay] = useState(0);
  const [at, setAt] = useState(0);
  const run = RUNS[way], last = run.length - 1, s = run[at];
  const arrows = way === 0, now = s.stack[s.stack.length - 1];
  const edges: Edge[] = parseEdges(G).map((e) => { const k = s.name[`${e.u}>${e.v}`]; return { ...e, one: arrows, w: k && k !== "tree" ? k : undefined }; });
  const depth: Record<string, number> = {};
  run.forEach((x) => x.stack.forEach((n, i) => { depth[n] = i; }));
  const T = NODES.length * 2, U = 340 / T, rows = Math.max(...Object.values(depth)) + 1, clock = Math.max(0, ...Object.values(s.start), ...Object.values(s.end));

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: accent }}>
        {["with arrows", "without arrows"].map((t, i) => (
          <button key={t} className={`pick${i === way ? " on" : ""}`} style={i === way ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === way} onClick={() => { setWay(i); setAt(0); }}>{t}</button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 24px", alignItems: "flex-start" }}>
        <div style={{ flex: "1.2 1 290px", minWidth: 0 }}>
          <GraphDraw
            g={edges}
            at={AT}
            unit={84}
            accent={accent}
            tone={(n) => (n === now ? "on" : s.stack.includes(n) ? "warm" : n in s.end ? "soft" : undefined)}
            edgeTone={(u, v) => (s.name[`${u}>${v}`] === "tree" ? "on" : s.name[`${u}>${v}`] === "back" ? "warm" : undefined)}
            sub={(n) => (n in s.start ? `${s.start[n]}–${s.end[n] ?? ""}` : undefined)}
            label={`Seven nodes. ${NODES.filter((n) => n in s.start).map((n) => `${n} started at ${s.start[n]}${n in s.end ? ` and finished at ${s.end[n]}` : ""}`).join("; ")}`}
          />
        </div>
        <div style={{ flex: "1 1 250px", minWidth: 0 }}>
          <div style={{ fontSize: 13.5, color: "var(--muted)" }}>on the stack now</div>
          <div style={{ fontSize: 15.5, fontWeight: 700, color: "var(--ink)", minHeight: 28 }}>{s.stack.join(" → ") || "empty"}</div>
          <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "8px 0 4px" }}>from start to finish</div>
          <svg viewBox={`0 0 344 ${rows * 21 + 4}`} style={{ display: "block", width: "100%", maxWidth: 380 }} role="img" aria-label="One bar per node, from its start time to its finish time">
            {NODES.filter((n) => n in s.start).map((n) => {
              const x = 2 + (s.start[n] - 1) * U, w = ((s.end[n] ?? clock) - s.start[n] + 1) * U - 3, open = !(n in s.end);
              return (
                <g key={`${way}${n}`}>
                  <rect x={Math.round(x * 10) / 10} y={2 + depth[n] * 21} width={Math.round(w * 10) / 10} height={18} rx={5} fill={open ? "var(--c-neural)" : `color-mix(in srgb, ${accent} 26%, var(--surface))`} stroke={open ? "var(--c-neural)" : accent} />
                  <text x={Math.round((x + 6) * 10) / 10} y={15.5 + depth[n] * 21} fontSize={13} fontWeight={700} fill={open ? "var(--surface)" : "var(--ink)"}>{n}</text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 14 }}>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={at === last} onClick={() => setAt(at + 1)}>Step</button>
        <button className="btn" onClick={() => setAt(at === last ? 0 : last)}>{at === last ? "Restart" : "Run it all"}</button>
        <span style={{ fontSize: 13, color: "var(--muted)" }}>{at} of {last}</span>
      </div>
      <div role="status" style={{ fontSize: 14, color: "var(--ink)", marginTop: 10, minHeight: 42, lineHeight: 1.5 }}>{s.said}</div>
    </div>
  );
}
