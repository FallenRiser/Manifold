"use client";

import { useState } from "react";
import { GraphDraw, parseEdges } from "@/components/drawings";

// Breadth-first search from node 1, one node at a time. Each step takes the front of the queue, looks at
// its neighbours and adds the new ones. Changing the neighbour order changes the tree and the visiting
// order. It never changes the distances.

const G = `1-2 1-3 1-4 2-3 2-5 3-5 3-6 4-7 6-7 5-8 6-8 7-9`;
const AT: Record<string, [number, number]> = { 1: [0, 1], 2: [1.1, 0], 3: [1.15, 1], 4: [1.1, 2], 5: [2.25, 0.1], 6: [2.3, 1.05], 7: [2.25, 2], 8: [3.4, 0.5], 9: [3.4, 1.8] };
const EDGES = parseEdges(G);
const near = (u: string) => EDGES.flatMap((e) => (e.u === u ? [e.v] : e.v === u ? [e.u] : [])).sort();

type State = { queue: string[]; dist: Record<string, number>; from: Record<string, string>; left: string[]; said: string };

function run(steps: number, flip: boolean): State {
  const s: State = { queue: ["1"], dist: { 1: 0 }, from: {}, left: [], said: "Node 1 is waiting in the queue, 0 away from itself." };
  for (let i = 0; i < steps; i++) {
    const u = s.queue.shift()!;
    const ns = flip ? near(u).reverse() : near(u);
    const fresh = ns.filter((v) => !(v in s.dist));
    for (const v of fresh) { s.dist[v] = s.dist[u] + 1; s.from[v] = u; s.queue.push(v); }
    s.left.push(u);
    s.said = `Took ${u} from the front and looked at ${ns.join(", ")}. ${fresh.length ? `New, ${s.dist[u] + 1} away: ${fresh.join(", ")}.` : "Nothing new."}`;
  }
  return s;
}

export function LayersLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [flip, setFlip] = useState(false);
  const [at, setAt] = useState(0);
  const s = run(at, flip), total = Object.keys(AT).length, now = s.left[at - 1];
  const waiting = [...new Set(s.queue.map((v) => s.dist[v]))];

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: accent }}>
        {["smallest neighbour first", "largest neighbour first"].map((t, i) => {
          const on = flip === Boolean(i);
          return <button key={t} className={`pick${on ? " on" : ""}`} style={on ? undefined : { background: "var(--surface-2)" }} aria-pressed={on} onClick={() => { setFlip(Boolean(i)); setAt(0); }}>{t}</button>;
        })}
      </div>
      <GraphDraw
        g={EDGES}
        at={AT}
        accent={accent}
        max={440}
        tone={(n) => (n === now ? "on" : s.queue.includes(n) ? "warm" : n in s.dist ? "soft" : undefined)}
        edgeTone={(u, v) => (s.from[v] === u || s.from[u] === v ? "on" : undefined)}
        sub={(n) => (n in s.dist ? `${s.dist[n]} away` : undefined)} above={["2", "5", "6"]}
        label={`Nine nodes. Found so far: ${Object.entries(s.dist).map(([n, d]) => `${n}, ${d} away`).join("; ")}`}
      />

      <div style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", gap: "8px 14px", alignItems: "center", marginTop: 12, fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
        <span style={{ color: "var(--muted)", fontSize: 13.5 }}>queue, front first</span>
        <span style={{ display: "flex", flexWrap: "wrap", gap: 6, minHeight: 34, alignItems: "center" }}>
          {s.queue.length ? s.queue.map((v) => (
            <span key={v} style={{ borderRadius: 8, padding: "5px 10px", background: "var(--c-neural)", color: "var(--surface)", fontWeight: 700 }}>{v}</span>
          )) : "empty"}
          {waiting.length > 0 && <span style={{ fontSize: 13, color: "var(--muted)" }}>{waiting.length === 1 ? `all ${waiting[0]} away` : `some ${waiting[0]} away, some ${waiting[1]}`}</span>}
        </span>
        <span style={{ color: "var(--muted)", fontSize: 13.5 }}>taken so far</span>
        <b>{s.left.join("  ") || "nobody"}</b>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 14 }}>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={at === total} onClick={() => setAt(at + 1)}>Step</button>
        <button className="btn" onClick={() => setAt(at === total ? 0 : total)}>{at === total ? "Restart" : "Run it all"}</button>
      </div>
      <div role="status" style={{ fontSize: 14, color: "var(--ink)", marginTop: 10, minHeight: 42, lineHeight: 1.5 }}>
        {s.said}{at === total ? " The queue is empty, so everything reachable has been found." : ""}
      </div>
    </div>
  );
}
