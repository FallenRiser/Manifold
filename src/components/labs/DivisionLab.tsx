"use client";

import { useState } from "react";

// "Every" as "nobody is missing anything". Tap cells to change who makes what, tap a dish's name to require it.
// The four steps below are the four operations of the formula, worked out from the grid.

const COOKS = ["Ana", "Ben", "Cem", "Dia"], DISHES = ["soup", "pasta", "curry"];
const START = ["Ana soup", "Ana pasta", "Ana curry", "Ben soup", "Ben curry", "Cem pasta"];

export function DivisionLab() {
  const [makes, setMakes] = useState<string[]>(START);
  const [want, setWant] = useState<string[]>(["soup", "curry"]);
  const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const someone = COOKS.filter((c) => DISHES.some((d) => makes.includes(`${c} ${d}`)));
  const pairs = someone.flatMap((c) => DISHES.filter((d) => want.includes(d)).map((d) => `${c} ${d}`));
  const missing = pairs.filter((p) => !makes.includes(p));
  const out = someone.filter((c) => missing.some((p) => p.startsWith(c)));
  const result = someone.filter((c) => !out.includes(c));
  const step = (n: number, name: string, items: string[], strong = false) => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", padding: "8px 13px", borderRadius: 10, background: "var(--surface-2)", fontSize: 14.5, color: "var(--ink)", border: strong ? "2px solid var(--c-metrics)" : "2px solid transparent" }}>
      <b style={{ color: "var(--c-metrics)" }}>{n}</b><span style={{ fontWeight: 600 }}>{name}</span><span style={{ color: strong ? "var(--ink)" : "var(--muted)", fontWeight: strong ? 650 : 400 }}>{items.length ? items.join(", ") : "nothing"}</span>
    </div>
  );

  return (
    <div className="not-prose">
      <div style={{ display: "grid", gridTemplateColumns: "56px repeat(3, minmax(0, 1fr))", gap: 7, maxWidth: 460, margin: "0 auto" }}>
        <span />
        {DISHES.map((d) => (
          <button key={d} aria-pressed={want.includes(d)} onClick={() => setWant(flip(want, d))} style={{ padding: "8px 2px", borderRadius: 10, border: "2px solid var(--c-metrics)", cursor: "pointer", fontSize: 14.5, fontWeight: 650, color: want.includes(d) ? "var(--surface)" : "var(--ink)", background: want.includes(d) ? "var(--c-metrics)" : "var(--surface)" }}>
            {d}<span style={{ display: "block", fontSize: 12, fontWeight: 500 }}>{want.includes(d) ? "required" : "not required"}</span>
          </button>
        ))}
        {COOKS.map((c) => [
          <span key={c} style={{ alignSelf: "center", fontSize: 15, fontWeight: 650, color: result.includes(c) ? "var(--good)" : "var(--ink)" }}>{c}</span>,
          ...DISHES.map((d) => {
            const has = makes.includes(`${c} ${d}`), need = want.includes(d);
            return (
              <button key={c + d} aria-pressed={has} aria-label={`${c} makes ${d}`} onClick={() => setMakes(flip(makes, `${c} ${d}`))}
                style={{ height: 40, borderRadius: 10, cursor: "pointer", fontSize: 14, fontWeight: 600, border: `2px solid ${need && !has ? "var(--bad)" : "transparent"}`, color: has ? "var(--ink)" : need ? "var(--bad)" : "var(--muted)", background: has ? (need ? "color-mix(in srgb, var(--good) 30%, var(--surface))" : "var(--surface-2)") : "transparent" }}>
                {has ? "makes it" : need ? "missing" : "no"}
              </button>
            );
          }),
        ])}
      </div>
      <div role="status" style={{ display: "grid", gap: 6, marginTop: 16 }}>
        {step(1, "Pairs that must be there:", pairs)}
        {step(2, "Take away those that are:", missing)}
        {step(3, "Whoever is still named fails:", out)}
        {step(4, "Everyone else:", result, true)}
      </div>
      <div style={{ marginTop: 12 }}><button className="btn" onClick={() => { setMakes(START); setWant(["soup", "curry"]); }}>Start over</button></div>
    </div>
  );
}
