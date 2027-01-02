"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, doIt, signed } from "@/components/labKit";
import { Strip } from "@/components/textDraw";
import { REVIEWS, split, tally } from "@/lib/cafe";

// A straight-line model on word counts, trained here on the twelve reviews: logistic regression with a small penalty,
// 3,000 steps of plain descent. A text's score is the sum of its words' weights plus a constant; above 0 means happy.

export const WORDS = [...new Set(REVIEWS.flatMap((x) => split(x.text)))];
const X = REVIEWS.map((x) => { const m = tally(split(x.text)); return WORDS.map((w) => m.get(w) ?? 0); });
export const MODEL = (() => {
  const w = WORDS.map(() => 0); let b = 0;
  for (let k = 0; k < 3000; k++) {
    const g = WORDS.map(() => 0); let gb = 0;
    X.forEach((x, i) => { const z = x.reduce((s, v, j) => s + v * w[j], b), e = 1 / (1 + Math.exp(-z)) - (REVIEWS[i].good ? 1 : 0); x.forEach((v, j) => { g[j] += e * v; }); gb += e; });
    w.forEach((v, j) => { w[j] = v - 0.1 * (g[j] + 0.15 * v); }); b -= 0.1 * gb;
  }
  return { w: new Map(WORDS.map((v, j) => [v, Math.round(w[j] * 100) / 100])), b: Math.round(b * 100) / 100 };
})();
export const scoreOf = (t: string) => split(t).reduce((s, w) => s + (MODEL.w.get(w) ?? 0), MODEL.b);
/** the same shuffle on every visit: step k swaps in a fixed pattern */
const shake = (a: string[], k: number) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = (k * 7 + i * 5 + 3) % (i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };

export function BagLab() {
  const [at, setAt] = useState(2);
  const [order, setOrder] = useState<string[]>(split(REVIEWS[2].text));
  const [shakes, setShakes] = useState(0);
  const s = scoreOf(REVIEWS[at].text), right = s > 0 === REVIEWS[at].good;
  return (
    <LabBox>
      <label style={{ fontSize: 14, color: "var(--ink)" }}>Take a review
        <select value={at} onChange={(e) => { const k = +e.target.value; setAt(k); setOrder(split(REVIEWS[k].text)); setShakes(0); }} style={{ display: "block", width: "100%", marginTop: 6, font: "16px/1.5 inherit", color: "var(--ink)", background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 10, padding: "8px 12px" }}>
          {REVIEWS.map((x, i) => <option key={i} value={i}>{x.text}</option>)}
        </select>
      </label>
      <div style={{ minHeight: 92, marginTop: 12 }}><Strip items={order} under={order.map((w) => signed(MODEL.w.get(w) ?? 0, 2, true))} label="the words, with the weight of each" /></div>
      <button style={doIt} onClick={() => { setOrder(shake(order, shakes)); setShakes(shakes + 1); }}>Shake the bag</button>
      <div style={{ ...row, marginTop: 14 }}>
        <Tile label="sum of the weights" value={signed(s - MODEL.b, 2, true)} note={`plus ${signed(MODEL.b, 2)} for every text`} />
        <Tile label="score" value={signed(s, 2, true)} note={s > 0 ? "above 0: a happy guest" : "below 0: an unhappy guest"} />
        <Tile label="the guest was really" value={REVIEWS[at].good ? "happy" : "unhappy"} color={right ? "var(--good)" : "var(--bad)"} note={right ? "right" : "wrong"} />
      </div>
      <div role="status" style={say}>{shakes ? <>Shaken {shakes === 1 ? "once" : `${shakes} times`}: other order, same words, same score.</> : "Each word adds its own weight, wherever it stands."}</div>
    </LabBox>
  );
}
