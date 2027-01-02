"use client";

import { useState } from "react";
import { LabBox, Tile, row, say } from "@/components/labKit";

// Twenty-two words as they stand in a text, and which of them fall together under three switches. The stems are what the
// Porter stemmer gives (NLTK 3.9), the dictionary forms are the ones in any English dictionary. `sense` says which
// words a reader would call the same: two words of different sense in one box is a mistake.

export const WORDS: { w: string; stem: string; lemma: string; sense: string }[] = [
  { w: "Coffee", stem: "coffe", lemma: "coffee", sense: "coffee" }, { w: "coffee", stem: "coffe", lemma: "coffee", sense: "coffee" }, { w: "coffees", stem: "coffe", lemma: "coffee", sense: "coffee" },
  { w: "run", stem: "run", lemma: "run", sense: "run" }, { w: "running", stem: "run", lemma: "run", sense: "run" }, { w: "ran", stem: "ran", lemma: "run", sense: "run" },
  { w: "US", stem: "us", lemma: "us", sense: "country" }, { w: "us", stem: "us", lemma: "us", sense: "we" },
  { w: "universe", stem: "univers", lemma: "universe", sense: "universe" }, { w: "university", stem: "univers", lemma: "university", sense: "university" },
  { w: "busy", stem: "busi", lemma: "busy", sense: "busy" }, { w: "business", stem: "busi", lemma: "business", sense: "business" },
  { w: "past", stem: "past", lemma: "past", sense: "past" }, { w: "paste", stem: "past", lemma: "paste", sense: "paste" },
  { w: "mouse", stem: "mous", lemma: "mouse", sense: "mouse" }, { w: "mice", stem: "mice", lemma: "mouse", sense: "mouse" },
  { w: "good", stem: "good", lemma: "good", sense: "good" }, { w: "better", stem: "better", lemma: "good", sense: "good" }, { w: "best", stem: "best", lemma: "good", sense: "good" },
  { w: "wait", stem: "wait", lemma: "wait", sense: "wait" }, { w: "waited", stem: "wait", lemma: "wait", sense: "wait" }, { w: "waiter", stem: "waiter", lemma: "waiter", sense: "waiter" },
];
export type Form = "none" | "stem" | "lemma";
export function groups(lower: boolean, form: Form) {
  const m = new Map<string, typeof WORDS>();
  for (const x of WORDS) { const low = lower || form !== "none"; const k = form === "stem" ? x.stem : form === "lemma" ? x.lemma : low ? x.w.toLowerCase() : x.w; m.set(k, [...(m.get(k) ?? []), x]); }
  const list = [...m.values()], wrong = list.filter((g) => new Set(g.map((x) => x.sense)).size > 1).length;
  const senses = new Set(WORDS.map((x) => x.sense)).size, missed = [...new Set(WORDS.map((x) => x.sense))].filter((s) => list.filter((g) => g.some((x) => x.sense === s)).length > 1).length;
  return { list, wrong, missed, senses };
}

export function SameWordLab() {
  const [lower, setLower] = useState(false);
  const [form, setForm] = useState<Form>("none");
  const g = groups(lower, form);
  const pick = (on: boolean, name: string, go: () => void) => <button key={name} className={`pick${on ? " on" : ""}`} aria-pressed={on} onClick={go} style={on ? undefined : { background: "var(--surface-2)" }}>{name}</button>;
  return (
    <LabBox>
      <div className="picks" role="group" aria-label="how to treat the words" style={{ ["--ask" as string]: "var(--lab)" }}>
        {pick(!lower && form === "none", "as written", () => { setLower(false); setForm("none"); })}
        {pick(lower && form === "none", "lowercase", () => { setLower(true); setForm("none"); })}
        {pick(form === "stem", "cut the endings (stems)", () => { setLower(true); setForm("stem"); })}
        {pick(form === "lemma", "look it up (dictionary form)", () => { setLower(true); setForm("lemma"); })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0", minHeight: 150, alignContent: "flex-start" }}>
        {g.list.map((q) => {
          const bad = new Set(q.map((x) => x.sense)).size > 1;
          return (
            <span key={q[0].w} style={{ display: "inline-flex", gap: 8, padding: "5px 11px", borderRadius: 10, fontSize: 15, color: "var(--ink)", background: bad ? "color-mix(in srgb, var(--bad) 20%, var(--surface))" : q.length > 1 ? "color-mix(in srgb, var(--good) 20%, var(--surface))" : "var(--surface-2)", boxShadow: `inset 0 0 0 1px ${bad ? "var(--bad)" : q.length > 1 ? "var(--good)" : "var(--border)"}` }}>
              {q.map((x) => <span key={x.w}>{x.w}</span>)}
            </span>
          );
        })}
      </div>
      <div style={row}>
        <Tile label="columns in the table" value={g.list.length} />
        <Tile label="joined, but different" value={g.wrong} color={g.wrong ? "var(--bad)" : undefined} />
        <Tile label="same word, still apart" value={g.missed} />
      </div>
      <div role="status" style={say}>{form === "none" && !lower ? "Every spelling is a word of its own." : form === "none" ? <>&ldquo;Coffee&rdquo; and &ldquo;coffee&rdquo; add up now. So do the US and us.</> : form === "stem" ? "Short and fast: no dictionary needed. It joins by spelling, not by sense." : "A dictionary knows that mice are mice. It has to be there for your language, and it can't tell US from us either."}</div>
    </LabBox>
  );
}
