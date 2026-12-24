"use client";

import { useState } from "react";
import { Snippet } from "@/components/Snippet";

// Walk through the rows of the outer query. For each one the lab writes the inner query with that row's values
// filled in, shows what it gives, and says whether the outer row is kept.

const COOK: [number, string][] = [[1, "Ana"], [2, "Ben"], [3, "Cem"], [4, "Dia"]];
const DISH: [string, string, number][] = [["s", "soup", 4], ["p", "pasta", 9], ["c", "curry", 7], ["t", "tart", 6]];
const MAKES: [number, string, number][] = [[1, "s", 5], [1, "p", 3], [1, "c", 4], [2, "s", 4], [2, "c", 2], [3, "p", 5]];
type Row = { label: string; inner: string; gives: string; test: string; keep: boolean };
type Case = { name: string; sql: string; rows: Row[]; note: string };
const list = (v: (string | number)[]) => (v.length ? v.join(", ") : "nothing");
const avg = DISH.reduce((s, d) => s + d[2], 0) / DISH.length;

const CASES: Case[] = [
  {
    name: "above the average", note: "The inner query doesn't mention the outer row. It has one answer for all rows, so it needs to run only once.",
    sql: `SELECT title FROM Dish
WHERE price > (SELECT AVG(price) FROM Dish)`,
    rows: DISH.map(([, t, p]) => ({ label: `${t}, ${p}`, inner: "SELECT AVG(price) FROM Dish", gives: String(avg), test: `${p} > ${avg}`, keep: p > avg })),
  },
  {
    name: "the best of each cook", note: "The inner query mentions a.cook, so its answer changes with the outer row. That's a correlated query.",
    sql: `SELECT a.cook, a.dish FROM Makes a
WHERE a.stars = (SELECT MAX(b.stars) FROM Makes b
                 WHERE b.cook = a.cook)`,
    rows: MAKES.map(([c, d, s]) => { const top = Math.max(...MAKES.filter((m) => m[0] === c).map((m) => m[2])); return { label: `cook ${c}, dish ${d}, ${s} stars`, inner: `SELECT MAX(b.stars) FROM Makes b\nWHERE b.cook = ${c}`, gives: String(top), test: `${s} = ${top}`, keep: s === top }; }),
  },
  {
    name: "exists", note: "EXISTS only asks whether there's at least one row. What's in it doesn't matter.",
    sql: `SELECT c.name FROM Cook c
WHERE EXISTS (SELECT * FROM Makes m
              WHERE m.cook = c.cook AND m.stars = 5)`,
    rows: COOK.map(([c, n]) => { const hit = MAKES.filter((m) => m[0] === c && m[2] === 5).map((m) => `dish ${m[1]}`); return { label: n, inner: `SELECT * FROM Makes m\nWHERE m.cook = ${c} AND m.stars = 5`, gives: list(hit), test: hit.length ? "a row exists" : "no row exists", keep: hit.length > 0 }; }),
  },
  {
    name: "every dish but the tart", note: "The inner query lists what this cook is missing. NOT EXISTS keeps the cook only if that list is empty.",
    sql: `SELECT c.name FROM Cook c
WHERE NOT EXISTS (
  SELECT d.title FROM Dish d
  WHERE d.title <> 'tart' AND NOT EXISTS (
    SELECT * FROM Makes m
    WHERE m.cook = c.cook AND m.dish = d.dish))`,
    rows: COOK.map(([c, n]) => { const miss = DISH.filter((d) => d[1] !== "tart" && !MAKES.some((m) => m[0] === c && m[1] === d[0])).map((d) => d[1]); return { label: n, inner: `SELECT d.title FROM Dish d\nWHERE d.title <> 'tart' AND NOT EXISTS (\n  SELECT * FROM Makes m\n  WHERE m.cook = ${c} AND m.dish = d.dish)`, gives: list(miss), test: miss.length ? "something is missing" : "nothing is missing", keep: !miss.length }; }),
  },
];

export function InnerQueryLab() {
  const [k, setK] = useState(1);
  const [at, setAt] = useState(0);
  const c = CASES[k], r = c.rows[at];
  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-metrics)" }}>
        {CASES.map((x, i) => <button key={x.name} className={`pick${k === i ? " on" : ""}`} style={k === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={k === i} onClick={() => { setK(i); setAt(0); }}>{x.name}</button>)}
      </div>
      <Snippet>{c.sql}</Snippet>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: "12px 0" }} role="group" aria-label="rows of the outer query">
        {c.rows.map((x, i) => (
          <button key={x.label} aria-pressed={at === i} onClick={() => setAt(i)} style={{ cursor: "pointer", fontSize: 14, fontWeight: 550, padding: "6px 11px", borderRadius: 10, color: "var(--ink)", border: `2px solid ${at === i ? "var(--c-metrics)" : "transparent"}`, background: i <= at ? (x.keep ? "color-mix(in srgb, var(--good) 28%, var(--surface))" : "color-mix(in srgb, var(--bad) 20%, var(--surface))") : "var(--surface-2)" }}>{x.label}</button>
        ))}
      </div>
      <div role="status" style={{ display: "grid", gap: 8, background: "var(--surface-2)", borderRadius: 11, padding: "12px 14px", fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)" }}>
        <div>Outer row: <b>{r.label}</b>. The inner query becomes</div>
        <pre style={{ margin: 0, whiteSpace: "pre-wrap", font: "13.5px/1.6 ui-monospace, monospace", color: "var(--muted)" }}>{r.inner}</pre>
        <div>and gives <b>{r.gives}</b>. So {r.test}, and the row is <b style={{ color: r.keep ? "var(--good)" : "var(--bad)" }}>{r.keep ? "kept" : "dropped"}</b>.</div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, alignItems: "center", marginTop: 13 }}>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={at === c.rows.length - 1} onClick={() => setAt(at + 1)}>Next row</button>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>{at === c.rows.length - 1 ? `Result: ${c.rows.filter((x) => x.keep).map((x) => x.label).join("; ") || "nothing"}.` : `Row ${at + 1} of ${c.rows.length}.`}</span>
      </div>
      <p style={{ fontSize: 14, color: "var(--muted)", margin: "10px 0 0" }}>{c.note}</p>
    </div>
  );
}
