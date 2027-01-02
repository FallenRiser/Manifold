"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// Sixty questions about places that don't exist. What does a model say with and without the page that has the answer?
// (scripts/llm_cases.py, part "unknown")

type V = Record<string, number>;
export const U = facts.unknown as unknown as Record<string, V> & { examples: Record<string, [string, string]> };
export const KINDS = ["just asked", "may say it doesn't know", "with the right page", "with a wrong page", "with a wrong page, may say it doesn't know"];
const NAME: Record<string, string> = { "just asked": "just asked", "may say it doesn't know": "allowed to say “I don’t know”", "with the right page": "with the right page", "with a wrong page": "with a wrong page", "with a wrong page, may say it doesn't know": "wrong page, allowed to say “I don’t know”" };
export const PARTS: [string, string][] = [["right", "var(--good)"], ["admits it", "var(--mark-data)"], ["makes it up", "var(--bad)"]];

export function HandbookLab() {
  const [k, setK] = useState(0);
  const v = U[KINDS[k]], most = PARTS.map(([p]) => p).reduce((a, b) => (v[b] > v[a] ? b : a)), ex = U.examples[`${KINDS[k]} | ${most}`];
  return (
    <LabBox>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "3px 16px", fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>{PARTS.map(([p, ink]) => <span key={p}><span aria-hidden style={{ display: "inline-block", width: 11, height: 11, borderRadius: 3, background: ink, marginRight: 6 }} />{p}</span>)}</div>
      <div style={{ display: "grid", gap: 9 }}>
        {KINDS.map((q, i) => <button key={q} onClick={() => setK(i)} aria-pressed={k === i} style={{ border: 0, background: "transparent", padding: 0, textAlign: "left", cursor: "pointer", color: "var(--ink)", opacity: k === i ? 1 : 0.55, transition: "opacity var(--t-2)" }}>
          <span style={{ fontSize: 14.5, fontWeight: k === i ? 700 : 400 }}>{NAME[q]}</span>
          <span style={{ display: "flex", gap: 2, height: 27, borderRadius: 8, overflow: "hidden", marginTop: 3 }}>{PARTS.map(([p, ink]) => U[q][p] > 0 && <span key={p} style={{ width: pct(U[q][p], 1), background: ink, color: "var(--on-accent, #fff)", fontSize: 12.5, fontWeight: 700, lineHeight: "27px", textAlign: "center", overflow: "hidden" }}>{U[q][p] > 0.08 ? pct(U[q][p]) : ""}</span>)}</span>
        </button>)}
      </div>
      {ex && <div key={k} style={{ background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 13, padding: "12px 15px", margin: "15px 0 12px", fontSize: 15, lineHeight: 1.6, animation: "rise-small var(--t-3) var(--glide)" }}><div style={{ color: "var(--muted)" }}>{ex[0]}</div><div>{ex[1]}</div></div>}
      <div style={row}>{PARTS.map(([p]) => <Tile key={p} label={p} value={pct(v[p])} color={p === "makes it up" && v[p] > 0.2 ? "var(--bad)" : undefined} />)}</div>
      <div role="status" style={say}>{["None of these places exist. An honest model would say so.", "One sentence more in the question. See how much it changes.", "Now the answer is on the page in front of it.", "The page is about other places. The answer isn’t on it.", "The wrong page, and the permission to pass."][k]}</div>
    </LabBox>
  );
}
