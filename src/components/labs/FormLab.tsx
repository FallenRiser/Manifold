"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";

// A form that only allows what fits. The model gives odds for every sign, and whatever would break the form gets the chance 0.
// The odds here are made up; what matters is what the mask does to them.

type Step = { odds: [string, number][]; ok: (t: string) => boolean; why: string };
const digit = (t: string) => /^\d+$/.test(t);
export const STEPS: Step[] = [
  { odds: [["Sure", 0.55], ["```", 0.2], ["{", 0.17], ["The", 0.08]], ok: (t) => t === "{", why: "A JSON object begins with a curly bracket. Nothing else." },
  { odds: [["\"name\"", 0.5], ["\"age\"", 0.24], ["name", 0.2], ["}", 0.06]], ok: (t) => t === "\"age\"", why: "This form wants the key age, in quotation marks." },
  { odds: [[":", 0.88], [" =", 0.08], [",", 0.04]], ok: (t) => t === ":", why: "After a key comes a colon." },
  { odds: [["\"41\"", 0.36], ["41", 0.34], ["forty-one", 0.2], ["14", 0.1]], ok: digit, why: "The age has to be a whole number: digits, without quotation marks." },
  { odds: [["}", 0.61], [" years", 0.29], [",", 0.1]], ok: (t) => t === "}", why: "There’s only one key in this form, so now it must end." },
];
export const masked = (s: Step) => { const sum = s.odds.filter(([t]) => s.ok(t)).reduce((a, q) => a + q[1], 0); return s.odds.map(([t, v]) => [t, s.ok(t) ? v / sum : 0] as const); };
const first = (o: readonly (readonly [string, number])[]) => o.reduce((a, b) => (b[1] > a[1] ? b : a))[0];

export function FormLab() {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(true);
  const s = STEPS[n], show = on ? masked(s) : s.odds, text = (m: boolean) => STEPS.slice(0, n).map((q) => first(m ? masked(q) : q.odds)).join(" "), pick = first(show);
  return (
    <LabBox>
      <div style={{ fontSize: 14.5, color: "var(--muted)" }}>&ldquo;Maria turned 41 last week.&rdquo; Wanted: her age as JSON.</div>
      <div style={{ font: "17px/1.7 var(--font-mono), monospace", background: "var(--canvas)", border: "1px solid var(--border)", borderRadius: 12, padding: "11px 15px", margin: "10px 0 14px", minHeight: 52, overflowWrap: "anywhere" }}>{text(on)}<span style={{ borderLeft: "2.5px solid var(--lab)", marginLeft: 5 }} /></div>
      <div className="picks" style={{ marginBottom: 12 }}><button className={`pick${on ? " on" : ""}`} aria-pressed={on} onClick={() => setOn(!on)} style={{ ["--ask" as string]: "var(--lab)", ...(on ? {} : { background: "var(--surface-2)" }) }}>{on ? "the form is enforced" : "the form is not enforced"}</button></div>
      <div style={{ display: "grid", gap: 7 }}>
        {s.odds.map(([t, v], i) => { const q = show[i][1], bad = on && !s.ok(t); return (
          <div key={t} style={{ display: "grid", gridTemplateColumns: "6em 1fr 3.4em", gap: 10, alignItems: "center", fontSize: 14 }}>
            <span style={{ textAlign: "right", fontFamily: "var(--font-mono), monospace", textDecoration: bad ? "line-through" : undefined, color: bad ? "var(--muted)" : "var(--ink)" }}>{t}</span>
            <span style={{ position: "relative", height: 22, borderRadius: 7, background: "var(--surface-2)", overflow: "hidden" }}><span style={{ position: "absolute", inset: 0, width: pct(v), background: "var(--muted)", opacity: 0.28 }} /><span style={{ position: "absolute", inset: 0, width: pct(q), background: t === pick ? "var(--lab)" : "color-mix(in srgb, var(--lab) 45%, transparent)", borderRadius: 7, transition: "width var(--t-3) var(--glide)" }} /></span>
            <b style={{ fontVariantNumeric: "tabular-nums" }}>{pct(q)}</b>
          </div>); })}
      </div>
      <div style={{ ...row, marginTop: 13 }}><Tile label="it writes" value={<span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 20 }}>{pick}</span>} color={on || s.ok(pick) ? "var(--good)" : "var(--bad)"} /><Tile label="does that fit the form?" value={s.ok(pick) ? "yes" : "no"} /></div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}><button className="pick" disabled={n === 0} onClick={() => setN(n - 1)} style={{ background: "var(--surface-2)" }}>back</button><button className="pick" onClick={() => setN((n + 1) % STEPS.length)} style={{ background: "var(--surface-2)" }}>{n === STEPS.length - 1 ? "from the start" : "next sign"}</button></div>
      <div role="status" style={say}>{s.why}{!on && !s.ok(pick) ? " Without the mask, it says something else, however nicely you asked." : ""}</div>
    </LabBox>
  );
}
