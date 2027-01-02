"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Tile, Keys, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/practiceFacts.json";

// The training loop with one line changed at a time, and what it cost. Five starts each (scripts/practice_cases.py, part "loop").

export const L = facts.loop as unknown as Record<string, { right: number; curve: number[] }>;
const GOOD = ["model.train()", "for x, y in loader:", "    optimiser.zero_grad()", "    z = model(x)", "    loss = cross_entropy(z, y)", "    loss.backward()", "    optimiser.step()", "model.eval()", "print(share_right(model, new_pictures))"];
type Slip = { key: string; name: string; lines: string[]; at: number[]; text: string };
export const SLIPS: Slip[] = [
  { key: "right", name: "all correct", lines: GOOD, at: [], text: "This is the loop. You’ll write it a hundred times." },
  { key: "never emptied", name: "no zero_grad", lines: GOOD.map((l, i) => (i === 2 ? "    # optimiser.zero_grad()" : l)), at: [2], text: "The dangerous kind of slip: nothing crashes, the loss falls, and the result is a little worse. You’d never look for it." },
  { key: "emptied too early", name: "zero_grad after backward", lines: ["model.train()", "for x, y in loader:", "    z = model(x)", "    loss = cross_entropy(z, y)", "    loss.backward()", "    optimiser.zero_grad()", "    optimiser.step()", "model.eval()", "print(share_right(model, new_pictures))"], at: [5], text: "The slopes are thrown away just before the step needs them. Every step is a step of 0." },
  { key: "step before backward", name: "step before backward", lines: ["model.train()", "for x, y in loader:", "    optimiser.zero_grad()", "    z = model(x)", "    loss = cross_entropy(z, y)", "    optimiser.step()", "    loss.backward()", "model.eval()", "print(share_right(model, new_pictures))"], at: [5, 6], text: "The step comes when the slopes are empty, and the slopes come when the step is over. Then they’re emptied. Nothing ever learns." },
  { key: "softmax twice", name: "softmax twice", lines: GOOD.map((l, i) => (i === 4 ? "    loss = cross_entropy(softmax(z), y)" : l)), at: [4], text: "cross_entropy does the softmax itself. Done twice, the loss can’t get below 1.46 any more. Here the network still learned well, but the loss tells you a wrong story." },
  { key: "not switched to test", name: "no eval()", lines: GOOD.map((l, i) => (i === 7 ? "# model.eval()" : l)), at: [7], text: "The same trained network, tested wrongly. Dropout still switches off half the units, and batch norm uses the test batch’s own mean. The model is fine, the measurement isn’t." },
  { key: "in order", name: "not shuffled", lines: GOOD.map((l, i) => (i === 1 ? "for x, y in loader:   # shuffle=False" : l)), at: [1], text: "First all the zeros, then all the ones. It keeps forgetting what came before." },
  { key: "labels slipped", name: "labels moved by one", lines: GOOD.map((l, i) => (i === 1 ? "for x, y in loader:   # y is one row off" : l)), at: [1], text: "Each picture has its neighbour’s label. The code is perfect, the data is wrong, and the network has nothing to learn." },
];

export function LoopSlipLab() {
  const [k, setK] = useState(1);
  const s = SLIPS[k], c = L[s.key].curve, g = L.right.curve, H = 210;
  return (
    <LabBox accent="var(--c-neural)">
      <div className="picks" role="group" aria-label="which slip">{SLIPS.map((q, i) => <button key={q.key} className={`pick${k === i ? " on" : ""}`} aria-pressed={k === i} onClick={() => setK(i)} style={{ ["--ask" as string]: "var(--lab)", ...(k === i ? {} : { background: "var(--surface-2)" }) }}>{q.name}</button>)}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))", gap: 16, marginTop: 14, alignItems: "center" }}>
        <div style={{ font: "12.5px/1.75 var(--font-mono), monospace", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 12, padding: "10px 8px", overflowX: "auto" }}>
          {s.lines.map((l, i) => <div key={i} style={{ whiteSpace: "pre", padding: "0 7px", borderRadius: 5, background: s.at.includes(i) ? "color-mix(in srgb, var(--bad) 17%, transparent)" : undefined, fontWeight: s.at.includes(i) ? 700 : 400 }}>{l}</div>)}
        </div>
        <div>
          <Keys items={k ? [{ ink: "var(--good)", name: "all correct" }, { ink: "var(--bad)", name: s.name }] : [{ ink: "var(--good)", name: "all correct" }]} />
          <Plot h={H} label="Loss during training">
            {(w) => { const r = w - 8, x = (v: number) => 34 + (v / 400) * (r - 34), y = (v: number) => 12 + (1 - Math.min(v, 3) / 3) * (H - 56), p = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${r2(x(i * 10))} ${r2(y(v))}`).join(""); return <><Axes x={x} y={y} box={{ l: 34, r, t: 12, b: H - 44 }} xs={[0, 100, 200, 300, 400]} ys={[0, 1, 2, 3]} xName="steps, loss upwards" /><path d={p(g)} fill="none" stroke="var(--good)" strokeWidth={2.2} opacity={k ? 0.6 : 1} />{k > 0 && <path d={p(c)} fill="none" stroke="var(--bad)" strokeWidth={2.4} />}</>; }}
          </Plot>
        </div>
      </div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="new digits right" value={pct(L[s.key].right, 1)} color={k === 0 ? "var(--good)" : "var(--bad)"} note="mean of five starts" /><Tile label="lost by this slip" value={k ? `${((L.right.right - L[s.key].right) * 100).toFixed(1)} points` : "nothing"} /><Tile label="does PyTorch complain?" value="no" /></div>
      <div role="status" style={say}>{s.text}</div>
    </LabBox>
  );
}
