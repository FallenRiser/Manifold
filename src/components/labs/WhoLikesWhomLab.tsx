"use client";

import { useState } from "react";
import { M } from "@/components/Math";
import { holds, parse, tex, type World } from "@/lib/logic";

// Four people, and a grid of who likes whom: a row for each x, a column for each y. Tap a field to change it. Six sentences with two
// quantifiers are worked out from the grid, and the rows or columns that decide the chosen one are marked.

export const PEOPLE = ["Ana", "Ben", "Cem", "Dia"];
export const START = ["0100", "0010", "0101", "1000"];
export const SENTENCES: [string, string][] = [
  ["everybody likes everybody", "all x all y L(x, y)"],
  ["somebody likes everybody", "some x all y L(x, y)"],
  ["somebody is liked by everybody", "some y all x L(x, y)"],
  ["everybody likes somebody", "all x some y L(x, y)"],
  ["everybody is liked by somebody", "all y some x L(x, y)"],
  ["somebody likes somebody", "some x some y L(x, y)"],
];
export const world = (g: string[]): World => ({ things: PEOPLE, facts: { L: new Set(g.flatMap((r, i) => [...r].flatMap((c, j) => (c === "1" ? [`${PEOPLE[i]},${PEOPLE[j]}`] : [])))) } });
const ORCHID = "var(--c-theory)";

/** rows (x) or columns (y) that decide a sentence which begins with that variable: witnesses for "some", counterexamples for "all" */
export function deciders(text: string, w: World) {
  const f = parse(text);
  if (f.k !== "all" && f.k !== "some") return { by: "x", who: [] as string[] };
  return { by: f.v, who: w.things.filter((t) => holds(f.a, w, { [f.v]: t }) === (f.k === "some")) };
}

export function WhoLikesWhomLab() {
  const [g, setG] = useState(START);
  const [look, setLook] = useState(3);
  const w = world(g), d = deciders(SENTENCES[look][1], w), t = holds(parse(SENTENCES[look][1]), w), some = SENTENCES[look][1].startsWith("some");
  const flip = (i: number, j: number) => setG(g.map((r, a) => (a === i ? [...r].map((c, b) => (b === j ? (c === "1" ? "0" : "1") : c)).join("") : r)));
  const hit = (i: number, j: number) => d.who.includes(PEOPLE[d.by === "x" ? i : j]);
  const head: React.CSSProperties = { fontSize: 14, fontWeight: 600, color: "var(--ink)", textAlign: "center" };
  return (
    <div className="not-prose">
      <div style={{ display: "grid", gridTemplateColumns: "52px repeat(4, minmax(44px, 62px))", gap: 5, alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 12.5, color: "var(--muted)" }}>x ↓ &nbsp;y →</span>{PEOPLE.map((p) => <span key={p} style={head}>{p}</span>)}
        {g.map((r, i) => [
          <span key={PEOPLE[i]} style={{ ...head, textAlign: "left" }}>{PEOPLE[i]}</span>,
          ...[...r].map((c, j) => (
            <button key={`${i}${j}`} onClick={() => flip(i, j)} aria-pressed={c === "1"} aria-label={`${PEOPLE[i]} ${c === "1" ? "likes" : "doesn’t like"} ${PEOPLE[j]}, change it`}
              style={{ height: 42, borderRadius: 10, cursor: "pointer", fontSize: 19, lineHeight: 1, color: c === "1" ? "var(--surface)" : "var(--muted)", background: c === "1" ? ORCHID : "var(--surface-2)", border: `2.4px solid ${hit(i, j) ? "var(--c-neural)" : "transparent"}` }}>{c === "1" ? "♥" : "·"}</button>
          )),
        ])}
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", margin: "10px 0 8px" }}>Tap a field: does x like y? Tap a sentence to see what decides it.</div>
      <div style={{ display: "grid", gap: 6 }}>
        {SENTENCES.map(([say, f], i) => {
          const v = holds(parse(f), w);
          return (
            <button key={f} onClick={() => setLook(i)} aria-pressed={look === i} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2px 12px", textAlign: "left", font: "inherit", fontSize: 14.5, padding: "7px 12px", borderRadius: 11, cursor: "pointer", color: "var(--ink)", border: `1.6px solid ${look === i ? ORCHID : "var(--border)"}`, background: look === i ? `color-mix(in srgb, ${ORCHID} 14%, var(--surface))` : "var(--surface)" }}>
              <b style={{ width: 44, color: v ? "var(--good)" : "var(--bad)" }}>{v ? "true" : "false"}</b><span style={{ minWidth: 214 }}>{say}</span><M>{tex(f)}</M>
            </button>
          );
        })}
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12 }}>
        &ldquo;{SENTENCES[look][0]}&rdquo; is <b>{t ? "true" : "false"}</b>. {d.who.length ? <>{some ? "Proved by" : "Broken by"} the {d.by === "x" ? "row" : "column"}{d.who.length > 1 ? "s" : ""} of <b>{d.who.join(", ")}</b>.</> : `No ${d.by === "x" ? "row" : "column"} ${some ? "proves" : "breaks"} it.`}
      </div>
    </div>
  );
}
