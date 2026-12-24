"use client";

import { useState } from "react";
import { M } from "@/components/Math";
import { holds, parse, tex, type World } from "@/lib/logic";

// Five animals. Tap one to turn a dog into a cat or back, and tap its voice to change it. Six sentences are worked out in this
// little world, each with the animal that decides it: one that breaks an "all", or one that proves a "some".

export const SENTENCES: [string, string][] = [
  ["every dog barks", "all x (Dog(x) -> Barks(x))"],
  ["everything is a barking dog", "all x (Dog(x) & Barks(x))"],
  ["some dog barks", "some x (Dog(x) & Barks(x))"],
  ["the careless “some”", "some x (Dog(x) -> Barks(x))"],
  ["no dog barks", "~some x (Dog(x) & Barks(x))"],
  ["only dogs bark", "all x (Barks(x) -> Dog(x))"],
];
const NAMES = ["Ada", "Bo", "Cim", "Dot", "Eno"], ORCHID = "var(--c-theory)";
export const world = (dog: boolean[], barks: boolean[]): World => ({ things: NAMES, facts: { Dog: new Set(NAMES.filter((_, i) => dog[i])), Barks: new Set(NAMES.filter((_, i) => barks[i])) } });
/** the animal that decides a sentence that begins with "all" or "some", or with "not some" */
export function decider(text: string, w: World) {
  const f = parse(text), q = f.k === "not" ? f.a : f;
  if (q.k !== "all" && q.k !== "some") return undefined;
  return w.things.find((x) => holds(q.a, w, { [q.v]: x }) === (q.k === "some"));
}

export function AllSomeLab() {
  const [dog, setDog] = useState([true, true, false, true, false]);
  const [barks, setBarks] = useState([true, true, false, false, false]);
  const [look, setLook] = useState(0);
  const w = world(dog, barks), flip = (a: boolean[], i: number) => a.map((v, j) => (j === i ? !v : v)), who = decider(SENTENCES[look][1], w);
  const small: React.CSSProperties = { font: "inherit", fontSize: 14, padding: "5px 8px", borderRadius: 9, border: "1px solid var(--border-strong)", background: "var(--surface)", color: "var(--ink)", cursor: "pointer", width: "100%" };
  return (
    <div className="not-prose">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(84px, 1fr))", gap: 8 }}>
        {NAMES.map((n, i) => (
          <div key={n} style={{ borderRadius: 13, padding: "9px 8px", textAlign: "center", border: `1.8px solid ${who === n ? "var(--c-neural)" : "var(--border)"}`, background: who === n ? "color-mix(in srgb, var(--c-neural) 14%, var(--surface))" : "var(--surface-2)" }}>
            <div style={{ fontSize: 14.5, fontWeight: 650, color: "var(--ink)", marginBottom: 6 }}>{n}</div>
            <button style={{ ...small, fontWeight: 650, color: dog[i] ? ORCHID : "var(--ink)" }} aria-label={`${n} is a ${dog[i] ? "dog" : "cat"}, change it`} onClick={() => setDog(flip(dog, i))}>{dog[i] ? "dog" : "cat"}</button>
            <button style={{ ...small, marginTop: 6, color: barks[i] ? "var(--ink)" : "var(--muted)" }} aria-label={`${n} ${barks[i] ? "barks" : "is silent"}, change it`} onClick={() => setBarks(flip(barks, i))}>{barks[i] ? "barks" : "silent"}</button>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", margin: "10px 0 8px" }}>Tap to change an animal. Tap a sentence to see which animal decides it.</div>
      <div style={{ display: "grid", gap: 6 }}>
        {SENTENCES.map(([say, f], i) => {
          const t = holds(parse(f), w);
          return (
            <button key={f} onClick={() => setLook(i)} aria-pressed={look === i} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2px 12px", textAlign: "left", font: "inherit", fontSize: 14.5, padding: "7px 12px", borderRadius: 11, cursor: "pointer", color: "var(--ink)", border: `1.6px solid ${look === i ? ORCHID : "var(--border)"}`, background: look === i ? `color-mix(in srgb, ${ORCHID} 14%, var(--surface))` : "var(--surface)" }}>
              <b style={{ width: 44, color: t ? "var(--good)" : "var(--bad)" }}>{t ? "true" : "false"}</b><span style={{ minWidth: 176 }}>{say}</span><M>{tex(f)}</M>
            </button>
          );
        })}
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12 }}>
        &ldquo;{SENTENCES[look][0]}&rdquo; is <b>{holds(parse(SENTENCES[look][1]), w) ? "true" : "false"}</b>. {who ? <>{who} settles it: {dog[NAMES.indexOf(who)] ? "a dog" : "a cat"} that {barks[NAMES.indexOf(who)] ? "barks" : "doesn’t bark"}.</> : "No single animal settles it. You have to look at all five."}
      </div>
    </div>
  );
}
