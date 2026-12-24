"use client";

import { useState } from "react";

// Naive Bayes on ten messages and three words. Every factor is a count over a count, with the chosen smoothing added to both.
// The products, the winner and its share are computed from the counts below.

export const WORDS = ["free", "prize", "meeting"];
/** messages in the class, and how many of them hold each word */
export const CLASSES = [
  { name: "spam", n: 4, has: [3, 2, 0], ink: "var(--mark-neural)", text: "var(--c-neural)" },
  { name: "normal", n: 6, has: [1, 0, 3], ink: "var(--mark-regression)", text: "var(--c-regression)" },
];
const ALL = CLASSES.reduce((n, c) => n + c.n, 0);
export type Factor = [number, number];
/** the class's share, then one factor for each word: seen or not seen */
export const factors = (c: number, seen: boolean[], a: number): Factor[] => [[CLASSES[c].n, ALL], ...seen.map((s, j): Factor => [(s ? CLASSES[c].has[j] : CLASSES[c].n - CLASSES[c].has[j]) + a, CLASSES[c].n + 2 * a])];
export const score = (f: Factor[]) => f.reduce((p, [a, b]) => p * (a / b), 1);

const show = (v: number) => (v === 0 ? "0" : v < 0.001 ? v.toFixed(5) : v.toFixed(4));

export function NaiveScoreLab() {
  const [seen, setSeen] = useState([true, false, false]);
  const [a, setA] = useState(0);
  const rows = CLASSES.map((c, i) => { const f = factors(i, seen, a); return { ...c, f, s: score(f) }; });
  const sum = rows[0].s + rows[1].s, win = rows[0].s > rows[1].s ? 0 : rows[1].s > rows[0].s ? 1 : -1;
  const zeros = rows.filter((x) => x.s === 0).map((x) => x.name);
  return (
    <div className="not-prose">
      <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 6 }}>Which words does the new message contain?</div>
      <div className="picks" style={{ ["--ask" as string]: "var(--c-classification)" }}>
        {WORDS.map((w, j) => <button key={w} className={`pick${seen[j] ? " on" : ""}`} style={seen[j] ? undefined : { background: "var(--surface-2)" }} aria-pressed={seen[j]} onClick={() => setSeen(seen.map((s, i) => (i === j ? !s : s)))}>{w}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)", marginTop: 12 }}>added to every count: <b>{a}</b>
        <input type="range" min={0} max={3} step={1} value={a} onChange={(e) => setA(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-classification)", marginTop: 4 }} />
      </label>
      {rows.map((c) => (
        <div key={c.name} style={{ marginTop: 14 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 8px", color: "var(--ink)", fontSize: 15, fontVariantNumeric: "tabular-nums" }}>
            <b style={{ color: c.text, width: 62 }}>{c.name}</b>
            {c.f.map(([t, b], j) => (
              <span key={j} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                {j > 0 && "×"}
                <span title={j ? `${seen[j - 1] ? "" : "no "}${WORDS[j - 1]}` : "share of the class"} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", lineHeight: 1.25, padding: "2px 7px 3px", borderRadius: 8, background: t === 0 ? "color-mix(in srgb, var(--bad) 22%, var(--surface))" : "var(--surface-2)" }}>
                  <span style={{ fontWeight: 650 }}>{t}/{b}</span>
                  <span style={{ fontSize: 12.5, color: "var(--muted)" }}>{j ? `${seen[j - 1] ? "" : "no "}${WORDS[j - 1]}` : c.name}</span>
                </span>
              </span>
            ))}
            <span>= <b>{show(c.s)}</b></span>
          </div>
          <div style={{ height: 12, borderRadius: 6, background: "var(--surface-2)", marginTop: 6, overflow: "hidden" }}><div style={{ height: "100%", width: `${sum ? (100 * c.s) / sum : 0}%`, background: c.ink, transition: "width var(--t-2) var(--glide)" }} /></div>
        </div>
      ))}
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 14, fontVariantNumeric: "tabular-nums" }}>
        <div>{win < 0 ? <b>Both scores are 0. The model has no opinion at all.</b> : <><b style={{ color: rows[win].text }}>{rows[win].name}</b> wins, with {(100 * rows[win].s / sum).toFixed(1)}% of the total.</>}</div>
        {zeros.length > 0 && win >= 0 && <div>One count of 0 makes &ldquo;{zeros[0]}&rdquo; impossible, whatever the other words say.</div>}
      </div>
    </div>
  );
}
