"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import { Bars, Strip } from "@/components/textDraw";
import { cosine, known, vec } from "@/lib/wordVectors";
import { split, tally, cosine as countCos } from "@/lib/cafe";

// Two sentences: likeness by shared words, and by the mean of their word vectors (forum messages, 40 numbers for a word).

export const TRY: { name: string; a: string; b: string }[] = [
  { name: "same subject", a: "the car engine is broken", b: "my bike has a bad battery" },
  { name: "other subject", a: "the team won the game", b: "the doctor treated the disease" },
  { name: "turned round", a: "the dog chased the man", b: "the man chased the dog" },
  { name: "opposite", a: "the engine was hot", b: "the engine was cold" },
];
export const mean = (t: string) => { const w = known(t), m = new Array<number>(40).fill(0); w.forEach((x) => vec(x).forEach((v, i) => { m[i] += v / w.length; })); return m; };
export const alike = (a: string, b: string) => ({ words: countCos(tally(split(a)), tally(split(b))), vectors: known(a).length && known(b).length ? cosine(mean(a), mean(b)) : 0 });

export function SentenceMeanLab() {
  const [a, setA] = useState(TRY[0].a);
  const [b, setB] = useState(TRY[0].b);
  const s = alike(a, b), box: React.CSSProperties = { width: "100%", font: "16px/1.5 inherit", color: "var(--ink)", background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 10, padding: "8px 12px", marginTop: 8 };
  return (
    <LabBox>
      <Choose label="which two sentences" value={TRY.find((t) => t.a === a && t.b === b)?.name ?? null} options={TRY.map((t) => [t.name, t.name] as const)} onChange={(k) => { const t = TRY.find((x) => x.name === k)!; setA(t.a); setB(t.b); }} />
      {[[a, setA, "first sentence"], [b, setB, "second sentence"]].map(([t, set, name]) => (
        <div key={name as string}>
          <input aria-label={name as string} value={t as string} maxLength={80} onChange={(e) => (set as (v: string) => void)(e.target.value)} style={box} />
          <Strip items={split(t as string)} on={(w) => known(w).length > 0} label="its words; marked ones have a vector" />
        </div>
      ))}
      <Bars top={1} wide={128} show={(v) => v.toFixed(2)} rows={[{ name: "by shared words", value: s.words, dim: true }, { name: "by mean vector", value: s.vectors }]} />
      <div role="status" style={say}>{s.vectors > 0.9995 ? <>For the mean, these two are <b>the same sentence</b>.</> : s.vectors > 0.8 && s.words < 0.35 ? <>Hardly a word in common, and still the vectors see that they&rsquo;re about the same thing.</> : s.vectors > 0.9 ? "Nearly the same, says the mean." : s.vectors < s.words ? "They share “the” and little else, and the vectors aren’t impressed." : "Somewhat alike."}</div>
    </LabBox>
  );
}
