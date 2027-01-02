"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// The same model, the same sums: the bare answer, or worked out in writing first (scripts/llm_cases.py, part "think").

type Kind = { straight: number; "step by step": number; "words written": number };
export const T = facts.think as unknown as Record<string, Kind> & { example: { question: string; straight: string; "step by step": string; right: number } | null };

export function ThinkFirstLab() {
  const [how, setHow] = useState<"straight" | "step by step">("straight");
  const [kind, setKind] = useState<"two steps" | "four steps">("four steps");
  const e = T.example, k = T[kind], text = e ? e[how] : "", lines = text.replace(/\$+|\\times/g, (m) => (m === "\\times" ? "×" : "")).replace(/\*\*|\\text\{([^}]*)\}/g, "$1").split(/\n+/).filter(Boolean);
  return (
    <LabBox>
      <Choose label="how it answers" value={how} options={[["straight", "answer at once"], ["step by step", "write down the way first"]] as const} onChange={setHow} />
      {e && <div style={{ display: "grid", gap: 9, margin: "15px 0" }}>
        <div style={{ justifySelf: "end", maxWidth: "88%", background: "color-mix(in srgb, var(--mark-space) 15%, var(--surface))", borderRadius: 17, padding: "11px 15px", fontSize: 15 }}>{e.question}</div>
        <div key={how} style={{ justifySelf: "start", maxWidth: "88%", background: "color-mix(in srgb, var(--lab) 14%, var(--surface))", borderRadius: 17, padding: "11px 15px", fontSize: 15, lineHeight: 1.6, animation: "rise-small var(--t-3) var(--glide)", overflowWrap: "anywhere" }}>{lines.map((l, i) => <div key={i}>{l}</div>)}</div>
        <div style={{ fontSize: 13.5, color: how === "straight" ? "var(--bad)" : "var(--good)" }}>{how === "straight" ? "wrong" : "right"}: it’s {e.right}</div>
      </div>}
      <Choose label="which sums" value={kind} options={[["two steps", "sums with two steps"], ["four steps", "sums with four steps"]] as const} onChange={setKind} />
      <div style={{ display: "grid", gap: 7, margin: "13px 0" }}>{(["straight", "step by step"] as const).map((q) => <div key={q} style={{ display: "grid", gridTemplateColumns: "8.4em 1fr 3.2em", gap: 10, alignItems: "center", fontSize: 14, opacity: q === how ? 1 : 0.5 }}><span style={{ textAlign: "right" }}>{q === "straight" ? "at once" : "in writing first"}</span><span style={{ height: 20, borderRadius: 7, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: 2, width: pct(k[q], 1), borderRadius: 7, background: "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></span><b>{pct(k[q])}</b></div>)}</div>
      <div style={row}><Tile label="right, of 40 sums" value={pct(k[how])} /><Tile label="words it wrote for each" value={how === "straight" ? "1" : Math.round(k["words written"])} note="and each one costs time" /></div>
      <div role="status" style={say}>{how === "straight" ? "It has to get the result with one single pass through the network. There’s no room for a carried number." : "Each line it has written is there to be read when it writes the next one. The paper is its memory."}</div>
    </LabBox>
  );
}
