"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";
import { changes, table, type Move } from "@/lib/spell";

// Two words of your own, the table between them, and the shortest way through it. Worked out live (src/lib/spell.ts).
const PAIRS = [["kitten", "sitting"], ["recieve", "receive"], ["flour", "flower"], ["sunday", "saturday"]] as const;
const INK: Record<Move, string> = { keep: "var(--surface-2)", replace: "var(--mark-data)", delete: "var(--mark-space)", insert: "var(--mark-trees)" };
const WORD: Record<Move, string> = { keep: "keep", replace: "replace", delete: "take out", insert: "put in" };
const clean = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10);

export function SpellTableLab() {
  const [a, setA] = useState("kitten"), [b, setB] = useState("sitting"), [at, setAt] = useState<[number, number] | null>(null);
  const T = table(a, b), way = changes(a, b), on = new Set(["0 0", ...way.map((s) => `${s.i} ${s.j}`)]), D = T[a.length][b.length], done = way.filter((s) => s.move !== "keep");
  const field = (v: string, set: (s: string) => void, label: string) => (
    <label style={{ flex: "1 1 130px", fontSize: 14, color: "var(--muted)" }}>{label}
      <input value={v} onChange={(e) => { set(clean(e.target.value)); setAt(null); }} spellCheck={false} style={{ display: "block", width: "100%", fontSize: 18, fontWeight: 600, letterSpacing: "0.06em", padding: "8px 12px", marginTop: 3, borderRadius: 10, border: "1px solid var(--border-strong)", background: "var(--canvas)", color: "var(--ink)" }} />
    </label>
  );
  const cell = at && at[0] && at[1] ? { up: T[at[0] - 1][at[1]] + 1, left: T[at[0]][at[1] - 1] + 1, diag: T[at[0] - 1][at[1] - 1] + (a[at[0] - 1] === b[at[1] - 1] ? 0 : 1), same: a[at[0] - 1] === b[at[1] - 1] } : null;
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="two words" value={PAIRS.findIndex(([p, q]) => p === a && q === b)} options={PAIRS.map(([p, q], i) => [i, `${p} → ${q}`] as const)} onChange={(i) => { setA(PAIRS[i][0]); setB(PAIRS[i][1]); setAt(null); }} />
      <div style={{ ...row, margin: "12px 0" }}>{field(a, setA, "from")}{field(b, setB, "to")}</div>
      <div style={{ overflowX: "auto", overflowY: "hidden" }}>
        <table style={{ borderCollapse: "separate", borderSpacing: 3, margin: "0 auto", fontVariantNumeric: "tabular-nums" }}>
          <tbody>
            <tr><td /><td />{[...b].map((c, j) => <th key={j} style={{ fontSize: 16, color: "var(--ink)", textAlign: "center" }}>{c}</th>)}</tr>
            {T.map((R, i) => (
              <tr key={i}>
                <th style={{ fontSize: 16, color: "var(--ink)", width: 20 }}>{i ? a[i - 1] : ""}</th>
                {R.map((v, j) => {
                  const step = way.find((s) => s.i === i && s.j === j), here = at?.[0] === i && at?.[1] === j;
                  return <td key={j} style={{ padding: 0 }}><button type="button" onClick={() => setAt([i, j])} aria-label={`row ${i}, column ${j}: ${v}`} style={{ width: 34, height: 32, borderRadius: 7, border: here ? "2px solid var(--ink)" : "1px solid var(--border)", cursor: "pointer", fontSize: 15, fontWeight: on.has(`${i} ${j}`) ? 750 : 450, color: "var(--ink)", background: on.has(`${i} ${j}`) ? (step && step.move !== "keep" ? `color-mix(in srgb, ${INK[step.move]} 45%, var(--canvas))` : "color-mix(in srgb, var(--lab) 26%, var(--canvas))") : "var(--canvas)" }}>{v}</button></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", margin: "14px 0 4px" }}>
        {way.map((s, k) => <span key={k} style={{ textAlign: "center", minWidth: 46, padding: "5px 6px", borderRadius: 9, background: s.move === "keep" ? "var(--surface-2)" : `color-mix(in srgb, ${INK[s.move]} 32%, var(--canvas))`, color: "var(--ink)" }}><b style={{ display: "block", fontSize: 16 }}>{s.move === "keep" ? s.from : s.move === "replace" ? `${s.from}→${s.to}` : s.move === "delete" ? `−${s.from}` : `+${s.to}`}</b><span style={{ fontSize: 11.5 }}>{WORD[s.move]}</span></span>)}
      </div>
      <div style={{ ...row, marginTop: 12 }}><Tile label="distance" value={D} /><Tile label="cells filled in" value={a.length * b.length} note="instead of trying every way" /></div>
      <div role="status" style={say}>
        {cell ? <>From above {cell.up}, from the left {cell.left}, from the corner {cell.diag} {cell.same ? "(same letter, so free)" : "(another letter, so one more)"}. The smallest is <b>{Math.min(cell.up, cell.left, cell.diag)}</b>.</>
          : at ? <>The edge: from nothing to {Math.max(...at)} letter{Math.max(...at) === 1 ? "" : "s"}, or back, takes {Math.max(...at)}.</>
          : D === 0 ? "The same word." : <>{D} change{D === 1 ? "" : "s"}: {done.map((s) => s.move === "replace" ? `${s.from} becomes ${s.to}` : s.move === "delete" ? `take out ${s.from}` : `put in ${s.to}`).join(", ")}. Tap a cell to see where its number comes from.</>}
      </div>
    </LabBox>
  );
}
