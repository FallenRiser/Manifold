"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, signed } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { pixels, stored } from "@/lib/trays";

// Six trays and six sentences, and how well each fits each other one, for a small trained pair of networks
// (scripts/see_cases.py, part "words").

export type Table = { pictures: string[]; words: string[]; agree: number[][] };
export const table = () => stored<Table>("pictures and words");
export const bestIn = (v: number[]) => v.indexOf(Math.max(...v));

export function MatchWordsLab() {
  const [pick, setPick] = useState<{ side: "picture" | "sentence"; i: number }>({ side: "picture", i: 0 });
  const T = table(), n = T.words.length, line = pick.side === "picture" ? T.agree[pick.i] : T.agree.map((r) => r[pick.i]), best = bestIn(line), second = Math.max(...line.filter((_, j) => j !== best)), lo = Math.min(...T.agree.flat()), hi = Math.max(...T.agree.flat());
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ overflowX: "auto" }}>
        <div style={{ display: "grid", gridTemplateColumns: `minmax(120px, 1.7fr) repeat(${n}, minmax(48px, 1fr))`, gap: 5, minWidth: 460, alignItems: "center" }}>
          <span />
          {T.pictures.map((p, i) => <button key={i} onClick={() => setPick({ side: "picture", i })} aria-pressed={pick.side === "picture" && pick.i === i} aria-label={`picture ${i + 1}`} style={{ padding: 2, borderRadius: 9, cursor: "pointer", background: "none", border: `2.5px solid ${pick.side === "picture" && pick.i === i ? "var(--lab)" : "transparent"}` }}><Photo grid={pixels(p.split("|"))} max={1} label={`tray ${i + 1}`} style={{ borderRadius: 6 }} /></button>)}
          {T.words.map((w, j) => <div key={j} style={{ display: "contents" }}>
            <button onClick={() => setPick({ side: "sentence", i: j })} aria-pressed={pick.side === "sentence" && pick.i === j} style={{ textAlign: "left", fontSize: 13, lineHeight: 1.35, padding: "5px 7px", borderRadius: 8, cursor: "pointer", color: "var(--ink)", background: "none", border: `2px solid ${pick.side === "sentence" && pick.i === j ? "var(--lab)" : "transparent"}` }}>{w}</button>
            {T.agree.map((r, i) => { const v = (r[j] - lo) / (hi - lo), on = pick.side === "picture" ? pick.i === i : pick.i === j; return <span key={i} style={{ position: "relative", height: 38, borderRadius: 7, overflow: "hidden", background: "var(--surface-2)", outline: on ? "2px solid var(--lab)" : "none", outlineOffset: -2 }}><span style={{ position: "absolute", inset: 0, background: "var(--lab)", opacity: Math.round(v * 55) / 100 }} /><span style={{ position: "relative", display: "grid", placeItems: "center", height: "100%", fontSize: 13, fontWeight: i === j ? 750 : 450, fontVariantNumeric: "tabular-nums" }}>{signed(r[j])}</span></span>; })}
          </div>)}
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label={pick.side === "picture" ? "the sentence that fits best" : "the picture that fits best"} value={best === pick.i ? "the right one" : "a wrong one"} color={best === pick.i ? "var(--good)" : "var(--bad)"} /><Tile label="how alike" value={signed(line[best])} note={`the next best: ${signed(second)}`} /></div>
      <div role="status" style={say}>{pick.side === "picture" ? `For this tray, it picks: “${T.words[best]}”.` : `For “${T.words[pick.i]}”, it picks tray ${best + 1}.`} Bold numbers are the true pairs.</div>
    </LabBox>
  );
}
