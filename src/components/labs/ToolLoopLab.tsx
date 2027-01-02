"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";

// A model that may call tools: it writes a request, a program carries it out, and the result is put back into the text.

type Turn = { who: "user" | "model" | "tool"; text: string; note: string };
export const TURNS: Turn[] = [
  { who: "user", text: "How many days until my train to Bern, and will I need an umbrella?", note: "The model can’t know either. It has no clock and no window." },
  { who: "model", text: "find_booking(\"Bern\")", note: "It doesn’t do anything itself. It writes a line in a form that a program can read. That’s all a “tool call” is." },
  { who: "tool", text: "{\"train\": \"IC 61\", \"date\": \"2027-03-14\", \"time\": \"08:02\"}", note: "Your program ran it and put the result into the text. For the model, it’s simply more text to read." },
  { who: "model", text: "today()", note: "It has read the date and now needs a second thing. One step follows from the last." },
  { who: "tool", text: "\"2027-03-09\"", note: "Again, the program answers." },
  { who: "model", text: "weather(\"Bern\", \"2027-03-14\")", note: "The date comes from the first tool. If it copied that wrongly, everything after it would be wrong as well." },
  { who: "tool", text: "{\"rain\": 0.8, \"max\": 9}", note: "The last piece." },
  { who: "model", text: "Five days. Your train leaves on 14 March at 08:02. Take an umbrella, rain is likely.", note: "No more calls, so the loop ends. Your program shows this text to the user." },
];
const INK = { user: "var(--mark-space)", model: "var(--lab)", tool: "var(--mark-trees)" };

export function ToolLoopLab() {
  const [n, setN] = useState(1);
  const [p, setP] = useState(95);
  const [k, setK] = useState(10);
  return (
    <LabBox>
      <div style={{ display: "grid", gap: 8 }}>
        {TURNS.slice(0, n).map((t, i) => <div key={i} style={{ display: "grid", gridTemplateColumns: "58px minmax(0, 1fr)", gap: 10, alignItems: "start", animation: i === n - 1 ? "rise-small var(--t-3) var(--glide)" : undefined }}><span style={{ fontSize: 12.5, fontWeight: 700, color: INK[t.who], paddingTop: 9, textAlign: "right" }}>{t.who}</span><span style={{ borderLeft: `4px solid ${INK[t.who]}`, background: "var(--surface-2)", borderRadius: "0 11px 11px 0", padding: "7px 13px", fontSize: 14.5, lineHeight: 1.55, overflowWrap: "anywhere", ...(t.who === "tool" || (t.who === "model" && t.text.endsWith(")")) ? { fontFamily: "var(--font-mono), monospace", fontSize: 13 } : {}) }}>{t.text}</span></div>)}
      </div>
      <div style={{ display: "flex", gap: 8, margin: "12px 0 0" }}><button className="pick" disabled={n === 1} onClick={() => setN(n - 1)} style={{ background: "var(--surface-2)" }}>back</button><button className="pick" onClick={() => setN(n === TURNS.length ? 1 : n + 1)} style={{ background: "var(--surface-2)" }}>{n === TURNS.length ? "from the start" : "next step"}</button></div>
      <div role="status" style={say}>{TURNS[n - 1].note}</div>
      <div style={{ borderTop: "1px solid var(--border)", margin: "18px 0 14px" }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="each step goes right in" show={`${p}%`} value={p} min={70} max={99} step={1} onChange={setP} /><Slider label="steps that build on each other" show={k} value={k} min={1} max={40} step={1} onChange={setK} /></div>
      <div style={{ display: "flex", gap: 3, margin: "12px 0" }} aria-hidden>{Array.from({ length: k }, (_, i) => <span key={i} style={{ flex: 1, height: 24, borderRadius: 4, background: "var(--lab)", opacity: Math.max(0.07, (p / 100) ** (i + 1)), transition: "opacity var(--t-2)" }} />)}</div>
      <div style={row}><Tile label="the whole job goes right in" value={pct((p / 100) ** k)} color={(p / 100) ** k < 0.5 ? "var(--bad)" : "var(--good)"} note={`${(p / 100).toFixed(2)} to the power of ${k}`} /><Tile label="with one second try for each step" value={pct((1 - (1 - p / 100) ** 2) ** k)} note="if a mistake is noticed" /></div>
    </LabBox>
  );
}
