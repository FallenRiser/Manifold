"use client";

import { useState } from "react";

// Elimination by hand: tap an entry to clear it. The lab finds a row to subtract with and shows the move. Exact
// fractions as integer pairs, so nothing drifts. The verdict is read off the current rows, never stored.

type Q = [number, number];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
const q = (a: number, b = 1): Q => { const g = gcd(a, b) || 1, s = b < 0 ? -1 : 1; return [(s * a) / g, (s * b) / g]; };
const sub = (a: Q, b: Q) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]), mul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]), div = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
const show = (v: Q) => `${v[0] < 0 ? "−" : ""}${Math.abs(v[0])}${v[1] === 1 ? "" : `/${v[1]}`}`;

const SYSTEMS: { name: string; rows: number[][] }[] = [
  { name: "one solution", rows: [[1, 1, 1, 6], [2, 3, 1, 11], [1, -1, 2, 5]] },
  { name: "needs a swap", rows: [[0, 1, 2, 7], [1, -1, 0, 3], [2, 0, 1, 8]] },
  { name: "a free unknown", rows: [[1, 2, 1, 4], [2, 5, 4, 11], [1, 3, 3, 7]] },
  { name: "a contradiction", rows: [[1, 1, 2, 3], [2, 1, 3, 5], [3, 2, 5, 9]] },
];
const load = (k: number) => SYSTEMS[k].rows.map((row) => row.map((v) => q(v)));
const lead = (row: Q[]) => row.findIndex((v) => v[0] !== 0);

export function RowOpsLab() {
  const [k, setK] = useState(0);
  const [rows, setRows] = useState<Q[][]>(() => load(0));
  const [log, setLog] = useState<string[]>([]);
  const [warn, setWarn] = useState("");
  const [lit, setLit] = useState<number | null>(null);
  const start = (i: number) => { setK(i); setRows(load(i)); setLog([]); setWarn(""); setLit(null); };

  const leads = rows.map(lead);
  const stairs = leads.every((l, i) => i === 0 || (l === -1 ? true : leads[i - 1] !== -1 && l > leads[i - 1]));
  const pivots = stairs ? leads.map((l, i) => [i, l] as const).filter(([, l]) => l >= 0 && l < 3) : [];
  const broken = leads.includes(3);
  let verdict = "Not in echelon form yet. Tap an entry below the diagonal to clear it.";
  if (broken) verdict = `Row ${leads.indexOf(3) + 1} says 0 = ${show(rows[leads.indexOf(3)][3])}. No solution.`;
  else if (stairs && pivots.length < 3) verdict = `Echelon form with ${pivots.length} pivots. The unknown in column ${[0, 1, 2].find((c) => !pivots.some(([, l]) => l === c))! + 1} is free, so there are infinitely many solutions.`;
  else if (stairs) {
    const x: Q[] = [q(0), q(0), q(0)];
    for (let i = 2; i >= 0; i--) { let v = rows[i][3]; for (let c = i + 1; c < 3; c++) v = sub(v, mul(rows[i][c], x[c])); x[i] = div(v, rows[i][i]); }
    verdict = `Echelon form with 3 pivots. From the bottom up: z = ${show(x[2])}, y = ${show(x[1])}, x = ${show(x[0])}.`;
  }

  function clear(i: number, c: number) {
    const e = rows[i][c];
    if (e[0] === 0) return setWarn("That one is 0 already.");
    // a row above that starts in this column is best, then any row that starts here, then any with an entry here
    const order = rows.map((_, j) => j).filter((j) => j !== i && rows[j][c][0] !== 0).sort((a, b) => (lead(rows[a]) === c ? 0 : 1) - (lead(rows[b]) === c ? 0 : 1) || (a < i ? 0 : 1) - (b < i ? 0 : 1) || b - a);
    if (!order.length) return setWarn(`No other row has an entry in column ${c + 1}, so nothing can clear this one.`);
    const j = order[0], m = div(e, rows[j][c]);
    const filled = [0, 1, 2].filter((x) => x !== c && rows[i][x][0] === 0 && rows[j][x][0] !== 0);
    setRows(rows.map((row, x) => (x === i ? row.map((v, y) => sub(v, mul(m, rows[j][y]))) : row)));
    const times: Q = q(Math.abs(m[0]), m[1]);
    setLog([...log, `R${i + 1} ${m[0] < 0 ? "+" : "−"} ${times[0] === times[1] ? "" : `${show(times)}·`}R${j + 1}`]);
    setWarn(filled.length ? `That move filled up a 0: row ${i + 1}, column ${filled[0] + 1}.` : "");
    setLit(i);
  }
  function swap(i: number) {
    setRows(rows.map((row, x) => (x === i ? rows[i + 1] : x === i + 1 ? rows[i] : row)));
    setLog([...log, `swap R${i + 1} and R${i + 2}`]); setWarn(""); setLit(null);
  }

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {SYSTEMS.map((s, i) => <button key={s.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => start(i)}>{s.name}</button>)}
      </div>
      <div style={{ display: "grid", gap: 6, maxWidth: 380, margin: "0 auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, textAlign: "center", fontSize: 14, color: "var(--muted)" }} aria-hidden="true"><span>x</span><span>y</span><span>z</span><span>right side</span></div>
        {rows.map((row, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
            {row.map((v, c) => {
              const piv = pivots.some(([a, l]) => a === i && l === c), zero = v[0] === 0;
              const style: React.CSSProperties = { height: 44, borderRadius: 10, border: lit === i ? "2px solid var(--mark-fundamentals)" : "2px solid transparent", display: "grid", placeItems: "center", fontSize: 17, fontWeight: 650, fontVariantNumeric: "tabular-nums", color: piv ? "var(--surface)" : zero ? "var(--muted)" : "var(--ink)", background: piv ? "var(--c-fundamentals)" : c === 3 ? "color-mix(in srgb, var(--mark-regression) 18%, var(--surface))" : "var(--surface-2)", transition: "background-color var(--t-2), border-color var(--t-2)" };
              return c < 3 ? <button key={c} style={{ ...style, cursor: "pointer" }} aria-label={`row ${i + 1}, column ${c + 1}: ${show(v)}. Clear it`} onClick={() => clear(i, c)}>{show(v)}</button> : <span key={c} style={style}>{show(v)}</span>;
            })}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, justifyContent: "center", marginTop: 14 }}>
        <button className="btn" onClick={() => swap(0)}>Swap rows 1 and 2</button>
        <button className="btn" onClick={() => swap(1)}>Swap rows 2 and 3</button>
        <button className="btn btn-fam" onClick={() => start(k)}>Start over</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13, fontVariantNumeric: "tabular-nums" }}>
        <div>{verdict}</div>
        {warn && <div style={{ color: "var(--bad)" }}>{warn}</div>}
        <div style={{ color: "var(--muted)" }}>{log.length ? `${log.length} move${log.length > 1 ? "s" : ""}: ${log.join(", ")}` : "No moves yet."}</div>
      </div>
    </div>
  );
}
