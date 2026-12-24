"use client";

import { useState } from "react";

// One product AB, seen four ways: entry by entry, by columns, by rows, and as a sum of rank-one layers.
// Tap an entry, a column, a row or a layer, and the parts of A and B that it uses light up.

const A = [[1, 2, 0], [3, 1, -1]], B = [[2, 1], [1, 0], [4, 3]];
type View = "entry" | "column" | "row" | "layer";
const VIEWS: { k: View; name: string }[] = [{ k: "entry", name: "entry by entry" }, { k: "column", name: "by columns" }, { k: "row", name: "by rows" }, { k: "layer", name: "as layers" }];
const C = A.map((row) => B[0].map((_, j) => row.reduce((s, a, k) => s + a * B[k][j], 0)));
const n = (v: number) => v.toString().replace("-", "−"), par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
const ON = "color-mix(in srgb, var(--mark-fundamentals) 42%, var(--surface))", ON2 = "color-mix(in srgb, var(--mark-regression) 38%, var(--surface))";

function Grid({ m, name, lit, tap, label }: { m: (number | string)[][]; name: string; lit: (i: number, j: number) => string | undefined; tap?: (i: number, j: number) => void; label?: string }) {
  return (
    <figure style={{ margin: 0 }}>
      <figcaption style={{ fontSize: 14, fontWeight: 650, color: "var(--ink)", textAlign: "center", marginBottom: 5 }}>{name}</figcaption>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${m[0].length}, 40px)`, gap: 4, padding: "5px 8px", borderInline: "2.5px solid var(--border-strong)", borderRadius: 9 }}>
        {m.map((row, i) => row.map((v, j) => {
          const style: React.CSSProperties = { height: 38, borderRadius: 8, border: 0, display: "grid", placeItems: "center", fontSize: 15.5, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "var(--ink)", background: lit(i, j) ?? "var(--surface-2)", transition: "background-color var(--t-2)" };
          const text = typeof v === "number" ? n(v) : v;
          return tap ? <button key={`${i}${j}`} aria-label={`${label} row ${i + 1} column ${j + 1}`} style={{ ...style, cursor: "pointer" }} onClick={() => tap(i, j)}>{text}</button> : <span key={`${i}${j}`} style={style}>{text}</span>;
        }))}
      </div>
    </figure>
  );
}

export function ProductViewsLab() {
  const [view, setView] = useState<View>("entry");
  const [at, setAt] = useState<[number, number]>([0, 0]);
  const [layers, setLayers] = useState(1);
  const [i, j] = at;
  const litA = (r: number, k: number) => (view === "entry" ? (r === i ? ON : undefined) : view === "column" ? ON : view === "row" ? (r === i ? ON : undefined) : k === layers - 1 ? ON : undefined);
  const litB = (k: number, c: number) => (view === "entry" ? (c === j ? ON2 : undefined) : view === "column" ? (c === j ? ON2 : undefined) : view === "row" ? ON2 : k === layers - 1 ? ON2 : undefined);
  const litC = (r: number, c: number) => (view === "entry" ? r === i && c === j : view === "column" ? c === j : view === "row" ? r === i : true) ? "color-mix(in srgb, var(--mark-neural) 40%, var(--surface))" : undefined;
  const layer = (k: number) => A.map((row) => B[k].map((b) => row[k] * b));
  const sofar = C.map((row, r) => row.map((_, c) => Array.from({ length: layers }, (_, k) => A[r][k] * B[k][c]).reduce((a, b) => a + b, 0)));
  const vec = (v: number[]) => `(${v.map(n).join(", ")})`;
  const col = (m: number[][], c: number) => m.map((row) => row[c]);
  const say =
    view === "entry" ? <>row {i + 1} of A with column {j + 1} of B: {A[i].map((a, k) => `${k ? " + " : ""}${par(a)}·${par(B[k][j])}`).join("")} = <b>{n(C[i][j])}</b></>
    : view === "column" ? <>column {j + 1} of AB = {A[0].map((_, k) => `${k ? " + " : ""}${par(B[k][j])}·${vec(col(A, k))}`).join("")} = <b>{vec(col(C, j))}</b>, a combination of the columns of A</>
    : view === "row" ? <>row {i + 1} of AB = {A[i].map((a, k) => `${k ? " + " : ""}${par(a)}·${vec(B[k])}`).join("")} = <b>{vec(C[i])}</b>, a combination of the rows of B</>
    : <>layer {layers}: column {layers} of A times row {layers} of B is {layer(layers - 1).map((row, r) => `${r ? " and " : ""}${vec(row)}`).join("")}. {layers === 3 ? <b>All three layers together are AB.</b> : "The right matrix shows the sum so far."}</>;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {VIEWS.map((v) => <button key={v.k} className={`pick${view === v.k ? " on" : ""}`} style={view === v.k ? undefined : { background: "var(--surface-2)" }} aria-pressed={view === v.k} onClick={() => setView(v.k)}>{v.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "14px 20px", justifyContent: "center", alignItems: "center" }}>
        <Grid name="A" m={A} lit={litA} />
        <Grid name="B" m={B} lit={litB} />
        <Grid name={view === "layer" ? (layers === 3 ? "AB" : "sum of the layers so far") : "AB"} label="AB" m={view === "layer" ? sofar : C} lit={litC} tap={view === "layer" ? undefined : (r, c) => setAt([r, c])} />
      </div>
      {view === "layer"
        ? <div style={{ display: "flex", gap: 9, justifyContent: "center", marginTop: 14 }}><button className="btn" disabled={layers === 1} onClick={() => setLayers(layers - 1)}>One layer less</button><button className="btn btn-fam" disabled={layers === 3} onClick={() => setLayers(layers + 1)}>Add a layer</button></div>
        : <p style={{ textAlign: "center", fontSize: 14, color: "var(--muted)", margin: "12px 0 0" }}>Tap {view === "entry" ? "an entry" : view === "column" ? "a column" : "a row"} of AB.</p>}
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.7, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13, fontVariantNumeric: "tabular-nums" }}>{say}</div>
    </div>
  );
}
