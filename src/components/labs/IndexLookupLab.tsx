"use client";

import { useState } from "react";

// One table of 24 rows, 3 to a block, stored in the order that its index wants (or in order of arrival). The lab really builds
// the index, halves its blocks and follows the pointers. A block that has been read stays in memory until the query is done.

type Row = [number, string];
type Kind = "none" | "primary" | "clustering" | "secondary";
type Key = number | string;
type Ask = { col: 0 | 1; from: Key; to: Key };
const FIT = 3, ENTRIES = 6, WIDE = 20;
const TOWNS = ["Agra", "Goa", "Kota", "Pune"];
const ROWS: Row[] = [
  [58, "Goa"], [21, "Pune"], [83, "Agra"], [34, "Kota"], [67, "Goa"], [12, "Pune"], [76, "Pune"], [45, "Goa"], [29, "Agra"], [91, "Goa"], [17, "Kota"], [62, "Pune"],
  [39, "Agra"], [88, "Pune"], [54, "Kota"], [25, "Goa"], [71, "Pune"], [48, "Agra"], [96, "Pune"], [14, "Goa"], [80, "Agra"], [31, "Goa"], [65, "Pune"], [73, "Kota"],
];
const cut = <T,>(v: T[], n: number) => Array.from({ length: Math.ceil(v.length / n) }, (_, i) => v.slice(i * n, (i + 1) * n));
const by = (a: Key, b: Key) => (a < b ? -1 : a > b ? 1 : 0);

export function build(kind: Kind) {
  const c = kind === "primary" ? 0 : 1;
  const data = cut(kind === "primary" || kind === "clustering" ? [...ROWS].sort((x, y) => by(x[c], y[c])) : ROWS, FIT);
  const each = data.flatMap((b, i) => b.map((r) => ({ key: r[c] as Key, block: i })));
  const entries = kind === "none" ? [] : kind === "primary" ? each.filter((_, i) => i % FIT === 0)          // one for each block
    : kind === "clustering" ? each.filter((e, i) => !i || e.key !== each[i - 1].key)                          // one for each value
    : [...each].sort((x, y) => by(x.key, y.key) || x.block - y.block);                                        // one for each row
  return { data, entries, index: cut(entries, ENTRIES) };
}

/** the index blocks and data blocks that are read, in order, and the entries that were used */
export function look(kind: Kind, { col, from, to }: Ask) {
  const { data, entries, index } = build(kind), read: number[] = [], got: number[] = [], used: number[] = [];
  const see = (list: number[], b: number) => { if (!list.includes(b)) list.push(b); };
  const fits = kind !== "none" && col === (kind === "primary" ? 0 : 1), single = col === 0 && from === to;
  if (!fits) {
    for (let b = 0; b < data.length; b++) { see(got, b); if (single && data[b].some((r) => r[0] === from)) break; }
    return { fits, read, got, used };
  }
  let lo = 0, hi = index.length - 1;                      // afterwards lo is the first index block that reaches `from`
  while (lo <= hi) {
    const mid = (lo + hi) >> 1, first = index[mid][0].key, last = index[mid][index[mid].length - 1].key;
    see(read, mid);
    if (last < from) lo = mid + 1;
    else if (kind === "secondary" ? first >= from : first > from) hi = mid - 1;
    else { lo = mid; break; }
  }
  if (kind === "secondary") {
    for (let i = lo; i < index.length; i++) {
      see(read, i);
      index[i].forEach((e, j) => { if (e.key >= from && e.key <= to) { used.push(i * ENTRIES + j); see(got, e.block); } });
      if (index[i][index[i].length - 1].key > to) break;
    }
    return { fits, read, got, used };
  }
  const start = entries.filter((e) => e.key <= from).length - 1;                                              // the last entry that isn't larger
  if (start >= 0) used.push(start);
  if (start < 0 && single) return { fits, read, got, used };                                                   // smaller than every key there is
  for (let b = entries[Math.max(start, 0)].block; b < data.length; b++) {
    const last = data[b][data[b].length - 1][col];
    see(got, b);
    if (last > to || (col === 0 && last === to)) break;
  }
  return { fits, read, got, used };
}

const KINDS: [Kind, string, string][] = [["none", "no index", "in order of arrival"], ["primary", "primary, on id", "sorted by id"], ["clustering", "clustering, on town", "sorted by town"], ["secondary", "secondary, on town", "in order of arrival"]];
const ASKS = ["one id", "a range of ids", "one town", "two towns"];
const blocks = (n: number) => `${n} block${n === 1 ? "" : "s"}`;

