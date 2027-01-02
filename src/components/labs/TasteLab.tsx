"use client";

import { useState } from "react";
import { LabBox, Tile, row, say } from "@/components/labKit";

// Five people, six films, and who has liked what. Which film should be suggested? Count the ways: person, film, person, film.

const WHO = ["Ada", "Ben", "Cem", "Dora", "Eli"], FILM = ["Space One", "Space Two", "The Robot", "Love in Paris", "Two Letters", "The Kitchen"];
export const LIKES = [[1, 1, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0], [0, 1, 1, 0, 0, 1], [0, 0, 0, 1, 1, 0], [0, 0, 0, 1, 1, 1]];
/** number of ways from person i over a film and another person to film f */
export const ways = (L: number[][], i: number, f: number) => L.reduce((s, q, p) => s + (p === i ? 0 : q[f] * q.reduce((t, v, g) => t + v * L[i][g], 0)), 0);

export function TasteLab() {
  const [L, setL] = useState(LIKES);
  const [i, setI] = useState(0);
  const W = FILM.map((_, f) => ways(L, i, f)), open = FILM.map((_, f) => f).filter((f) => !L[i][f]), best = open.length ? open.reduce((a, b) => (W[b] > W[a] ? b : a)) : -1, y = (k: number, n: number) => 24 + (k * 292) / (n - 1), top = Math.max(1, ...open.map((f) => W[f]));
  return (
    <LabBox accent="var(--c-neural)">
      <svg viewBox="0 0 620 345" role="img" aria-label="people on the left, films on the right, lines for what they liked" style={{ width: "100%", display: "block" }}>
        {L.flatMap((q, p) => q.map((v, f) => (v ? <line key={`${p} ${f}`} x1={150} y1={y(p, 5)} x2={430} y2={y(f, 6)} stroke={p === i ? "var(--mark-neural)" : q.some((u, g) => u && L[i][g]) ? "var(--lab)" : "var(--border-strong)"} strokeWidth={p === i ? 3.6 : 2} opacity={p === i ? 1 : 0.7} /> : null)))}
        {WHO.map((n, p) => <g key={n} onClick={() => setI(p)} role="button" aria-label={`suggest something to ${n}`} style={{ cursor: "pointer" }}><rect x={40} y={y(p, 5) - 18} width={110} height={36} rx={12} fill={p === i ? "var(--mark-neural)" : "var(--surface-2)"} stroke="var(--border-strong)" /><text x={95} y={y(p, 5) + 5} fontSize={15} fontWeight={650} textAnchor="middle" fill={p === i ? "#111" : "var(--ink)"}>{n}</text></g>)}
        {FILM.map((n, f) => <g key={n} onClick={() => setL(L.map((q, p) => (p === i ? q.map((v, g) => (g === f ? 1 - v : v)) : q)))} role="button" aria-label={`${WHO[i]} ${L[i][f] ? "no longer likes" : "likes"} ${n}`} style={{ cursor: "pointer" }}><rect x={430} y={y(f, 6) - 18} width={150} height={36} rx={12} fill={f === best && W[best] > 0 ? "var(--good)" : "var(--surface-2)"} stroke="var(--border-strong)" /><text x={505} y={y(f, 6) + 5} fontSize={14.5} fontWeight={600} textAnchor="middle" fill={f === best && W[best] > 0 ? "#fff" : "var(--ink)"}>{n}</text></g>)}
      </svg>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "4px 0 12px" }}>Tap a person to suggest something to them. Tap a film to add or remove their like.</div>
      <div style={{ display: "grid", gap: 7, marginBottom: 13 }}>{open.map((f) => <div key={f} style={{ display: "grid", gridTemplateColumns: "minmax(0, 9em) 1fr 5em", gap: 11, alignItems: "center", fontSize: 14 }}><span style={{ textAlign: "right" }}>{FILM[f]}</span><span style={{ height: 19, borderRadius: 6, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: 2, width: `${(100 * W[f]) / top}%`, background: f === best ? "var(--good)" : "var(--lab)", borderRadius: 6, transition: "width var(--t-2) var(--glide)" }} /></span><b>{W[f]} way{W[f] === 1 ? "" : "s"}</b></div>)}</div>
      <div style={row}><Tile label={`suggested to ${WHO[i]}`} value={best >= 0 && W[best] > 0 ? FILM[best] : "nothing yet"} /></div>
      <div role="status" style={say}>{L[i].every((v) => !v) ? `${WHO[i]} hasn’t liked anything. No line, no way, no suggestion.` : best >= 0 && W[best] > 0 ? `From ${WHO[i]} to a film, back to somebody else who liked it, and on to what they liked as well. “${FILM[best]}” has the most such ways.` : "Nobody with a film in common likes anything new. Three steps aren’t enough here."}</div>
    </LabBox>
  );
}
