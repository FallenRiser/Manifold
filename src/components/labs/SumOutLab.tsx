"use client";

import { useState } from "react";
import { NetDraw } from "@/components/netDraw";
import { orders, parseNet, sumOut, tablesOf } from "@/lib/bayes";

// Sum the variables out in any order. A line joins two letters that stand in one table. Whoever is summed out leaves a table about all
// its neighbours, so they get joined. The size of each table and the best order are worked out here, by trying every order.

export const NETS = {
  "a chain": { net: "A; B|A; C|B; D|C; E|D", rows: "A . B . C . D . E", ask: "E", gap: 35 },
  "four patients": { net: "F; A|F; B|F; C|F; D|F", rows: ". B . C . / A . . . D / . . F . .", ask: "A", gap: 58 },
  "two rows": { net: "A; B|A; C|B; X|A; Y|BX; Z|CY", rows: "A . B . C / X . Y . Z", ask: "Z", gap: 58 },
} as const;
type Kind = keyof typeof NETS;
const ORCHID = "var(--c-theory)";
const cost = (net: string, order: string[]) => { const s = sumOut(tablesOf(parseNet(net)), order).steps.map((x) => x.rows); return { big: Math.max(...s), all: s.reduce((a, b) => a + b, 0) }; };

export function SumOutLab() {
  const [kind, setKind] = useState<Kind>("four patients");
  const [order, setOrder] = useState<string[]>([]);
  const { net, rows, ask, gap } = NETS[kind], letters = parseNet(net).map((v) => v.name), hidden = letters.filter((v) => v !== ask);
  const { steps, left } = sumOut(tablesOf(parseNet(net)), order), over = order.length === hidden.length;
  const near = new Set(left.flatMap((t) => t.flatMap((x, i) => t.slice(i + 1).map((y) => [x, y].sort().join("")))));
  const arrows = new Set(parseNet(net).flatMap((v) => v.parents.map((p) => [p, v.name].sort().join(""))));
  const best = over ? Math.min(...orders(hidden).map((o) => cost(net, o).big)) : 0, mine = order.length ? cost(net, order) : { big: 0, all: 0 };
  // the parents of one variable stand in one table too, so the arrows alone don't show every line
  return (
    <div className="not-prose">
      <div className="picks" style={{ ["--ask" as string]: ORCHID }}>
        {(Object.keys(NETS) as Kind[]).map((k) => <button key={k} className={`pick${kind === k ? " on" : ""}`} style={kind === k ? undefined : { background: "var(--surface-2)" }} aria-pressed={kind === k} onClick={() => { setKind(k); setOrder([]); }}>{k}</button>)}
      </div>
      <div style={{ fontSize: 14, color: "var(--ink)", marginTop: 12 }}>You want the chance of <b>{ask}</b>. Tap the others, one after another, to sum them out.</div>
      <NetDraw net={net} rows={rows} max={310} rise={82} gap={gap} extra={[...near].filter((e) => !arrows.has(e))} label={`letters that share a table are joined. Summed out: ${order.join(", ") || "nothing yet"}. Tables left: ${left.map((t) => t.join("")).join(", ")}`}
        onPick={(v) => { if (v !== ask && !order.includes(v)) setOrder([...order, v]); }} tone={(v) => (v === ask ? "warm" : order.includes(v) ? "dim" : "soft")}
        edgeTone={(u, v) => (near.has([u, v].sort().join("")) || order.includes(u) || order.includes(v) ? (order.includes(u) || order.includes(v) ? "dim" : undefined) : "dim")} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "6px 0 12px" }}>
        <button className="btn" disabled={!order.length} onClick={() => setOrder(order.slice(0, -1))}>One step back</button>
        <button className="btn" disabled={!order.length} onClick={() => setOrder([])}>Start again</button>
        <button className="btn btn-fam" onClick={() => setOrder(orders(hidden).sort((a, b) => cost(net, a).big - cost(net, b).big || cost(net, a).all - cost(net, b).all)[0])}>Show the best order</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.7, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px" }}>
        <div>Tables now: {left.map((t, i) => <span key={i}>{i ? ", " : ""}<b>{[...t].sort().join("")}</b></span>)}</div>
        {steps.map((s) => <div key={s.v}>Sum out <b>{s.v}</b>: build a table about {s.joined.join("")}, <b>{s.rows} rows</b>, and {s.left.length ? <>add up to {s.left.join("")}</> : <>it&rsquo;s used up</>}.</div>)}
        {!order.length && <div style={{ color: "var(--muted)" }}>Nothing is summed out yet.</div>}
        {over && <div style={{ marginTop: 4 }}><b>The largest table had {mine.big} rows, and all of them together {mine.all}. {mine.big === best ? "No order does better on the largest." : `The best order never needs more than ${best}.`}</b></div>}
      </div>
    </div>
  );
}
