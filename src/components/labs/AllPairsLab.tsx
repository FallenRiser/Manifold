"use client";

import { useState } from "react";
import { GraphDraw, parseEdges } from "@/components/drawings";

// The table of distances between every two of four places. In each round one more place may be used as a stop
// on the way. Every improvement is listed with the two old numbers it was made of.

const NODES = ["1", "2", "3", "4"];
const AT: Record<string, [number, number]> = { 1: [0, 0], 2: [1.7, 0], 3: [1.7, 1.5], 4: [0, 1.5] };
const PRESETS = [
  { name: "all positive", g: "1>2:4 1>3:9@0.3 2>3:1 3>4:2 4>1:3 2>4:8@0.3" },
  { name: "with a negative road", g: "1>2:4 1>3:9@0.3 2>3:-2 3>4:2 4>1:3 2>4:8@0.3" },
];
const BIG = Infinity, neat = (v: number) => (v === BIG ? "∞" : String(v).replace("-", "−"));
type Round = { d: number[][]; news: { i: number; j: number; was: number; a: number; b: number }[] };

function rounds(g: string): Round[] {
  const d = NODES.map((_, i) => NODES.map((_, j) => (i === j ? 0 : BIG)));
  for (const e of parseEdges(g)) d[NODES.indexOf(e.u)][NODES.indexOf(e.v)] = Number(e.w);
  const out: Round[] = [{ d: d.map((r) => [...r]), news: [] }];
  for (let k = 0; k < 4; k++) {
    const news: Round["news"] = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const a = d[i][k], b = d[k][j];
      if (a + b < d[i][j]) { news.push({ i, j, was: d[i][j], a, b }); d[i][j] = a + b; }
    }
    out.push({ d: d.map((r) => [...r]), news });
  }
  return out;
}

export function AllPairsLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [at, setAt] = useState(0);
  const all = rounds(PRESETS[pick].g), now = all[at], k = at - 1;
  const fresh = (i: number, j: number) => now.news.some((n) => n.i === i && n.j === j);

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {PRESETS.map((p, i) => <button key={p.name} className={`pick${i === pick ? " on" : ""}`} style={i === pick ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === pick} onClick={() => { setPick(i); setAt(0); }}>{p.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "16px 30px", alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 220px", minWidth: 0 }}>
          <GraphDraw g={PRESETS[pick].g} at={AT} unit={92} max={260} accent={accent} label="Four places joined by one-way roads"
            tone={(n) => (Number(n) === at ? "on" : Number(n) < at ? "soft" : undefined)} />
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
            <button className="btn btn-fam" disabled={at === 4} onClick={() => setAt(at + 1)}>{at === 4 ? "All stops allowed" : `Allow stops at ${at + 1}`}</button>
          </div>
        </div>
        <table style={{ borderCollapse: "separate", borderSpacing: 4, fontSize: 16, fontVariantNumeric: "tabular-nums", color: "var(--ink)" }}>
          <thead>
            <tr><th style={{ ...cell, fontSize: 12.5, color: "var(--muted)", fontWeight: 500 }}>from \ to</th>{NODES.map((n) => <th key={n} style={{ ...cell, color: Number(n) === at ? accent : "var(--muted)" }}>{n}</th>)}</tr>
          </thead>
          <tbody>
            {now.d.map((row, i) => (
              <tr key={i}>
                <th style={{ ...cell, color: i === k ? accent : "var(--muted)" }}>{i + 1}</th>
                {row.map((v, j) => (
                  <td key={j} style={{ ...cell, borderRadius: 7, fontWeight: fresh(i, j) ? 700 : 500, background: fresh(i, j) ? accent : i === k || j === k ? `color-mix(in srgb, ${accent} 14%, var(--surface))` : "var(--surface)", color: fresh(i, j) ? "var(--surface)" : v === BIG ? "var(--faint)" : "var(--ink)", border: "1px solid var(--border)" }}>{neat(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", minHeight: 76, marginTop: 12 }}>
        {at === 0 ? "Direct roads only. ∞ means there is no direct road."
          : now.news.length === 0 ? `Stopping at ${at} as well doesn’t improve anything.`
          : <>Stopping at {at} helps {now.news.length === 1 ? "once" : `${now.news.length} times`}: {now.news.map((n, i) => (
              <span key={i} style={{ whiteSpace: "nowrap" }}>{n.i + 1} to {n.j + 1} is now {neat(n.a)} {n.b < 0 ? "−" : "+"} {neat(Math.abs(n.b))} = <b>{neat(n.a + n.b)}</b>{i < now.news.length - 1 ? "; " : "."}</span>
            ))}</>}
      </div>
    </div>
  );
}

const cell: React.CSSProperties = { padding: "7px 0", width: 46, textAlign: "center" };
