"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { big } from "@/lib/say";
import facts from "@/data/attnFacts.json";

// Where a small trained translator looks in the English number while it writes the French one: two heads, measured on six
// numbers (scripts/attn_cases.py, part "across").

type Show = { n: number; en: string[]; fr: string[]; wrote: string[]; map: number[][][] };
export const S = (facts.across as unknown as { show: Show[] }).show;

export function AlignLab() {
  const [k, setK] = useState(1);
  const [head, setHead] = useState<0 | 1 | 2>(2);
  const [at, setAt] = useState(0);
  const s = S[k], i = Math.min(at, s.fr.length - 1), w = (r: number) => s.en.map((_, j) => (head === 2 ? (s.map[0][r][j] + s.map[1][r][j]) / 2 : s.map[head][r][j])), now = w(i), top = now.indexOf(Math.max(...now));
  return (
    <LabBox>
      <Choose label="the number" value={k} options={S.map((q, j) => [j, big(q.n)] as const)} onChange={(v) => { setK(v); setAt(0); }} />
      <div style={{ marginTop: 9 }}><Choose label="which head" value={head} options={[[0, "head 1"], [1, "head 2"], [2, "both, on average"]] as const} onChange={setHead} /></div>
      <div style={{ overflowX: "auto", marginTop: 14 }}>
        <div style={{ display: "grid", gridTemplateColumns: `84px repeat(${s.en.length}, minmax(62px, 1fr))`, gap: 4, minWidth: 90 + s.en.length * 66 }}>
          <span style={{ fontSize: 12.5, color: "var(--muted)", alignSelf: "end" }}>writes ↓</span>{s.en.map((e, j) => <span key={j} style={{ textAlign: "center", fontSize: 13.5, color: "var(--ink)", fontWeight: j === top ? 750 : 400 }}>{e}</span>)}
          {s.fr.map((f, r) => [
            <button key={`row ${r}`} aria-pressed={r === i} onClick={() => setAt(r)} style={{ border: "none", background: "none", padding: 0, textAlign: "left", cursor: "pointer", fontSize: 14, fontWeight: r === i ? 750 : 500, color: "var(--ink)" }}>{f === "." ? "(stop)" : f}</button>,
            ...w(r).map((v, j) => <span key={`${r} ${j}`} style={{ textAlign: "center", padding: "8px 0", borderRadius: 7, fontSize: 12.5, fontVariantNumeric: "tabular-nums", color: "var(--ink)", background: `color-mix(in srgb, var(--lab) ${Math.round(5 + v * 75)}%, var(--surface))`, outline: r === i ? "1.5px solid var(--mark-neural)" : undefined }}>{pct(v)}</span>),
          ])}
        </div>
      </div>
      <div style={{ marginTop: 12 }}><Slider label="word it is about to write" show={`${i + 1} of ${s.fr.length}`} value={i} min={0} max={s.fr.length - 1} step={1} onChange={setAt} /></div>
      <div style={{ ...row, marginTop: 10 }}><Tile label="about to write" value={s.fr[i] === "." ? "(stop)" : s.fr[i]} /><Tile label="looks most at" value={s.en[top]} note={pct(now[top])} color="var(--lab)" /></div>
      <div role="status" style={say}>{big(s.n)}: “{s.en.join(" ")}” becomes “{s.fr.slice(0, -1).join(" ")}”.{s.wrote.join(" ") !== s.fr.join(" ") ? ` On its own, the network wrote “${s.wrote.filter((w) => w !== ".").join(" ")}”. That’s one of its rare mistakes: it didn’t stop in time.` : ""}</div>
    </LabBox>
  );
}
