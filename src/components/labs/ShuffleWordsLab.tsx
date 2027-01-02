"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { attend } from "@/lib/attend";
import { wave } from "@/components/labs/PlaceWavesLab";

// Four words with small made-up vectors, and one that asks. Change their order: without marks for places, what comes out is
// the same to the last digit.

const V: Record<string, number[]> = { dog: [1.6, 0.2, -0.4, 0.9], bites: [-0.3, 1.5, 0.7, -0.2], man: [1.2, -0.6, 0.8, 0.4], old: [0.1, 0.4, 1.4, -1.1] };
export const ORDERS = [["dog", "bites", "old", "man"], ["old", "man", "bites", "dog"], ["bites", "man", "dog", "old"]];
/** what a word that asks with [1, 1, 0.5, 0] gets from the words in this order */
export function gets(order: string[], marks: boolean) {
  const x = order.map((w, i) => V[w].map((v, j) => v + (marks ? wave(i, 4)[j] : 0)));
  return attend([1, 1, 0.5, 0], x, x, 2).out;
}

export function ShuffleWordsLab() {
  const [o, setO] = useState(0);
  const [marks, setMarks] = useState<"no" | "yes">("no");
  const now = gets(ORDERS[o], marks === "yes"), first = gets(ORDERS[0], marks === "yes"), far = Math.max(...now.map((v, i) => Math.abs(v - first[i])));
  return (
    <LabBox>
      <Choose label="the sentence" value={o} options={ORDERS.map((w, i) => [i, w.join(" ")] as const)} onChange={setO} />
      <div style={{ marginTop: 10 }}><Choose label="marks for places" value={marks} options={[["no", "words only"], ["yes", "words with a mark for their place"]] as const} onChange={setMarks} /></div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14 }}>what the asking word gets: four numbers</div>
      <Bars top={2} wide={74} show={(v) => v.toFixed(4)} rows={now.map((v, i) => ({ name: `number ${i + 1}`, value: Math.abs(v), note: v < 0 ? "(negative)" : undefined }))} />
      <div style={row}><Tile label="largest difference from the first sentence" value={far < 1e-9 ? "0" : far.toFixed(4)} color={o && far < 1e-9 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{o === 0 ? "Remember the four numbers, then choose another sentence." : far < 1e-9 ? "Who bites whom has changed. The four numbers haven’t." : "Now the order leaves a trace, and a model can learn to use it."}</div>
    </LabBox>
  );
}
