"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, say, pct } from "@/components/labKit";
import { Strip } from "@/components/textDraw";
import { read, sentence } from "@/lib/recur";
import facts from "@/data/seqFacts.json";

// Three trained networks answer the same sentence at once, live, at a distance the reader chooses. Trained on 0 to 8 nouns
// in between; the shares below come from 500 random sentences for each distance (scripts/seq_tasks.py, part "live").

const L = facts.live as unknown as Record<string, { acc: number[]; size: number }>;
const KINDS = ["RNN", "GRU", "LSTM"] as const;

export function DistanceLab() {
  const [gap, setGap] = useState(2);
  const [who, setWho] = useState<"one" | "many">("one");
  const [same, setSame] = useState<"other" | "same">("other");
  const text = sentence(who === "many", gap, same === "same"), want = who === "many" ? "run" : "runs";
  return (
    <LabBox>
      <Slider label="nouns between the subject and its verb" show={gap} value={gap} min={0} max={12} step={1} onChange={setGap} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px", marginTop: 8 }}>
        <Choose label="the subject" value={who} options={[["one", "the dog"], ["many", "the dogs"]] as const} onChange={setWho} />
        <Choose label="the nouns in between" value={same} options={[["other", "the others mislead"], ["same", "the others agree"]] as const} onChange={setSame} />
      </div>
      <Strip items={[...text, "?"]} on={(_, i) => i === 1} label={text.join(" ")} />
      <div style={{ display: "grid", gap: 9, margin: "12px 0" }}>
        {KINDS.map((k) => { const p = read(k, text).plural[text.length], sure = who === "many" ? p : 1 - p, ok = sure > 0.5; return (
          <div key={k} style={{ display: "grid", gridTemplateColumns: "46px minmax(0,1fr) 108px", gap: 10, alignItems: "center", fontSize: 14, color: "var(--ink)" }}>
            <b>{k}</b>
            <span style={{ position: "relative", height: 24, borderRadius: 7, background: "var(--surface-2)", overflow: "hidden" }}>
              <span style={{ position: "absolute", inset: 0, width: `${sure * 100}%`, background: `color-mix(in srgb, ${ok ? "var(--good)" : "var(--bad)"} 45%, var(--surface))`, transition: "width var(--t-2) var(--glide)" }} />
              <span style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 1, background: "var(--ink)", opacity: 0.5 }} />
              <span style={{ position: "relative", paddingLeft: 9, lineHeight: "24px" }}>{ok ? want : who === "many" ? "runs" : "run"}, {pct(ok ? sure : 1 - sure)} sure</span>
            </span>
            <span style={{ textAlign: "right", color: "var(--muted)", fontVariantNumeric: "tabular-nums" }}>{pct(L[k].acc[gap], 1)} right</span>
          </div>); })}
      </div>
      <div role="status" style={say}>{gap <= 8 ? `The verb should be “${want}”. On the right is the share over 500 random sentences with this many nouns in between.` : `Sentences this long never came up in training, where 8 nouns was the limit. The verb should be “${want}”.`}</div>
    </LabBox>
  );
}
