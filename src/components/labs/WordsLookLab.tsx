"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { think, vocab } from "@/lib/attend";
import { sentence } from "@/lib/recur";

// A trained transformer with one layer and one head, live (scripts/attn_cases.py, part "live"). Click a word to see where
// it looks. What it writes next is read off at the last word.

export const VERBS = ["run", "sleep", "sing", "wait", "laugh", "fall"];
/** how sure the network is that the next word is a plural verb, given that it is a verb */
export function verbAfter(name: string, text: string[], off: string[] = []) {
  const v = vocab(), out = think(name, text.map((w) => v.indexOf(w)), off), p = out.chances[text.length - 1], sum = (ws: string[]) => ws.reduce((s, w) => s + p[v.indexOf(w)], 0), many = sum(VERBS), one = sum(VERBS.map((w) => w + "s"));
  return { ...out, plural: many / (many + one), verb: many + one };
}

export function WordsLookLab() {
  const [who, setWho] = useState<"one" | "many">("one");
  const [gap, setGap] = useState(2);
  const [pick, setPick] = useState<number | null>(null);
  const text = sentence(who === "many", gap), r = verbAfter("one", text), at = pick === null || pick >= text.length ? text.length - 1 : pick, w = r.maps[0][0][at], top = w.indexOf(Math.max(...w)), ok = r.plural > 0.5 === (who === "many");
  return (
    <LabBox>
      <Choose label="the subject" value={who} options={[["one", "the dog …"], ["many", "the dogs …"]] as const} onChange={setWho} />
      <div style={{ marginTop: 12 }}><Slider label="nouns in between" show={gap} value={gap} min={0} max={8} step={1} onChange={(v) => { setGap(v); setPick(null); }} /></div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "12px 0 6px" }}>click a word: how much of its attention goes to which word?</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 6px" }}>
        {text.map((t, i) => (
          <button key={i} onClick={() => setPick(i)} aria-pressed={i === at} style={{ border: "none", cursor: "pointer", borderRadius: 9, padding: "7px 10px 5px", minWidth: 50, textAlign: "center", color: "var(--ink)", background: i <= at ? `color-mix(in srgb, var(--lab) ${Math.round(8 + (w[i] ?? 0) * 74)}%, var(--surface))` : "var(--surface-2)", boxShadow: i === at ? "inset 0 0 0 2.5px var(--mark-neural)" : "inset 0 0 0 1px var(--border)", opacity: i <= at ? 1 : 0.45, transition: "background var(--t-2) var(--glide)" }}>
            <span style={{ display: "block", fontSize: 15, fontWeight: 600 }}>{t}</span><span style={{ fontSize: 12.5, fontVariantNumeric: "tabular-nums" }}>{i <= at ? pct(w[i]) : "–"}</span>
          </button>
        ))}
      </div>
      <div style={{ ...row, marginTop: 14 }}>
        <Tile label={`“${text[at]}” (word ${at + 1}) looks most at`} value={text[top]} note={`word ${top + 1}, ${pct(w[top])}`} />
        <Tile label="after the last word it writes" value={r.plural > 0.5 ? "a plural verb" : "a singular verb"} note={`${pct(Math.max(r.plural, 1 - r.plural))} sure, and ${ok ? "right" : "wrong"}`} color={ok ? "var(--good)" : "var(--bad)"} />
      </div>
      <div role="status" style={say}>{at === text.length - 1 ? "The last word has to choose the verb. The orange frame marks who is asking." : "The words after the asking one are pale: they haven’t been written yet, so nobody may look at them."}</div>
    </LabBox>
  );
}
