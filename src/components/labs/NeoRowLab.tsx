"use client";

import { useState } from "react";
import ROWS from "@/data/neo/rows.json";
import { say } from "@/components/capstone/neo";

// Thirteen real rows of the file. Sorting them shows three asteroids, and testing a column shows whether it
// belongs to the asteroid (one value per rock) or to the flyby (a new value each time).

const COLS = ["id", "name", "absolute_magnitude", "relative_velocity", "miss_distance", "hazardous"] as const;
const TESTS = [2, 3, 4, 5], TINT = ["var(--mark-space)", "var(--mark-clustering)", "var(--mark-neural)"];
const show = (c: number, v: string | number) => (c === 3 ? v.toLocaleString("en-US") : c === 4 ? `${v} M` : c === 5 ? (v ? "True" : "False") : String(v));

export function NeoRowLab() {
  const [sorted, setSorted] = useState(false);
  const [col, setCol] = useState<number | null>(null);
  const [done, setDone] = useState<number[]>([]);
  const ids = [...new Set(ROWS.map((r) => r[0]))], rows = sorted ? ids.flatMap((id) => ROWS.filter((r) => r[0] === id)) : ROWS;
  const fixed = (c: number) => ids.every((id) => new Set(ROWS.filter((r) => r[0] === id).map((r) => r[c])).size === 1);
  const test = (c: number) => { setCol(c); setSorted(true); setDone((d) => (d.includes(c) ? d : [...d, c])); };
  const pile = (k: boolean) => TESTS.filter((c) => done.includes(c) && fixed(c) === k).map((c) => COLS[c]);

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
        <button className="btn btn-fam" onClick={() => { setSorted((s) => !s); setCol(null); }}>{sorted ? "Back to file order" : "Sort by id"}</button>
        {TESTS.map((c) => <button key={c} className="btn" aria-pressed={col === c} onClick={() => test(c)} style={col === c ? { outline: "2px solid var(--mark-space)" } : undefined}>Test {COLS[c]}</button>)}
      </div>
      <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid var(--border)" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", minWidth: 590, fontSize: 13, fontVariantNumeric: "tabular-nums" }}>
          <thead><tr>{COLS.map((c, i) => <th key={c} scope="col" style={{ textAlign: i < 2 ? "left" : "right", padding: "8px 8px", fontWeight: 650, color: col === i ? "var(--ink)" : "var(--muted)", background: "var(--surface-2)", whiteSpace: "nowrap" }}>{c}</th>)}</tr></thead>
          <tbody>
            {rows.map((r, i) => {
              const k = ids.indexOf(r[0]), edge = sorted && i > 0 && rows[i - 1][0] !== r[0];
              return (
                <tr key={i}>
                  {r.map((v, c) => (
                    <td key={c} style={{ textAlign: c < 2 ? "left" : "right", padding: "6px 8px", whiteSpace: "nowrap", color: "var(--ink)", borderTop: edge ? "3px solid var(--border-strong)" : "1px solid var(--border)", boxShadow: sorted && c === 0 ? `inset 5px 0 0 ${TINT[k]}` : undefined, background: col === c ? `color-mix(in oklab, ${fixed(c) ? "var(--mark-good)" : "var(--mark-neural)"} 24%, var(--surface))` : undefined, transition: "background-color var(--t-2)" }}>{show(c, v)}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div role="status" style={say}>
        {col === null ? (sorted ? <>Thirteen rows, but only three asteroids. Now test the columns: which ones stay the same inside an asteroid?</> : <>Thirteen rows from the file, in no order. How many asteroids is that?</>)
          : fixed(col) ? <><b>{COLS[col]} never changes inside an asteroid.</b> It belongs to the rock.</> : <><b>{COLS[col]} is new every time.</b> It belongs to the flyby.</>}
        {done.length === TESTS.length && <div style={{ marginTop: 6 }}>The rock owns: <b>{pile(true).join(", ")}</b>. The flyby owns: <b>{pile(false).join(", ")}</b>.</div>}
      </div>
    </div>
  );
}
