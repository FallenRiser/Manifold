"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, signed } from "@/components/labKit";

// Eight rows, one weight, up to four cards: every card works out the slope of its own rows. Nothing is measured here,
// it's the sum itself.
const X = [1, 2, 3, 1, 2, 4, 1, 2], Y = [2, 3, 7, 1, 5, 9, 3, 4], W = 1.5;
const slope = (i: number) => 2 * (W * X[i] - Y[i]) * X[i], INK = ["var(--mark-space)", "var(--mark-data)", "var(--mark-clustering)", "var(--mark-classification)"];
const f = (v: number) => signed(v, Number.isInteger(+v.toFixed(2)) ? 0 : 2);
export function ManyCardsLab() {
  const [n, setN] = useState(2), [extra, setExtra] = useState(0), size = 8 / n, first = size + extra;
  const owner: number[] = []; let k = 0, left = first; for (let i = 0; i < 8; i++) { if (left <= 1e-9 && k < n - 1) { k++; left = Math.max(1, Math.round((8 - i) / (n - k))); } owner.push(k); left--; }
  const cards = Array.from({ length: n }, (_, c) => { const own = owner.flatMap((o, i) => (o === c ? [i] : [])); return { own, mean: own.reduce((s, i) => s + slope(i), 0) / own.length }; }), all = X.reduce((s, _, i) => s + slope(i), 0) / 8, plain = cards.reduce((s, c) => s + c.mean, 0) / n, weighed = cards.reduce((s, c) => s + c.mean * c.own.length, 0) / 8, same = Math.abs(plain - all) < 1e-9, even = cards.every((c) => c.own.length === cards[0].own.length);
  return (
    <LabBox accent="var(--c-neural)">
      <div style={row}><div style={{ flex: "1 1 220px" }}><Slider label="cards" show={n} value={n === 1 ? 0 : n === 2 ? 1 : 2} min={0} max={2} step={1} onChange={(v) => { setN([1, 2, 4][v]); setExtra(0); }} /></div><div style={{ flex: "1 1 220px" }}><Slider label="extra rows for the first card" show={extra} value={extra} min={0} max={n === 1 ? 0 : 3} step={1} disabled={n === 1} onChange={setExtra} /></div></div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${n === 4 ? 150 : 210}px), 1fr))`, gap: 10, marginTop: 14 }}>
        {cards.map((c, j) => (
          <div key={j} style={{ borderRadius: 14, border: `2px solid ${INK[j]}`, padding: "10px 12px", background: "var(--canvas)" }}>
            <div style={{ fontSize: 13.5, fontWeight: 650, color: "var(--ink)" }}>card {j + 1}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, margin: "8px 0" }}>{c.own.map((i) => <span key={i} title={`x = ${X[i]}, y = ${Y[i]}`} style={{ fontSize: 13.5, fontVariantNumeric: "tabular-nums", padding: "3px 8px", borderRadius: 7, background: `color-mix(in srgb, ${INK[j]} 22%, var(--canvas))`, color: "var(--ink)" }}>{f(slope(i))}</span>)}</div>
            <div style={{ fontSize: 13.5, color: "var(--muted)" }}>average <b style={{ color: "var(--ink)", fontSize: 17 }}>{f(c.mean)}</b></div>
          </div>))}
      </div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="one card, all eight rows" value={f(all)} /><Tile label="average of the cards" value={f(plain)} color={same ? "var(--good)" : "var(--bad)"} /><Tile label="weighed by rows" value={f(weighed)} color="var(--good)" /></div>
      <div role="status" style={say}>{n === 1 ? "One card does it all. That’s the number the others have to hit." : even ? `Each of the ${n} cards has seen only its own rows. Their average is exactly the slope of the whole batch.` : `Now the first card has more rows, but its average counts no more than the others’. The result is ${same ? "right only by chance" : "wrong"}. Weigh each average by its rows, and it’s right again.`}</div>
    </LabBox>
  );
}
