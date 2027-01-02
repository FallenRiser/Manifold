"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { NOUNS, PLACES, many } from "@/lib/recur";
import { mulberry32 } from "@/lib/fit";

// A sentence is covered except for its last few words. The reader has to choose the verb, again and again, and sees how
// often that works with this much to look at.

/** sentence number `k`: its words, and whether the subject is plural */
export function draw(k: number) {
  const r = mulberry32(k * 7919 + 11), int = (n: number) => Math.floor(r() * n), gap = 1 + int(3), pl = r() < 0.5, noun = (p: boolean) => { const n = NOUNS[int(8)]; return p ? many(n) : n; };
  const text = ["the", noun(pl)];
  for (let i = 0; i < gap; i++) text.push(PLACES[int(4)], "the", noun(r() < 0.5));
  return { text, plural: pl };
}
/** can the last `n` words settle it? */
export const visible = (k: number, n: number) => draw(k).text.length - n <= 1;

export function PeepholeLab() {
  const [n, setN] = useState(3);
  const [k, setK] = useState(1);
  const [said, setSaid] = useState<boolean | null>(null);
  const [score, setScore] = useState([0, 0]);
  const { text, plural } = draw(k), hidden = said === null ? text.length - n : 0;
  const answer = (v: boolean) => { if (said !== null) return; setSaid(v); setScore([score[0] + (v === plural ? 1 : 0), score[1] + 1]); };
  return (
    <LabBox>
      <Slider label="words you may see" show={`the last ${n}`} value={n} min={1} max={11} step={1} onChange={(v) => { setN(v); setSaid(null); setScore([0, 0]); setK(k + 1); }} />
      <div aria-label={text.slice(Math.max(0, hidden)).join(" ")} style={{ display: "flex", flexWrap: "wrap", gap: "7px 6px", margin: "14px 0" }}>
        {text.map((w, i) => <span key={i} style={{ font: "16px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", padding: "3px 9px", borderRadius: 7, color: i < hidden ? "transparent" : "var(--ink)", background: i < hidden ? "var(--border-strong)" : said !== null && i === 1 ? "color-mix(in srgb, var(--lab) 34%, var(--surface))" : "var(--surface-2)", boxShadow: "inset 0 0 0 1px var(--border-strong)", userSelect: "none", transition: "all var(--t-2) var(--glide)" }}>{i < hidden ? "·····" : w}</span>)}
        <span style={{ font: "16px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", padding: "3px 9px", fontWeight: 700, color: said === null ? "var(--muted)" : said === plural ? "var(--good)" : "var(--bad)" }}>{said === null ? "?" : plural ? "run" : "runs"}</span>
      </div>
      <div className="picks">
        <button className="pick" disabled={said !== null} style={{ background: "var(--surface-2)" }} onClick={() => answer(false)}>runs</button>
        <button className="pick" disabled={said !== null} style={{ background: "var(--surface-2)" }} onClick={() => answer(true)}>run</button>
        <button className="pick" disabled={said === null} style={{ background: said !== null ? "color-mix(in srgb, var(--lab) 30%, var(--surface))" : "var(--surface-2)" }} onClick={() => { setSaid(null); setK(k + 1); }}>next sentence</button>
      </div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="you were right" value={`${score[0]} of ${score[1]}`} /><Tile label="with this much to look at" value={visible(k, n) ? "you can know" : "you have to guess"} note="for the sentence above" /></div>
      <div role="status" style={say}>{said === null ? "Which verb comes next?" : `${said === plural ? "Right" : "Wrong"}. It’s about “the ${text[1]}”, ${text.length - 1} words before the verb.`}</div>
    </LabBox>
  );
}
