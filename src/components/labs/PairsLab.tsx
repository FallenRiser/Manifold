"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, num, pct } from "@/components/labKit";
import { Strip } from "@/components/textDraw";
import { REVIEWS, split } from "@/lib/cafe";
import facts from "@/data/textFacts.json";

// Runs of 1, 2 or 3 words from the two opposite reviews: which ones they share, and what the same choice does to the number
// of columns, for the twelve reviews (counted here) and for the forum messages (scripts/text_cases.py).

export const runs = (t: string, n: number) => { const w = split(t); return Array.from({ length: Math.max(0, w.length - n + 1) }, (_, i) => w.slice(i, i + n).join(" ")); };
export const columns = (n: number) => new Set(REVIEWS.flatMap((r) => runs(r.text, n))).size;
const POSTS = facts.count.ngrams as Record<string, [number, number] | number[]>;

export function PairsLab() {
  const [n, setN] = useState(1);
  const a = runs(REVIEWS[0].text, n), b = runs(REVIEWS[1].text, n), both = new Set(a.filter((x) => b.includes(x)));
  return (
    <LabBox>
      <Choose label="how many words in a row" value={n} options={[[1, "single words"], [2, "pairs"], [3, "triples"]] as const} onChange={setN} />
      <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 14 }}>A happy guest</div>
      <Strip items={a} on={(x) => !both.has(x)} />
      <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 10 }}>An unhappy guest</div>
      <Strip items={b} on={(x) => !both.has(x)} />
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="only in one of the two" value={a.length + b.length - 2 * both.size} />
        <Tile label="columns for all twelve reviews" value={columns(n)} />
        <Tile label="columns for the forum messages" value={num(POSTS[n][0])} note={`${pct(POSTS[n][1])} of them came up once`} />
      </div>
      <div role="status" style={say}>{n === 1 ? "All six words are in both. There's nothing to tell them apart." : n === 2 ? "The coloured pairs are clues now: “not bad” against “not good”." : "No more clues than with pairs, and hardly any triple will ever be seen again."}</div>
    </LabBox>
  );
}
