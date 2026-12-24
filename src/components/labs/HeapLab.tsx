"use client";

import { useState } from "react";
import { CellRow, TreeDraw, heapTree } from "@/components/drawings";

// A min-heap as a tree and as the list it lives in, one swap at a time. Each item keeps an id, so in the
// row it glides to its new cell when it swaps.

type Item = { id: number; v: number };
type State = { items: Item[]; at: number | null; up: boolean; swaps: number; taken: number[]; next: number };
const start: State = { items: [2, 5, 3, 9, 6, 7, 4].map((v, id) => ({ id, v })), at: null, up: true, swaps: 0, taken: [], next: 7 };
const MOST = 11;

/** where the item at `at` has to go next, or null if it can stay */
function target({ items, at, up }: State): number | null {
  if (at === null) return null;
  const v = items[at].v;
  if (up) {
    const p = (at - 1) >> 1;
    return at > 0 && items[p].v > v ? p : null;
  }
  let k = 2 * at + 1;
  if (k >= items.length) return null;
  if (k + 1 < items.length && items[k + 1].v < items[k].v) k++;
  return items[k].v < v ? k : null;
}
const pathOf = (i: number) => (i + 1).toString(2).slice(1).replace(/0/g, "L").replace(/1/g, "R");

export function HeapLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [s, set] = useState(start);
  const [fresh, setFresh] = useState(1);
  const to = target(s), n = s.items.length, busy = to !== null;
  const height = n ? Math.floor(Math.log2(n)) : 0;

  const add = () => set({ ...s, items: [...s.items, { id: s.next, v: fresh }], at: n, up: true, swaps: 0, next: s.next + 1 });
  const take = () => {
    const last = s.items[n - 1], rest = s.items.slice(1, -1);
    set({ ...s, items: n > 1 ? [last, ...rest] : [], at: n > 1 ? 0 : null, up: false, swaps: 0, taken: [...s.taken, s.items[0].v] });
  };
  const swap = () => {
    if (s.at === null || to === null) return;
    const items = [...s.items];
    [items[s.at], items[to]] = [items[to], items[s.at]];
    set({ ...s, items, at: to, swaps: s.swaps + 1 });
  };
  const me = s.at === null ? null : s.items[s.at]?.v;
  const note = busy
    ? `${me} is ${s.up ? "smaller than its parent" : "larger than its smaller child"}, ${s.items[to!].v}. They have to swap.`
    : s.at === null ? "Every parent beats its children, so this is a heap." : `${me} can stay here. It’s a heap again.`;
  const tone = (i: number) => (i === s.at ? "on" : i === to ? "soft" : undefined);
  const byPath = new Map(s.items.map((_, i) => [pathOf(i), i]));

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 14px", alignItems: "flex-end" }}>
        <label style={{ fontSize: 13.5, color: "var(--muted)", flex: "1 1 150px" }}>new number: <b style={{ color: "var(--ink)" }}>{fresh}</b>
          <input type="range" min={1} max={12} value={fresh} onChange={(e) => setFresh(Number(e.target.value))} style={{ width: "100%", accentColor: accent }} />
        </label>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button className={`btn${busy ? "" : " btn-fam"}`} disabled={busy || n >= MOST} onClick={add}>Add it</button>
          <button className="btn" disabled={busy || n === 0} onClick={take}>Take the smallest</button>
          <button className={`btn${busy ? " btn-fam" : ""}`} disabled={!busy} onClick={swap}>Swap</button>
          <button className="btn" disabled={s === start} onClick={() => set(start)}>Restart</button>
        </div>
      </div>
      <div role="status" style={{ fontSize: 14.5, color: "var(--ink)", margin: "14px 0 10px", minHeight: 22 }}>{note}</div>
      {n > 0 && <TreeDraw t={heapTree(s.items.map((x) => x.v))} label="The heap as a tree" gap={28} max={Math.round((Math.max(1, n - 1) * 28 + 44) * 1.3)} tone={(_, p) => tone(byPath.get(p) ?? -1)} accent={accent} />}
      <div style={{ marginTop: 12 }}>
        <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>The same heap, as the list Python stores</div>
        <CellRow cells={s.items.map((x) => x.v)} keys={s.items.map((x) => x.id)} label="The heap as a list" size={28} max={Math.round((n * 28 + 8) * 1.3)} tone={tone} accent={accent} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 14px", fontSize: 14.5, color: "var(--ink)", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        <span>swaps for this move</span><b>{s.swaps}, and never more than {height}</b>
        <span>taken so far</span><b>{s.taken.length ? s.taken.join("  ") : "nothing yet"}</b>
      </div>
    </div>
  );
}
