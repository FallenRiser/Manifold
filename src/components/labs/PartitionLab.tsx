"use client";

import { useState } from "react";
import { CellRow, TreeDraw, type Tone, type Tree } from "@/components/drawings";

// One partition, a comparison at a time, and the tree of pivots the whole sort goes through. The marker
// "edge" is where the small part ends; everything left of it is smaller than the pivot.

const LISTS = [
  { name: "shuffled", v: [5, 2, 8, 1, 7, 3, 6, 4] },
  { name: "sorted", v: [1, 2, 3, 4, 5, 6, 7, 8] },
  { name: "reversed", v: [8, 7, 6, 5, 4, 3, 2, 1] },
];
const RULES = ["last item", "middle item"] as const;
type Frame = { v: number[]; edge: number; look?: number; note: string; home?: number };

/** every state of one pass over v[lo..hi], with the pivot chosen by the rule */
function partition(v: number[], lo: number, hi: number, rule: number): Frame[] {
  const out: Frame[] = [];
  const swap = (a: number, b: number) => { [v[a], v[b]] = [v[b], v[a]]; };
  const m = rule === 0 ? hi : (lo + hi) >> 1, p = v[m];
  if (m !== hi) swap(m, hi);
  let edge = lo;
  out.push({ v: [...v], edge, note: m === hi ? `The pivot is ${p}, the last item.` : `The pivot is ${p}, from the middle. It changes places with the last item first.` });
  for (let j = lo; j < hi; j++) {
    if (v[j] < p) {
      const x = v[j], y = v[edge];
      if (j !== edge) swap(j, edge);
      edge++;
      out.push({ v: [...v], edge, look: j, note: j === edge - 1 ? `${x} is smaller than ${p}. It's already at the edge, so the edge moves past it.` : `${x} is smaller than ${p}. It changes places with ${y}, and the edge moves on.` });
    } else out.push({ v: [...v], edge, look: j, note: `${v[j]} isn't smaller than ${p}. Leave it.` });
  }
  const y = v[edge];
  if (edge !== hi) swap(edge, hi);
  out.push({ v: [...v], edge, home: edge, note: edge === hi ? `Nothing was bigger, so ${p} is home where it stands.` : `${p} changes places with ${y}, the first item that isn't smaller. It's home for good.` });
  return out;
}

function sortTree(v: number[], lo: number, hi: number, rule: number): { t?: Tree; looks: number; deep: number } {
  if (lo > hi) return { looks: 0, deep: 0 };
  if (lo === hi) return { t: { v: String(v[lo]) }, looks: 0, deep: 1 };
  const m = partition(v, lo, hi, rule).at(-1)!.home!, p = v[m];
  const a = sortTree(v, lo, m - 1, rule), b = sortTree(v, m + 1, hi, rule);
  return { t: { v: String(p), l: a.t, r: b.t }, looks: hi - lo + a.looks + b.looks, deep: 1 + Math.max(a.deep, b.deep) };
}

export function PartitionLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [list, setList] = useState(0);
  const [rule, setRule] = useState(0);
  const [k, setK] = useState(4);
  const start = LISTS[list].v, n = start.length;
  const frames = partition([...start], 0, n - 1, rule), f = frames[k], last = frames.length - 1;
  const all = sortTree([...start], 0, n - 1, rule);
  const reset = (a: number, b: number) => { setList(a); setRule(b); setK(0); };
  const tone = (i: number): Tone => (f.home !== undefined ? (i === f.home ? "warm" : i < f.home ? "soft" : undefined) : i === n - 1 ? "warm" : i < f.edge ? "soft" : undefined);

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 9, ["--ask" as string]: accent }}>
        {LISTS.map((x, i) => <button key={x.name} className={`pick${i === list ? " on" : ""}`} style={i === list ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === list} onClick={() => reset(i, rule)}>{x.name}</button>)}
      </div>
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: accent, alignItems: "center" }}>
        <span style={{ fontSize: 13.5, color: "var(--muted)" }}>pivot</span>
        {RULES.map((x, i) => <button key={x} className={`pick${i === rule ? " on" : ""}`} style={i === rule ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === rule} onClick={() => reset(list, i)}>{x}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "flex-start" }}>
        <div style={{ flex: "1.2 1 290px", minWidth: 0 }}>
          <CellRow cells={f.v} keys={f.v} tone={tone} index={false} marks={f.home === undefined ? { edge: f.edge, look: f.look } : {}} accent={accent} size={44} max={400} label={`The list now: ${f.v.join(", ")}`} />
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, margin: "10px 0" }}>
            <button className="btn" disabled={k === 0} onClick={() => setK(k - 1)}>Back</button>
            <button className="btn btn-fam" disabled={k === last} onClick={() => setK(k + 1)}>Step</button>
            <button className="btn" onClick={() => setK(k === last ? 0 : last)}>{k === last ? "Restart" : "Finish the pass"}</button>
          </div>
          <div role="status" style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.55, minHeight: 68 }}>{f.note}</div>
        </div>
        <div style={{ flex: "1 1 240px", minWidth: 0 }}>
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 8, lineHeight: 1.5 }}>The whole sort, pivot by pivot. Under each one are the pivots of its two parts.</div>
          <TreeDraw t={all.t} accent={accent} gap={34} max={270} label="The pivots in the order the calls use them" tone={(_, path) => (path === "" ? "warm" : undefined)} />
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 16px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums", marginTop: 8 }}>
            <span>comparisons in all</span><b>{all.looks}</b>
            <span>levels</span><b>{all.deep}</b>
          </div>
        </div>
      </div>
    </div>
  );
}
