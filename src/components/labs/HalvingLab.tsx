"use client";

import { useState } from "react";
import { CellRow } from "@/components/drawings";

// Binary search on a sorted row of twelve numbers, one look at a time, next to what reading from the left
// would cost. Any target can be chosen, including ones that are not there.

const A = [4, 9, 13, 18, 22, 27, 35, 41, 46, 53, 60, 68];
type Look = { lo: number; hi: number; mid: number };

function search(x: number): Look[] {
  const looks: Look[] = [];
  let lo = 0, hi = A.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    looks.push({ lo, hi, mid });
    if (A[mid] === x) break;
    if (A[mid] < x) lo = mid + 1; else hi = mid - 1;
  }
  return looks;
}

export function HalvingLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [x, setX] = useState(46);
  const [at, setAt] = useState(0);
  const looks = search(x), done = at === looks.length, there = A.includes(x);
  const now = at ? looks[at - 1] : null;
  // what is left after the looks taken so far
  const left = !now ? { lo: 0, hi: A.length - 1 } : A[now.mid] === x ? { lo: now.mid, hi: now.mid } : A[now.mid] < x ? { lo: now.mid + 1, hi: now.hi } : { lo: now.lo, hi: now.mid - 1 };
  const size = left.hi - left.lo + 1;
  const plain = there ? A.indexOf(x) + 1 : A.length;
  const seen = new Set(looks.slice(0, at).map((l) => l.mid));

  const note = !now ? `All ${A.length} places are still possible. The first look goes to the middle.`
    : A[now.mid] === x ? `${x} is here, at index ${now.mid}.`
    : `${A[now.mid]} is too ${A[now.mid] < x ? "small, so it and everything to its left" : "large, so it and everything to its right"} can go. ${size === 0 ? `Nothing is left: ${x} isn’t in the list.` : `${size} ${size === 1 ? "place is" : "places are"} left.`}`;

  return (
    <div className="not-prose">
      <label style={{ fontSize: 13.5, color: "var(--muted)", display: "block", marginBottom: 14 }}>
        looking for <b style={{ color: "var(--ink)", fontSize: 16 }}>{x}</b>{there ? "" : ", which isn’t in the list"}
        <input type="range" min={1} max={72} value={x} onChange={(e) => { setX(Number(e.target.value)); setAt(0); }} style={{ width: "100%", accentColor: accent }} />
      </label>
      <CellRow
        cells={A}
        label="Twelve numbers in order, with the part still in play"
        size={26}
        max={470}
        tone={(i) => (now && i === now.mid ? "on" : i < left.lo || i > left.hi ? "dim" : undefined)}
        marks={size > 0 && !(now && A[now.mid] === x) ? { lo: left.lo, hi: left.hi, mid: done ? undefined : (left.lo + left.hi) >> 1 } : { found: now && A[now.mid] === x ? now.mid : undefined }}
        accent={accent}
      />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0" }}>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={done} onClick={() => setAt(at + 1)}>Look at the middle</button>
        <button className="btn" disabled={at === 0} onClick={() => setAt(0)}>Restart</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.6, minHeight: 46 }}>{note}</div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 14px", fontSize: 14.5, color: "var(--ink)", marginTop: 8, fontVariantNumeric: "tabular-nums" }}>
        <span>looks so far</span><b>{at}{seen.size ? ` (at ${looks.slice(0, at).map((l) => A[l.mid]).join(", ")})` : ""}</b>
        <span>reading from the left</span><b>{done ? `${plain} looks` : "shown when you're done"}</b>
      </div>
      {done && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>looks needed to find each of the twelve numbers</div>
          <CellRow cells={A.map((v) => search(v).length)} index={false} label="Looks needed for each number" size={26} max={470} tone={(i) => (A[i] === x ? "on" : undefined)} accent={accent} />
        </div>
      )}
    </div>
  );
}
