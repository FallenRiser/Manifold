"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { mulberry32 } from "@/lib/fit";
import { shown } from "./OneJobLab";
import facts from "@/data/llmFacts.json";

// The twenty likeliest next words of a real model, and what a temperature does to their odds.

export const O = facts.odds as unknown as Record<string, [string, number][]>;
export const STARTS = ["For breakfast I had a cup of", "She opened the door and saw", "My favourite animal is the", "The best thing about winter is", "To be or not to"];
/** the odds at a temperature, among the twenty likeliest */
export function heat(list: [string, number][], T: number) { const l = list.map(([, p]) => Math.log(p + 1e-4) / Math.max(T, 0.01)), m = Math.max(...l), e = l.map((v) => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map((v) => v / s); }
export const spread = (p: number[]) => 2 ** -p.reduce((s, v) => s + (v > 0 ? v * Math.log2(v) : 0), 0);

export function TemperatureLab() {
  const [k, setK] = useState("0");
  const [T, setT] = useState(1);
  const [n, setN] = useState(0);
  const list = O[STARTS[+k]], p = heat(list, T), top = Math.max(...p), r = mulberry32(n * 101 + 7);
  const drawn = Array.from({ length: 12 }, () => { let u = r(), i = 0; while (i < p.length - 1 && u > p[i]) u -= p[i++]; return i; });
  return (
    <LabBox>
      <Choose label="the beginning" value={k} options={STARTS.map((s, i) => [String(i), s + " …"] as const)} onChange={setK} />
      <div style={{ marginTop: 12 }}><Slider label="temperature" show={T.toFixed(1)} value={T} min={0} max={2.5} step={0.1} onChange={setT} /></div>
      <div role="img" aria-label={`Odds of twenty words at temperature ${T}`} style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 170, margin: "12px 0 4px" }}>
        {p.map((v, i) => <div key={i} style={{ flex: 1, minWidth: 0, height: `${Math.max(1.2, (v / Math.max(top, 0.12)) * 100).toFixed(1)}%`, borderRadius: "5px 5px 0 0", background: `color-mix(in srgb, var(--mark-neural) ${Math.round(Math.max(0, Math.min(1, (T - 1) / 1.5)) * 100)}%, var(--lab))`, transition: "height var(--t-2) var(--glide), background var(--t-2)" }} />)}
      </div>
      <div style={{ display: "flex", gap: 3, height: 66 }}>{list.map(([t], i) => <span key={i} style={{ flex: 1, minWidth: 0, fontSize: 11.5, color: "var(--muted)", writingMode: "vertical-rl", overflow: "hidden", textOverflow: "clip", whiteSpace: "nowrap" }}>{shown(t)}</span>)}</div>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="the likeliest word gets" value={pct(top)} />
        <Tile label="as if it chose among" value={`${spread(p).toFixed(1)} words`} note="equally likely ones" />
      </div>
      <div style={{ marginTop: 13, fontSize: 14.5, lineHeight: 1.9 }}>{STARTS[+k]} … {drawn.map((i, j) => <span key={j} style={{ display: "inline-block", background: "var(--surface-2)", borderRadius: 7, padding: "0 8px", margin: "0 4px 3px 0" }}>{shown(list[i][0])}</span>)} <button className="pick" onClick={() => setN(n + 1)} style={{ padding: "2px 11px" }}>draw again</button></div>
      <div role="status" style={say}>{T < 0.05 ? "At 0, it always takes the likeliest word. No dice at all, and the same text every time." : T < 0.7 ? "Cool: the favourite gets even stronger, the outsiders vanish." : T < 1.15 ? "At 1, the odds are exactly those that the model has learned." : T < 1.8 ? "Warm: the outsiders catch up. More surprises, and more nonsense." : "Hot: nearly everything is equally likely. The model hardly has a say any more."}</div>
    </LabBox>
  );
}
