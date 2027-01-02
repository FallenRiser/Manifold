"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { big } from "@/lib/say";

// What two kinds of model have to remember while they read on and on: a recurrent network its state, a model that looks
// back everything it has read (two vectors for each word). Both of size d, one layer.

const LEN = [10, 30, 100, 300, 1000, 3000, 10000, 100000];
/** numbers kept in memory after n words */
export const kept = (d: number, n: number) => ({ rnn: 2 * d, look: 2 * d * n });
/** multiplications for one more word: four gates against scoring and mixing all earlier words */
export const work = (d: number, n: number) => ({ rnn: 8 * d * d, look: 4 * d * d + 2 * d * n });
const short = (v: number) => (v >= 1e9 ? `${(v / 1e9).toFixed(1)} billion` : v >= 1e6 ? `${(v / 1e6).toFixed(1)} million` : big(v));

export function StateCostLab() {
  const [i, setI] = useState(2);
  const [d, setD] = useState(256);
  const n = LEN[i], k = kept(d, n), w = work(d, n), log = (v: number) => Math.log10(v) - 1.5;
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}>
        <Slider label="words read so far" show={big(n)} value={i} min={0} max={LEN.length - 1} step={1} onChange={setI} />
        <Slider label="size of the model" show={d} value={d} min={64} max={1024} step={64} onChange={setD} />
      </div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 12 }}>numbers it has to keep</div>
      <Bars top={log(kept(1024, 100000).look)} wide={104} show={() => ""} rows={[{ name: "LSTM", value: log(k.rnn) }, { name: "looks back", value: log(k.look), dim: true }]} />
      <div style={row}>
        <Tile label="LSTM keeps" value={short(k.rnn)} note="however long it gets" color="var(--lab)" />
        <Tile label="looking back keeps" value={short(k.look)} note="two vectors for each word" />
      </div>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="LSTM: work for the next word" value={short(w.rnn)} note="multiplications" />
        <Tile label="looking back: work for the next word" value={short(w.look)} note="multiplications" />
      </div>
      <div role="status" style={say}>{w.look < w.rnn ? "On short texts, looking back is even less work. And it can look at everything." : `After ${big(n)} words, looking back needs ${(w.look / w.rnn).toFixed(1)} times the work and ${big(n)} times the memory of the LSTM.`}</div>
    </LabBox>
  );
}
