"use client";

import { useState } from "react";
import { Alg } from "@/components/dbDraw";

// One cook, every row of Makes, and a formula. The lab fills in the truth of each part for each row, and then
// says why "there is" or "for all" comes out as it does: a witness, a counterexample, or nothing to check.

const COOKS = ["Ana", "Ben", "Cem", "Dia"];
const MAKES: [number, string, number][] = [[1, "soup", 5], [1, "pasta", 3], [1, "curry", 4], [2, "soup", 4], [2, "curry", 2], [3, "pasta", 5]];
type Form = { q: "∃" | "∀"; op: "∧" | "⇒"; name: string };
const FORMS: Form[] = [{ q: "∃", op: "∧", name: "there is one, with ∧" }, { q: "∀", op: "⇒", name: "for all, with ⇒" }, { q: "∀", op: "∧", name: "for all, with ∧" }, { q: "∃", op: "⇒", name: "there is one, with ⇒" }];

export function QuantifierLab() {
  const [f, setF] = useState(0);
  const [who, setWho] = useState(0);
  const [k, setK] = useState(3);
  const { q, op } = FORMS[f];
  const row = (c: number, m: (typeof MAKES)[number]) => { const mine = m[0] === c + 1, good = m[2] > k; return { mine, good, all: op === "∧" ? mine && good : !mine || good }; };
  const holds = (c: number) => (q === "∃" ? MAKES.some((m) => row(c, m).all) : MAKES.every((m) => row(c, m).all));
  const hit = MAKES.findIndex((m) => row(who, m).all === (q === "∃"));
  const own = MAKES.filter((m) => m[0] === who + 1).length;
  const at = hit >= 0 ? `Row ${hit + 1} (cook ${MAKES[hit][0]}, ${MAKES[hit][1]}, ${MAKES[hit][2]} stars)` : "";
  const why = q === "∃"
    ? hit >= 0 ? `${at} makes it true. One is enough.${op === "⇒" && MAKES[hit][0] !== who + 1 ? ` But that row isn't even about ${COOKS[who]}.` : ""}` : "No row makes it true."
    : hit >= 0 ? `${at} makes it false. One is enough.${op === "∧" && MAKES[hit][0] !== who + 1 ? ` But that row isn't even about ${COOKS[who]}.` : ""}` : own ? "Every row makes it true." : `Every row makes it true, because no row is about ${COOKS[who]}. There's nothing to break the rule.`;
  const tf = (v: boolean, strong = false) => <span style={{ color: v ? "var(--good)" : "var(--bad)", fontWeight: strong ? 700 : 500 }}>{v ? "true" : "false"}</span>;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 10, ["--ask" as string]: "var(--c-metrics)" }}>
        {FORMS.map((x, i) => <button key={x.name} className={`pick${f === i ? " on" : ""}`} style={f === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={f === i} onClick={() => setF(i)}>{x.name}</button>)}
      </div>
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-metrics)" }}>
        {COOKS.map((c, i) => <button key={c} className={`pick${who === i ? " on" : ""}`} style={who === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={who === i} onClick={() => setWho(i)}>{c}</button>)}
      </div>
      <label style={{ display: "block", maxWidth: 330, fontSize: 14, color: "var(--ink)" }}>more than <b>{k}</b> stars
        <input type="range" min={1} max={5} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-metrics)", marginTop: 4 }} />
      </label>
      <Alg block>{`{ c.name | c ∈ Cook ∧ ${q}m ∈ Makes (m.cook = c.cook ${op} m.stars > ${k}) }`}</Alg>
      <div className="rowtable" style={{ ["--ask" as string]: "var(--c-metrics)" }}>
        <table>
          <thead><tr><th>m</th><th>m.cook = {who + 1}</th><th>stars &gt; {k}</th><th>with {op}</th></tr></thead>
          <tbody>
            {MAKES.map((m, i) => { const v = row(who, m); return <tr key={i} className={i === hit ? "on" : undefined}><td>{m.join(" ")}</td><td>{tf(v.mine)}</td><td>{tf(v.good)}</td><td>{tf(v.all, true)}</td></tr>; })}
          </tbody>
        </table>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12 }}>
        For {COOKS[who]} the formula is <b>{holds(who) ? "true" : "false"}</b>. {why}
        <div style={{ color: "var(--muted)" }}>The whole query gives: {COOKS.filter((_, i) => holds(i)).join(", ") || "nobody"}.</div>
      </div>
    </div>
  );
}
