"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { vec, nearest } from "@/lib/wordVectors";

// b - a + c with the vectors of the forum messages (40 numbers), and the words nearest to the result. The switch keeps or
// leaves out the three words that went in, which nearly every published example leaves out without saying so.

export const SUMS: { a: string; b: string; c: string; want: string }[] = [
  { a: "go", b: "went", c: "come", want: "came" }, { a: "car", b: "cars", c: "key", want: "keys" }, { a: "he", b: "she", c: "his", want: "her" },
  { a: "small", b: "smaller", c: "large", want: "larger" }, { a: "man", b: "woman", c: "father", want: "mother" }, { a: "israel", b: "israeli", c: "turkey", want: "turkish" },
];
export const sum = (q: (typeof SUMS)[number]) => vec(q.b).map((v, i) => v - vec(q.a)[i] + vec(q.c)[i]);
export const answer = (q: (typeof SUMS)[number], out: boolean) => nearest(sum(q), 5, "wide", out ? [q.a, q.b, q.c] : []);

export function WordSumLab() {
  const [k, setK] = useState(0);
  const [out, setOut] = useState(true);
  const q = SUMS[k], list = answer(q, out), hit = list.findIndex((x) => x.word === q.want);
  return (
    <LabBox>
      <Choose label="which sum" value={k} options={SUMS.map((s, i) => [i, `${s.b} − ${s.a} + ${s.c}`] as const)} onChange={setK} />
      <div style={{ fontSize: 15.5, lineHeight: 1.6, color: "var(--ink)", margin: "14px 0 10px" }}><b>{q.a}</b> is to <b>{q.b}</b> as <b>{q.c}</b> is to &hellip;?</div>
      <Choose label="which words may be the answer" value={out ? 1 : 0} options={[[1, "leave out the three words"], [0, "let every word win"]] as const} onChange={(v) => setOut(!!v)} />
      <div style={{ minHeight: 112, marginTop: 6 }}><Bars top={1} wide={104} show={(v) => v.toFixed(2)} rows={list.map((x) => ({ name: x.word, value: x.cos, dim: x.word !== q.want }))} /></div>
      <div role="status" style={say}>{hit === 0 ? <>The nearest word is <b>{q.want}</b>, the one you&rsquo;d want.</> : hit > 0 ? <><b>{q.want}</b> is there, but only in place {hit + 1}.</> : <>You&rsquo;d want <b>{q.want}</b>. It isn&rsquo;t among the first five.</>}{!out && [q.a, q.b, q.c].includes(list[0].word) ? " The winner is a word that you put in yourself." : ""}</div>
    </LabBox>
  );
}
