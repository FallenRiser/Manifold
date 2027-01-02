"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import { cosine, vec } from "@/lib/wordVectors";

// How alike two words are (cosine), first with one column for each word, then with word vectors learned from the forum messages.

export const SET = ["car", "truck", "bike", "hockey", "baseball", "team", "monday", "friday", "coffee", "tea"];
export const alike = (a: string, b: string, how: "columns" | "vectors") => (how === "columns" ? (a === b ? 1 : 0) : cosine(vec(a), vec(b)));

export function WordGridLab() {
  const [how, setHow] = useState<"columns" | "vectors">("columns");
  const [at, setAt] = useState<[number, number]>([0, 1]);
  const a = SET[at[0]], b = SET[at[1]], v = alike(a, b, how);
  return (
    <LabBox>
      <Choose label="how a word is written as numbers" value={how} options={[["columns", "one column for each word"], ["vectors", "word vectors"]] as const} onChange={setHow} />
      <div style={{ overflowX: "auto", marginTop: 14 }}>
        <div role="group" aria-label="likeness of ten words with each other" style={{ display: "grid", gridTemplateColumns: `minmax(62px, auto) repeat(${SET.length}, minmax(27px, 1fr))`, gap: 3, minWidth: 350, maxWidth: 540, margin: "0 auto" }}>
          <span />
          {SET.map((w) => <span key={w} style={{ fontSize: 13, color: "var(--muted)", writingMode: "vertical-rl", transform: "rotate(180deg)", justifySelf: "center", paddingTop: 4 }}>{w}</span>)}
          {SET.map((w, i) => [
            <span key={`row ${w}`} style={{ fontSize: 13.5, color: "var(--ink)", alignSelf: "center", paddingRight: 6, textAlign: "right" }}>{w}</span>,
            ...SET.map((u, j) => {
              const c = Math.max(0, alike(w, u, how)), on = (at[0] === i && at[1] === j) || (at[0] === j && at[1] === i);
              return <button key={u} aria-label={`${w} and ${u}: ${c.toFixed(2)}`} aria-pressed={on} onClick={() => setAt([i, j])} style={{ aspectRatio: "1", border: 0, padding: 0, borderRadius: 5, cursor: "pointer", background: `color-mix(in srgb, var(--lab) ${Math.round(c * 100)}%, var(--surface-2))`, outline: on ? "2.5px solid var(--ink)" : "none", outlineOffset: -1, transition: "background-color var(--t-3) var(--glide)" }} />;
            }),
          ])}
        </div>
      </div>
      <div role="status" style={say}><b>{a}</b> and <b>{b}</b>: {v.toFixed(2)}. {how === "columns" ? (a === b ? "A word is like itself." : "Two different words, two different columns, nothing in common.") : v > 0.7 ? "People use these two in much the same places." : v < 0.2 ? "These two hardly ever have the same neighbours." : "Some neighbours in common."}</div>
    </LabBox>
  );
}
