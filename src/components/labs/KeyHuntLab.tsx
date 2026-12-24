"use client";

import { useState } from "react";
import { Fds } from "@/components/dbDraw";
import { candidateKeys, closure, cols, has, join, minus, parseFds, type Fd } from "@/lib/depend";

// Hunt for every candidate key. The columns are sorted by where they stand in the rules, a tap puts one into the set or takes it
// out, and the verdict on the set is worked out from closures. How many keys are missing is only said when the reader asks.

export const TABLES: { name: string; all: string; start: string; rules: string; words?: Record<string, string> }[] = [
  { name: "four columns", all: "ABCD", start: "A", rules: "A -> CD, C -> B, BD -> A" },
  { name: "the vans", all: "SVRDG", start: "S", rules: "SV -> R, R -> D, DS -> V, V -> G", words: { S: "shift", V: "van", R: "route", D: "driver", G: "garage" } },
  { name: "five columns", all: "ABCDE", start: "A", rules: "AB -> C, C -> D, B -> E" },
  { name: "six columns", all: "ABCDEF", start: "A", rules: "BC -> EF, E -> CD, A -> C, F -> AB" },
];
const set = (s: string) => (s ? `{${[...s].join(", ")}}` : "empty");

/** the three kinds of columns, read off the rules */
export function kinds(all: string, fds: Fd[]): { every: string; none: string; maybe: string } {
  const right = fds.map((f) => minus(f.to, f.from)).join(""), left = fds.map((f) => f.from).join("");
  return { every: minus(all, right), none: minus([...all].filter((c) => right.includes(c)).join(""), left), maybe: [...all].filter((c) => right.includes(c) && left.includes(c)).join("") };
}
export function judge(all: string, fds: Fd[], s: string): { key: boolean; say: string } {
  const full = (x: string) => has(closure(x, fds), all);
  if (!s) return { key: false, say: "Tap columns to build a set." };
  if (!full(s)) return { key: false, say: `Not a superkey. It doesn't reach ${[...minus(all, closure(s, fds))].join(", ")}.` };
  const spare = [...s].filter((c) => full(minus(s, c)));
  return spare.length ? { key: false, say: `A superkey, but not a candidate key: it still reaches everything without ${spare.join(", or without ")}.` } : { key: true, say: "A candidate key. It's on your list." };
}
export function missing(all: string, fds: Fd[], found: string[]): string {
  const n = candidateKeys(all, fds).filter((k) => !found.includes(cols(k))).length;
  return n ? `No. ${n} candidate key${n > 1 ? "s are" : " is"} still missing.` : "Yes, that's every candidate key.";
}

const first = (i: number) => { const { all, start, rules } = TABLES[i]; return judge(all, parseFds(rules), start).key ? [start] : []; };

export function KeyHuntLab() {
  const [k, setK] = useState(0);
  const [picked, setPicked] = useState(TABLES[0].start);
  const [found, setFound] = useState<string[]>(() => first(0));
  const [asked, setAsked] = useState(false);
  const { all, rules, words } = TABLES[k], fds = parseFds(rules), sorted = kinds(all, fds), now = judge(all, fds, picked);

  const open = (i: number) => { setK(i); setPicked(TABLES[i].start); setFound(first(i)); setAsked(false); };
  function toggle(c: string) {
    const s = picked.includes(c) ? minus(picked, c) : join(picked, c);
    setPicked(s);
    if (judge(all, fds, s).key && !found.includes(s)) { setFound([...found, s]); setAsked(false); }
  }
  const group = (title: string, note: string, members: string) => (
    <div style={{ flex: "1 1 150px", background: "var(--surface-2)", borderRadius: 12, padding: "10px 12px 12px" }}>
      <div style={{ fontSize: 14, fontWeight: 650, color: "var(--ink)", lineHeight: 1.35 }}>{title}</div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 9 }}>{note}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
        {[...members].map((c) => {
          const on = picked.includes(c);
          return (
            <button key={c} aria-pressed={on} onClick={() => toggle(c)} style={{ minWidth: 46, padding: words ? "6px 9px 7px" : "9px 9px 10px", borderRadius: 11, cursor: "pointer", textAlign: "center", border: `2px solid ${on ? "var(--c-metrics)" : "var(--border-strong)"}`, background: on ? "var(--c-metrics)" : "var(--surface)", color: on ? "var(--surface)" : "var(--ink)", transition: "background-color var(--t-2), border-color var(--t-2)" }}>
              <span style={{ display: "block", fontSize: 17, fontWeight: 700, lineHeight: 1.25 }}>{c}{on && <span aria-hidden="true"> ✓</span>}</span>
              {words && <span style={{ display: "block", fontSize: 13, lineHeight: 1.35 }}>{words[c]}</span>}
            </button>
          );
        })}
        {!members && <span style={{ fontSize: 14, color: "var(--muted)" }}>none</span>}
      </div>
    </div>
  );

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 6, ["--ask" as string]: "var(--c-metrics)" }}>
        {TABLES.map((t, i) => <button key={t.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => open(i)}>{t.name}</button>)}
      </div>
      <Fds block>{rules}</Fds>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
        {group("On no right side", "in every key", sorted.every)}
        {group("On both sides", "try these", sorted.maybe)}
        {group("Only on right sides", "in no key", sorted.none)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, marginTop: 14 }}>
        <button className="btn" onClick={() => setAsked(true)}>Is my list complete?</button>
        <button className="btn" disabled={!picked} onClick={() => setPicked("")}>Empty the set</button>
        <button className="btn btn-fam" onClick={() => open(k)}>Start over</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13 }}>
        <div>Your set: {set(picked)}. Its closure: {set(closure(picked, fds))}.</div>
        <div style={{ fontWeight: now.key ? 650 : undefined }}>{now.say}</div>
        <div style={{ color: "var(--muted)" }}>{found.length ? `Keys on your list: ${found.map(set).join(", ")}.` : "No keys on your list yet."}{asked && ` ${missing(all, fds, found)}`}</div>
      </div>
    </div>
  );
}
