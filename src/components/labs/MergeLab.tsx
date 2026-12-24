"use client";

import { useState } from "react";

// Joining two sorted rows, one comparison at a time. The reader deals the numbers 1 to 8 into the two rows
// and hunts for the deals that need the fewest and the most comparisons.

const DEALS = [
  { name: "mixed", left: [1, 4, 5, 6] },
  { name: "small ones on top", left: [1, 2, 3, 4] },
  { name: "taking turns", left: [1, 3, 5, 7] },
];
const ALL = [1, 2, 3, 4, 5, 6, 7, 8];
const S = 41, ROWS = [22, 92, 172];                     // cell size, and where the three rows start

/** the order items leave in, and how many of them a comparison placed */
function join(a: number[], b: number[]) {
  const order: number[] = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) order.push(a[i] <= b[j] ? a[i++] : b[j++]);
  return { order: [...order, ...a.slice(i), ...b.slice(j)], looks: order.length };
}

export function MergeLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [left, setLeft] = useState(DEALS[0].left);
  const [k, setK] = useState(3);
  const a = ALL.filter((v) => left.includes(v)), b = ALL.filter((v) => !left.includes(v));
  const { order, looks } = join(a, b);
  const last = looks + (order.length > looks ? 1 : 0);    // the final step copies what is left over
  const placed = k > looks ? order : order.slice(0, k);
  const rest = (row: number[]) => row.filter((v) => !placed.includes(v));
  const fronts = k < looks ? [rest(a)[0], rest(b)[0]] : [];
  const least = Math.min(a.length, b.length), most = least ? 7 : 0, over = k >= last;
  const deal = (row: number[]) => { setLeft(row); setK(0); };
  const move = (v: number) => deal(left.includes(v) ? left.filter((x) => x !== v) : [...left, v]);
  const same = (row: number[]) => row.length === left.length && row.every((v) => left.includes(v));

  const spot = (v: number) => {
    const out = placed.indexOf(v);
    if (out >= 0) return { x: out, y: ROWS[2] };
    return left.includes(v) ? { x: a.indexOf(v), y: ROWS[0] } : { x: b.indexOf(v), y: ROWS[1] };
  };
  const spare = order.length - looks;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {DEALS.map((d) => <button key={d.name} className={`pick${same(d.left) ? " on" : ""}`} style={same(d.left) ? undefined : { background: "var(--surface-2)" }} aria-pressed={same(d.left)} onClick={() => deal(d.left)}>{d.name}</button>)}
      </div>
      <svg viewBox={`0 0 ${8 * S + 6} ${ROWS[2] + S + 4}`} style={{ display: "block", width: "100%", maxWidth: 400, height: "auto" }} role="group" aria-label="Two sorted lists and the joined list">
        {["first list", "second list", "joined"].map((t, i) => <text key={t} x={3} y={ROWS[i] - 7} fontSize={13} fill="var(--muted)">{t}{i < 2 && (i ? b : a).length === 0 ? ", empty" : ""}</text>)}
        {ALL.map((_, i) => <rect key={i} x={3 + i * S + 1.5} y={ROWS[2]} width={S - 3} height={S - 3} rx={7} fill="none" stroke="var(--border)" strokeDasharray="3 3" />)}
        {ALL.map((v) => {
          const p = spot(v), front = fronts.includes(v), out = placed.includes(v);
          return (
            <g key={v} role="button" tabIndex={0} aria-label={`${v}, move to the other list`} style={{ cursor: "pointer" }} onClick={() => move(v)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); move(v); } }}>
              <rect x={3 + p.x * S + 1.5} y={p.y} width={S - 3} height={S - 3} rx={7} fill={front ? accent : out ? `color-mix(in srgb, ${accent} 22%, var(--surface))` : "var(--surface)"} stroke={front || out ? accent : "var(--border-strong)"} strokeWidth={1.7} />
              <text x={3 + p.x * S + S / 2} y={p.y + 25} textAnchor="middle" fontSize={16} fontWeight={600} fontFamily="ui-monospace, monospace" fill={front ? "var(--surface)" : "var(--ink)"}>{v}</text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, margin: "14px 0 10px" }}>
        <button className="btn" disabled={k === 0} onClick={() => setK(Math.min(k, last) - 1)}>Back</button>
        <button className="btn btn-fam" disabled={over} onClick={() => setK(k + 1)}>{k === looks && !over ? "Copy the rest" : "Compare"}</button>
        <button className="btn" onClick={() => setK(over ? 0 : last)}>{over ? "Restart" : "Run it all"}</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.55, minHeight: 45 }}>
        {over
          ? `Joined with ${looks} comparisons. The last ${spare === 1 ? "item was" : `${spare} items were`} copied without one.`
          : fronts.length ? `Compare ${fronts[0]} with ${fronts[1]}. The smaller one leaves.` : "One list has run out, so there's nothing left to compare."}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 16px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums", marginTop: 6 }}>
        <span>comparisons so far</span><b>{Math.min(k, looks)}</b>
        <span>possible for lists of {a.length} and {b.length}</span><b>{least === most ? least : `${least} to ${most}`}</b>
      </div>
    </div>
  );
}
