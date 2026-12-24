"use client";

import { useState } from "react";

// Elimination that keeps its diary. After every step the lab multiplies the two factors on screen, and the
// product is computed from them, so "it's A all the way" is something the reader sees happen.

const CASES: { name: string; a: number[][] }[] = [
  { name: "a first matrix", a: [[2, 1, 1], [4, 3, 3], [8, 7, 9]] },
  { name: "a symmetric one", a: [[1, 1, 2], [1, 3, 0], [2, 0, 9]] },
  { name: "needs a swap", a: [[0, 1, 1], [1, 1, 0], [2, 3, 3]] },
];
type State = { L: number[][]; U: number[][]; order: number[]; say: string; hot: [number, number] | null };

function steps(a: number[][]): State[] {
  const n = a.length, copy = (m: number[][]) => m.map((r) => [...r]);
  let L: number[][] = a.map((_, i) => a.map((__, j) => (i === j ? 1 : 0))), U = copy(a), order = [0, 1, 2];
  const out: State[] = [{ L, U, order, say: "Nothing done yet. L is the identity, and the other factor is A itself.", hot: null }];
  for (let p = 0; p < n - 1; p++) {
    if (U[p][p] === 0) {
      const j = U.findIndex((r, i) => i > p && r[p] !== 0);
      U = copy(U); [U[p], U[j]] = [U[j], U[p]];
      order = [...order]; [order[p], order[j]] = [order[j], order[p]];
      out.push({ L, U, order, say: `The pivot would be 0, so swap rows ${p + 1} and ${j + 1}. From now on the product is A with its rows in the new order.`, hot: null });
    }
    for (let i = p + 1; i < n; i++) {
      const m = U[i][p] / U[p][p];
      L = copy(L); U = copy(U);
      L[i][p] = m; U[i] = U[i].map((v, c) => v - m * U[p][c]);
      out.push({ L, U, order, say: m === 0 ? `Row ${i + 1} has a 0 in column ${p + 1} already. The multiplier is 0.` : `R${i + 1} ${m < 0 ? "+" : "−"} ${Math.abs(m) === 1 ? "" : `${Math.abs(m)}·`}R${p + 1}. The multiplier ${m.toString().replace("-", "−")} goes into L, row ${i + 1}, column ${p + 1}.`, hot: [i, p] });
    }
  }
  const pv = U.map((r, i) => r[i]), swaps = order.join() === "0,1,2" ? 0 : 1;
  out[out.length - 1] = { ...out[out.length - 1], say: `${out[out.length - 1].say} Finished: the pivots are ${pv.join(", ").replace(/-/g, "−")}, so det A = ${swaps ? "−(" : ""}${pv.join(" · ").replace(/-/g, "−")}${swaps ? ")" : ""} = ${((swaps ? -1 : 1) * pv.reduce((x, y) => x * y, 1)).toString().replace("-", "−")}.` };
  return out;
}

function Grid({ m, name, tone }: { m: number[][]; name: string; tone: (i: number, j: number) => string | undefined }) {
  return (
    <figure style={{ margin: 0 }}>
      <figcaption style={{ fontSize: 14, fontWeight: 650, color: "var(--ink)", textAlign: "center", marginBottom: 5 }}>{name}</figcaption>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 40px)", gap: 4, padding: "5px 8px", borderInline: "2.5px solid var(--border-strong)", borderRadius: 9 }}>
        {m.map((row, i) => row.map((v, j) => <span key={`${i}${j}`} style={{ height: 38, borderRadius: 8, display: "grid", placeItems: "center", fontSize: 15.5, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: v === 0 ? "var(--muted)" : "var(--ink)", background: tone(i, j) ?? "var(--surface-2)", transition: "background-color var(--t-2)" }}>{v.toString().replace("-", "−")}</span>))}
      </div>
    </figure>
  );
}
const HOT = "color-mix(in srgb, var(--mark-fundamentals) 45%, var(--surface))", PIV = "color-mix(in srgb, var(--mark-regression) 38%, var(--surface))";

export function LuStepsLab() {
  const [k, setK] = useState(0);
  const [at, setAt] = useState(0);
  const all = steps(CASES[k].a), s = all[at];
  const product = s.L.map((row) => [0, 1, 2].map((j) => row.reduce((t, v, c) => t + v * s.U[c][j], 0)));
  const want = s.order.map((i) => CASES[k].a[i]), same = product.every((row, i) => row.every((v, j) => v === want[i][j]));
  const swapped = s.order.join() !== "0,1,2", done = at === all.length - 1;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {CASES.map((c, i) => <button key={c.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => { setK(i); setAt(0); }}>{c.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 20px", justifyContent: "center", alignItems: "center" }}>
        <Grid name="L" m={s.L} tone={(i, j) => (s.hot && s.hot[0] === i && s.hot[1] === j ? HOT : undefined)} />
        <Grid name={done ? "U" : "on the way to U"} m={s.U} tone={(i, j) => (s.hot && s.hot[0] === i && s.hot[1] === j ? HOT : done && i === j ? PIV : undefined)} />
        <Grid name="their product" m={product} tone={() => undefined} />
      </div>
      <div style={{ display: "flex", gap: 9, justifyContent: "center", margin: "16px 0 0" }}>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={done} onClick={() => setAt(at + 1)}>Next step</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13 }}>
        <div>{s.say}</div>
        <div style={{ color: same ? "var(--good)" : "var(--bad)", fontWeight: 600 }}>{same ? (swapped ? "The product is PA: the rows of A in the new order." : "The product is A.") : "The product isn't A."}</div>
      </div>
    </div>
  );
}
