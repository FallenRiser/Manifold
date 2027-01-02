"use client";

import { useState } from "react";
import { LabBox, say, doIt, signed } from "@/components/labKit";
import facts from "@/data/textFacts.json";

// Names of jobs, and whether their vector lies nearer to "she, her, woman, mother, wife" or to "he, him, his, man, father":
// the difference of the two cosines, from the 100-number vectors of the forum messages (scripts/text_cases.py vectors).

const J = facts.vectors.jobs as [string, number, number][];
export const LEAN = J.map(([w, she, he]) => ({ w, d: Math.round((she - he) * 100) / 100 }));
export const ASK = ["doctor", "teacher", "judge", "player", "president", "engineer"];
export const lean = (w: string) => LEAN.find((q) => q.w === w)!.d;

export function LeaningWordsLab() {
  const [guess, setGuess] = useState<Record<string, "she" | "he">>({});
  const [open, setOpen] = useState(false);
  const all = ASK.every((w) => guess[w]), rows = [...LEAN].sort((a, b) => b.d - a.d), top = 0.25;
  const right = ASK.filter((w) => (lean(w) > 0 ? "she" : "he") === guess[w]).length;
  return (
    <LabBox>
      <div style={{ fontSize: 14.5, color: "var(--ink)", marginBottom: 8 }}>In these forum messages, does the word stand nearer to <b>she</b> or to <b>he</b>? Guess all six.</div>
      {ASK.map((w) => (
        <div key={w} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "4px 14px", marginBottom: 6 }}>
          <span style={{ width: 86, fontSize: 15.5, color: "var(--ink)" }}>{w}</span>
          <div className="picks" role="group" aria-label={`${w}: she or he`} style={{ ["--ask" as string]: "var(--lab)", margin: 0 }}>
            {(["she", "he"] as const).map((g) => <button key={g} className={`pick${guess[w] === g ? " on" : ""}`} aria-pressed={guess[w] === g} disabled={open} onClick={() => setGuess({ ...guess, [w]: g })} style={guess[w] === g ? undefined : { background: "var(--surface-2)" }}>{g}</button>)}
          </div>
        </div>
      ))}
      {!open && <button style={{ ...doIt, marginTop: 8, opacity: all ? 1 : 0.45 }} disabled={!all} onClick={() => setOpen(true)}>Show what the vectors say</button>}
      {open && (
        <div style={{ marginTop: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)", marginLeft: 92 }}><span>nearer to he</span><span>nearer to she</span></div>
          {rows.map((q) => (
            <div key={q.w} style={{ display: "grid", gridTemplateColumns: "82px minmax(0, 1fr) 52px", gap: 10, alignItems: "center", fontSize: 14, color: ASK.includes(q.w) ? "var(--ink)" : "var(--muted)", padding: "2px 0", fontVariantNumeric: "tabular-nums" }}>
              <span>{q.w}</span>
              <span style={{ position: "relative", height: 12, background: "var(--surface-2)", borderRadius: 4 }}>
                <span style={{ position: "absolute", top: 0, bottom: 0, left: q.d > 0 ? "50%" : `${50 + (q.d / top) * 50}%`, width: `${(Math.abs(q.d) / top) * 50}%`, background: q.d > 0 ? "var(--mark-neural)" : "var(--mark-regression)", borderRadius: 3 }} />
                <span style={{ position: "absolute", top: -3, bottom: -3, left: "50%", width: 1.5, background: "var(--border-strong)" }} />
              </span>
              <span style={{ textAlign: "right" }}>{signed(q.d, 2, true)}</span>
            </div>
          ))}
          <div role="status" style={say}>You had {right} of 6. The numbers don&rsquo;t say what&rsquo;s true of the world. They say what these messages are like.</div>
        </div>
      )}
    </LabBox>
  );
}
