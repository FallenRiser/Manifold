"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { WORDS, has, nearest, vec, type Kind } from "@/lib/wordVectors";

// Ask for a word, see its nearest neighbours among 1,756 words of the forum messages: vectors of 40 numbers, squeezed from
// counts of who stands within four words of whom, or of direct neighbours only.

const TRY = ["hockey", "doctor", "monday", "blue", "good", "moon", "went"];

export function WordMapLab() {
  const [text, setText] = useState("hockey");
  const [kind, setKind] = useState<Kind>("wide");
  const w = text.trim().toLowerCase(), ok = has(w), list = ok ? nearest(vec(w, kind), 7, kind, [w]) : [];
  const hint = !ok && w.length > 1 ? WORDS.filter((x) => x.startsWith(w)).slice(0, 6) : [];
  return (
    <LabBox>
      <label style={{ fontSize: 14, color: "var(--ink)" }}>A word
        <input value={text} maxLength={20} onChange={(e) => setText(e.target.value)} style={{ display: "block", width: 240, maxWidth: "100%", margin: "6px 0 10px", font: "17px/1.5 inherit", color: "var(--ink)", background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 10, padding: "7px 12px" }} />
      </label>
      <Choose label="words to try" value={w} options={TRY.map((t) => [t, t] as const)} onChange={setText} />
      <div style={{ marginTop: 14 }}><Choose label="how far away a neighbour may stand" value={kind} options={[["wide", "neighbours up to 4 words away"], ["narrow", "only the word next to it"]] as const} onChange={setKind} /></div>
      <div style={{ minHeight: 150, marginTop: 6 }}>{ok && <Bars top={1} wide={104} show={(v) => v.toFixed(2)} rows={list.map((q) => ({ name: q.word, value: q.cos }))} />}</div>
      <div role="status" style={say}>{ok ? <>The seven words that point most nearly the same way as <b>{w}</b>.</> : hint.length ? <>That one isn&rsquo;t among the {WORDS.length.toLocaleString("en-US")} words here. Did you mean {hint.join(", ")}?</> : <>There are {WORDS.length.toLocaleString("en-US")} common words from the forum messages in here. This isn&rsquo;t one of them.</>}</div>
    </LabBox>
  );
}
