"use client";

import { useState } from "react";
import { GraphDraw, parseEdges, type Edge } from "@/components/drawings";

// Dijkstra's method, one settled place per step, with the table you would keep on paper. The second
// graph differs in one edge, B to A, which costs -4 instead of 4. The last row gives the real distances,
// worked out by relaxing every edge again and again, so the reader sees which settled numbers were wrong.

const NODES = ["S", "A", "B", "C", "D", "T"];
const AT: Record<string, [number, number]> = { S: [0, 0.7], A: [1.1, 0], B: [1.1, 1.4], C: [2.3, 0], D: [2.3, 1.4], T: [3.4, 0.7] };
const make = (ba: number) => `S>A:4 S>B:6 B>A:${ba} A>C:8 B>D:4 D>C:1 C>T:3 D>T:6`;
const PRESETS = [{ name: "all positive", g: make(4) }, { name: "B to A costs −4", g: make(-4) }];
const BIG = Infinity;

type Row = { u: string; d: Record<string, number>; changed: string[]; prev: Record<string, string>; settled: string[]; says: string };
const neat = (v: number) => (v === BIG ? "∞" : String(v).replace("-", "−"));
const add = (a: number, w: number) => `${neat(a)} ${w < 0 ? "−" : "+"} ${Math.abs(w)} = ${neat(a + w)}`;

function walk(edges: Edge[]): Row[] {
  const d: Record<string, number> = Object.fromEntries(NODES.map((v) => [v, v === "S" ? 0 : BIG]));
  const prev: Record<string, string> = {}, settled: string[] = [];
  const rows: Row[] = [{ u: "", d: { ...d }, changed: [], prev: {}, settled: [], says: "S is 0 away from itself. Nothing else has been reached yet." }];
  while (settled.length < NODES.length) {
    const u = NODES.filter((v) => !settled.includes(v)).reduce((a, b) => (d[b] < d[a] ? b : a));
    settled.push(u);
    const changed: string[] = [], bits: string[] = [];
    for (const e of edges.filter((x) => x.u === u)) {
      const w = Number(e.w), offer = d[u] + w;
      if (settled.includes(e.v)) bits.push(`It offers ${e.v} ${add(d[u], w)}, but ${e.v} is already settled at ${neat(d[e.v])}.`);
      else if (offer < d[e.v]) { bits.push(`It offers ${e.v} ${add(d[u], w)}${d[e.v] === BIG ? "" : `, better than ${neat(d[e.v])}`}.`); d[e.v] = offer; prev[e.v] = u; changed.push(e.v); }
      else bits.push(`It offers ${e.v} ${add(d[u], w)}, no better than ${neat(d[e.v])}.`);
    }
    rows.push({ u, d: { ...d }, changed, prev: { ...prev }, settled: [...settled], says: [`${u} is the nearest unsettled place, so ${neat(d[u])} is final.`, ...bits].join(" ") });
  }
  return rows;
}

function real(edges: Edge[]) {
  const d: Record<string, number> = Object.fromEntries(NODES.map((v) => [v, v === "S" ? 0 : BIG]));
  for (let i = 1; i < NODES.length; i++) for (const e of edges) d[e.v] = Math.min(d[e.v], d[e.u] + Number(e.w));
  return d;
}

export function DijkstraLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [at, setAt] = useState(0);
  const edges = parseEdges(PRESETS[pick].g), rows = walk(edges), last = rows.length - 1;
  const now = rows[at], truth = real(edges), wrong = NODES.filter((v) => rows[last].d[v] !== truth[v]);
  const go = (i: number, k: number) => { setPick(i); setAt(k); };

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {PRESETS.map((p, i) => <button key={p.name} className={`pick${i === pick ? " on" : ""}`} style={i === pick ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === pick} onClick={() => go(i, 0)}>{p.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
        <div style={{ flex: "1.2 1 280px", minWidth: 0 }}>
          <GraphDraw g={edges.map((e) => ({ ...e, w: neat(Number(e.w)) }))} at={AT} unit={86} accent={accent} label="Six places joined by one-way roads, with the cost of each"
            tone={(v) => (v === now.u ? "on" : now.settled.includes(v) ? "soft" : undefined)}
            edgeTone={(u, v) => (now.prev[v] === u ? (now.settled.includes(v) ? "on" : "soft") : u === "B" && v === "A" && pick === 1 ? "warm" : undefined)}
            sub={(v) => neat(now.d[v])} above={["A", "C"]} />
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
            <button className="btn btn-fam" disabled={at === last} onClick={() => setAt(at + 1)}>Step</button>
            <button className="btn" disabled={at === 0} onClick={() => setAt(0)}>Restart</button>
          </div>
        </div>
        <div style={{ flex: "1 1 250px", minWidth: 0 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", maxWidth: 330, fontSize: 14, fontVariantNumeric: "tabular-nums", color: "var(--ink)" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border-strong)" }}>
                <th style={{ ...cell, textAlign: "left", fontWeight: 500, color: "var(--muted)" }}>settle</th>
                {NODES.map((v) => <th key={v} style={cell}>{v}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((w, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--border)", visibility: i <= at ? "visible" : "hidden" }}>
                  <td style={{ ...cell, textAlign: "left", color: "var(--muted)" }}>{w.u || "start"}</td>
                  {NODES.map((v) => {
                    const here = v === w.u, before = w.settled.includes(v) && !here, fresh = w.changed.includes(v);
                    return <td key={v} style={{ ...cell, color: here ? "var(--surface)" : fresh ? accent : before || w.d[v] === BIG ? "var(--faint)" : "var(--ink)", background: here ? accent : "transparent", borderRadius: here ? 6 : 0, fontWeight: here || fresh ? 700 : 400 }}>{neat(w.d[v])}</td>;
                  })}
                </tr>
              ))}
              <tr style={{ visibility: at === last ? "visible" : "hidden" }}>
                <td style={{ ...cell, textAlign: "left", color: "var(--muted)" }}>really</td>
                {NODES.map((v) => <td key={v} style={{ ...cell, fontWeight: 700, color: wrong.includes(v) ? "var(--c-neural)" : "var(--ink)" }}>{neat(truth[v])}</td>)}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div role="status" style={{ fontSize: 14.5, color: "var(--ink)", marginTop: 10, minHeight: 66, lineHeight: 1.5 }}>
        {now.says}{at === last && (wrong.length ? ` Finished, and ${wrong.length} settled numbers are wrong: ${wrong.join(", ")}.` : " Finished, and every number is right.")}
      </div>
    </div>
  );
}

const cell: React.CSSProperties = { padding: "4px 5px", textAlign: "center" };
