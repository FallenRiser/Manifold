"use client";

import { useState } from "react";
import { GraphDraw, parseEdges } from "@/components/drawings";

// Two towns on one set of dots. Two-way roads: close one road or one crossing and count the pieces. One-way
// roads: tap a crossing to see where you can go from it and from where you can get to it. Both at once is
// its strong piece.

const NODES = ["1", "2", "3", "4", "5", "6", "7", "8"];
const AT: Record<string, [number, number]> = { 1: [0, 0], 2: [0, 1.6], 3: [1.1, 0.8], 4: [2.2, 0.8], 5: [3.2, 0], 6: [3.2, 1.6], 7: [4.2, 0], 8: [4.2, 1.6] };
const TWO = "1-2 2-3 3-1 3-4 4-5 5-6 6-4 5-7 6-8";
const ONE = "1>2 2>3 3>1 3>4 4>5 5>6 6>4 5>7 8>6";
type Mode = "close" | "oneway";

function reach(from: string, next: (v: string) => string[]) {
  const seen = new Set([from]), todo = [from];
  while (todo.length) for (const v of next(todo.pop()!)) if (!seen.has(v)) { seen.add(v); todo.push(v); }
  return seen;
}

export function CutLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [mode, setMode] = useState<Mode>("close");
  const [road, setRoad] = useState<string | null>(null);
  const [node, setNode] = useState<string | null>(null);
  const [from, setFrom] = useState("4");

  const roads = TWO.split(" "), arrows = parseEdges(ONE);
  const shut = (u: string, v: string) => road === `${u}-${v}` || u === node || v === node;
  const open = parseEdges(TWO).filter((e) => !shut(e.u, e.v));
  const left = NODES.filter((n) => n !== node);
  const pieces: string[][] = [];
  for (const n of left) if (!pieces.some((p) => p.includes(n))) pieces.push([...reach(n, (v) => open.flatMap((e) => (e.u === v ? [e.v] : e.v === v ? [e.u] : [])))]);
  const what = road ? `road ${road.replace("-", "–")}` : node ? `crossing ${node}` : null;
  const sayClose = !what ? "Everything is open: one piece. Close a road below, or tap a crossing."
    : pieces.length === 1 ? `Without ${what} it still hangs together.`
    : `Without ${what} it falls into ${pieces.length} pieces: ${pieces.map((p) => p.sort().join(" ")).join(" | ")}.`;

  const ahead = reach(from, (v) => arrows.filter((e) => e.u === v).map((e) => e.v)), back = reach(from, (v) => arrows.filter((e) => e.v === v).map((e) => e.u));
  const both = NODES.filter((n) => ahead.has(n) && back.has(n));
  const list = (s: Set<string>) => [...s].sort().join(" ");

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {([["close", "two-way roads"], ["oneway", "one-way roads"]] as const).map(([m, t]) => <button key={m} className={`pick${m === mode ? " on" : ""}`} style={m === mode ? undefined : { background: "var(--surface-2)" }} aria-pressed={m === mode} onClick={() => setMode(m)}>{t}</button>)}
      </div>
      {mode === "close" ? (
        <>
          <GraphDraw g={TWO} at={AT} accent={accent} max={480} onPick={(n) => { setNode(n === node ? null : n); setRoad(null); }}
            tone={(n) => (n === node ? "dim" : pieces.length > 1 && !pieces[0].includes(n) ? (pieces[1].includes(n) ? "warm" : "on") : "soft")}
            edgeTone={(u, v) => (shut(u, v) ? "dim" : undefined)} label={sayClose} />
          <div className="picks" style={{ margin: "12px 0", ["--ask" as string]: accent }}>
            {roads.map((e) => <button key={e} className={`pick${e === road ? " on" : ""}`} style={e === road ? undefined : { background: "var(--surface-2)" }} aria-pressed={e === road} onClick={() => { setRoad(e === road ? null : e); setNode(null); }}>{e.replace("-", "–")}</button>)}
          </div>
          <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", minHeight: 46 }}>{sayClose}</div>
        </>
      ) : (
        <>
          <GraphDraw g={ONE} at={AT} accent={accent} max={480} onPick={setFrom}
            tone={(n) => (n === from ? "on" : both.includes(n) ? "soft" : ahead.has(n) ? "warm" : back.has(n) ? undefined : "dim")}
            label={`From ${from} you reach ${list(ahead)}. ${from} is reached from ${list(back)}.`} />
          <div role="status" style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 16px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums", marginTop: 12 }}>
            <span>from {from} you can get to</span><b>{list(ahead)}</b>
            <span>you can get to {from} from</span><b>{list(back)}</b>
            <span style={{ color: accent }}>both, so its strong piece</span><b style={{ color: accent }}>{both.join(" ")}</b>
          </div>
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 8 }}>Tap another crossing. Orange ones can be reached, but there&rsquo;s no way back.</div>
        </>
      )}
    </div>
  );
}
