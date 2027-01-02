"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, doIt } from "@/components/labKit";
import { Strip } from "@/components/textDraw";

// Two sentences made of the same words. You only see the bag, in alphabetical order, and say which one was in it. The true
// one was drawn once, by a fixed rule, so nobody can cheat. Nothing in the bag can help: that's the point.

export const ROUNDS: { a: string; b: string; ask: string; truth: 0 | 1 }[] = [
  { a: "the dog bites the man", b: "the man bites the dog", ask: "Who needs a plaster?", truth: 1 },
  { a: "the soup was good not cold", b: "the soup was cold not good", ask: "Should the cook be pleased?", truth: 1 },
  { a: "only she said she was hungry", b: "she said only she was hungry", ask: "What exactly did she say?", truth: 0 },
  { a: "i paid and then i got the bill", b: "i got the bill and then i paid", ask: "What came first?", truth: 1 },
  { a: "is the tea hot", b: "the tea is hot", ask: "A question or a statement?", truth: 0 },
  { a: "the cat that chased the dog ran", b: "the dog that chased the cat ran", ask: "Who ran?", truth: 0 },
];
export const bagOf = (t: string) => t.split(" ").sort();
/** in how many different orders the words of a bag can stand */
export const orders = (t: string) => { const w = t.split(" "), f = (n: number): number => (n < 2 ? 1 : n * f(n - 1)); return new Set(w).size === w.length ? f(w.length) : f(w.length) / [...new Set(w)].reduce((p, x) => p * f(w.filter((y) => y === x).length), 1); };

export function GuessFromBagLab() {
  const [k, setK] = useState(0);
  const [picks, setPicks] = useState<(0 | 1)[]>([]);
  const q = ROUNDS[k], done = picks.length > k, right = picks.filter((p, i) => p === ROUNDS[i].truth).length;
  return (
    <LabBox>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--muted)" }}><span>Bag {k + 1} of {ROUNDS.length}</span><span>{picks.length ? `${right} of ${picks.length} right` : ""}</span></div>
      <Strip items={bagOf(q.a)} label="the words in the bag, in alphabetical order" />
      <div style={{ fontSize: 15.5, color: "var(--ink)", margin: "12px 0 8px" }}><b>{q.ask}</b> Which sentence was it?</div>
      <div className="picks" role="group" aria-label="which sentence was it" style={{ ["--ask" as string]: "var(--lab)" }}>
        {([q.a, q.b] as const).map((t, i) => (
          <button key={t} className={`pick${done && picks[k] === i ? " on" : ""}`} disabled={done} aria-pressed={done && picks[k] === i} onClick={() => setPicks([...picks, i as 0 | 1])} style={{ background: done && q.truth === i ? "color-mix(in srgb, var(--good) 28%, var(--surface))" : done && picks[k] === i ? "color-mix(in srgb, var(--bad) 24%, var(--surface))" : "var(--surface-2)", color: "var(--ink)" }}>{t}</button>
        ))}
      </div>
      <div role="status" style={say}>{!done ? "Same words, same counts, same row in the table." : <>It was &ldquo;{q.truth ? q.b : q.a}&rdquo;. {picks[k] === q.truth ? "You were right, but could you say why?" : "The bag couldn’t have told you."}</>}</div>
      <div style={{ ...row, marginTop: 12, alignItems: "center" }}>
        <Tile label="orders these words can stand in" value={orders(q.a).toLocaleString("en-US")} />
        <button style={{ ...doIt, opacity: done ? 1 : 0.45 }} disabled={!done} onClick={() => { if (k + 1 < ROUNDS.length) setK(k + 1); else { setK(0); setPicks([]); } }}>{k + 1 < ROUNDS.length ? "Next bag" : "Start again"}</button>
      </div>
    </LabBox>
  );
}
