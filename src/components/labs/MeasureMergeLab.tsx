"use client";

import { useState } from "react";
import { CellRow } from "@/components/drawings";

// Two shops report a measure of their own baskets. Can head office build the measure for all baskets from the two reports?
// One basket can be changed. Whether the reports are enough is decided by trying every place of the slider: if two of them
// give the same reports and different truths, no rule can exist.

const FIRST = [10, 20, 30], REST = [40, 50, 60, 70], SPOTS = [5, 10, 15, 20, 25, 30, 35, 40, 45];
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
export const median = (v: number[]) => { const s = [...v].sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const show = (v: number) => (Math.round(v * 100) / 100).toString();

type Measure = { name: string; truth: (xs: number[]) => number; report: (xs: number[]) => number[]; says: string[]; build: (a: number[], b: number[]) => number; how: string };
export const MEASURES: Measure[] = [
  { name: "sum", truth: add, report: (x) => [add(x)], says: ["sum"], build: ([a], [b]) => a + b, how: "add them" },
  { name: "largest", truth: (x) => Math.max(...x), report: (x) => [Math.max(...x)], says: ["largest"], build: ([a], [b]) => Math.max(a, b), how: "take the larger one" },
  { name: "average", truth: (x) => add(x) / x.length, report: (x) => [add(x) / x.length], says: ["average"], build: ([a], [b]) => (a + b) / 2, how: "take the average of the two" },
  { name: "average, reported as sum and count", truth: (x) => add(x) / x.length, report: (x) => [add(x), x.length], says: ["sum", "count"], build: ([a, m], [b, n]) => (a + b) / (m + n), how: "add the sums, add the counts, divide" },
  { name: "median", truth: median, report: (x) => [median(x)], says: ["median"], build: ([a], [b]) => (a + b) / 2, how: "take the middle of the two" },
];

export function MeasureMergeLab() {
  const [m, setM] = useState(2);
  const [x, setX] = useState(15);
  const me = MEASURES[m], second = [x, ...REST], one = me.report(FIRST), two = me.report(second), built = me.build(one, two), truth = me.truth([...FIRST, ...second]);
  const ok = Math.abs(built - truth) < 1e-9;
  const twin = SPOTS.find((s) => s !== x && me.report([s, ...REST]).every((v, i) => v === two[i]) && me.truth([...FIRST, s, ...REST]) !== truth);
  const said = (v: number[]) => v.map((n, i) => `${me.says[i]} ${show(n)}`).join(", ");
  const line: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "2px 14px", marginTop: 8 };
  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: "var(--c-metrics)" }}>
        {MEASURES.map((w, i) => <button key={w.name} className={`pick${m === i ? " on" : ""}`} style={m === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={m === i} onClick={() => setM(i)}>{w.name}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>one basket in shop 2: <b>{x}</b> euros
        <input type="range" min={5} max={45} step={5} value={x} onChange={(e) => setX(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-metrics)", marginTop: 4 }} />
      </label>
      {([["Shop 1", FIRST, one], ["Shop 2", second, two]] as const).map(([name, rows, rep], s) => (
        <div key={name} style={line}>
          <b style={{ fontSize: 14.5, color: "var(--ink)", width: 52 }}>{name}</b>
          <div style={{ flex: "0 1 200px", width: rows.length * 40 }}><CellRow cells={[...rows]} label={`${name}: baskets of ${rows.join(", ")} euros`} index={false} tone={(i) => (s === 1 && i === 0 ? "warm" : "soft")} accent="var(--c-metrics)" max={rows.length * 40} /></div>
          <span style={{ fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>reports: <b>{said(rep)}</b></span>
        </div>
      ))}
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 14, fontVariantNumeric: "tabular-nums" }}>
        <div>From the reports ({me.how}): <b>{show(built)}</b>. From all baskets: <b>{show(truth)}</b>. <b style={{ color: ok ? "var(--good)" : "var(--bad)" }}>{ok ? "✓ the same" : "✗ not the same"}</b></div>
        {twin !== undefined && <div>With {twin} instead of {x}, the two reports are exactly the same, but the true value is {show(me.truth([...FIRST, twin, ...REST]))}. So no rule can get it from these reports.</div>}
      </div>
    </div>
  );
}
