"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/deskFacts.json";

// One training recipe, two tests: the drawings from the office and the digits from the desk (scripts/desk_cases.py, part "repair").

type R = Record<string, { office: { mean: number; starts: number[] }; desk: { mean: number; starts: number[] } }>;
export const REPAIR = facts.repair as unknown as R;

export function TwoTestsLab() {
  const K = Object.keys(REPAIR), [k, setK] = useState(K[0]), q = REPAIR[k], bar = (name: string, v: { mean: number; starts: number[] }, ink: string) => <div style={{ margin: "13px 0" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 4 }}><span>{name}</span><b>{pct(v.mean)}</b></div><div style={{ height: 27, borderRadius: 8, background: "var(--surface-2)", position: "relative" }}><span style={{ display: "block", height: "100%", width: pct(v.mean, 1), background: ink, borderRadius: 8, transition: "width var(--t-3) var(--glide)" }} />{v.starts.map((s, i) => <span key={i} style={{ position: "absolute", left: pct(s, 1), top: 4, bottom: 4, width: 2, background: "var(--ink)", opacity: 0.65 }} />)}</div></div>;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="how it was trained" value={k} options={K.map((n) => [n, n] as const)} onChange={setK} />
      {bar("drawings from the office, 30 new writers", q.office, "var(--lab)")}
      {bar("digits from the desk, writers it never saw", q.desk, "var(--mark-data)")}
      <div style={row}><Tile label="gained in the office" value={`${Math.round((q.office.mean - REPAIR[K[0]].office.mean) * 100)} points`} color={q.office.mean > 0.9 ? "var(--good)" : undefined} /><Tile label="change on the desk" value={`${Math.round((q.desk.mean - REPAIR[K[0]].desk.mean) * 100)} points`.replace("-", "−")} color={q.desk.mean < REPAIR[K[0]].desk.mean - 0.05 ? "var(--bad)" : "var(--good)"} /></div>
      <div role="status" style={say}>{k === K[0] ? "The starting point: all steps are right, but only the desk’s digits were learned. The thin lines are single starts." : q.desk.mean < 0.7 ? "Excellent in the office, and it has never learned the others. A new clerk with an old-fashioned hand, and it’s helpless." : q.desk.mean < REPAIR[K[0]].desk.mean - 0.05 ? "It learned the new and lost some of the old. On the office’s test alone, you’d never have noticed." : q.office.mean > 0.95 ? "Good at the new, and as good as before at the old." : "Better in the office, unchanged on the desk."}</div>
    </LabBox>
  );
}
