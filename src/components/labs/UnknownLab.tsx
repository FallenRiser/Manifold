"use client";

import { useState } from "react";

// Three-valued logic, row by row. Each condition is evaluated with null for "unknown", exactly as SQL does it,
// and only true gets through WHERE.

type T = boolean | null;
const ROWS: [string, number | null][] = [["rice", 3], ["tea", 5], ["salt", null], ["oil", 8], ["milk", 5], ["jam", null]];
const not = (v: T): T => (v === null ? null : !v);
const or = (a: T, b: T): T => (a === true || b === true ? true : a === null || b === null ? null : false);
const eq = (x: number | null, y: number | null): T => (x === null || y === null ? null : x === y);
const gt = (x: number | null, y: number): T => (x === null ? null : x > y);
const isIn = (x: number | null, list: (number | null)[]): T => list.map((y) => eq(x, y)).reduce(or, false);
const CONDITIONS: { sql: string; f: (x: number | null) => T; note: string }[] = [
  { sql: "price > 5", f: (x) => gt(x, 5), note: "A missing price may or may not be above 5. So those two rows are unknown." },
  { sql: "price <> 5", f: (x) => not(eq(x, 5)), note: "Salt and jam don't show up, though nothing says that they cost 5." },
  { sql: "NOT (price > 5)", f: (x) => not(gt(x, 5)), note: "The opposite of unknown is unknown. The rows are missing here and in the opposite query." },
  { sql: "price > 5 OR price <= 5", f: (x) => or(gt(x, 5), not(gt(x, 5))), note: "This looks as if it must be true for every row. For a NULL it's unknown twice, and that stays unknown." },
  { sql: "price = NULL", f: () => null, note: "Always unknown, even for the rows that hold NULL. This query never returns anything." },
  { sql: "price IS NULL", f: (x) => x === null, note: "The right way to ask. IS NULL is true or false, and never unknown." },
  { sql: "price NOT IN (3, 5)", f: (x) => not(isIn(x, [3, 5])), note: "Only oil is certainly different from both." },
  { sql: "price NOT IN (3, NULL)", f: (x) => not(isIn(x, [3, null])), note: "Is 8 different from an unknown value? You can't say. One NULL in the list, and nothing gets through." },
];

export function UnknownLab() {
  const [k, setK] = useState(0);
  const c = CONDITIONS[k];
  const kept = ROWS.filter(([, p]) => c.f(p) === true);
  const nums = kept.map(([, p]) => p).filter((p): p is number => p !== null);
  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-metrics)" }}>
        {CONDITIONS.map((x, i) => <button key={x.sql} className={`pick${k === i ? " on" : ""}`} style={{ fontFamily: "ui-monospace, monospace", fontSize: 13.5, ...(k === i ? {} : { background: "var(--surface-2)" }) }} aria-pressed={k === i} onClick={() => setK(i)}>{x.sql}</button>)}
      </div>
      <div className="rowtable" style={{ ["--ask" as string]: "var(--c-metrics)" }}>
        <div className="rowtable-name">Pantry</div>
        <table>
          <thead><tr><th><span className="is-key">item</span></th><th>price</th><th>WHERE says</th><th>result</th></tr></thead>
          <tbody>
            {ROWS.map(([item, p]) => {
              const v = c.f(p);
              return (
                <tr key={item} className={v === true ? "on" : undefined}>
                  <td>{item}</td><td className={p === null ? "is-null" : undefined}>{p ?? "NULL"}</td>
                  <td style={{ fontWeight: 700, color: v === true ? "var(--good)" : v === false ? "var(--bad)" : "var(--warn)" }}>{v === null ? "unknown" : String(v)}</td>
                  <td>{v === true ? "kept" : "dropped"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <b>{kept.length} of 6 rows</b>. COUNT(*) = {kept.length}, COUNT(price) = {nums.length}, SUM(price) = {nums.length ? nums.reduce((a, b) => a + b, 0) : "NULL"}
        <div style={{ color: "var(--muted)" }}>{c.note}</div>
      </div>
    </div>
  );
}
