"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import { soft } from "@/lib/attend";

// A table of made-up scores for five words. Row: who asks. Column: who answers. With the cover on, everything after the
// asking word gets minus infinity before softmax.

const WORDS = ["the", "dog", "runs", "home", "."], S = [[1, 2, 0, 0, 1], [2, 1, 2, 0, 0], [0, 3, 1, 2, 0], [0, 1, 2, 1, 2], [1, 0, 1, 2, 1]];
export const table = (cover: "off" | "before" | "after") => S.map((r, i) => (cover === "before" ? [...soft(r.slice(0, i + 1)), ...Array(4 - i).fill(0)] : soft(r).map((v, j) => (cover === "after" && j > i ? 0 : v))));

export function CoverLab() {
  const [cover, setCover] = useState<"off" | "before" | "after">("off");
  const [ask, setAsk] = useState(1);
  const t = table(cover), future = t[ask].slice(ask + 1).reduce((a, b) => a + b, 0), sum = t[ask].reduce((a, b) => a + b, 0);
  return (
    <LabBox>
      <Choose label="the cover" value={cover} options={[["off", "no cover"], ["before", "cover, then softmax"], ["after", "softmax, then cover"]] as const} onChange={setCover} />
      <div style={{ overflowX: "auto", marginTop: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: "64px repeat(5, minmax(52px, 1fr))", gap: 5, minWidth: 350 }}>
          <span style={{ fontSize: 12.5, color: "var(--muted)", alignSelf: "end" }}>asks ↓</span>{WORDS.map((w) => <span key={w} style={{ textAlign: "center", fontSize: 14, color: "var(--ink)" }}>{w}</span>)}
          {WORDS.map((w, i) => [
            <button key={w} onClick={() => setAsk(i)} aria-pressed={ask === i} style={{ border: "none", background: "none", cursor: "pointer", textAlign: "left", fontSize: 14, fontWeight: ask === i ? 750 : 500, color: "var(--ink)", padding: 0 }}>{w}{ask === i ? " ←" : ""}</button>,
            ...t[i].map((v, j) => { const shut = cover !== "off" && j > i; return <span key={`${i}${j}`} style={{ textAlign: "center", padding: "10px 0", borderRadius: 8, fontSize: 13.5, fontVariantNumeric: "tabular-nums", color: shut ? "var(--faint)" : "var(--ink)", background: shut ? "repeating-linear-gradient(45deg, var(--surface-2) 0 5px, var(--border) 5px 7px)" : `color-mix(in srgb, ${j > i ? "var(--bad)" : "var(--lab)"} ${Math.round(8 + v * 70)}%, var(--surface))`, outline: ask === i ? "1.5px solid var(--border-strong)" : undefined }}>{shut ? "0" : v.toFixed(2)}</span>; }),
          ])}
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}>
        <Tile label={`“${WORDS[ask]}” gives to later words`} value={pct(future)} color={future > 0 ? "var(--bad)" : "var(--good)"} />
        <Tile label="its weights add up to" value={sum.toFixed(2)} color={Math.abs(sum - 1) > 0.005 ? "var(--bad)" : "var(--good)"} />
        <Tile label="the word it has to guess" value={WORDS[ask + 1] ?? "(nothing)"} note={future > 0 ? "and it can see it" : "and it can’t see it"} />
      </div>
      <div role="status" style={say}>{cover === "off" ? "Red cells are looks into the future. In training, the right answer stands there to be copied." : cover === "before" ? "No look ahead, and every row still adds up to 1." : "No look ahead either, but now the rows don’t add up to 1. The first word gets only a part of itself."}</div>
    </LabBox>
  );
}
