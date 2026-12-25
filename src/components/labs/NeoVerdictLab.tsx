"use client";

import { useState } from "react";
import A from "@/data/neo/audit.json";
import G from "@/data/neo/gate.json";
import { num, pct } from "@/components/capstone/neo";

// The three hypotheses of act 1 with the number that tests each. The reader stamps them before we do.

const g = G.find((r) => r[0] === 22)!;
const STAMP = [["ok", "It stands"], ["edit", "Rewrite it"], ["no", "It's wrong"]] as const;
type S = (typeof STAMP)[number][0];
const H: { id: string; claim: string; facts: string[]; best: S; why: Record<S, React.ReactNode> }[] = [
  { id: "H1", claim: "Size decides whether an asteroid is hazardous.", facts: ["No hazardous asteroid is dimmer than H = 22.4", `${pct(g[2])} of flybys by big ones (H of 22 or less) are hazardous`, "0.15% of flybys by small ones are"], best: "edit",
    why: { ok: "Not quite. If size decided it, nearly all of the big ones would be hazardous. Fewer than one in three are.", edit: <>Yes. Size is a <b>gate</b>, not an answer. Small rocks can be waved through, and the real question starts at the big ones.</>, no: "Too harsh. The small ones really are harmless almost every time, and that settles two thirds of the file." } },
  { id: "H2", claim: "Among the big ones, speed and distance both tell the two apart.", facts: [`Distance alone scores ${g[4]}`, `Speed alone scores ${g[3]}`, "A coin flip scores 0.5"], best: "edit",
    why: { ok: "Half of it does. Look at how near speed is to a coin flip.", edit: <>Yes. <b>Distance</b> does the separating, weakly. Speed adds very little on its own.</>, no: "Distance does help, though weakly. Only the half about speed fails." } },
  { id: "H3", claim: "A random split will leak asteroids into the test set and inflate the score.", facts: [`${num(A.shared)} of ${num(A.rows)} rows belong to an asteroid with more than one`, "Inflation of the score: not measured yet"], best: "edit",
    why: { ok: "The rows do repeat, so a leak is possible. But nothing here shows that it changes a score.", edit: <>Yes. &ldquo;Rows repeat, so a split <b>can</b> leak&rdquo; is shown. &ldquo;It inflates the score&rdquo; needs an experiment, and the next act runs it.</>, no: "Nothing here speaks against it. It just isn't finished." } },
];

export function NeoVerdictLab() {
  const [v, setV] = useState<Record<string, S>>({});
  return (
    <div className="not-prose">
      <div style={{ display: "grid", gap: 12 }}>
        {H.map((h) => {
          const mine = v[h.id];
          return (
            <div key={h.id} style={{ background: "var(--surface-2)", borderRadius: 14, padding: "13px 15px" }}>
              <div style={{ fontSize: 15.5, color: "var(--ink)", lineHeight: 1.5 }}><b style={{ color: "var(--c-space)" }}>{h.id}</b> {h.claim}</div>
              <ul style={{ margin: "8px 0 11px", padding: 0, listStyle: "none", fontSize: 14, lineHeight: 1.7, color: "var(--muted)" }}>{h.facts.map((f) => <li key={f} style={{ paddingLeft: 16, position: "relative" }}><span aria-hidden="true" style={{ position: "absolute", left: 2 }}>·</span>{f}</li>)}</ul>
              <div className="picks" role="group" aria-label={`Your verdict on ${h.id}`} style={{ ["--ask" as string]: "var(--mark-space)" }}>
                {STAMP.map(([k, t]) => <button key={k} className={`pick${mine === k ? " on" : ""}`} aria-pressed={mine === k} onClick={() => setV((x) => ({ ...x, [h.id]: k }))}>{t}</button>)}
              </div>
              {mine && <div role="status" style={{ marginTop: 10, fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)" }}>{mine === h.best ? "✓ " : ""}{h.why[mine]}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
