"use client";

import { useState } from "react";
import A from "@/data/neo/audit.json";
import { num, say } from "@/components/capstone/neo";

// Ten columns, four piles. Counting distinct values is the tool; the reader decides what each count means.

const KIND = [["use", "Feature"], ["tag", "Name tag"], ["dead", "No information"], ["goal", "The answer"]] as const;
type Kind = (typeof KIND)[number][0];
const WHY: Record<string, [Kind, string]> = {
  id: ["tag", "It says which asteroid, not what it's like. Keep it out of the model, but keep it: you'll need it for the split."],
  name: ["tag", "The same tag in words, with exactly as many values as id."],
  est_diameter_min: ["use", "A size in kilometres. Look at its count, though, and at the two others with that same count."],
  est_diameter_max: ["use", "Another size, with the same count again. The next page is about that."],
  relative_velocity: ["use", "A measurement of the flyby."],
  miss_distance: ["use", "A measurement of the flyby."],
  orbiting_body: ["dead", "One value everywhere. It can't tell any two rows apart."],
  sentry_object: ["dead", "It sounds important, and it's False in every row. It can't tell any two rows apart either."],
  absolute_magnitude: ["use", "The size again, as brightness."],
  hazardous: ["goal", "The thing you're trying to predict."],
};
const COLS = Object.keys(A.distinct) as (keyof typeof A.distinct)[];

export function NeoAuditLab() {
  const [pick, setPick] = useState<Record<string, Kind>>({});
  const [counted, setCounted] = useState(false);
  const [marked, setMarked] = useState(false);
  const right = COLS.filter((c) => pick[c] === WHY[c][0]).length, all = COLS.every((c) => pick[c]);

  return (
    <div className="not-prose">
      <button className="btn btn-fam" onClick={() => setCounted(true)} disabled={counted} style={{ marginBottom: 12 }}>{counted ? "Distinct values counted" : "Count the distinct values"}</button>
      <div style={{ display: "grid", gap: 6 }}>
        {COLS.map((c) => {
          const ok = pick[c] === WHY[c][0];
          return (
            <div key={c} style={{ background: "var(--surface-2)", borderRadius: 12, padding: "8px 12px", boxShadow: marked ? `inset 4px 0 0 ${ok ? "var(--mark-good)" : "var(--mark-bad)"}` : undefined }}>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 12px", alignItems: "center" }}>
                <span style={{ flex: "1 1 190px", minWidth: 0 }}>
                  <code style={{ fontSize: 13.5, color: "var(--ink)" }}>{c}</code>
                  <span style={{ display: "block", fontSize: 12.5, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{counted ? <b style={{ color: "var(--ink)" }}>{num(A.distinct[c])} distinct</b> : `first row: ${A.first[c].slice(0, 22)}`}</span>
                </span>
                <span role="group" aria-label={`What is ${c}?`} style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                  {KIND.map(([k, t]) => <button key={k} aria-pressed={pick[c] === k} disabled={marked} onClick={() => setPick((p) => ({ ...p, [c]: k }))} style={{ fontSize: 12.5, fontWeight: 550, padding: "5px 9px", borderRadius: 9, cursor: marked ? "default" : "pointer", background: pick[c] === k ? "var(--mark-space)" : "var(--surface)", color: pick[c] === k ? "var(--surface)" : "var(--ink)", transition: "background-color var(--t-2)" }}>{t}</button>)}
                </span>
              </div>
              {marked && <div style={{ fontSize: 13.5, lineHeight: 1.5, color: "var(--muted)", marginTop: 5 }}>{!ok && <b style={{ color: "var(--bad)" }}>{KIND.find((k) => k[0] === WHY[c][0])![1]}. </b>}{WHY[c][1]}</div>}
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginTop: 14 }}>
        {marked ? <button className="btn" onClick={() => { setMarked(false); setPick({}); }}>Try again</button> : <button className="btn btn-main" disabled={!all} onClick={() => setMarked(true)}>{all ? "Check my audit" : `${COLS.length - Object.keys(pick).length} columns to go`}</button>}
      </div>
      {marked && <div role="status" style={say}><b>{right} of {COLS.length} right.</b> Ten columns go in. Two carry nothing, two are name tags and one is the answer. That leaves five, and the next page takes away two more.</div>}
    </div>
  );
}
