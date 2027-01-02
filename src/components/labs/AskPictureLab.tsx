"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/seeFacts.json";

// A small network looks at a tray and answers "the left is ..." or "the right is ...". What does it say about an empty side?
// Three trainings, three starts each, 1,500 new trays (scripts/see_cases.py, part "talk").

type T = Record<string, number>;
export const A = facts.talk as unknown as Record<string, T>;
const NAMES = [["never seen an empty side", "never saw an empty side"], ["one in fifty is empty", "1 in 50 was empty"], ["one in five is empty", "1 in 5 was empty"]] as const;

export function AskPictureLab() {
  const [k, setK] = useState<string>("never seen an empty side");
  const q = A[k], nothing = q["says nothing when there is none"], made = q["makes one up"], rest = Math.max(0, 1 - nothing - made);
  const bar = (label: string, parts: [number, string, string][]) => <div style={{ margin: "13px 0" }}><div style={{ fontSize: 14, marginBottom: 5 }}>{label}</div><div style={{ display: "flex", height: 34, borderRadius: 9, overflow: "hidden", background: "var(--surface-2)" }}>{parts.map(([v, ink, n]) => <span key={n} title={`${n}: ${pct(v)}`} style={{ width: pct(v, 1), background: ink, transition: "width var(--t-3) var(--glide)", display: "grid", placeItems: "center", overflow: "hidden", whiteSpace: "nowrap", color: "#fff", fontSize: 13, fontWeight: 600 }}>{v > 0.18 ? n : ""}</span>)}</div></div>;
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="in training" value={k} options={NAMES} onChange={setK} />
      {bar("There is a digit on the side that’s asked about:", [[q["right when there is a digit"], "var(--good)", "names it rightly"], [1 - q["right when there is a digit"], "var(--bad)", "wrong"]])}
      {bar("The side is empty:", [[nothing, "var(--good)", "says “nothing”"], [made, "var(--bad)", "invents a digit"], [rest, "var(--muted)", "says something else"]])}
      <div style={row}><Tile label="invents a digit on an empty side" value={pct(made)} color={made > 0.2 ? "var(--bad)" : "var(--good)"} /><Tile label="how sure, on an empty side" value={pct(q["how sure on an empty side"])} note={`on a real digit: ${pct(q["how sure on a digit"])}`} /></div>
      <div role="status" style={say}>{made > 0.5 ? "It has never been shown that a side can be empty. The question seems to say that something is there, so it names something." : made > 0.1 ? "A few examples have helped, but not enough." : "It has learned that “nothing” is an answer, too. And it still names real digits."}</div>
    </LabBox>
  );
}
