"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";

// Who may look at whom, in the three kinds of looking that a transformer has. Click a row to ask.

const EN = ["ninety", "seven"], FR = ["(begin)", "quatre", "vingt", "dix"];
const KINDS = {
  read: { name: "the reader, at itself", rows: EN, cols: EN, may: () => true, why: "The whole sentence is there. Everybody may look at everybody, in both directions." },
  write: { name: "the writer, at itself", rows: FR, cols: FR, may: (i: number, j: number) => j <= i, why: "A word may look at what’s written already, and at itself. The rest doesn’t exist yet." },
  across: { name: "the writer, at the reader", rows: FR, cols: EN, may: () => true, why: "Queries come from the writer, keys and values from the reader. The whole English sentence is open at every step." },
} as const;
type Kind = keyof typeof KINDS;
export const pairs = (k: Kind) => KINDS[k].rows.reduce((s, _, i) => s + KINDS[k].cols.filter((__, j) => KINDS[k].may(i, j)).length, 0);

export function WhoSeesLab() {
  const [k, setK] = useState<Kind>("read");
  const [ask, setAsk] = useState(1);
  const q = KINDS[k], at = Math.min(ask, q.rows.length - 1);
  return (
    <LabBox>
      <Choose label="which kind of looking" value={k} options={(Object.keys(KINDS) as Kind[]).map((v) => [v, KINDS[v].name] as const)} onChange={setK} />
      <div style={{ overflowX: "auto", margin: "16px 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: `88px repeat(${q.cols.length}, minmax(64px, 110px))`, gap: 6, width: "max-content", maxWidth: "100%" }}>
          <span style={{ fontSize: 12.5, color: "var(--muted)", alignSelf: "end" }}>asks ↓ answers →</span>{q.cols.map((c) => <span key={c} style={{ textAlign: "center", fontSize: 14, color: "var(--ink)" }}>{c}</span>)}
          {q.rows.map((r, i) => [
            <button key={r} aria-pressed={at === i} onClick={() => setAsk(i)} style={{ border: "none", background: "none", textAlign: "left", cursor: "pointer", fontSize: 14, fontWeight: at === i ? 750 : 500, color: "var(--ink)", padding: 0 }}>{r}</button>,
            ...q.cols.map((_, j) => { const may = q.may(i, j); return <span key={j} style={{ height: 40, borderRadius: 9, display: "grid", placeItems: "center", fontSize: 13, color: may ? "var(--ink)" : "var(--faint)", background: may ? `color-mix(in srgb, var(--lab) ${at === i ? 52 : 22}%, var(--surface))` : "repeating-linear-gradient(45deg, var(--surface-2) 0 5px, var(--border) 5px 7px)", transition: "background var(--t-2) var(--glide)" }}>{may ? "yes" : "no"}</span>; }),
          ])}
        </div>
      </div>
      <div style={row}><Tile label={`“${q.rows[at]}” may look at`} value={q.cols.filter((_, j) => q.may(at, j)).join(", ")} /><Tile label="open pairs" value={`${pairs(k)} of ${q.rows.length * q.cols.length}`} /></div>
      <div role="status" style={say}>{q.why}</div>
    </LabBox>
  );
}
