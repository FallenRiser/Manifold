"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import { net, scores, start, step } from "@/lib/recur";

// Text without spaces. A trained network reads the letters from the left, a second one from the right, and their votes are
// added at every gap. Live, with the weights from scripts/seq_tasks.py (part "spaces").

export const SAMPLES = ["thisisnowhere", "togetherwecan", "ithinkthatisright", "theyarealltogether", "idontknowhowtofixit"];
/** the vote of each reader for "a word ends after this letter": above 0 is yes */
export function votes(text: string) {
  const ids = [...text].map((c) => c.charCodeAt(0) - 97);
  const go = (which: "l" | "r", x: number[]) => { const n = net(`spaces/${which}`); let s = start(n); return x.map((i) => { s = step("GRU", n, i, s); return scores(n, s.h)[0]; }); };
  const l = go("l", ids), r = go("r", [...ids].reverse()).reverse();
  return { l, r };
}
export const cut = (text: string, z: number[]) => [...text].map((c, i) => c + (z[i] > 0 && i < text.length - 1 ? " " : "")).join("");

export function SpacesLab() {
  const [text, setText] = useState(SAMPLES[0]);
  const [who, setWho] = useState<"l" | "r" | "both">("both");
  const { l, r } = votes(text), z = text.split("").map((_, i) => (who === "l" ? l[i] : who === "r" ? r[i] : l[i] + r[i]));
  const bar = (v: number, ink: string) => <span style={{ position: "relative", display: "block", width: 9, height: 46 }}><span style={{ position: "absolute", left: 0, right: 0, top: "50%", height: 1, background: "var(--border-strong)" }} /><span style={{ position: "absolute", left: 0, right: 0, borderRadius: 2, background: ink, height: `${Math.min(1, Math.abs(v) / 6) * 50}%`, ...(v > 0 ? { bottom: "50%" } : { top: "50%" }) }} /></span>;
  return (
    <LabBox>
      <label style={{ display: "block", fontSize: 14, color: "var(--muted)" }}>letters without spaces (yours are welcome)
        <input value={text} maxLength={44} spellCheck={false} onChange={(e) => setText(e.target.value.toLowerCase().replace(/[^a-z]/g, ""))} style={{ display: "block", marginTop: 5, width: "100%", font: "17px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", color: "var(--ink)", background: "var(--surface-2)", border: "1px solid var(--border-strong)", borderRadius: 9, padding: "8px 11px" }} />
      </label>
      <div className="picks" style={{ marginTop: 9 }}>{SAMPLES.map((s) => <button key={s} className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setText(s)}>{s}</button>)}</div>
      <div style={{ marginTop: 12 }}><Choose label="whose votes count" value={who} options={[["l", "only from the left"], ["r", "only from the right"], ["both", "both together"]] as const} onChange={setWho} /></div>
      <div aria-label={`split: ${cut(text, z)}`} style={{ display: "flex", flexWrap: "wrap", gap: "10px 0", margin: "14px 0 4px" }}>
        {[...text].map((c, i) => (
          <span key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", marginRight: z[i] > 0 && i < text.length - 1 ? 18 : 2 }}>
            <span style={{ font: "20px/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", color: "var(--ink)" }}>{c}</span>
            {i < text.length - 1 && <span style={{ display: "flex", gap: 1, opacity: 0.95 }}><span style={{ opacity: who === "r" ? 0.25 : 1 }}>{bar(l[i], "var(--lab)")}</span><span style={{ opacity: who === "l" ? 0.25 : 1 }}>{bar(r[i], "var(--mark-neural)")}</span></span>}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", fontSize: 13, color: "var(--muted)" }}>
        <span><span aria-hidden style={{ display: "inline-block", width: 9, height: 9, borderRadius: 2, background: "var(--lab)", marginRight: 6 }} />read from the left</span>
        <span><span aria-hidden style={{ display: "inline-block", width: 9, height: 9, borderRadius: 2, background: "var(--mark-neural)", marginRight: 6 }} />read from the right</span>
        <span>up: a word ends after this letter, down: it goes on</span>
      </div>
      <div role="status" style={say}>{text ? <b>{cut(text, z)}</b> : "Type a few letters."}</div>
    </LabBox>
  );
}
