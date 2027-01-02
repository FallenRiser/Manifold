"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";

// Twelve messages in three batches. A batch is a rectangle, so every message is filled up to the longest one beside it.
const LONG = [3, 14, 5, 2, 9, 4, 12, 3, 6, 2, 10, 4];
export const batches = (order: number[], size = 4) => Array.from({ length: order.length / size }, (_, b) => order.slice(b * size, (b + 1) * size)).map((v) => ({ v, wide: Math.max(...v) }));
export function EmptyPlacesLab() {
  const [k, setK] = useState(0), [read, setRead] = useState(0), B = batches(k ? [...LONG].sort((a, b) => a - b) : LONG), full = LONG.reduce((a, b) => a + b, 0), all = B.reduce((a, b) => a + b.wide * b.v.length, 0);
  return (
    <LabBox accent="var(--c-regression)">
      <div style={{ ...row, marginBottom: 14 }}>
        <Choose label="how the batches are formed" value={k} options={[[0, "as they come"], [1, "sorted by length"]] as const} onChange={setK} />
        <Choose label="where the memory is read" value={read} options={[[0, "in the last column"], [1, "at each message’s own end"]] as const} onChange={setRead} />
      </div>
      <div style={{ display: "grid", gap: 16 }}>
        {B.map((b, i) => (
          <div key={i}>
            {b.v.map((l, j) => (
              <div key={j} style={{ display: "flex", gap: 3, marginBottom: 3 }}>
                {Array.from({ length: b.wide }, (_, c) => { const here = c === (read ? l - 1 : b.wide - 1); return <span key={c} style={{ flex: "0 1 26px", height: 21, borderRadius: 5, background: c < l ? "color-mix(in srgb, var(--lab) 55%, var(--canvas))" : "var(--surface-2)", outline: here ? "2.5px solid var(--ink)" : "none", outlineOffset: -1 }} />; })}
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ ...row, marginTop: 14 }}>
        <Tile label="places worked out" value={all} note={`${full} of them hold a word`} />
        <Tile label="empty" value={pct(1 - full / all)} color={1 - full / all > 0.3 ? "var(--bad)" : "var(--good)"} />
        <Tile label="read after empty places" value={B.reduce((s, b) => s + (read ? 0 : b.v.filter((l) => l < b.wide).length), 0)} note="messages" color={read ? "var(--good)" : undefined} />
      </div>
      <div role="status" style={say}>{!k ? "One long message is enough to make the whole batch wide. Half of the work goes into nothing." : "Similar lengths side by side, and the waste is nearly gone. But the batches are no longer random: all short messages come together."}{read ? " The dark frame shows where each message really ends." : ""}</div>
    </LabBox>
  );
}
