"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/attnFacts.json";

// Ten transformers that differ only in their random start. Where does the last word look, on average over many sentences
// with three nouns in between? (scripts/attn_cases.py, parts "maps" and "via")

type Maps = Record<string, { right: number[]; maps: number[][][]; words: string[] }>;
export const M = facts.maps as unknown as Maps;
const WORDS = ["the", "subject", "(place)", "the", "noun", "(place)", "the", "noun", "(place)", "the", "noun"];
export const top = (kind: string, k: number, layer = M[kind].maps[k].length - 1) => { const w = M[kind].maps[k][layer]; return w.indexOf(Math.max(...w)); };
/** how often each of the ten two-layer networks is still right when the last look may not see the subject */
export const SHUT = (facts.via as unknown as { "shut 2": number[][] })["shut 2"][1];

export function OtherMapLab() {
  const [kind, setKind] = useState<"1 layer" | "2 layers">("1 layer");
  const [k, setK] = useState(0);
  const m = M[kind], w = m.maps[k], last = w[w.length - 1], t = top(kind, k);
  return (
    <LabBox>
      <Choose label="size" value={kind} options={[["1 layer", "one layer"], ["2 layers", "two layers"]] as const} onChange={setKind} />
      <div style={{ marginTop: 12 }}><Slider label="network" show={`number ${k + 1} of 10`} value={k} min={0} max={9} step={1} onChange={setK} /></div>
      <div style={{ overflowX: "auto", marginTop: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: `60px repeat(${WORDS.length}, minmax(52px, 1fr))`, gap: 5, minWidth: 66 + WORDS.length * 56 }}>
          <span />{WORDS.map((t, i) => <span key={i} style={{ textAlign: "center", fontSize: 12.5, color: "var(--ink)", fontWeight: i === 1 ? 750 : 400 }}>{t}</span>)}
          {w.map((r, l) => [<span key={l} style={{ fontSize: 13, color: "var(--muted)", alignSelf: "center" }}>layer {l + 1}</span>, ...r.map((v, i) => <span key={`${l}${i}`} style={{ textAlign: "center", padding: "10px 0", borderRadius: 7, fontSize: 12.5, fontVariantNumeric: "tabular-nums", color: "var(--ink)", background: `color-mix(in srgb, var(--lab) ${Math.round(6 + v * 74)}%, var(--surface))`, transition: "background var(--t-2) var(--glide)" }}>{pct(v)}</span>)])}
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}>
        <Tile label="this network is right" value={pct(m.right[k])} color={m.right[k] > 0.95 ? "var(--good)" : "var(--bad)"} />
        <Tile label={w.length > 1 ? "layer 2 looks most at" : "it looks most at"} value={WORDS[t]} note={`word ${t + 1}, ${pct(last[t])}`} />
        {w.length > 1 && <Tile label="right with the subject closed" value={pct(SHUT[k])} note="to the look in layer 2" />}
      </div>
      <div role="status" style={say}>{t !== 1 ? "It looks at a small “the”, gives the subject next to nothing, and it’s always right. The subject could even be closed to it." : kind === "1 layer" ? "With one layer there’s only one look, so it has to go to the subject. Here the picture tells the whole story." : last[1] > 0.5 ? "It looks mostly at the subject. But close the subject to it, and see how often it’s still right." : "The subject gets the most, but less than half. And it’s always right."}</div>
    </LabBox>
  );
}
