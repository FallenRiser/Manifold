"use client";

import { useState } from "react";
import { M } from "@/components/Math";

// Clauses as sets of literals. Pick two, and the lab says what a resolution step gives, for every letter that stands plain in one
// and negated in the other. The aim is the empty clause. When no step gives anything new any more, the lab says so.

export type Clause = string[];
export const SETS: { name: string; clauses: Clause[] }[] = [
  { name: "set 1", clauses: [["P", "Q"], ["~P", "R"], ["~Q", "R"], ["~R"]] },
  { name: "set 2", clauses: [["P", "Q"], ["~P", "~Q"], ["P", "~Q"]] },
  { name: "set 3", clauses: [["~P", "~Q", "R"], ["P"], ["~S", "Q"], ["S"], ["~R"]] },
];
const non = (l: string) => (l.startsWith("~") ? l.slice(1) : `~${l}`);
const order = (c: Clause) => [...new Set(c)].sort((a, b) => a.replace("~", "").localeCompare(b.replace("~", "")) || a.length - b.length);
const key = (c: Clause) => order(c).join(" ");
export const always = (c: Clause) => c.some((l) => c.includes(non(l)));
/** one result for each letter that can be resolved on */
export const resolve = (a: Clause, b: Clause) => a.filter((l) => b.includes(non(l))).map((l) => ({ on: l.replace("~", ""), gives: order([...a.filter((x) => x !== l), ...b.filter((x) => x !== non(l))]) }));
/** true if no step gives anything that isn't there already */
export const closed = (all: Clause[]) => all.every((a) => all.every((b) => resolve(a, b).every(({ gives }) => always(gives) || all.some((c) => key(c) === key(gives)))));

const ORCHID = "var(--c-theory)";
const tex = (c: Clause) => (c.length ? c.map((l) => l.replace("~", "\\neg ")).join(" \\lor ") : "\\square");

export function ResolveLab() {
  const [s, setS] = useState(0);
  const [made, setMade] = useState<{ c: Clause; from: [number, number] }[]>([]);
  const [pick, setPick] = useState<number[]>([]);
  const all = [...SETS[s].clauses, ...made.map((m) => m.c)], done = all.some((c) => !c.length), stuck = !done && closed(all);
  const two = pick.length === 2 ? resolve(all[pick[0]], all[pick[1]]) : [];
  const start = (n: number) => { setS(n); setMade([]); setPick([]); };
  const tap = (i: number) => setPick(pick.includes(i) ? pick.filter((x) => x !== i) : [...pick.slice(-1), i]);
  return (
    <div className="not-prose">
      <div className="picks" style={{ ["--ask" as string]: ORCHID }}>
        {SETS.map((x, n) => <button key={x.name} className={`pick${s === n ? " on" : ""}`} style={s === n ? undefined : { background: "var(--surface-2)" }} aria-pressed={s === n} onClick={() => start(n)}>{x.name}</button>)}
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", margin: "14px 0 8px" }}>Tap two clauses. New ones are added at the end.</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(128px, 1fr))", gap: 8 }}>
        {all.map((c, i) => (
          <button key={i} onClick={() => tap(i)} aria-pressed={pick.includes(i)} style={{ display: "flex", alignItems: "baseline", gap: 8, padding: "8px 11px", borderRadius: 11, cursor: "pointer", textAlign: "left", font: "inherit", color: "var(--ink)", border: `1.7px solid ${!c.length ? "var(--good)" : pick.includes(i) ? ORCHID : "var(--border)"}`, background: pick.includes(i) ? `color-mix(in srgb, ${ORCHID} 20%, var(--surface))` : "var(--surface-2)" }}>
            <span style={{ fontSize: 13, color: "var(--muted)" }}>{i + 1}</span><M>{tex(c)}</M>
            {i >= SETS[s].clauses.length && <span style={{ fontSize: 12.5, color: "var(--muted)", marginLeft: "auto" }}>{made[i - SETS[s].clauses.length].from.map((x) => x + 1).join(", ")}</span>}
          </button>
        ))}
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.7, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 14, minHeight: 50 }}>
        {done ? <div><b>The empty clause.</b> The clauses can&rsquo;t all be true. {made.length} {made.length === 1 ? "step" : "steps"}.</div>
          : stuck ? <div><b>Nothing new can be made, and the empty clause isn&rsquo;t there.</b> So all clauses can be true together.</div>
          : pick.length < 2 ? <div>{pick.length ? "Now a second one." : "Can you reach the empty clause?"}</div>
          : !two.length ? <div>No letter stands plain in one and negated in the other. Nothing to resolve.</div>
          : two.map(({ on, gives }) => (
            <div key={on} style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px", alignItems: "center" }}>
              <span>On <M>{on}</M>: <M>{tex(gives)}</M>.</span>
              {always(gives) ? <span>Always true, so it&rsquo;s useless.</span> : all.some((c) => key(c) === key(gives)) ? <span>You have that one already.</span>
                : <button className="btn btn-fam" onClick={() => { setMade([...made, { c: gives, from: [pick[0], pick[1]] }]); setPick([]); }}>Add it</button>}
            </div>
          ))}
      </div>
      <button className="btn" style={{ marginTop: 10 }} disabled={!made.length && !pick.length} onClick={() => start(s)}>Start again</button>
    </div>
  );
}
