"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Tile, row, say, pct, pathOf, r2 } from "@/components/labKit";
import data from "@/data/more/copyhead.json";

// Rows of random symbols in which one stretch comes twice (scripts/more_cases.py, part "copyhead"). Two trained networks of
// attention only, with one layer and with two: how sure are they of the next symbol, and where does a head look?
type Net = { right: number; curves: number[][]; show: { line: number[]; right: number[]; attention: number[][][][] } };
const D = data as unknown as { layers: Record<string, Net>; symbols: number };
const NAME = "ABCDEFGHJKLMNPQRSTUVWXYZ234567", W = 7, A = 3, B = 13;                    // the stretch starts at 3 and again at 13
/** the head that looks most at "the one after the last time I saw this", in the second half */
export function finder(n: Net) {
  const L = n.show.attention; let best = { l: 0, h: 0, v: -1 };
  L.forEach((heads, l) => heads.forEach((m, h) => { let v = 0; for (let i = B; i < B + W - 1; i++) v += m[i][i - (B - A) + 1]; if (v > best.v) best = { l, h, v }; }));
  return best;
}
export function CopyHeadLab() {
  const [k, setK] = useState("2"), [i, setI] = useState(B + 2), n = D.layers[k], S = n.show, f = finder(n), row_ = S.attention[f.l][f.h][i], want = i - (B - A) + 1;
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="network" value={k} options={[["1", "one layer of attention"], ["2", "two layers"]] as const} onChange={setK} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "14px 0 8px" }}>Random symbols. The seven in the frames are the same. Tap a symbol: the shading shows where the network looks from there.</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
        {S.line.map((c, j) => { const twin = (j >= A && j < A + W) || (j >= B && j < B + W); return (
          <button key={j} type="button" onClick={() => setI(j)} aria-pressed={i === j} aria-label={`symbol ${NAME[c]} at place ${j + 1}`} style={{ width: 34, height: 40, borderRadius: 8, cursor: "pointer", fontSize: 16, fontWeight: 700, color: "var(--ink)", border: i === j ? "2.5px solid var(--ink)" : twin ? "1.5px solid var(--lab)" : "1px solid var(--border)", background: j <= i ? `color-mix(in srgb, var(--lab) ${Math.round(row_[j] * 85)}%, var(--canvas))` : "var(--canvas)", opacity: j <= i ? 1 : 0.55 }}>{NAME[c]}</button>); })}
      </div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "16px 0 2px" }}>How likely it thinks the symbol is that really comes next:</div>
      <Plot h={128} label="chance given to the right next symbol, place by place">{(w) => {
        const b = { l: 40, r: w - 8, t: 10, b: 104 }, s = (b.r - b.l) / S.right.length, y = (v: number) => b.b - v * (b.b - b.t);
        return <><Axes x={(v) => v} y={y} box={b} ys={[0, 0.5, 1]} fy={(v) => pct(v)} />{S.right.map((v, j) => <rect key={j} x={r2(b.l + j * s + 2)} y={r2(y(v))} width={r2(s - 4)} height={r2(b.b - y(v))} rx={3} fill={j >= B && j < B + W - 1 ? "var(--lab)" : "var(--border-strong)"} opacity={j === i ? 1 : 0.8} />)}{S.right.map((_, j) => <text key={j} x={r2(b.l + (j + 0.5) * s)} y={120} textAnchor="middle" fontSize={w < 420 ? 9.5 : 12} fill="var(--muted)">{NAME[S.line[j + 1]]}</text>)}</>;
      }}</Plot>
      <Keys items={[{ ink: "var(--lab)", name: "one layer", dash: true }, { ink: "var(--lab)", name: "two layers" }]} />
      <Plot h={170} label="share of repeated symbols guessed right during training, for one and two layers">{(w) => {
        const b = { l: 40, r: w - 10, t: 10, b: 130 }, x = (v: number) => b.l + (v / 3000) * (b.r - b.l), y = (v: number) => b.b - v * (b.b - b.t);
        return <><Axes x={x} y={y} box={b} xs={[0, 1000, 2000, 3000]} ys={[0, 0.5, 1]} fy={(v) => pct(v)} xName="steps of training (three starts each)" />{Object.entries(D.layers).flatMap(([q, m]) => m.curves.map((c, j) => <path key={q + j} d={pathOf(c.map((v, t) => [x(t * 100), y(v)] as const))} fill="none" stroke="var(--lab)" strokeWidth={q === k ? 2.8 : 1.4} opacity={q === k ? 1 : 0.55} strokeDasharray={q === "1" ? "5 4" : undefined} />))}</>;
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="repeated symbols guessed right" value={pct(n.right)} color={n.right > 0.8 ? "var(--good)" : "var(--bad)"} note={`by luck ${pct(1 / D.symbols)}`} /><Tile label="this head looks at" value={i >= B && i < B + W - 1 ? pct(row_[want]) : "–"} note="the symbol after the last time" /></div>
      <div role="status" style={say}>{i < B ? "Nothing has been repeated yet, so nobody can know what comes next. Tap a symbol in the second frame." : k === "2" ? `It’s at ${NAME[S.line[i]]}. Most of its look goes to what stood behind ${NAME[S.line[i]]} the last time. That’s what it will say next.` : "It can’t find the place. With one layer, a head sees which symbols came before, but not what stood in front of each one."}</div>
    </LabBox>
  );
}
