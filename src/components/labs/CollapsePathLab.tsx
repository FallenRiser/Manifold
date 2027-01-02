"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";
import { collapse } from "@/lib/bestpath";

// Type a row of labels, one for each moment, with _ for "nothing". Repeats are joined, then the blanks drop out.
const TRY = ["ss_ee_v_eee_nn", "_s__e_ven___", "se_eevvv_en", "h_e_ll_l__oo"];
const count = (word: string, T: number) => {                                   // how many rows of length T say this word?
  const z = ["_", ...[...word].flatMap((c) => [c, "_"])]; let a: number[] = z.map((_, i) => (i < 2 ? 1 : 0));
  for (let t = 1; t < T; t++) a = z.map((c, i) => a[i] + (i > 0 ? a[i - 1] : 0) + (i > 1 && c !== "_" && z[i - 2] !== c ? a[i - 2] : 0));
  return a[z.length - 1] + (z.length > 1 ? a[z.length - 2] : 0);
};
export function CollapsePathLab() {
  const [v, setV] = useState(TRY[0]), path = [...v], word = collapse(path).join(""), runs: string[][] = []; path.forEach((c, i) => (c === path[i - 1] ? runs[runs.length - 1].push(c) : runs.push([c])));
  const n = word ? count(word, path.length) : 1;
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="a row of labels" value={v} options={TRY.map((t) => [t, t] as const)} onChange={setV} />
      <label style={{ display: "block", fontSize: 14, color: "var(--muted)", marginTop: 12 }}>or type your own, with _ for &ldquo;nothing yet&rdquo;
        <input value={v} onChange={(e) => setV(e.target.value.toLowerCase().replace(/[^a-z_ ]/g, "").replace(/ /g, "_").slice(0, 18))} spellCheck={false} autoCapitalize="off" style={{ display: "block", width: "100%", fontSize: 18, fontWeight: 600, letterSpacing: "0.08em", padding: "8px 12px", marginTop: 3, borderRadius: 10, border: "1px solid var(--border-strong)", background: "var(--canvas)", color: "var(--ink)" }} />
      </label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, margin: "14px 0 6px" }}>{runs.map((r, i) => <span key={i} style={{ display: "inline-flex", borderRadius: 9, overflow: "hidden", background: r[0] === "_" ? "var(--surface-2)" : "color-mix(in srgb, var(--lab) 28%, var(--canvas))" }}>{r.map((c, j) => <span key={j} style={{ width: 24, padding: "6px 0", textAlign: "center", fontSize: 16, fontWeight: j ? 400 : 700, color: r[0] === "_" ? "var(--muted)" : "var(--ink)", opacity: j ? 0.55 : 1 }}>{c}</span>)}</span>)}</div>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="1. join what repeats" value={<span style={{ fontSize: 19, letterSpacing: "0.06em" }}>{runs.map((r) => r[0]).join("") || "–"}</span>} />
        <Tile label="2. drop the blanks" value={<span style={{ fontSize: 22 }}>{word || "nothing"}</span>} />
        <Tile label="rows that say the same" value={n.toLocaleString("en-US")} note={`with ${path.length} moments`} />
      </div>
      <div role="status" style={say}>{/([a-z])_+\1/.test(v) ? "A blank between two equal letters keeps them apart. That’s the only way to write a double letter." : word ? `All ${n.toLocaleString("en-US")} rows count as right. Nobody has to say which one was meant.` : "Only blanks: nothing was said."}</div>
    </LabBox>
  );
}
