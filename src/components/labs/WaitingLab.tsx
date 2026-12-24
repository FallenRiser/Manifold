"use client";

import { useState } from "react";

// One stream of stickers, two people waiting for different pairs. The chance of either pair is 1 in 9, and
// the waits still differ, because a wrong sticker costs them different amounts.

const INK: Record<string, string> = { R: "var(--mark-bad)", B: "var(--mark-regression)", G: "var(--mark-trees)" };
const NAME: Record<string, string> = { R: "red", B: "blue", G: "green" };
type Who = { name: string; want: "R" | "B"; after: string };
const WHO: Who[] = [
  { name: "You", want: "R", after: "Red in hand: a red ends it, a blue or a green sends you back to the start." },
  { name: "Your friend", want: "B", after: "Red in hand: a blue ends it, another red changes nothing, a green goes back to the start." },
];
type Round = { seq: string; done: [number, number] };
type State = { seed: number; round: Round; games: number; sum: [number, number] };

const START: State = { seed: 11, round: { seq: "", done: [0, 0] }, games: 0, sum: [0, 0] };

function open(s: State): State {                              // one more sticker, from a small fixed generator
  if (s.round.done[0] && s.round.done[1]) return open({ ...s, round: { seq: "", done: [0, 0] } });
  let t = (s.seed + 0x6d2b79f5) | 0;
  const seed = t;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const seq = s.round.seq + "RBG"[Math.floor((((t ^ (t >>> 14)) >>> 0) / 4294967296) * 3)];
  const done = WHO.map((w, i) => s.round.done[i] || (seq.endsWith("R" + w.want) ? seq.length : 0)) as [number, number];
  const over = done[0] && done[1];
  return { seed, round: { seq, done }, games: s.games + (over ? 1 : 0), sum: over ? [s.sum[0] + done[0], s.sum[1] + done[1]] : s.sum };
}
const over = (s: State) => s.round.done[0] > 0 && s.round.done[1] > 0;

export function WaitingLab() {
  const [s, setS] = useState<State>(START);
  const finish = (x: State) => { let y = open(x); while (!over(y)) y = open(y); return y; };
  const many = () => setS((x) => { let y = over(x) ? x : finish(x); for (let i = 0; i < 1000; i++) y = finish(y); return y; });
  const { seq, done } = s.round;
  const shown = seq.slice(-14);

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 40 }}>
        {seq.length > shown.length && <span style={{ color: "var(--muted)" }}>… </span>}
        {[...shown].map((c, i) => (
          <span key={seq.length - shown.length + i} aria-label={NAME[c]} style={{ width: 32, height: 32, borderRadius: 16, display: "grid", placeItems: "center", background: INK[c], color: "var(--surface)", font: "700 14px/1 ui-monospace, monospace" }}>{c}</span>
        ))}
        {!seq && <span style={{ color: "var(--muted)", fontSize: 14.5 }}>No packets opened yet.</span>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "14px 0 18px" }}>
        <button className="btn btn-fam" onClick={() => setS(open)}>{over(s) ? "New round" : "Open a packet"}</button>
        <button className="btn" onClick={() => setS(finish)}>Finish the round</button>
        <button className="btn" onClick={many}>Play 1,000 rounds</button>
        <button className="btn" onClick={() => setS(START)}>Restart</button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }} role="status">
        {WHO.map((w, i) => {
          const at = done[i] ? 2 : seq.endsWith("R") ? 1 : 0;
          return (
            <div key={w.name} style={{ flex: "1 1 250px", minWidth: 0, background: "var(--surface-2)", borderRadius: 14, padding: "13px 15px" }}>
              <div style={{ fontSize: 15, color: "var(--ink)" }}><b>{w.name}</b>, waiting for {NAME.R} then {NAME[w.want]}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "11px 0" }}>
                {["nothing", "a red", "done"].map((label, k) => (
                  <span key={label} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    {k > 0 && <span aria-hidden="true" style={{ color: "var(--muted)" }}>→</span>}
                    <span style={{ fontSize: 13.5, fontWeight: at === k ? 700 : 500, padding: "5px 11px", borderRadius: 9, background: at === k ? "var(--mark-fundamentals)" : "var(--surface)", color: at === k ? "var(--on-fundamentals)" : "var(--muted)", transition: "background-color var(--t-2)" }}>{label}</span>
                  </span>
                ))}
              </div>
              <div style={{ fontSize: 13.5, lineHeight: 1.55, color: "var(--muted)" }}>{w.after}</div>
              <div style={{ marginTop: 9, fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
                {done[i] ? <>This round: <b>{done[i]}</b> packets. </> : null}
                {s.games > 0 ? <>Average over {s.games.toLocaleString("en-US")}: <b>{(s.sum[i] / s.games).toFixed(2)}</b></> : "No finished rounds yet."}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
