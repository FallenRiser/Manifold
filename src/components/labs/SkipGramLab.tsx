"use client";

import { useMemo, useState } from "react";
import { LabBox, Plot, Slider, Tile, row, say, r2 } from "@/components/labKit";
import world from "@/data/smallWorld.json";

// Word vectors with two numbers each, learned by predicting the neighbours, on the 3,000 sentences of the small café language.
// Each word has a point and, for its job as a neighbour, a second one that isn't drawn. The guess is a softmax over all 29
// words, the loss is the average surprise of the true neighbours, and every step is plain descent over all counted pairs.

const W = world.words, V = W.length, C = world.counts, TOTAL = C.flat().reduce((a, b) => a + b, 0), D = 2;
export const SHOW = ["cook", "waiter", "guest", "child", "soup", "bread", "cake", "pie", "coffee", "tea", "milk", "juice", "hot", "warm"];
const KIND: Record<string, string> = { cook: "a", waiter: "a", guest: "a", child: "a", soup: "b", bread: "b", cake: "b", pie: "b", coffee: "c", tea: "c", milk: "c", juice: "c", hot: "d", warm: "d" };
const INK: Record<string, string> = { a: "var(--mark-neural)", b: "var(--mark-trees)", c: "var(--mark-regression)", d: "var(--mark-classification)" };
const TXT: Record<string, string> = { a: "var(--c-neural)", b: "var(--c-trees)", c: "var(--c-regression)", d: "var(--c-classification)" };
const rowSum = C.map((q) => q.reduce((a, b) => a + b, 0));
export const EVERY = 10, LAST = 30;

export function train() {
  let s = 7; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296 - 0.5) * 0.6;
  const U = W.map(() => [rnd(), rnd()]), O = W.map(() => [rnd(), rnd()]), B = W.map(() => 0), out: { at: number[][]; loss: number }[] = [];
  // Adam, so that rare and common words move alike
  const P = [U, O], m = P.map((p) => p.map(() => [0, 0])), v = P.map((p) => p.map(() => [0, 0])), mb = W.map(() => 0), vb = W.map(() => 0);
  for (let k = 0; k <= EVERY * LAST; k++) {
    const g = P.map((p) => p.map(() => [0, 0])), gb = W.map(() => 0); let loss = 0;
    for (let i = 0; i < V; i++) {
      const z = O.map((o, j) => o[0] * U[i][0] + o[1] * U[i][1] + B[j]), top = Math.max(...z), e = z.map((x) => Math.exp(x - top)), sum = e.reduce((a, b) => a + b, 0);
      for (let j = 0; j < V; j++) {
        const p = e[j] / sum, d = (rowSum[i] * p - C[i][j]) / TOTAL;
        if (C[i][j]) loss -= (C[i][j] / TOTAL) * Math.log2(p);
        for (let q = 0; q < D; q++) { g[0][i][q] += d * O[j][q]; g[1][j][q] += d * U[i][q]; }
        gb[j] += d;
      }
    }
    if (k % EVERY === 0) out.push({ at: U.map((u) => [...u]), loss });
    const step = (x: number, gr: number, mm: number, vv: number): [number, number, number] => { const a = 0.9 * mm + 0.1 * gr, b = 0.99 * vv + 0.01 * gr * gr; return [x - (0.03 * a) / (1 - 0.9 ** (k + 1)) / (Math.sqrt(b / (1 - 0.99 ** (k + 1))) + 1e-7), a, b]; };
    P.forEach((p, n) => p.forEach((x, i) => { for (let q = 0; q < D; q++) [x[q], m[n][i][q], v[n][i][q]] = step(x[q], g[n][i][q], m[n][i][q], v[n][i][q]); }));
    B.forEach((_, j) => { [B[j], mb[j], vb[j]] = step(B[j], gb[j], mb[j], vb[j]); });
  }
  return out;
}

/** names that would lie on top of each other are stacked round their middle, all to the right of the last point */
export function stack(p: { x: number; y: number }[], h: number, gap = 16) {
  const at = p.map((q) => ({ ...q })), left = new Set(p.map((_, i) => i));
  while (left.size) {
    const group = [[...left][0]]; left.delete(group[0]);
    for (let grew = true; grew;) { grew = false; for (const i of [...left]) if (group.some((g) => Math.abs(p[g].x - p[i].x) < 74 && Math.abs(p[g].y - p[i].y) < gap * Math.max(1, group.length / 2))) { group.push(i); left.delete(i); grew = true; } }
    group.sort((a, b) => p[a].y - p[b].y || a - b);
    const mid = group.reduce((s, i) => s + p[i].y, 0) / group.length, start = Math.min(Math.max(mid - ((group.length - 1) / 2) * gap, 14), h - 10 - (group.length - 1) * gap);
    const x = Math.max(...group.map((i) => p[i].x));
    group.forEach((i, k) => { at[i] = { x, y: start + k * gap }; });
  }
  return at;
}

export function SkipGramLab() {
  const run = useMemo(train, []);
  const [k, setK] = useState(0);
  const now = run[k], H = 340;
  const all = run.flatMap((q) => SHOW.map((w) => q.at[W.indexOf(w)])), xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), lo = [Math.min(...xs), Math.min(...ys)], hi = [Math.max(...xs), Math.max(...ys)];
  return (
    <LabBox>
      <Slider label="steps of training" show={k * EVERY} value={k} min={0} max={LAST} step={1} onChange={setK} />
      <Plot h={H} label={`The points of ${SHOW.length} words after ${k * EVERY} steps`} style={{ margin: "10px 0" }}>
        {(w) => {
          const X = (v: number) => r2(26 + ((v - lo[0]) / (hi[0] - lo[0])) * (w - 100)), Y = (v: number) => r2(H - 22 - ((v - lo[1]) / (hi[1] - lo[1])) * (H - 44));
          const pts = SHOW.map((q) => { const p = now.at[W.indexOf(q)]; return { x: X(p[0]), y: Y(p[1]) }; }), names = stack(pts, H);
          return (
            <>
              <rect x={0} y={0} width={w} height={H} rx={12} fill="var(--canvas)" stroke="var(--border)" />
              {SHOW.map((q, i) => <circle key={q} r={6} fill={INK[KIND[q]]} style={{ transform: `translate(${pts[i].x}px, ${pts[i].y}px)`, transition: "transform var(--t-3) var(--glide)" }} />)}
              {SHOW.map((q, i) => <text key={q} x={11} y={5} fontSize={14} fontWeight={550} fill={TXT[KIND[q]]} stroke="var(--canvas)" strokeWidth={3} paintOrder="stroke" style={{ transform: `translate(${r2(names[i].x)}px, ${r2(names[i].y)}px)`, transition: "transform var(--t-3) var(--glide)" }}>{q}</text>)}
            </>
          );
        }}
      </Plot>
      <div style={row}><Tile label="surprise at the true neighbour" value={`${now.loss.toFixed(2)} bits`} note={`pure guessing: ${Math.log2(V).toFixed(2)} bits`} /></div>
      <div role="status" style={say}>{k === 0 ? "Every word starts at a random place." : k < 9 ? "Words with the same neighbours are pulled the same way." : "Nobody told the model which words are drinks. It only wanted to guess the next word."}</div>
    </LabBox>
  );
}
