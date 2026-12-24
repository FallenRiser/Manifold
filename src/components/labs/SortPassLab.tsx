"use client";

import { useState } from "react";
import { CellRow, type Tone } from "@/components/drawings";

// Selection, bubble and insertion sort on one list, a pass at a time. The counts come from running the
// sorts, not from a formula. A swap of an item with itself isn't made, so it isn't counted.

const LISTS = [
  { name: "shuffled", v: [5, 2, 8, 1, 7, 3, 6, 4] },
  { name: "sorted", v: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "reversed", v: [8, 7, 6, 5, 4, 3, 2, 1] },
  { name: "one out of place", v: [2, 3, 4, 5, 6, 7, 8, 1] },
];
const SORTS = ["selection", "bubble", "insertion"] as const;
type Sort = (typeof SORTS)[number];
type Pass = { v: number[]; looks: number; swaps: number; quiet: boolean };

function run(kind: Sort, list: number[]): Pass[] {
  const v = [...list], n = v.length, out: Pass[] = [{ v: [...v], looks: 0, swaps: 0, quiet: false }];
  let looks = 0, swaps = 0;
  const swap = (a: number, b: number) => { [v[a], v[b]] = [v[b], v[a]]; swaps++; };
  for (let k = 0; k < n - 1; k++) {
    const before = swaps;
    if (kind === "selection") {
      let m = k;
      for (let i = k + 1; i < n; i++) { looks++; if (v[i] < v[m]) m = i; }
      if (m !== k) swap(k, m);
    } else if (kind === "bubble") {
      for (let i = 0; i < n - 1 - k; i++) { looks++; if (v[i] > v[i + 1]) swap(i, i + 1); }
    } else {
      for (let j = k; j >= 0; j--) { looks++; if (v[j] <= v[j + 1]) break; swap(j, j + 1); }
    }
    const quiet = kind === "bubble" && swaps === before;
    out.push({ v: [...v], looks, swaps, quiet });
    if (quiet) break;
  }
  return out;
}
const wrongPairs = (v: number[]) => v.reduce((s, a, i) => s + v.slice(i + 1).filter((b) => b < a).length, 0);

export function SortPassLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [kind, setKind] = useState<Sort>("selection");
  const [list, setList] = useState(0);
  const [k, setK] = useState(1);
  const all = run(kind, LISTS[list].v), at = Math.min(k, all.length - 1), s = all[at], n = s.v.length;
  const over = at === all.length - 1;

  const toneAt = (p: number, i: number): Tone => {
    if (p === all.length - 1) return "on";
    if (kind === "selection") return i < p ? "on" : undefined;
    if (kind === "bubble") return i >= n - p ? "on" : undefined;
    return p > 0 && i <= p ? "soft" : undefined;
  };
  const say = over
    ? s.quiet ? `Pass ${at} swapped nothing, so the list is sorted and bubble sort stops.` : "Sorted."
    : at === 0 ? "Nothing has happened yet."
    : kind === "selection" ? `The first ${at === 1 ? "place is" : `${at} places are`} final.`
    : kind === "bubble" ? `The last ${at === 1 ? "place is" : `${at} places are`} final.`
    : `The first ${at + 1} items are in order among themselves. None of them has to be in its final place.`;
  const choose = (a: Sort, b: number) => { setKind(a); setList(b); };

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 9, ["--ask" as string]: accent }}>
        {SORTS.map((x) => <button key={x} className={`pick${x === kind ? " on" : ""}`} style={x === kind ? undefined : { background: "var(--surface-2)" }} aria-pressed={x === kind} onClick={() => choose(x, list)}>{x}</button>)}
      </div>
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: accent }}>
        {LISTS.map((x, i) => <button key={x.name} className={`pick${i === list ? " on" : ""}`} style={i === list ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === list} onClick={() => choose(kind, i)}>{x.name}</button>)}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "20px 34px" }}>
      <div style={{ flex: "1.5 1 290px", minWidth: 0 }}>
      <CellRow cells={s.v} keys={s.v} tone={(i) => toneAt(at, i)} accent={accent} size={44} max={400} label={`The list after ${at} passes: ${s.v.join(", ")}`} />

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, margin: "14px 0 10px" }}>
        <button className="btn" disabled={at === 0} onClick={() => setK(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={over} onClick={() => setK(at + 1)}>Next pass</button>
        <button className="btn" disabled={at === 0} onClick={() => setK(0)}>Restart</button>
        <span style={{ fontSize: 13, color: "var(--muted)" }}>after pass {at}</span>
      </div>
      <div role="status" style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.55, minHeight: 45 }}>{say}</div>

      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 16px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums", marginTop: 6 }}>
        <span>comparisons so far</span><b>{s.looks}</b>
        <span>swaps so far</span><b>{s.swaps}</b>
        <span>pairs still the wrong way round</span><b>{wrongPairs(s.v)}</b>
      </div>
      </div>

      <div style={{ flex: "1 1 200px", minWidth: 0 }}>
        <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 5 }}>every pass so far, as you&rsquo;d write it down</div>
        <div style={{ minHeight: 8 * 26 }}>
          {all.slice(0, at + 1).map((p, k) => (
            <div key={k} style={{ display: "flex", alignItems: "center", height: 26, font: "600 15px ui-monospace, monospace" }}>
              <span style={{ width: 52, font: "13px var(--font-display)", color: "var(--muted)" }}>{k === 0 ? "start" : `pass ${k}`}</span>
              {p.v.map((x, i) => {
                const c = toneAt(k, i);
                return <span key={i} style={{ width: 21, height: 23, lineHeight: "23px", textAlign: "center", borderRadius: 5, color: c === "on" ? "var(--surface)" : "var(--ink)", background: c === "on" ? accent : c === "soft" ? `color-mix(in srgb, ${accent} 24%, transparent)` : "transparent" }}>{x}</span>;
              })}
            </div>
          ))}
        </div>
      </div>
      </div>
    </div>
  );
}
