"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";

// A conversation, as the model really gets it: one long text with marks for who's speaking. Only the assistant's part counts
// for the loss.

type Bit = { t: string; kind: "mark" | "system" | "user" | "answer" };
export const TALK: Bit[] = [
  { t: "<|system|>", kind: "mark" }, { t: "You are a friendly helper. Answer briefly.", kind: "system" }, { t: "<|end|>", kind: "mark" },
  { t: "<|user|>", kind: "mark" }, { t: "How many legs does a spider have?", kind: "user" }, { t: "<|end|>", kind: "mark" },
  { t: "<|assistant|>", kind: "mark" }, { t: "A spider has eight legs.", kind: "answer" }, { t: "<|end|>", kind: "answer" },
];
const INK = { mark: "var(--muted)", system: "var(--mark-data)", user: "var(--mark-space)", answer: "var(--lab)" };
export const count = (k: string) => TALK.filter((b) => b.kind === k || (k === "rest" && b.kind !== "answer")).reduce((s, b) => s + (b.t.startsWith("<|") ? 1 : b.t.split(/(?=[ .?])/).length), 0);

export function ChatFormLab() {
  const [view, setView] = useState<"chat" | "text" | "loss">("chat");
  const said = TALK.filter((b) => b.kind !== "mark" && !b.t.startsWith("<|"));
  return (
    <LabBox>
      <Choose label="view" value={view} options={[["chat", "what you see"], ["text", "what the model gets"], ["loss", "what it learns from"]] as const} onChange={setView} />
      <div key={view} style={{ animation: "rise-small var(--t-3) var(--glide)", minHeight: 185, margin: "15px 0" }}>
        {view === "chat" ? <div style={{ display: "grid", gap: 9 }}>{said.map((b, i) => <div key={i} style={{ justifySelf: b.kind === "user" ? "end" : b.kind === "system" ? "center" : "start", maxWidth: "85%", padding: "10px 15px", borderRadius: 17, fontSize: 15.5, background: b.kind === "system" ? "transparent" : `color-mix(in srgb, ${INK[b.kind]} 17%, var(--surface))`, border: b.kind === "system" ? "1px dashed var(--border-strong)" : 0, color: b.kind === "system" ? "var(--muted)" : "var(--ink)" }}>{b.t}</div>)}</div>
          : <div style={{ font: "14.5px/2.1 var(--font-mono), monospace", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 13, padding: "14px 16px", overflowWrap: "anywhere" }}>{TALK.map((b, i) => { const on = view === "text" || b.kind === "answer"; return <span key={i} style={{ padding: "3px 5px", marginRight: 3, borderRadius: 5, color: b.t.startsWith("<|") ? "var(--muted)" : "var(--ink)", background: on ? `color-mix(in srgb, ${INK[b.kind]} ${view === "loss" ? 34 : 17}%, transparent)` : "transparent", opacity: on ? 1 : 0.38, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{b.t}</span>; })}</div>}
      </div>
      <div style={row}><Tile label="pieces of text it reads" value={count("rest") + count("answer")} /><Tile label="of them, it learns from" value={count("answer")} color="var(--lab)" /></div>
      <div role="status" style={say}>{view === "chat" ? "Three voices, neatly separated. But a model that carries on with a text has no idea of speech bubbles." : view === "text" ? "One single text. The marks are special signs that never turn up in ordinary text. After “<|assistant|>”, the model simply carries on, and that’s the answer." : "Only the answer counts for the loss, with its end mark. Otherwise the model would also learn to invent questions. And without the end mark, it wouldn’t know when to stop."}</div>
    </LabBox>
  );
}
