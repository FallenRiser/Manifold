"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Strip } from "@/components/textDraw";

// Byte-pair encoding on eleven words that café guests use, with how often: start from letters, join the most frequent neighbours, repeat.
// Ties go to the pair that comes first in the alphabet, as in the page's own code. "_" marks the end of a word.

export type Rule = [string, string];
export const COUNTS = new Map(Object.entries({ cold: 9, colder: 4, coldest: 5, warm: 7, warmer: 5, warmest: 4, slow: 8, slower: 4, fresh: 6, friendly: 5, slowly: 3 }));
const join = (s: string[], [a, b]: Rule) => { const out: string[] = []; for (let i = 0; i < s.length; i++) if (s[i] === a && s[i + 1] === b) { out.push(a + b); i++; } else out.push(s[i]); return out; };
export const RULES: { rule: Rule; n: number }[] = (() => {
  let words = [...COUNTS].map(([w, n]) => ({ s: [...w, "_"], n }));
  const rules: { rule: Rule; n: number }[] = [];
  while (rules.length < 30) {
    const m = new Map<string, number>();
    for (const { s, n } of words) for (let i = 0; i + 1 < s.length; i++) { const k = `${s[i]} ${s[i + 1]}`; m.set(k, (m.get(k) ?? 0) + n); }
    const best = [...m].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))[0];
    if (!best || best[1] < 2) break;
    const rule = best[0].split(" ") as Rule;
    rules.push({ rule, n: best[1] });
    words = words.map((w) => ({ ...w, s: join(w.s, rule) }));
  }
  return rules;
})();
export const cut = (w: string, k: number) => RULES.slice(0, k).reduce((s, r) => join(s, r.rule), [...w.toLowerCase(), "_"]);
const SHOW = ["coldest", "warmer", "slowly", "friendly"];
export const letters = new Set([...COUNTS.keys()].join("") + "_").size;

export function PieceMergeLab() {
  const [k, setK] = useState(4);
  const [own, setOwn] = useState("slowest");
  const total = [...COUNTS].reduce((s, [w, n]) => s + n * cut(w, k).length, 0), words = [...COUNTS.values()].reduce((a, b) => a + b, 0);
  const last = k ? RULES[k - 1] : null, mine = own.toLowerCase().replace(/[^a-z]/g, "");
  const line = (w: string) => <div key={w} style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}><Strip items={cut(w, k)} on={(p) => !!last && p.includes(last.rule[0] + last.rule[1])} label={`${w} in pieces`} /></div>;
  return (
    <LabBox>
      <Slider label="how many joins" show={k} value={k} min={0} max={RULES.length} step={1} onChange={setK} />
      <div role="status" style={{ ...say, marginTop: 8, marginBottom: 8 }}>{last ? <>Join {k}: <b>{last.rule[0]}</b> and <b>{last.rule[1]}</b> stood side by side {last.n} times, and no other pair did so more often. Now they&rsquo;re one piece.</> : "Every word is a row of letters, with _ at its end."}</div>
      {SHOW.map(line)}
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)", margin: "14px 0 0" }}>A word that never came up:
        <input value={own} maxLength={18} onChange={(e) => setOwn(e.target.value)} style={{ display: "block", width: 230, maxWidth: "100%", marginTop: 5, font: "16px/1.5 inherit", color: "var(--ink)", background: "var(--canvas)", border: "1px solid var(--border-strong)", borderRadius: 10, padding: "6px 12px" }} />
      </label>
      {mine && line(mine)}
      <div style={{ ...row, marginTop: 8 }}>
        <Tile label="different pieces to know" value={letters + k} />
        <Tile label="pieces for a word, on average" value={(total / words).toFixed(2)} />
      </div>
    </LabBox>
  );
}
