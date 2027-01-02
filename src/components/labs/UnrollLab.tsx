"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, say, row, pct, signed } from "@/components/labKit";
import { Strip } from "@/components/textDraw";
import { net, read, sentence } from "@/lib/recur";

// A trained network with four numbers of memory, one word at a time: the old state, the word, the new state. The weights
// come from scripts/seq_tasks.py and never change on the way through the sentence.

const cell = (v: number) => ({ background: `color-mix(in srgb, ${v > 0 ? "var(--lab)" : "var(--mark-neural)"} ${Math.round(Math.abs(v) * 62)}%, var(--surface))` });
function Four({ name, h }: { name: string; h: ArrayLike<number> }) {
  return (
    <div style={{ flex: "1 1 190px", minWidth: 0 }}>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>{name}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
        {Array.from(h, (v, i) => <span key={i} style={{ ...cell(v), textAlign: "center", padding: "9px 2px", borderRadius: 8, fontSize: 14, fontVariantNumeric: "tabular-nums", color: "var(--ink)", boxShadow: "inset 0 0 0 1px var(--border)", transition: "background var(--t-2) var(--glide)" }}>{signed(v, 2)}</span>)}
      </div>
    </div>
  );
}

export function UnrollLab() {
  const [who, setWho] = useState<"one" | "many">("one");
  const [gap, setGap] = useState(2);
  const [t, setT] = useState(2);
  const text = sentence(who === "many", gap), k = Math.min(t, text.length), { path, plural } = read("tiny", text), n = net("tiny"), end = k === text.length;
  return (
    <LabBox>
      <Choose label="the subject" value={who} options={[["one", "the dog …"], ["many", "the dogs …"]] as const} onChange={setWho} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="nouns in between" show={gap} value={gap} min={0} max={6} step={1} onChange={setGap} />
        <Slider label="words read" show={`${k} of ${text.length}`} value={k} min={0} max={text.length} step={1} onChange={setT} />
      </div>
      <Strip items={[...text, "?"]} on={(_, i) => i === k - 1} label={`the sentence: ${text.join(" ")}`} />
      <div style={{ ...row, alignItems: "end" }}>
        <Four name="state before" h={path[Math.max(0, k - 1)].h} />
        <Four name={k ? `state after “${text[k - 1]}”` : "state at the start"} h={path[k].h} />
      </div>
      <div style={{ marginTop: 14, fontSize: 14, color: "var(--muted)" }}>If the verb came now, the network would write</div>
      <div style={{ display: "flex", height: 30, borderRadius: 9, overflow: "hidden", marginTop: 5, fontSize: 13.5, fontWeight: 700 }}>
        <span style={{ width: `${(1 - plural[k]) * 100}%`, background: "color-mix(in srgb, var(--mark-neural) 45%, var(--surface))", color: "var(--ink)", display: "grid", placeItems: "center", overflow: "hidden", whiteSpace: "nowrap", transition: "width var(--t-2) var(--glide)" }}>{plural[k] < 0.86 && `runs ${pct(1 - plural[k])}`}</span>
        <span style={{ flex: 1, background: "color-mix(in srgb, var(--lab) 45%, var(--surface))", color: "var(--ink)", display: "grid", placeItems: "center", overflow: "hidden", whiteSpace: "nowrap" }}>{plural[k] > 0.14 && `run ${pct(plural[k])}`}</span>
      </div>
      <div role="status" style={say}>{k === 0 ? "Nothing read yet: the state is four zeros." : end ? <>The sentence is over, and it wants <b>{plural[k] > 0.5 ? "run" : "runs"}</b>. That&rsquo;s {plural[k] > 0.5 === (who === "many") ? "right" : "wrong"}.</> : <>Word {k} went through the same {n.W0.w.length + n.U0.w.length + n.b0.w.length} weights as all the others.</>}</div>
    </LabBox>
  );
}
