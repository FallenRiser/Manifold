"use client";

import { useState } from "react";
import { closure, join, minus, parseFds, type Fd } from "@/lib/depend";

// The closure by hand: choose a start, then tap the rules whose whole left side is there. What each rule can do is worked out
// from the columns reached so far, and nothing about a smaller start is said until the reader has found it.

export const SETS: { name: string; all: string; start: string; rules: string; words?: Record<string, string> }[] = [
  { name: "four columns", all: "ABCD", start: "A", rules: "AB -> C, C -> D, D -> B" },
  { name: "the orders", all: "OCTD", start: "C", rules: "O -> C, C -> T, T -> D", words: { O: "order", C: "customer", T: "town", D: "driver" } },
  { name: "five columns", all: "ABCDE", start: "A", rules: "A -> B, BC -> D, DE -> A" },
  { name: "six columns", all: "ABCDEF", start: "A", rules: "AB -> C, C -> DE, E -> F, F -> A" },
];
const list = (s: string) => [...s].join(", ");
const set = (s: string) => (s ? `{${list(s)}}` : "nothing");

/** what one rule can do, given the columns reached so far */
export function look(f: Fd, got: string): { can: boolean; say: string } {
  const lack = minus(f.from, got), adds = minus(f.to, got);
  if (lack) return { can: false, say: `can't fire: needs ${list(lack)}` };
  return adds ? { can: true, say: `can fire: adds ${list(adds)}` } : { can: false, say: "adds nothing new" };
}
export function verdict(all: string, fds: Fd[], start: string, got: string): string {
  if (!start) return "No start yet. Tap a column.";
  const ready = fds.filter((f) => look(f, got).can).length, missing = minus(all, got);
  if (ready) return `${ready} rule${ready > 1 ? "s" : ""} can fire.`;
  return missing ? `No rule can add anything, so this is the closure. Not reached: ${list(missing)}.` : `That's every column. So ${set(start)} determines the whole table.`;
}

export function ClosureLab() {
  const [k, setK] = useState(0);
  const [start, setStart] = useState(SETS[0].start);
  const [got, setGot] = useState(SETS[0].start);
  const [fired, setFired] = useState<number[]>([]);
  const [best, setBest] = useState("");
  const { all, rules, words } = SETS[k], fds = parseFds(rules);

  const begin = (s: string) => { setStart(s); setGot(s); setFired([]); };
  function record(from: string, now: string) { if (minus(all, now) === "" && (!best || from.length < best.length)) setBest(from); }
  function open(i: number) { setK(i); setBest(""); begin(SETS[i].start); }
  function toggle(c: string) {
    const s = start.includes(c) ? minus(start, c) : join(start, c);
    begin(s); record(s, s);
  }
  function fire(i: number) { const now = join(got, fds[i].to); setGot(now); setFired([...fired, i]); record(start, now); }
  function fireAll() {
    let now = got; const order: number[] = [];
    while (now !== closure(start, fds)) fds.forEach((f, i) => { if (look(f, now).can) { now = join(now, f.to); order.push(i); } });
    setGot(now); setFired([...fired, ...order]); record(start, now);
  }
  const text = (f: Fd) => `${f.from} → ${f.to}`;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: "var(--c-metrics)" }}>
        {SETS.map((s, i) => <button key={s.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => open(i)}>{s.name}</button>)}
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", marginBottom: 7 }}>Tap columns to choose your start</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
        {[...all].map((c) => {
          const first = start.includes(c), here = got.includes(c);
          return (
            <button key={c} aria-pressed={first} onClick={() => toggle(c)} style={{ minWidth: 62, padding: "7px 8px 8px", borderRadius: 11, cursor: "pointer", textAlign: "center", border: `2px ${here ? "solid" : "dashed"} ${here ? "var(--mark-metrics)" : "var(--border-strong)"}`, background: first ? "var(--c-metrics)" : here ? "color-mix(in srgb, var(--mark-metrics) 20%, var(--surface))" : "var(--surface)", color: first ? "var(--surface)" : "var(--ink)", transition: "background-color var(--t-2), border-color var(--t-2)" }}>
              <span style={{ display: "block", fontSize: 18, fontWeight: 700, lineHeight: 1.3 }}>{c}</span>
              {words && <span style={{ display: "block", fontSize: 13, lineHeight: 1.35 }}>{words[c]}</span>}
              <span style={{ display: "block", fontSize: 13, lineHeight: 1.35 }}>{first ? "start" : here ? "reached" : "not yet"}</span>
            </button>
          );
        })}
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", margin: "16px 0 7px" }}>Tap a rule that can fire</div>
      <div style={{ display: "grid", gap: 7, maxWidth: 420 }}>
        {fds.map((f, i) => {
          const { can, say } = look(f, got);
          return (
            <button key={i} disabled={!can} onClick={() => fire(i)} style={{ display: "flex", flexWrap: "wrap", gap: "2px 14px", alignItems: "baseline", justifyContent: "space-between", padding: "9px 13px", borderRadius: 11, textAlign: "left", cursor: can ? "pointer" : "default", border: `2px solid ${can ? "var(--mark-metrics)" : "transparent"}`, background: can ? "color-mix(in srgb, var(--mark-metrics) 20%, var(--surface))" : "var(--surface-2)", color: "var(--ink)" }}>
              <span style={{ fontSize: 16, fontWeight: 650 }}>{text(f)}</span>
              <span style={{ fontSize: 14, color: can ? "var(--ink)" : "var(--muted)" }}>{say}</span>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 15 }}>
        <button className="btn" disabled={got === closure(start, fds)} onClick={fireAll}>Fire until nothing changes</button>
        <button className="btn btn-fam" onClick={() => begin("")}>Empty the start</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13 }}>
        <div>Start: {set(start)}. Reached: {set(got)}.</div>
        <div>{verdict(all, fds, start, got)}</div>
        <div style={{ color: "var(--muted)" }}>
          {fired.length ? `Fired: ${fired.map((i) => text(fds[i])).join(", then ")}. ` : "Nothing fired yet. "}
          {best && `Your smallest start that reached everything: ${set(best)}.`}
        </div>
      </div>
    </div>
  );
}
