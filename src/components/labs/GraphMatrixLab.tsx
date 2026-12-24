"use client";

import { useState } from "react";
import { GraphDraw } from "@/components/drawings";

// Six dots. Tap two of them, or a square of the matrix, to join or unjoin the pair. Everything in the
// readout is counted from the matrix: degrees are row sums, pieces come from walking the graph.

const N = 6;
const AT: Record<string, [number, number]> = { 1: [0.9, 0], 2: [2.1, 0], 3: [2.8, 1], 4: [2.1, 2], 5: [0.9, 2], 6: [0.2, 1] };
const ALL = Array.from({ length: N }, (_, i) => i).flatMap((i) => Array.from({ length: N - i - 1 }, (_, j) => `${i + 1}-${i + j + 2}`));
const START = ["1-2", "1-6", "2-6", "3-4"];

export function GraphMatrixLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [edges, setEdges] = useState<string[]>(START);
  const [held, setHeld] = useState<string | null>(null);

  const on = (i: number, j: number) => edges.includes(`${Math.min(i, j)}-${Math.max(i, j)}`);
  const toggle = (i: number, j: number) => {
    const e = `${Math.min(i, j)}-${Math.max(i, j)}`;
    setEdges((v) => (v.includes(e) ? v.filter((x) => x !== e) : [...v, e]));
  };
  const tap = (id: string) => {
    if (held && held !== id) toggle(Number(held), Number(id));
    setHeld(held ? null : id);
  };

  const dots = Array.from({ length: N }, (_, i) => i + 1);
  const degree = dots.map((i) => dots.filter((j) => i !== j && on(i, j)).length);
  const piece: number[] = Array(N + 1).fill(0);
  let pieces = 0;
  for (const s of dots) {
    if (piece[s]) continue;
    const todo = [s];
    piece[s] = ++pieces;
    while (todo.length) {
      const u = todo.pop()!;
      for (const v of dots) if (u !== v && on(u, v) && !piece[v]) { piece[v] = pieces; todo.push(v); }
    }
  }
  const m = edges.length, loops = m - (N - pieces);

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 26px", alignItems: "center" }}>
        <div style={{ flex: "1 1 230px", minWidth: 0 }}>
          <GraphDraw
            g={edges.map((e) => ({ u: e[0], v: e[2], one: false, at: 0.5 }))}
            at={AT}
            unit={86}
            accent={accent}
            onPick={tap}
            tone={(n) => (n === held ? "on" : degree[Number(n) - 1] ? "soft" : undefined)}
            label={`Six dots joined by ${m} edges, in ${pieces} ${pieces === 1 ? "piece" : "pieces"}`}
          />
        </div>
        <div style={{ flex: "0 1 268px" }}>
          <div style={{ display: "grid", gridTemplateColumns: `20px repeat(${N}, minmax(0, 30px)) auto`, gap: 3, alignItems: "center", fontVariantNumeric: "tabular-nums" }}>
            <span />
            {dots.map((j) => <span key={j} style={{ ...head, textAlign: "center" }}>{j}</span>)}
            <span style={{ ...head, paddingLeft: 6 }}>degree</span>
            {dots.map((i) => (
              <span key={i} style={{ display: "contents" }}>
                <span style={head}>{i}</span>
                {dots.map((j) => {
                  const a = i !== j && on(i, j);
                  return (
                    <button
                      key={j}
                      disabled={i === j}
                      aria-pressed={a}
                      aria-label={i === j ? `${i} with itself` : `${i} and ${j}, ${a ? "joined" : "not joined"}`}
                      onClick={() => { setHeld(null); toggle(i, j); }}
                      style={{ aspectRatio: "1", border: 0, borderRadius: 7, padding: 0, fontSize: 14, fontWeight: 600, cursor: i === j ? "default" : "pointer", background: a ? accent : "var(--surface-2)", color: a ? "var(--surface)" : "var(--muted)", opacity: i === j ? 0.45 : 1 }}
                    >
                      {a ? 1 : 0}
                    </button>
                  );
                })}
                <b style={{ paddingLeft: 8, fontSize: 15, color: "var(--ink)" }}>{degree[i - 1]}</b>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 26px", alignItems: "center", marginTop: 16, fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
        <span>edges <b>{m}</b></span>
        <span>degrees added up <b>{degree.reduce((a, b) => a + b, 0)}</b></span>
        <span>pieces <b>{pieces}</b></span>
        <span>edges that only closed a loop <b>{loops}</b></span>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        <button className="btn" onClick={() => { setEdges([]); setHeld(null); }}>Clear</button>
        <button className="btn" onClick={() => { setEdges(ALL); setHeld(null); }}>Join every pair</button>
        <button className="btn" onClick={() => { setEdges(START); setHeld(null); }}>Start again</button>
      </div>
      <div role="status" style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 10, lineHeight: 1.55 }}>
        {held ? `Dot ${held} is picked up. Tap another dot to join or separate them.` : `${N} dots − ${m} edges + ${loops} closed ${loops === 1 ? "loop" : "loops"} = ${pieces} ${pieces === 1 ? "piece" : "pieces"}.`}
      </div>
    </div>
  );
}

const head: React.CSSProperties = { fontSize: 12, color: "var(--muted)" };
