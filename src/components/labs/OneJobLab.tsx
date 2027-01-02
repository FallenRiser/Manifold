"use client";

import { useState } from "react";
import { LabBox, Choose, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// Seven jobs, each written as a text that breaks off. The odds are those of a real open model with 0.8 billion weights, which
// does nothing but carry on (scripts/llm_cases.py, part "jobs").

const J = facts.jobs as unknown as { job: string; text: string; odds: [string, number][] }[];
export const shown = (t: string) => (t === "\n" ? "new line" : t.trim() === "" ? "space" : t.replace(/\n/g, "↵").trim());
const SAY: Record<string, string> = {
  translate: "Nobody told it to translate. The pattern of the lines says so.",
  "judge a mood": "A classifier, without any training as a classifier. You read off which of the two words is likelier.",
  "know something": "What it “knows” is what was likely to follow in all the text it has read.",
  "write code": "Code is text too, and very regular text.",
  "do sums": "It has to get the sum right just to guess the next digit. Whether it really calculates or remembers is another question.",
  "mend grammar": "After “Right: She”, only a few words fit.",
  "sum up": "To carry on, it has to have understood the reason.",
};

export function OneJobLab() {
  const [k, setK] = useState("0");
  const j = J[+k], top = j.odds[0][1];
  return (
    <LabBox>
      <Choose label="the job" value={k} options={J.map((q, i) => [String(i), q.job] as const)} onChange={setK} />
      <div style={{ font: "14px/1.7 var(--font-mono), monospace", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 13, padding: "14px 16px", margin: "14px 0", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{j.text}<span style={{ display: "inline-block", minWidth: 46, textAlign: "center", marginLeft: 6, padding: "0 9px", borderRadius: 6, background: "var(--lab)", color: "var(--on-accent, #fff)", fontWeight: 700 }}>{shown(j.odds[0][0])}</span></div>
      <div style={{ display: "grid", gap: 6 }}>
        {j.odds.map(([t, v], i) => <div key={i} style={{ display: "grid", gridTemplateColumns: "6.2em 1fr 3.4em", gap: 10, alignItems: "center", fontSize: 14 }}><span style={{ textAlign: "right", fontFamily: "var(--font-mono), monospace", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{shown(t)}</span><span style={{ height: 17, borderRadius: 6, width: `${((v / Math.max(top, 0.05)) * 100).toFixed(1)}%`, minWidth: 3, background: "var(--lab)", opacity: i ? 0.45 : 1, transition: "width var(--t-3) var(--glide)" }} /><b style={{ fontVariantNumeric: "tabular-nums" }}>{pct(v)}</b></div>)}
      </div>
      <div role="status" style={say}>{SAY[j.job]}</div>
    </LabBox>
  );
}
