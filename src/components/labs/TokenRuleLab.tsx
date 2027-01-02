"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";
import { Strip } from "@/components/textDraw";

// One text, four rules for cutting it. The pieces are what the rule really gives (a regular expression each).

export const RULES = [
  { key: "space", name: "at spaces", cut: (t: string) => t.split(/\s+/).filter(Boolean) },
  { key: "letters", name: "runs of letters", cut: (t: string) => t.match(/\p{L}+/gu) ?? [] },
  { key: "marks", name: "words, numbers, marks", cut: (t: string) => t.match(/\p{L}+(?:'\p{L}+)?|\d+(?:[.,]\d+)*|[^\s\p{L}\d]/gu) ?? [] },
  { key: "chars", name: "single characters", cut: (t: string) => [...t.replace(/\s/g, "")] },
] as const;
export const TEXTS = [
  ["Cake", "I don't like the cake, but my wife's cake..."],
  ["Price", "Lunch cost $12.50, not $1,250!"],
  ["Shout", "GREAT coffee :) Great, GREAT coffee."],
  ["No spaces", "这家咖啡很好喝"],
] as const;

export function TokenRuleLab() {
  const [text, setText] = useState<string>(TEXTS[0][1]);
  const [rule, setRule] = useState<(typeof RULES)[number]["key"]>("space");
  const cut = RULES.find((r) => r.key === rule)!.cut(text), kinds = new Set(cut);
  const twice = cut.filter((w, i) => cut.indexOf(w) !== i).length;
  return (
    <LabBox>
      <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 6 }}>The text</div>
      <Choose label="which text" value={TEXTS.find((t) => t[1] === text)?.[0] ?? null} options={TEXTS.map((t) => [t[0], t[0]] as const)} onChange={(k) => setText(TEXTS.find((t) => t[0] === k)![1])} />
      <input aria-label="the text" value={text} maxLength={110} onChange={(e) => setText(e.target.value)} style={{ width: "100%", margin: "10px 0 14px", font: "16px/1.5 inherit", color: "var(--ink)", background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 10, padding: "8px 12px" }} />
      <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 6 }}>Cut it</div>
      <Choose label="which rule" value={rule} options={RULES.map((r) => [r.key, r.name] as const)} onChange={setRule} />
      <div style={{ minHeight: 78 }}><Strip items={cut} on={(w) => cut.indexOf(w) !== cut.lastIndexOf(w)} /></div>
      <div style={row}>
        <Tile label="pieces" value={cut.length} />
        <Tile label="different ones" value={kinds.size} />
      </div>
      <div role="status" style={say}>{!cut.length ? "Nothing left to count." : twice ? <>The coloured pieces come up more than once. Only those will add up.</> : <>No piece comes up twice, so this rule sees {cut.length === 1 ? "one single thing" : `${cut.length} unrelated things`}.</>}</div>
    </LabBox>
  );
}
