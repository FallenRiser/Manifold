"use client";

import { useState } from "react";
import { LabBox, Tile, row, say } from "@/components/labKit";
import facts from "@/data/practiceFacts.json";

// Six ways of keeping 15 numbers in a module. Which of them does PyTorch know about? (scripts/practice_cases.py, part "known")

const K = facts.known as Record<string, { learns: boolean; saved: boolean }>;
export const ROWS: [string, string, string][] = [
  ["layer", "self.a = nn.Linear(4, 3)", "The normal case. The module sees a layer, and takes its weights into the family."],
  ["in_a_list", "self.b = [nn.Linear(4, 3)]", "The classic trap. A Python list is just a list, and the module doesn’t look inside. Forwards it works. But the optimiser never hears of these weights, they never learn, and they’re missing from the saved file."],
  ["in_a_module_list", "self.c = nn.ModuleList([nn.Linear(4, 3)])", "The repair. Same list, but one that the module knows about."],
  ["plain_tensor", "self.d = torch.zeros(15)", "Just numbers. They don’t learn, they aren’t saved, and they stay behind when the model moves to the graphics card."],
  ["parameter", "self.e = nn.Parameter(torch.zeros(15))", "A single table that should learn. That’s how you build a layer of your own."],
  ["buffer", "self.register_buffer(\"f\", torch.zeros(15))", "Belongs to the model but isn’t learned, like the running means of batch norm. It’s saved, and it moves along."],
];

export function KnownToModuleLab() {
  const [on, setOn] = useState<boolean[]>([true, true, false, false, false, false]);
  const [last, setLast] = useState(1);
  const learn = ROWS.filter(([k], i) => on[i] && K[k].learns).length * 15, saved = ROWS.filter(([k], i) => on[i] && K[k].saved).length * 15, there = on.filter(Boolean).length * 15;
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ font: "13px/1.55 var(--font-mono), monospace", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 12, padding: "12px 12px 13px" }}>
        <div style={{ color: "var(--muted)" }}>class Net(nn.Module):<br />&nbsp;&nbsp;def __init__(self):</div>
        {ROWS.map(([k, code], i) => (
          <button key={k} onClick={() => { setOn(on.map((v, j) => (j === i ? !v : v))); setLast(i); }} aria-pressed={on[i]} style={{ display: "grid", gridTemplateColumns: "16px minmax(0,1fr) auto", gap: 9, alignItems: "center", width: "100%", textAlign: "left", border: 0, borderRadius: 7, padding: "6px 8px", margin: "3px 0", cursor: "pointer", font: "inherit", overflowWrap: "anywhere", color: on[i] ? "var(--ink)" : "var(--muted)", background: on[i] ? "color-mix(in srgb, var(--lab) 13%, var(--surface))" : "transparent" }}>
            <span aria-hidden style={{ width: 14, height: 14, borderRadius: 4, border: "1.5px solid var(--lab)", background: on[i] ? "var(--lab)" : "transparent" }} />
            <span style={{ opacity: on[i] ? 1 : 0.65 }}>{code}</span>
            <span style={{ font: "600 12px/1.3 var(--font-sans), sans-serif", color: !on[i] ? "transparent" : K[k].learns ? "var(--good)" : k === "buffer" ? "var(--muted)" : "var(--bad)" }}>{K[k].learns ? "learns" : k === "buffer" ? "saved only" : "unknown"}</span>
          </button>
        ))}
      </div>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="numbers you wrote down" value={there} />
        <Tile label="that the optimiser gets" value={learn} color={learn < there ? "var(--bad)" : "var(--good)"} note="model.parameters()" />
        <Tile label="that are in the saved file" value={saved} color={saved < there ? "var(--bad)" : "var(--good)"} note="model.state_dict()" />
      </div>
      <div role="status" style={say}>{ROWS[last][2]}</div>
    </LabBox>
  );
}
