"use client";

import { useState } from "react";
import { LabBox, say } from "@/components/labKit";

// A path of questions for a network that won't learn. Each answer leads to the next question or to a suspect.

type Node = { ask: string; how: string; to: [string, string][] } | { end: string; do: string };
export const TREE: Record<string, Node> = {
  start: { ask: "Can it learn a single batch of 32 by heart?", how: "The same 32, a few hundred steps, no dropout, no bending. The loss must come close to 0.", to: [["No", "first"], ["Yes", "data"]] },
  first: { ask: "Does the loss start where guessing would put it?", how: "With 10 classes: the logarithm of 10, so 2.30.", to: [["Far above", "scale"], ["Yes, about there", "moves"], ["It says nan", "nan"]] },
  scale: { end: "The start is too wild, or the inputs are.", do: "Print the mean and the spread of one batch as the network gets it. It should be about 0 and 1. Then look at the starting values of your own layers." },
  nan: { end: "Something is divided by 0, or a number has become too large.", do: "Look for a logarithm of 0, a root of 0, an empty mean. Make the steps ten times smaller. Switch off 16-bit numbers for one run." },
  moves: { ask: "Do the weights of every layer move?", how: "Keep a copy, take 10 steps, compare. And print the size of the gradient of each layer.", to: [["No, none of them", "none"], ["Only the last ones", "cut"], ["Yes, all of them", "loss"]] },
  none: { end: "The step never reaches them.", do: "Is it model.parameters() of this model that the optimiser got? Is a layer hidden in a plain list? Is the order zero_grad, backward, step?" },
  cut: { end: "The way back is cut.", do: "Look for detach(), .item(), .numpy(), an argmax in the middle, or requires_grad = False. If the slopes only get tiny, not zero: skips, norms, ReLU instead of sigmoid." },
  loss: { end: "It learns, but the wrong thing, or with the wrong steps.", do: "Print the shapes of answers and targets just before the loss. Look for a softmax too many or a ReLU at the end. Then try steps ten times larger and ten times smaller." },
  data: { ask: "And on all the data, does the loss on the training pictures fall?", how: "Not the new ones yet. Only those it’s learning from.", to: [["Hardly", "slow"], ["Yes, but new ones stay bad", "gap"], ["Both are good, but it fails in use", "real"]] },
  slow: { ask: "Do pictures and labels belong together, also after loading?", how: "Take one batch out of the loader and look at ten pictures with their labels.", to: [["No", "pairs"], ["Yes", "small"]] },
  pairs: { end: "The labels have slipped.", do: "Pictures and labels were shuffled or sorted separately, or a filter removed rows from only one of them." },
  small: { end: "Then it’s the size, the time or the steps.", do: "Train longer, try three step sizes, then a larger network. And check that the data is shuffled." },
  gap: { end: "It learns by heart.", do: "More data, bending, a borrowed network, weight decay, dropout, stopping earlier. In this order." },
  real: { end: "The test doesn’t look like real life.", do: "Compare a real picture with a training picture, exactly as the network gets them. Did you forget eval()? Is the same person, day or place on both sides of the split?" },
};

export function SymptomLab() {
  const [path, setPath] = useState<{ at: string; said?: string }[]>([{ at: "start" }]);
  const last = path[path.length - 1].at, n = TREE[last];
  return (
    <LabBox accent="var(--c-neural)">
      <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {path.slice(0, -1).map((p, i) => { const q = TREE[p.at]; return "ask" in q && (
          <li key={i} style={{ display: "flex", gap: 11, alignItems: "stretch", fontSize: 14, color: "var(--muted)" }}>
            <span aria-hidden style={{ flex: "0 0 12px", display: "flex", flexDirection: "column", alignItems: "center" }}><span style={{ width: 11, height: 11, borderRadius: 6, background: "var(--lab)", marginTop: 6 }} /><span style={{ flex: 1, width: 2.5, background: "var(--lab)", opacity: 0.4 }} /></span>
            <button onClick={() => setPath([...path.slice(0, i), { at: p.at }])} style={{ all: "unset", cursor: "pointer", padding: "1px 0 11px" }}>{q.ask} <b style={{ color: "var(--ink)" }}>{p.said}</b></button>
          </li>); })}
      </ol>
      <div key={last} style={{ animation: "rise-small var(--t-3) var(--glide)", background: "end" in n ? "color-mix(in srgb, var(--lab) 12%, var(--surface))" : "var(--surface-2)", borderRadius: 14, padding: "16px 17px 17px" }}>
        {"ask" in n ? <>
          <div className="font-display" style={{ fontSize: 21, lineHeight: 1.3 }}>{n.ask}</div>
          <div style={{ fontSize: 14.5, color: "var(--muted)", margin: "6px 0 13px", lineHeight: 1.55 }}>{n.how}</div>
          <div className="picks" role="group" aria-label={n.ask}>{n.to.map(([t, to]) => <button key={t} className="pick" onClick={() => setPath([...path.slice(0, -1), { at: last, said: t }, { at: to }])}>{t}</button>)}</div>
        </> : <>
          <div style={{ fontSize: 13, color: "var(--muted)" }}>the suspect</div>
          <div className="font-display" style={{ fontSize: 21, lineHeight: 1.3, margin: "2px 0 7px" }}>{n.end}</div>
          <div style={{ fontSize: 15, lineHeight: 1.6 }}>{n.do}</div>
          <button className="pick" style={{ marginTop: 13 }} onClick={() => setPath([{ at: "start" }])}>Another patient</button>
        </>}
      </div>
      <div role="status" style={say}>{"end" in n ? `Found after ${path.length - 1} question${path.length > 2 ? "s" : ""}. Click on an earlier answer to go back.` : path.length === 1 ? "Always begin here. This one question halves the list of suspects." : "Each question splits what’s left into two or three heaps."}</div>
    </LabBox>
  );
}
