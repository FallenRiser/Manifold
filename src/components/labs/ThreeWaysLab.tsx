"use client";

import { useState } from "react";
import { LabBox, say } from "@/components/labKit";

// The same training step three times: by hand, with the little engine, with PyTorch. Point at a line and its partners light up.

const PARTS = ["the weights", "forwards", "the loss", "backwards", "the step"] as const;
export const WAYS: { name: string; lines: [number, string][] }[] = [
  { name: "by hand", lines: [[0, "W = rng.normal(size=(64, 10)) * 0.1"], [1, "z = x @ W"], [2, "p = softmax(z)"], [2, "loss = -log(p[row, y]).mean()"], [3, "p[row, y] -= 1"], [3, "slope = x.T @ p / len(x)"], [4, "W -= 0.5 * slope"]] },
  { name: "our engine", lines: [[0, "W = Tensor(rng.normal(size=(64, 10)) * 0.1)"], [1, "z = Tensor(x) @ W"], [2, "l = loss(z, y)"], [3, "l.backward()"], [4, "optimiser.step()"]] },
  { name: "PyTorch", lines: [[0, "layer = nn.Linear(64, 10, bias=False)"], [1, "z = layer(x)"], [2, "l = F.cross_entropy(z, y)"], [3, "optimiser.zero_grad()"], [3, "l.backward()"], [4, "optimiser.step()"]] },
];
const INK = ["var(--mark-space)", "var(--mark-regression)", "var(--mark-data)", "var(--mark-neural)", "var(--mark-trees)"];
const SAY = [
  "Weights are ordinary arrays. The engine and PyTorch wrap them, so that they remember what happened to them. nn.Linear chooses the starting values for you.",
  "This line is the same everywhere: multiply and add. PyTorch only hides the @ behind the name of the layer.",
  "By hand, you write softmax and the logarithm yourself. The other two do both in one go, which is also safer with very large scores.",
  "Here’s the difference. By hand, you need the formula for the slope, and for each new layer you need a new one. The engine and PyTorch find it themselves.",
  "Subtract a bit of the slope. An optimiser does it for all weights, and can do better than plain descent.",
];

export function ThreeWaysLab() {
  const [on, setOn] = useState(3);
  return (
    <LabBox accent="var(--c-neural)">
      <div className="picks" role="group" aria-label="part of the step">{PARTS.map((p, i) => <button key={p} className={`pick${on === i ? " on" : ""}`} aria-pressed={on === i} onClick={() => setOn(i)} style={{ ["--ask" as string]: INK[i], ...(on === i ? {} : { background: "var(--surface-2)" }) }}>{p}</button>)}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))", gap: 12, marginTop: 14 }}>
        {WAYS.map((w) => (
          <div key={w.name} style={{ background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 10px 12px", minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, margin: "0 4px 7px" }}>{w.name}</div>
            {w.lines.map(([k, t], i) => (
              <button key={i} onClick={() => setOn(k)} aria-label={`${PARTS[k]}: ${t}`} style={{ display: "block", width: "100%", textAlign: "left", border: 0, borderLeft: `4px solid ${on === k ? INK[k] : "transparent"}`, borderRadius: 5, padding: "4px 7px", margin: "2px 0", cursor: "pointer", font: "12.5px/1.5 var(--font-mono), monospace", overflowWrap: "anywhere", color: on === k ? "var(--ink)" : "var(--muted)", background: on === k ? `color-mix(in srgb, ${INK[k]} 17%, var(--surface))` : "transparent", transition: "background var(--t-2) var(--glide), color var(--t-2) var(--glide)" }}>{t}</button>
            ))}
          </div>
        ))}
      </div>
      <div role="status" style={say}>{SAY[on]}</div>
    </LabBox>
  );
}
