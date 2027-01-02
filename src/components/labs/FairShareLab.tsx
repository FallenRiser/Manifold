"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, r2 } from "@/components/labKit";

// A star with many friends, and an ordinary person who has two. Three ways of dividing what comes in.

type How = "sum" | "mean" | "both";
/** what arrives at a person with `mine` friends (each with number 1) from friends who have `theirs` friends themselves; everybody also asks themselves */
export const arrives = (how: How, mine: number, theirs: number[]) => [...theirs.map((t) => (how === "sum" ? 1 : how === "mean" ? 1 / (mine + 1) : 1 / Math.sqrt((mine + 1) * (t + 1)))), how === "sum" ? 1 : 1 / (mine + 1)].reduce((a, b) => a + b, 0);
export const share = (how: How, mine: number, theirs: number) => (how === "sum" ? 1 : how === "mean" ? 1 / (mine + 1) : 1 / Math.sqrt((mine + 1) * (theirs + 1)));

export function FairShareLab() {
  const [n, setN] = useState(12);
  const [how, setHow] = useState<How>("sum");
  const star = arrives(how, n, Array(n).fill(1)), fan = arrives(how, 2, [n, 1]), w1 = share(how, 2, n), w2 = share(how, 2, 1), dots = Array.from({ length: n }, (_, i) => { const a = Math.PI * (0.55 + (0.9 * i) / Math.max(1, n - 1)); return [200 + 145 * Math.cos(a), 120 + 100 * Math.sin(a) * (i % 2 ? 1 : 0.82)]; });
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="how it’s divided" value={how} options={[["sum", "not at all: add up"], ["mean", "by my friends"], ["both", "by the roots of both"]] as const} onChange={setHow} />
      <div style={{ marginTop: 11 }}><Slider label="friends of the star" show={n} value={n} min={2} max={40} step={1} onChange={setN} /></div>
      <svg viewBox="0 0 560 240" role="img" aria-label="a star with many friends and a fan with two" style={{ width: "100%", display: "block", margin: "12px 0" }}>
        {dots.map(([x, y], i) => <g key={i}><line x1={200} y1={120} x2={r2(x)} y2={r2(y)} stroke="var(--border-strong)" strokeWidth={r2(0.7 + 3 * share(how, n, 1))} /><circle cx={r2(x)} cy={r2(y)} r={7} fill="var(--border-strong)" /></g>)}
        <line x1={200} y1={120} x2={400} y2={120} stroke="var(--mark-neural)" strokeWidth={r2(1 + 9 * w1)} /><line x1={400} y1={120} x2={510} y2={120} stroke="var(--mark-data)" strokeWidth={r2(1 + 9 * w2)} />
        <circle cx={200} cy={120} r={r2(Math.min(58, 14 + 9 * Math.sqrt(star)))} fill="var(--mark-neural)" /><text x={200} y={125} fontSize={14} fontWeight={700} textAnchor="middle" fill="#111">star</text>
        <circle cx={400} cy={120} r={r2(Math.min(58, 14 + 9 * Math.sqrt(fan)))} fill="var(--lab)" /><text x={400} y={125} fontSize={14} fontWeight={700} textAnchor="middle" fill="#111">fan</text><circle cx={510} cy={120} r={15} fill="var(--mark-data)" /><text x={510} y={160} fontSize={12.5} textAnchor="middle" fill="var(--muted)">an old friend</text>
      </svg>
      <div style={row}><Tile label="arrives at the star" value={r2(star)} color={star > 5 ? "var(--bad)" : undefined} note="everybody sends a 1" /><Tile label="arrives at the fan" value={r2(fan)} /><Tile label="the fan listens to the star with" value={r2(w1)} note={`to the old friend with ${r2(w2)}`} /></div>
      <div role="status" style={say}>{how === "sum" ? "The star’s number grows with every friend. After a few rounds, it’s so large that nobody else counts any more." : how === "mean" ? "Everybody stays at 1, no matter how many friends they have. But the fan listens to the star just as much as to the old friend." : n > 15 ? "The star has many friends, so each of its messages says little about this fan in particular. It’s heard more quietly than the old friend." : "Divided twice, once by the root of my own number of friends and once by the root of theirs. Give the star more friends."}</div>
    </LabBox>
  );
}