export function IndexLookupLab() {
  const [kind, setKind] = useState<Kind>("primary");
  const [q, setQ] = useState(0);
  const [id, setId] = useState(62);
  const [t, setT] = useState(1);
  const two = Math.min(t, 2);
  const ask: Ask = [{ col: 0, from: id, to: id }, { col: 0, from: id, to: id + WIDE }, { col: 1, from: TOWNS[t], to: TOWNS[t] }, { col: 1, from: TOWNS[two], to: TOWNS[two + 1] }][q] as Ask;
  const { data, index } = build(kind), { fits, read, got, used } = look(kind, ask);
  const hit = (r: Row) => r[ask.col] >= ask.from && r[ask.col] <= ask.to, hits = data.flat().filter(hit).length, total = read.length + got.length;
  const words = q === 0 ? `id = ${id}` : q === 1 ? `id from ${id} to ${id + WIDE}` : q === 2 ? `town = ${TOWNS[t]}` : `town = ${ask.from} or ${ask.to}`;
  const text = !fits ? (kind === "none" ? "Without an index, the search goes through the table from the front." : `This index is sorted by ${kind === "primary" ? "id" : "town"}, so it can't help here.`)
    : `${blocks(read.length)} of the index, ${blocks(got.length)} of the table.`;
  const picks = (names: string[], at: number, set: (i: number) => void) => (
    <div className="picks" style={{ gap: 6, marginBottom: 10, ["--ask" as string]: "var(--c-metrics)" }}>
      {names.map((n, i) => <button key={n} className={`pick${at === i ? " on" : ""}`} style={at === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={at === i} onClick={() => set(i)}>{n}</button>)}
    </div>
  );
  const box = (label: string, nr: number, ink: string, lines: [string, boolean][]) => (
    <div key={label} role="group" aria-label={`${label}: ${lines.map((l) => l[0]).join(", ")}${nr ? `, read as number ${nr}` : ""}`} style={{ position: "relative", maxWidth: 104, border: `2px solid ${nr ? ink : "var(--border)"}`, borderRadius: 9, padding: "2px 2px 3px", background: nr ? `color-mix(in srgb, ${ink} 12%, var(--surface))` : "var(--surface)", transition: "background-color var(--t-2), border-color var(--t-2)" }}>
      <div style={{ fontSize: 12.5, color: "var(--muted)", paddingLeft: 3 }}>{label}</div>
      {lines.map(([s, on], i) => <div key={i} style={{ fontSize: 14, lineHeight: 1.45, padding: "0 2px", borderRadius: 5, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums", ...(nr && on ? { background: ink, color: "var(--surface)", fontWeight: 650 } : { color: "var(--ink)" }) }}>{s}</div>)}
      {nr > 0 && <span aria-hidden="true" style={{ position: "absolute", top: -9, right: -4, minWidth: 19, height: 19, borderRadius: 10, display: "grid", placeItems: "center", fontSize: 12.5, fontWeight: 700, background: ink, color: "var(--surface)" }}>{nr}</span>}
    </div>
  );
  const grid: React.CSSProperties = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(75px, 1fr))", gap: "11px 6px", margin: "8px 0 14px", alignItems: "start" };

  return (
    <div className="not-prose">
      {picks(KINDS.map((x) => x[1]), KINDS.findIndex((x) => x[0] === kind), (i) => setKind(KINDS[i][0]))}
      {picks(ASKS, q, setQ)}
      <label style={{ display: "block", fontSize: 14.5, color: "var(--ink)", marginBottom: 12 }}>find <b>{words}</b>
        <input type="range" min={q < 2 ? 10 : 0} max={[99, 99 - WIDE, 3, 2][q]} value={q < 2 ? id : q === 2 ? t : two} aria-label={q < 2 ? "id" : "town"} aria-valuetext={words} onChange={(e) => (q < 2 ? setId : setT)(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-metrics)", marginTop: 4 }} />
      </label>
      {index.length > 0 && <>
        <div style={{ fontSize: 14.5, color: "var(--ink)" }}><b>Index</b> <span style={{ color: "var(--muted)" }}>key → block of the table</span></div>
        <div style={grid}>{index.map((b, i) => box(`index ${i + 1}`, read.indexOf(i) + 1, "var(--c-neural)", b.map((e, j) => [`${e.key} → ${e.block + 1}`, used.includes(i * ENTRIES + j)])))}</div>
      </>}
      <div style={{ fontSize: 14.5, color: "var(--ink)" }}><b>Table</b> <span style={{ color: "var(--muted)" }}>{KINDS.find((x) => x[0] === kind)![2]}</span></div>
      <div style={grid}>{data.map((b, i) => box(`block ${i + 1}`, got.includes(i) ? read.length + got.indexOf(i) + 1 : 0, "var(--c-metrics)", b.map((r) => [`${r[0]} ${r[1]}`, hit(r)])))}</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.6, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px" }}>
        {text} {hits === 1 ? "1 row" : `${hits || "No"} rows`} found, after reading <b>{blocks(total)}</b> in all.
        <div style={{ color: "var(--muted)" }}>The whole table has {blocks(data.length)}. So that&rsquo;s {total < data.length ? "less than" : total > data.length ? "more than" : "as much as"} reading everything.</div>
      </div>
    </div>
  );
}
