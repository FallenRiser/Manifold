"use client";

import { useState } from "react";
import { TreeDraw, type Tree } from "@/components/drawings";

// The same seven keys, in whatever order you feed them. The order decides the shape, the shape decides how
// many looks a search takes, and the bars show the only fact a search uses: the key must lie between the
// last key it went right from and the last key it went left from.

const KEYS = [2, 4, 6, 8, 10, 12, 14], TOP = 16;
const ORDERS = [
  { name: "mixed", order: [6, 12, 2, 10, 14, 4, 8] },
  { name: "sorted", order: KEYS },
  { name: "middle first", order: [8, 4, 12, 2, 6, 10, 14] },
  { name: "from both ends", order: [2, 14, 4, 12, 6, 10, 8] },
];

const insert = (t: Tree | undefined, k: number): Tree =>
  !t ? { v: String(k) } : k < Number(t.v) ? { ...t, l: insert(t.l, k) } : { ...t, r: insert(t.r, k) };
const height = (t?: Tree): number => (t ? 1 + Math.max(height(t.l), height(t.r)) : -1);

export function SearchTreeLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [order, setOrder] = useState(ORDERS[0].order);
  const [want, setWant] = useState(9);
  const root = order.reduce<Tree | undefined>(insert, undefined);

  // the search: each look narrows (lo, hi)
  const looks: { key: number; lo: number; hi: number; found: boolean }[] = [];
  for (let t = root, lo = 0, hi = TOP; t; ) {
    const key = Number(t.v), found = key === want;
    if (want < key) hi = key; else lo = found ? lo : key;
    looks.push({ key, lo, hi, found });
    t = found ? undefined : want < key ? t.l : t.r;
  }
  const seen = new Set(looks.map((l) => String(l.key))), end = looks[looks.length - 1];
  const pc = (v: number) => `${(v / TOP) * 100}%`;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 10, ["--ask" as string]: accent }}>
        {ORDERS.map((o) => {
          const on = o.order.join() === order.join();
          return <button key={o.name} className={`pick${on ? " on" : ""}`} style={on ? undefined : { background: "var(--surface-2)" }} aria-pressed={on} onClick={() => setOrder(o.order)}>{o.name}</button>;
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginBottom: 14, fontSize: 13.5, color: "var(--muted)" }}>
        <span>or your own order:</span>
        {KEYS.map((k) => <button key={k} className="btn" style={{ padding: "5px 10px", minWidth: 36 }} disabled={order.includes(k)} aria-label={`Insert ${k}`} onClick={() => setOrder([...order, k])}>{k}</button>)}
        <button className="btn" style={{ padding: "5px 10px" }} disabled={!order.length} onClick={() => setOrder([])}>Empty it</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start" }}>
        <div style={{ flex: "1.2 1 270px", minWidth: 0 }}>
          {root
            ? <TreeDraw t={root} label={`Search tree of height ${height(root)}, built in the order ${order.join(", ")}`} gap={42} max={330} accent={accent} tone={(v) => (v === String(want) && seen.has(v) ? "warm" : seen.has(v) ? "on" : undefined)} />
            : <div style={{ fontSize: 14, color: "var(--muted)", padding: "30px 0" }}>Empty. Press a number to insert it.</div>}
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 8 }}>arrived in the order {order.length ? order.join(", ") : "…"}</div>
        </div>
        <div style={{ flex: "1 1 220px", minWidth: 0 }}>
          <label style={{ fontSize: 14, color: "var(--ink)", display: "block" }}>look for <b>{want}</b>
            <input type="range" min={1} max={15} value={want} onChange={(e) => setWant(Number(e.target.value))} style={{ width: "100%", accentColor: accent, marginTop: 4 }} />
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "5px 10px", alignItems: "center", margin: "12px 0", fontSize: 13.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
            {looks.map((l) => (
              <span key={l.key} style={{ display: "contents" }}>
                <span style={{ textAlign: "right" }}>{l.key}</span>
                <span style={{ position: "relative", height: 15, borderRadius: 5, background: "var(--surface-2)", overflow: "hidden" }} title={l.found ? "found" : `between ${l.lo} and ${l.hi}`}>
                  <i style={{ position: "absolute", top: 0, bottom: 0, left: l.found ? `calc(${pc(l.key)} - 4px)` : pc(l.lo), width: l.found ? 8 : pc(l.hi - l.lo), borderRadius: 5, background: l.found ? "var(--c-neural)" : accent, transition: "left .3s, width .3s" }} />
                </span>
              </span>
            ))}
          </div>
          <div role="status" style={{ fontSize: 14, color: "var(--ink)", lineHeight: 1.55 }}>
            {!end ? "Nothing to look at." : `${looks.length} look${looks.length > 1 ? "s" : ""}. ${end.found ? `Found ${want}.` : `${want} isn’t here: it would hang below ${end.key}, on the ${want < end.key ? "left" : "right"}.`}`}
          </div>
          <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 4 }}>{root && `Height ${height(root)}, so the longest search takes ${height(root) + 1}.`}</div>
        </div>
      </div>
    </div>
  );
}
