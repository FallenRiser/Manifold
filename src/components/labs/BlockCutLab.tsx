"use client";

import { useState } from "react";

// A (3 by 4) times B (4 by 3), each cut once across and once down. If the cut through the columns of A stands where the
// cut through the rows of B does, every block of the product is a sum of two block products, computed here from the blocks.

type Mat = number[][];
const A: Mat = [[1, 0, 2, 1], [3, 1, 0, 2], [0, 2, 1, 1]];
const B: Mat = [[2, 1, 0], [0, 1, 3], [1, 0, 2], [1, 2, 1]];
const INK = ["var(--mark-regression)", "var(--mark-neural)"];

const mul = (P: Mat, Q: Mat) => P.map((row) => Q[0].map((_, j) => row.reduce((s, v, k) => s + v * Q[k][j], 0)));
const add = (P: Mat, Q: Mat) => P.map((row, i) => row.map((v, j) => v + Q[i][j]));
/** the four blocks of a matrix that is cut after row r and after column c */
const cut = (P: Mat, r: number, c: number) => [P.slice(0, r), P.slice(r)].map((part) => [part.map((row) => row.slice(0, c)), part.map((row) => row.slice(c))]);
const size = (P: Mat) => `${P.length} by ${P[0].length}`;
const many = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const sub = (i: number, j: number) => ["₁", "₂"][i] + ["₁", "₂"][j];
const told = (P: Mat) => P.map((row) => row.join(" ")).join(", ");

/** one block as a small grid of numbers */
function Block({ m, ink, dim, w = 25 }: { m: Mat; ink?: string; dim?: boolean; w?: number }) {
  return (
    <span aria-hidden="true" style={{ display: "inline-grid", gridTemplateColumns: `repeat(${m[0].length}, ${w}px)`, borderRadius: 7, padding: 2, fontSize: 15, fontWeight: 650, lineHeight: "25px", textAlign: "center", fontVariantNumeric: "tabular-nums", color: "var(--ink)", background: ink ? `color-mix(in srgb, ${ink} 24%, var(--surface))` : "var(--surface-2)", opacity: dim ? 0.4 : 1, transition: "opacity var(--t-2), background-color var(--t-2)" }}>
      {m.flat().map((v, i) => <span key={i}>{v}</span>)}
    </span>
  );
}

export function BlockCutLab() {
  const [ra, setRa] = useState(1);                          // cuts: rows and columns of A, rows and columns of B
  const [ca, setCa] = useState(2);
  const [rb, setRb] = useState(2);
  const [cb, setCb] = useState(1);
  const [at, setAt] = useState<[number, number]>([0, 1]);
  const a = cut(A, ra, ca), b = cut(B, rb, cb), fits = ca === rb, [i, j] = at;
  const parts = fits ? [mul(a[i][0], b[0][j]), mul(a[i][1], b[1][j])] : null;
  const whole = cut(mul(A, B), ra, cb);

  const slide = (label: string, v: number, set: (x: number) => void, n: number, bad = false) => (
    <label style={{ display: "block", flex: "1 1 128px", fontSize: 14.5, color: bad ? "var(--bad)" : "var(--ink)" }}>{label} <b>{v} + {n - v}</b>
      <input type="range" min={1} max={n - 1} step={1} value={v} onChange={(e) => set(Number(e.target.value))} aria-valuetext={`${v} and ${n - v}`} style={{ width: "100%", accentColor: bad ? "var(--bad)" : "var(--c-fundamentals)", marginTop: 4 }} />
    </label>
  );
  const matrix = (name: string, blocks: Mat[][], tone: (p: number, q: number) => string | undefined, dim: (p: number, q: number) => boolean) => (
    <span role="img" aria-label={`${name}, cut into the blocks ${blocks.flatMap((row, p) => row.map((m, q) => `${name}${p + 1}${q + 1}: ${told(m)}`)).join("; ")}`} style={{ display: "inline-grid", gridTemplateColumns: "auto auto", gap: 8, justifyContent: "start" }}>
      {blocks.flatMap((row, p) => row.map((m, q) => <Block key={`${p}${q}`} m={m} ink={tone(p, q)} dim={dim(p, q)} />))}
    </span>
  );
  const sign = (t: string) => <b style={{ fontSize: 18, color: "var(--muted)" }}>{t}</b>;
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: "10px 11px" };
  const unit: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 7 };

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px", marginBottom: 18 }}>
        {slide("rows of A:", ra, setRa, 3)}{slide("columns of A:", ca, setCa, 4, !fits)}{slide("rows of B:", rb, setRb, 4, !fits)}{slide("columns of B:", cb, setCb, 3)}
      </div>
      <div style={row}>
        <span style={unit}>{matrix("A", a, (_, q) => INK[q], (p) => fits && p !== i)}{sign("·")}{matrix("B", b, (p) => INK[p], (_, q) => fits && q !== j)}</span>
        <span style={unit}>{sign("=")}<span role="group" aria-label="the product, tap a block" style={{ display: "inline-grid", gridTemplateColumns: "auto auto", gap: 5 }}>
          {whole.flatMap((line, p) => line.map((m, q) => {
            const on = fits && p === i && q === j;
            return (
              <button key={`${p}${q}`} disabled={!fits} aria-pressed={on} aria-label={`block ${p + 1}, ${q + 1} of the product: ${told(m)}`} onClick={() => setAt([p, q])} style={{ padding: 0, lineHeight: 0, borderRadius: 9, border: `2px solid ${on ? "var(--c-fundamentals)" : "transparent"}`, background: "none", cursor: fits ? "pointer" : "default" }}>
                <Block m={m} w={27} dim={!fits} />
              </button>
            );
          }))}
        </span></span>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "11px 14px", marginTop: 18, fontVariantNumeric: "tabular-nums" }}>
        {parts ? (
          <>
            <div><b>The cuts fit.</b> Block {i + 1}, {j + 1} of the product is A{sub(i, 0)}B{sub(0, j)} + A{sub(i, 1)}B{sub(1, j)}:</div>
            <div style={{ ...row, justifyContent: "flex-start", margin: "9px 0 4px" }}>
              <span style={unit}><Block m={a[i][0]} ink={INK[0]} />{sign("·")}<Block m={b[0][j]} ink={INK[0]} /></span>
              {sign("+")}
              <span style={unit}><Block m={a[i][1]} ink={INK[1]} />{sign("·")}<Block m={b[1][j]} ink={INK[1]} /></span>
              <span style={unit}>{sign("=")}<span style={{ background: "var(--surface)", borderRadius: 8 }}><Block m={add(parts[0], parts[1])} w={27} /></span></span>
            </div>
            <div style={{ color: "var(--muted)" }}>Sizes: ({size(a[i][0])})({size(b[0][j])}) and ({size(a[i][1])})({size(b[1][j])}). Both give {size(parts[0])}.</div>
          </>
        ) : (
          <>
            <div><b style={{ color: "var(--bad)" }}>The cuts don&rsquo;t fit.</b> A₁₁ has {many(ca, "column")} and B₁₁ has {many(rb, "row")}, so there&rsquo;s no A₁₁B₁₁.</div>
            <div>A₁₂ has {many(4 - ca, "column")} and B₂₁ has {many(4 - rb, "row")}. That product doesn&rsquo;t exist either.</div>
            <div style={{ color: "var(--muted)" }}>AB is still there, but these blocks can&rsquo;t build it. Move the cut through the columns of A, or the one through the rows of B.</div>
          </>
        )}
      </div>
    </div>
  );
}
