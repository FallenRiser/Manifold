"use client";

import { useState } from "react";
import { Snippet } from "@/components/Snippet";

// One query, clause by clause, in the order in which it runs. Each step shows the table as it is at that
// moment, worked out from the rows and the two numbers the reader sets.

const COOK: [number, string][] = [[1, "Ana"], [2, "Ben"], [3, "Cem"], [4, "Dia"]];
const MAKES: [number, string, number][] = [[1, "soup", 5], [1, "pasta", 3], [1, "curry", 4], [2, "soup", 4], [2, "curry", 2], [3, "pasta", 5]];
const STEPS = ["1 FROM, JOIN", "2 WHERE", "3 GROUP BY", "4 HAVING", "5 SELECT"];
const TINT = ["var(--mark-regression)", "var(--mark-neural)", "var(--mark-fundamentals)", "var(--mark-trees)"];

export function ClauseStepsLab() {
  const [step, setStep] = useState(0);
  const [k, setK] = useState(2);
  const [h, setH] = useState(2);
  const joined = COOK.flatMap(([c, name], i) => MAKES.filter((m) => m[0] === c).map((m) => ({ name, dish: m[1], stars: m[2], i })));
  const kept = joined.filter((r) => r.stars > k);
  const groups = COOK.map(([, name], i) => ({ name, i, rows: kept.filter((r) => r.name === name) })).filter((g) => g.rows.length);
  const passed = groups.filter((g) => g.rows.length >= h);
  const avg = (g: (typeof groups)[number]) => (Math.round((g.rows.reduce((s, r) => s + r.stars, 0) / g.rows.length) * 100) / 100).toString();
  const tint = (i: number) => `color-mix(in srgb, ${TINT[i]} 24%, var(--surface))`;
  const lost = joined.length - kept.length;
  const say = [
    `${joined.length} rows, one for each row of Makes. Dia found no partner, so Dia is gone already.`,
    `WHERE looks at single rows. ${lost === 0 ? "They all pass." : lost === 1 ? `One of them doesn't have more than ${k} stars and is dropped.` : `${lost} of them don't have more than ${k} stars and are dropped.`}`,
    `${groups.length} group${groups.length === 1 ? "" : "s"}. A cook whose rows were all dropped before has no group at all.`,
    `HAVING looks at whole groups. ${groups.length - passed.length ? `${groups.filter((g) => !passed.includes(g)).map((g) => g.name).join(", ").replace(/, (?=[^,]*$)/, " and ")} ${groups.length - passed.length === 1 ? "has" : "have"} fewer than ${h} rows left.` : "They all pass."}`,
    `One row for each group that's left: ${passed.length}.`,
  ][step];
  const slide = (label: string, v: number, set: (n: number) => void, min: number, max: number) => (
    <label style={{ display: "block", flex: "1 1 170px", fontSize: 14, color: "var(--ink)" }}><code>{label} {v}</code>
      <input type="range" min={min} max={max} step={1} value={v} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-metrics)", marginTop: 4 }} />
    </label>
  );

  return (
    <div className="not-prose">
      <Snippet>{`SELECT name, COUNT(*) AS n, AVG(stars) AS mean
FROM Cook JOIN Makes ON Makes.cook = Cook.cook
WHERE stars > ${k}
GROUP BY name
HAVING COUNT(*) >= ${h}`}</Snippet>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 24px", margin: "10px 0 14px" }}>
        {slide("WHERE stars >", k, setK, 0, 4)}
        {slide("HAVING COUNT(*) >=", h, setH, 1, 3)}
      </div>
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-metrics)" }}>
        {STEPS.map((s, i) => <button key={s} className={`pick${step === i ? " on" : ""}`} style={step === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={step === i} onClick={() => setStep(i)}>{s}</button>)}
      </div>
      <div className="rowtable" style={{ ["--ask" as string]: "var(--c-metrics)" }}>
        <table>
          <thead><tr>{(step < 4 ? ["name", "dish", "stars"] : ["name", "n", "mean"]).map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {step < 2 && joined.map((r) => { const gone = step === 1 && !kept.includes(r); return <tr key={r.name + r.dish} className={gone ? "gone" : undefined}><td>{r.name}</td><td>{r.dish}</td><td>{r.stars}</td></tr>; })}
            {(step === 2 || step === 3) && groups.flatMap((g) => g.rows.map((r) => <tr key={r.name + r.dish} className={step === 3 && !passed.includes(g) ? "gone" : undefined}>{[r.name, r.dish, r.stars].map((v, j) => <td key={j} style={{ background: step === 3 && !passed.includes(g) ? undefined : tint(g.i) }}>{v}</td>)}</tr>))}
            {step === 4 && passed.map((g) => <tr key={g.name}>{[g.name, g.rows.length, avg(g)].map((v, j) => <td key={j} style={{ background: tint(g.i) }}>{v}</td>)}</tr>)}
            {(step === 4 ? passed.length : step >= 2 ? groups.length : 1) === 0 && <tr><td colSpan={3} className="is-null">no rows</td></tr>}
          </tbody>
        </table>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12 }}>{say}</div>
    </div>
  );
}
