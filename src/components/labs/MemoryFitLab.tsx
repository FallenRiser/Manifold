"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, num } from "@/components/labKit";

// What lies in the memory of the card during training, for a transformer. A rough account: weights, gradients, the optimiser's
// notes, and what the way back needs from every layer.

export type Plan = { m: number; L: number; d: number; n: number; batch: number; half: boolean; piles: number; redo: boolean; train: boolean };
export function account({ m, L, d, n, batch, half, piles, redo, train }: Plan) {
  const GB = 1e9, w = m * 1e6, small = half ? 2 : 4, b = batch / piles;
  // counted in PyTorch: 16 vectors of length d for each word and layer (scripts/practice_cases.py, part "kept"). Worked out again
  // in blocks of about √L layers, only one block and the inputs of the others have to be there at a time
  const kept = redo ? 17 * Math.sqrt(L) : 16 * L;
  return train
    ? { weights: (w * 4) / GB, gradients: (w * 4) / GB, notes: (w * 8) / GB, layers: (b * n * d * kept * small) / GB }
    : { weights: (w * small) / GB, gradients: 0, notes: 0, layers: (b * n * d * 4 * small) / GB };
}
export const sum = (a: ReturnType<typeof account>) => a.weights + a.gradients + a.notes + a.layers;
const MODELS = [{ m: 124, L: 12, d: 768, name: "124 million" }, { m: 774, L: 36, d: 1280, name: "774 million" }, { m: 7000, L: 32, d: 4096, name: "7 billion" }];
const INK = { weights: "var(--mark-regression)", gradients: "var(--mark-data)", notes: "var(--mark-trees)", layers: "var(--mark-neural)" }, NAME = { weights: "weights", gradients: "gradients", notes: "the optimiser’s notes", layers: "kept for the way back" };
const CARD = 16;

export function MemoryFitLab() {
  const [k, setK] = useState(1);
  const [lb, setB] = useState(5);
  const [half, setHalf] = useState(false);
  const [piles, setPiles] = useState(0);
  const [redo, setRedo] = useState(false);
  const [train, setTrain] = useState(true);
  const M = MODELS[k], batch = 2 ** lb, P = Math.min(2 ** piles, batch), a = account({ ...M, n: 1024, batch, half, piles: P, redo, train }), t = sum(a), top = Math.max(CARD * 1.25, t), fits = t <= CARD;
  const flip = (on: boolean, set: (v: boolean) => void, text: string) => <button className={`pick${on ? " on" : ""}`} aria-pressed={on} onClick={() => set(!on)} style={{ ["--ask" as string]: "var(--lab)", ...(on ? {} : { background: "var(--surface-2)" }) }}>{text}</button>;
  return (
    <LabBox accent="var(--c-neural)">
      <div className="picks" role="group" aria-label="size of the model">{MODELS.map((q, i) => <button key={q.name} className={`pick${k === i ? " on" : ""}`} aria-pressed={k === i} onClick={() => setK(i)} style={{ ["--ask" as string]: "var(--lab)", ...(k === i ? {} : { background: "var(--surface-2)" }) }}>{q.name}</button>)}</div>
      <div style={{ marginTop: 12 }}><Slider label="texts of 1,024 words in a batch" show={batch} value={lb} min={0} max={7} step={1} onChange={setB} /></div>
      <div className="picks" role="group" aria-label="ways to save" style={{ margin: "10px 0 0" }}>
        {flip(half, setHalf, "16-bit numbers")}{flip(redo, setRedo, "work it out again (checkpointing)")}{flip(!train, (v) => setTrain(!v), "only use it, don’t train")}
        <button className={`pick${piles ? " on" : ""}`} onClick={() => setPiles((piles + 1) % 6)} style={{ ["--ask" as string]: "var(--lab)", ...(piles ? {} : { background: "var(--surface-2)" }) }}>{piles ? `in ${P} piles` : "in piles: off"}</button>
      </div>
      <div style={{ position: "relative", margin: "24px 0 8px" }}>
        <div role="img" aria-label={`${t.toFixed(1)} gigabytes needed`} style={{ display: "flex", height: 44, borderRadius: 10, overflow: "hidden", background: "var(--surface-2)" }}>
          {(Object.keys(INK) as (keyof typeof INK)[]).map((q) => <div key={q} style={{ width: `${((a[q] / top) * 100).toFixed(2)}%`, background: INK[q], transition: "width var(--t-3) var(--glide)" }} />)}
        </div>
        <div style={{ position: "absolute", top: -8, bottom: -8, left: `${((CARD / top) * 100).toFixed(2)}%`, borderLeft: "2.5px dashed var(--ink)", transition: "left var(--t-3) var(--glide)" }} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "3px 16px", fontSize: 13, color: "var(--muted)" }}>{(Object.keys(INK) as (keyof typeof INK)[]).map((q) => <span key={q}><span aria-hidden style={{ display: "inline-block", width: 11, height: 11, borderRadius: 3, background: INK[q], marginRight: 6 }} />{NAME[q]}, {a[q].toFixed(1)} GB</span>)}<span>┆ a card with {CARD} GB</span></div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="it needs about" value={`${t < 100 ? t.toFixed(1) : num(Math.round(t))} GB`} color={fits ? "var(--good)" : "var(--bad)"} note={fits ? "it fits" : "out of memory"} /><Tile label="the largest part" value={NAME[(Object.keys(INK) as (keyof typeof INK)[]).reduce((p, q) => (a[q] > a[p] ? q : p))]} /></div>
      <div role="status" style={say}>{fits ? "It fits. Leave a little room, because the account is rough and other things need space too." : a.weights + a.gradients + a.notes > CARD ? "The weights and what belongs to them are too large already. A smaller batch won’t help. You need a smaller model, several cards, or a way to train only a few of the weights." : "It’s the batch. Halve it, use piles, use 16-bit numbers, or work the layers out again on the way back."}</div>
    </LabBox>
  );
}
