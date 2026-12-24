"use client";

import { useState } from "react";
import { candidateKeys, closure, cols, has, minus, parseFds, subsets, type Fd } from "@/lib/depend";

// One table, four rules about the world to switch on and off. The keys, the normal form, the dependency that stops it and two
// rows that repeat a fact are all worked out from the rules that are on.

const NAMES: Record<string, string> = { P: "pupil", I: "instrument", T: "teacher", H: "phone", F: "fee" };
const ROW = "PITHF", ALL = cols(ROW);
const VALUES: Record<string, [string, string]> = { P: ["Ana", "Ben"], I: ["piano", "cello"], T: ["Ruiz", "Okafor"], H: ["4471", "8210"], F: ["30", "35"] };
const BASE = "PI -> THF";
const RULES = [
  { fd: "I -> F", says: "An instrument has one fee" },
  { fd: "T -> H", says: "A teacher has one phone" },
  { fd: "T -> I", says: "A teacher teaches one instrument" },
  { fd: "H -> T", says: "A phone belongs to one teacher" },
];
const FORMS = ["first", "second", "third", "Boyce-Codd"];
const words = (s: string) => { const w = [...ROW].filter((c) => s.includes(c)).map((c) => NAMES[c]); return w.length === 1 ? w[0] : `{${w.join(", ")}}`; };

type Stop = { from: string; to: string };
/** what breaks second, third and Boyce-Codd: the given rules first, then everything that follows from them, with no column to spare on the left */
export function ladder(on: boolean[]): { fds: Fd[]; keys: string[]; prime: string; stops: (Stop | null)[]; form: number } {
  const fds = parseFds([BASE, ...RULES.filter((_, i) => on[i]).map((r) => r.fd)].join(", "));
  const keys = candidateKeys(ALL, fds), prime = cols(keys.join("")), stops: (Stop | null)[] = [null, null, null];
  const every = [...fds, ...subsets(ALL).filter(Boolean).map((from) => ({ from, to: closure(from, fds) }))];
  for (const { from, to: right } of every) {
    if (closure(from, fds) === ALL) continue;
    for (const to of minus(right, from)) if (![...from].some((c) => closure(minus(from, c), fds).includes(to))) stops[has(prime, to) ? 2 : keys.some((k) => k !== from && has(k, from)) ? 0 : 1] ??= { from, to };
  }
  const first = stops.findIndex(Boolean);
  return { fds, keys, prime, stops, form: first === -1 ? 4 : first + 1 };
}
/** two rows that obey every rule and agree on `from`: they share its closure and nothing else */
export const pair = (from: string, fds: Fd[]) => [0, 1].map((n) => [...ROW].map((c) => VALUES[c][n && !closure(from, fds).includes(c) ? 1 : 0]));

export function NormalLadderLab() {
  const [on, setOn] = useState([true, true, false, false]);
  const { fds, keys, stops, form } = ladder(on);
  const stop = stops[form - 1] ?? null;
  const why = [
    (s: Stop) => `${NAMES[s.to]} depends on ${words(s.from)}, only a part of a key`,
    (s: Stop) => `${NAMES[s.to]} depends on ${words(s.from)}, which isn't a superkey`,
    (s: Stop) => `${words(s.from)} gives ${NAMES[s.to]} and isn't a superkey`,
  ];

  return (
    <div className="not-prose">
      <div style={{ fontSize: 14, color: "var(--muted)", marginBottom: 7 }}>Always: a pupil has one teacher for an instrument. Tap the other rules on and off.</div>
      <div className="picks" style={{ marginBottom: 15, ["--ask" as string]: "var(--c-metrics)" }}>
        {RULES.map((r, i) => (
          <button key={r.fd} className={`pick${on[i] ? " on" : ""}`} style={on[i] ? undefined : { background: "var(--surface-2)" }} aria-pressed={on[i]} onClick={() => setOn(on.map((v, k) => (k === i ? !v : v)))}>
            <span aria-hidden="true">{on[i] ? "✓ " : "+ "}</span>{r.says}
          </button>
        ))}
      </div>

      <ol aria-label="Normal forms, highest first" style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 5 }}>
        {[3, 2, 1, 0].map((k) => {
          const ok = k < form, own = k > 0 ? stops[k - 1] : null;
          return (
            <li key={k} style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", alignItems: "baseline", padding: "8px 14px", borderRadius: 10, margin: 0, color: ok ? "var(--surface)" : "var(--ink)", background: ok ? "var(--c-metrics)" : "var(--surface-2)", transition: "background-color var(--t-2)" }}>
              <span style={{ fontWeight: 700, fontSize: 15, minWidth: 118 }}><span aria-hidden="true">{ok ? "✓" : "✗"}</span> {FORMS[k]}</span>
              <span style={{ fontSize: 14, lineHeight: 1.5 }}>{ok ? (k ? "holds" : "one value in each cell") : own ? why[k - 1](own) : "out of reach, the form below fails"}</span>
            </li>
          );
        })}
      </ol>

      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 13 }}>
        <div>Highest form: <strong>{FORMS[form - 1]}</strong>. Candidate {keys.length > 1 ? "keys" : "key"}: {keys.map(words).join(" and ")}.</div>
        {stop ? (
          <>
            <div>These two rows obey every rule. Both have the same {words(stop.from)}, so <strong>{NAMES[stop.to]} is stored twice</strong>:</div>
            {pair(stop.from, fds).map((row, n) => (
              <div key={n} style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 8 }}>
                {[...ROW].map((c, i) => {
                  const hot = (stop.from + stop.to).includes(c);
                  return (
                    <span key={c} style={{ flex: "1 1 78px", padding: "4px 9px 5px", borderRadius: 8, background: "var(--surface)", border: `2px solid ${hot ? "var(--mark-metrics)" : "transparent"}`, fontWeight: hot ? 700 : 450, lineHeight: 1.35 }}>
                      <span style={{ display: "block", fontSize: 12.5, fontWeight: 500, color: "var(--muted)" }}>{NAMES[c]}</span>{row[i]}
                    </span>
                  );
                })}
              </div>
            ))}
          </>
        ) : <div>Every left side is a superkey. Two rows can&rsquo;t agree on one of them, so nothing gets stored twice.</div>}
      </div>
    </div>
  );
}
