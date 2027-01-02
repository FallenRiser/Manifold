"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import { Strip } from "@/components/textDraw";

// Sixteen short sentences and nothing but counting: which word came next, after these last words? The reader writes a
// sentence word by word and chooses how far back the counting looks.

export const LINES = [
  "the dog runs", "the dogs run", "the cat sleeps", "the cats sleep", "the king waits", "the kings wait",
  "the dog near the cat runs", "the dogs near the cats run", "the cat near the dog sleeps", "the cats near the dogs sleep",
  "the dog near the cats runs", "the dogs near the cat run", "the king behind the dog waits", "the kings behind the dogs wait",
  "the king behind the dogs waits", "the kings behind the dog wait",
];
/** what followed the last `n` words of `text`, with counts; a sentence starts with one mark */
export function after(text: string[], n: number) {
  const key = ["^", ...text].slice(-n).join(" "), m = new Map<string, number>();
  LINES.forEach((l) => { const w = ["^", ...l.split(" "), "."]; for (let i = 1; i < w.length; i++) if (i >= Math.min(n, text.length + 1) && w.slice(Math.max(0, i - n), i).join(" ") === key) m.set(w[i], (m.get(w[i]) ?? 0) + 1); });
  return [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
}

export function NextWordLab() {
  const [n, setN] = useState(1);
  const [text, setText] = useState(["the", "dog", "near", "the", "cats"]);
  const next = after(text, n), all = next.reduce((a, b) => a + b[1], 0), done = text[text.length - 1] === ".";
  const seen = ["^", ...text].slice(-n).filter((w) => w !== "^");
  return (
    <LabBox>
      <Choose label="how many words it looks back" value={n} options={[[1, "the last word"], [2, "the last 2"], [3, "the last 3"], [5, "the last 5"]] as const} onChange={setN} />
      <Strip items={text.length ? text : ["(nothing yet)"]} on={(_, i) => !done && i >= text.length - seen.length} label={`so far: ${text.join(" ")}`} />
      {done ? null : next.length ? (
        <div style={{ display: "grid", gap: 6 }}>
          {next.map(([w, c]) => (
            <button key={w} className="pick" onClick={() => setText([...text, w])} style={{ display: "grid", gridTemplateColumns: "84px minmax(0,1fr) 92px", gap: 10, alignItems: "center", textAlign: "left", background: "var(--surface-2)", width: "100%" }}>
              <b>{w === "." ? "(end)" : w}</b>
              <span style={{ height: 12, borderRadius: 4, background: "var(--surface)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${Math.round((c / all) * 100)}%`, background: "var(--lab)", borderRadius: 4, transition: "width var(--t-2) var(--glide)" }} /></span>
              <span style={{ textAlign: "right", fontVariantNumeric: "tabular-nums", color: "var(--muted)" }}>{c} of {all}</span>
            </button>
          ))}
        </div>
      ) : <div style={{ ...say, marginTop: 0 }}>These {n} words never stood together in the sixteen sentences. The counts have nothing to say.</div>}
      <div className="picks" style={{ marginTop: 12 }}>
        <button className="pick" style={{ background: "var(--surface-2)" }} disabled={!text.length} onClick={() => setText(text.slice(0, -1))}>one word back</button>
        <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setText([])}>start again</button>
        <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setText(["the", "dog", "near", "the", "cats"])}>the dog near the cats</button>
      </div>
      <div role="status" style={say}>{done ? <>Your sentence: <b>{text.slice(0, -1).join(" ")}</b>.</> : next.length === 1 ? <>Only one word ever came next here: <b>{next[0][0] === "." ? "the end" : next[0][0]}</b>.</> : next.length ? <>{next.length} words came next in the sixteen sentences. Click one to go on.</> : "Look back less far, or take one word away."}</div>
    </LabBox>
  );
}
