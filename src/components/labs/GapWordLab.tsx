"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// A word is missing. First you see only what stands before it, then also what comes after. Real sentences from the forum;
// the guesses are those of plain counting (scripts/llm_nets.py, part "gap").

export const G = facts.gap as unknown as Record<string, number> & { examples: [string, string, string, string][] };
const PICK = G.examples.filter(([, w, , g]) => w !== g).slice(0, 10);

export function GapWordLab() {
  const [k, setK] = useState(0);
  const [see, setSee] = useState(false);
  const [guess, setGuess] = useState("");
  const [done, setDone] = useState(false);
  const [left, word, right, wrong] = PICK[k], ok = guess.trim().toLowerCase() === word;
  const next = () => { setK((k + 1) % PICK.length); setSee(false); setGuess(""); setDone(false); };
  const paper: React.CSSProperties = { display: "inline-block", padding: "9px 13px", background: "var(--surface-2)", borderRadius: 9 };
  return (
    <LabBox>
      <div style={{ fontSize: 13.5, color: "var(--muted)" }}>Gap {k + 1} of {PICK.length}</div>
      <div className="font-display" style={{ fontSize: 23, lineHeight: 2, margin: "10px 0 6px", display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
        <span style={paper}>… {left}</span>
        <span style={{ ...paper, minWidth: 110, textAlign: "center", background: "transparent", border: `2px dashed ${done ? (ok ? "var(--good)" : "var(--bad)") : "var(--lab)"}`, color: done ? "var(--ink)" : "var(--muted)" }}>{done ? word : "?"}</span>
        <span style={{ ...paper, filter: see || done ? "none" : "blur(7px)", transition: "filter var(--t-3) var(--glide)", userSelect: "none" }} aria-hidden={!(see || done)}>{see || done ? right : "xxxxxx"} …</span>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); if (guess) setDone(true); }} style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "10px 0" }}>
        <input aria-label="your word for the gap" value={guess} onChange={(e) => setGuess(e.target.value)} disabled={done} placeholder="your word" style={{ flex: "1 1 140px", minWidth: 0, font: "inherit", fontSize: 16, padding: "8px 12px", borderRadius: 10, border: "1.5px solid var(--border-strong)", background: "var(--canvas)", color: "var(--ink)" }} />
        {!done && <button type="submit" className="pick" style={{ background: "var(--surface-2)" }}>That&rsquo;s my guess</button>}
        {!done && <button type="button" className="pick" disabled={see} onClick={() => setSee(true)} style={{ background: "var(--surface-2)" }}>Show what comes after</button>}
        {done && <button type="button" className="pick" onClick={next} style={{ background: "var(--surface-2)" }}>Next gap</button>}
      </form>
      <div style={row}><Tile label="counting, two words before" value={pct(G["two words to the left"])} note="of 154,281 gaps right" /><Tile label="counting, one before and one after" value={pct(G["one word on each side"])} color="var(--good)" note="with just as many words to look at" /></div>
      <div role="status" style={say}>{done ? <><b style={{ color: ok ? "var(--good)" : "var(--bad)" }}>{ok ? "Right. " : `It was “${word}”. `}</b>{`From the words before, counting would have said “${wrong}”. With the word after it, it gets this one.`}</> : see ? "Now you see both sides. Does that change your mind?" : "You see only what a model like GPT sees: everything before, nothing after."}</div>
    </LabBox>
  );
}
