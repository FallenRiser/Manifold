"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { REVIEWS, split, tally, docFreq } from "@/lib/cafe";

// One review, and how much each of its words counts: plain counts, or counts times log2(12 / reviews with the word).
// The slider writes "the" into more and more of the other reviews, to show what being everywhere does to a word.

const N = REVIEWS.length;
export const DF = docFreq(REVIEWS.map((r) => r.text));
export const weight = (w: string, count: number, theIn: number) => count * Math.log2(N / (w === "the" ? theIn : DF.get(w)!));
const PICK = [4, 2, 11] as const;

export function RareWordsLab() {
  const [at, setAt] = useState<number>(4);
  const [mode, setMode] = useState<"count" | "rare">("count");
  const [the, setThe] = useState(DF.get("the")!);
  const words = [...tally(split(REVIEWS[at].text))], val = ([w, c]: [string, number]) => (mode === "count" ? c : weight(w, c, the));
  const rows = [...words].sort((a, b) => val(b) - val(a) || (a[0] < b[0] ? -1 : 1));
  const has = words.some(([w]) => w === "the");
  return (
    <LabBox>
      <Choose label="which review" value={at} options={PICK.map((k) => [k, `“${REVIEWS[k].text}”`] as const)} onChange={setAt} />
      <div style={{ marginTop: 12 }}><Choose label="how to weigh" value={mode} options={[["count", "just count"], ["rare", "count × rarity"]] as const} onChange={setMode} /></div>
      <div style={{ minHeight: 210, marginTop: 6 }}>
        <Bars top={mode === "count" ? 2 : 2 * Math.log2(N)} show={(v) => (mode === "count" ? String(v) : v.toFixed(2))} rows={rows.map((q) => ({ name: q[0], value: val(q), dim: val(q) < 0.6 && mode === "rare", note: `in ${q[0] === "the" ? the : DF.get(q[0])} of ${N}` }))} />
      </div>
      <Slider label="reviews that contain “the”" show={`${the} of ${N}`} value={the} min={1} max={N} step={1} onChange={setThe} disabled={mode === "count" || !has} />
      <div role="status" style={say}>{mode === "count" ? <>Most weight goes to <b>{rows.filter((q) => q[1] === rows[0][1]).map((q) => q[0]).join(" and ")}</b>.</> : <>Most weight goes to <b>{rows.filter((q) => val(q) > val(rows[0]) - 1e-9).map((q) => q[0]).join(", ")}</b>.{has && the === N ? " A word that’s in every review counts for nothing." : ""}</>}</div>
    </LabBox>
  );
}
