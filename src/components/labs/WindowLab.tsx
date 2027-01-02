"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, say } from "@/components/labKit";
import { Bars } from "@/components/textDraw";

// Six short sentences, one word, and a window: which words stand near it, and how often. Counted from the sentences below.

export const LINES = ["the waiter pours hot coffee into a cup", "the guest drinks hot coffee in the garden", "a child drinks cold milk from a cup", "the waiter pours hot tea into a cup", "the guest drinks hot tea in the kitchen", "the cook parks the car behind the kitchen"];
const PICK = ["coffee", "tea", "car"] as const;
export const near = (word: string, win: number) => {
  const m = new Map<string, number>();
  LINES.forEach((t) => { const w = t.split(" "); w.forEach((x, i) => { if (x === word) w.forEach((y, j) => { if (i !== j && Math.abs(i - j) <= win) m.set(y, (m.get(y) ?? 0) + 1); }); }); });
  return m;
};
export const shared = (a: string, b: string, win: number) => { const x = near(a, win), y = near(b, win); return [...x.keys()].filter((k) => y.has(k)); };

export function WindowLab() {
  const [word, setWord] = useState<(typeof PICK)[number]>("coffee");
  const [win, setWin] = useState(2);
  const m = near(word, win), rows = [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)), others = PICK.filter((p) => p !== word);
  return (
    <LabBox>
      <Choose label="which word" value={word} options={PICK.map((p) => [p, p] as const)} onChange={setWord} />
      <div style={{ marginTop: 12 }}><Slider label="how far to each side counts as near" show={win === 1 ? "1 word" : `${win} words`} value={win} min={1} max={5} step={1} onChange={setWin} /></div>
      <div style={{ font: "14.5px/1.95 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", color: "var(--muted)", margin: "10px 0 12px" }}>
        {LINES.map((t) => {
          const w = t.split(" "), at = w.indexOf(word);
          return <div key={t}>{w.map((x, i) => { const hit = i === at, by = at >= 0 && !hit && Math.abs(i - at) <= win; return <span key={i}>{i > 0 && " "}<span style={{ color: hit || by ? "var(--ink)" : undefined, fontWeight: hit ? 700 : 400, background: hit ? "color-mix(in srgb, var(--mark-neural) 38%, var(--surface))" : by ? "color-mix(in srgb, var(--lab) 28%, var(--surface))" : undefined, borderRadius: 5, padding: "1px 4px" }}>{x}</span></span>; })}</div>;
        })}
      </div>
      <Bars top={3} rows={rows.map(([n, v]) => ({ name: n, value: v }))} />
      <div role="status" style={say}>{others.map((o) => { const s = shared(word, o, win); return <div key={o}>Neighbours that <b>{word}</b> shares with <b>{o}</b>: {s.length ? s.join(", ") : "none"}.</div>; })}</div>
    </LabBox>
  );
}
