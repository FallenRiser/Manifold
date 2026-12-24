"use client";

import { useState } from "react";
import { CellRow } from "@/components/drawings";

// Nine keys going into an open-addressing table of 11 slots, one at a time, under three probing rules.
// The slots the newest key looked at are numbered in the order it looked. The totals under the table come
// from running all three rules on the same keys.

const M = 11;
const LISTS = [
  { name: "mixed keys", keys: [14, 30, 52, 83, 63, 71, 95, 86, 75] },
  { name: "keys that want the same slots", keys: [70, 36, 69, 49, 41, 19, 59, 80, 47] },
];
const RULES = [
  { name: "next slot", at: (h: number, _k: number, i: number) => (h + i) % M, says: "one slot further each time" },
  { name: "squares", at: (h: number, _k: number, i: number) => (h + i * i) % M, says: "1, 4, 9, … slots from the first" },
  { name: "second hash", at: (h: number, k: number, i: number) => (h + i * (1 + (k % 7))) % M, says: "a step that depends on the key: 1 + (key mod 7)" },
];

function fill(keys: number[], rule: (typeof RULES)[number]) {
  const slots: (number | null)[] = Array(M).fill(null);
  let path: number[] = [], total = 0;
  for (const k of keys) {
    path = [];
    for (let i = 0; i < 4 * M; i++) {
      const s = rule.at(k % M, k, i);
      path.push(s);
      if (slots[s] === null) { slots[s] = k; break; }
    }
    total += path.length;
  }
  return { slots, path, total };
}

export function ProbeLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [list, setList] = useState(0);
  const [rule, setRule] = useState(0);
  const [n, setN] = useState(4);
  const all = LISTS[list].keys, keys = all.slice(0, n), last = keys[n - 1], next = all[n];
  const runs = RULES.map((x) => fill(keys, x));
  const { slots, path } = runs[rule];
  const most = Math.max(...RULES.map((x) => Math.max(...LISTS.map((l) => fill(l.keys, x).total))));
  const marks: Record<string, number> = {};
  path.forEach((s, i) => { marks[`${i + 1}${["st", "nd", "rd"][i] ?? "th"}`] = s; });
  const picks = (names: string[], on: number, set: (i: number) => void) => (
    <div className="picks" style={{ ["--ask" as string]: accent }}>
      {names.map((x, i) => <button key={x} className={`pick${i === on ? " on" : ""}`} style={i === on ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === on} onClick={() => set(i)}>{x}</button>)}
    </div>
  );

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 26px", marginBottom: 14 }}>
        <div><div style={small}>when a slot is taken, try</div>{picks(RULES.map((x) => x.name), rule, setRule)}</div>
        <div><div style={small}>what arrives</div>{picks(LISTS.map((x) => x.name), list, setList)}</div>
      </div>
      <CellRow cells={slots} label={`The table of ${M} slots after ${n} keys`} size={28} max={430} marks={marks} tone={(i) => (slots[i] === last ? "on" : path.includes(i) ? "soft" : undefined)} accent={accent} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", margin: "12px 0" }}>
        <button className="btn" disabled={n === 1} onClick={() => setN(n - 1)}>Back</button>
        <button className="btn btn-fam" disabled={n === all.length} onClick={() => setN(n + 1)}>{next === undefined ? "All in" : `Put in ${next}`}</button>
        <span style={{ fontSize: 13.5, color: "var(--muted)" }}>{n} of {M} slots full</span>
      </div>
      <div role="status" style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.6, minHeight: 46 }}>
        {last} mod {M} = {last % M}. {path.length === 1 ? "That slot was free, so one look was enough." : `Taken. It looked at ${path.join(", ")}: ${path.length} looks.`}{" "}
        <span style={{ color: "var(--muted)" }}>The rule: {RULES[rule].says}.</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "6px 12px", alignItems: "center", fontSize: 13.5, color: "var(--ink)", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <span style={{ ...small, gridColumn: "1 / -1", margin: 0 }}>looks so far, all {n} keys together</span>
        {RULES.map((x, i) => (
          <span key={x.name} style={{ display: "contents" }}>
            <span style={{ fontWeight: i === rule ? 700 : 400 }}>{x.name}</span>
            <span style={{ height: 16, borderRadius: 5, background: "var(--surface-2)", overflow: "hidden" }}><i style={{ display: "block", height: "100%", width: `${Math.round((runs[i].total / most) * 1000) / 10}%`, borderRadius: 5, background: i === rule ? accent : "var(--border-strong)" }} /></span>
            <b style={{ textAlign: "right" }}>{runs[i].total}</b>
          </span>
        ))}
      </div>
    </div>
  );
}

const small: React.CSSProperties = { fontSize: 13, color: "var(--muted)", marginBottom: 6 };
