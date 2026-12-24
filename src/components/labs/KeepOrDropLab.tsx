"use client";

import { useState } from "react";

// Seven vectors in space. Add them one at a time: each is either a new direction, or already reachable from
// those that were kept, and then the lab shows how. Exact arithmetic on small integers.

type V = [number, number, number];
const POOL: { n: string; v: V }[] = [
  { n: "a", v: [1, 0, 1] }, { n: "b", v: [0, 1, 1] }, { n: "c", v: [1, 1, 2] }, { n: "d", v: [2, -2, 0] }, { n: "e", v: [1, 0, 0] }, { n: "f", v: [0, 0, 0] }, { n: "g", v: [2, 3, 4] },
];
const det = (a: V, b: V, c: V) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** the numbers that build v from the kept vectors, or null if they can't */
function build(kept: V[], v: V): number[] | null {
  if (v.every((x) => x === 0)) return kept.map(() => 0);
  if (kept.length === 0) return null;
  if (kept.length === 1) return cross(kept[0], v).some((x) => x) ? null : [dot(v, kept[0]) / dot(kept[0], kept[0])];
  if (kept.length === 2) {
    const n = cross(kept[0], kept[1]), d = dot(n, n);
    return dot(n, v) !== 0 ? null : [dot(cross(v, kept[1]), n) / d, dot(cross(kept[0], v), n) / d];
  }
  const d = det(kept[0], kept[1], kept[2]);
  return [det(v, kept[1], kept[2]) / d, det(kept[0], v, kept[2]) / d, det(kept[0], kept[1], v) / d];
}
/** whole numbers and simple fractions, as 3/8 */
function num(x: number) {
  for (let d = 1; d <= 12; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return `${n < 0 ? "−" : ""}${Math.abs(n)}${d > 1 ? `/${d}` : ""}`; }
  return x.toFixed(2).replace("-", "−");
}
function words(names: string[], c: number[]) {
  const t = c.map((x, i) => [x, names[i]] as const).filter(([x]) => Math.abs(x) > 1e-9);
  return t.length ? t.map(([x, n], i) => `${i ? (x < 0 ? " − " : " + ") : x < 0 ? "−" : ""}${Math.abs(x) === 1 ? "" : `${num(Math.abs(x))}·`}${n}`).join("") : "0 times anything";
}
const REACH = ["only the origin", "a line", "a plane", "all of space"];

export function KeepOrDropLab() {
  const [order, setOrder] = useState<number[]>([]);
  const kept: number[] = [];
  const log = order.map((i) => {
    const c = build(kept.map((k) => POOL[k].v), POOL[i].v);
    if (c === null) { kept.push(i); return { i, text: `is new. The span grows to ${REACH[kept.length]}.`, keep: true }; }
    return { i, text: `= ${words(kept.map((k) => POOL[k].n), c)}, so it adds nothing.`, keep: false };
  });

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
        {POOL.map((p, i) => <button key={p.n} className="btn" disabled={order.includes(i)} onClick={() => setOrder([...order, i])}>{p.n} = ({p.v.map(num).join(", ")})</button>)}
        <button className="btn btn-fam" onClick={() => setOrder([])}>Start over</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, margin: "18px 0 6px" }} aria-hidden="true">
        {[0, 1, 2].map((d) => <div key={d} style={{ height: 14, borderRadius: 7, background: d < kept.length ? "var(--mark-fundamentals)" : "var(--surface-2)", transition: "background-color var(--t-3)" }} />)}
      </div>
      <div role="status" style={{ fontSize: 15, color: "var(--ink)" }}>
        dimension of the span: <b>{kept.length}</b>, {REACH[kept.length]}{kept.length > 0 && <>. Kept: <b>{kept.map((k) => POOL[k].n).join(", ")}</b></>}
      </div>
      <ol style={{ listStyle: "none", padding: 0, margin: "14px 0 0", display: "grid", gap: 6 }}>
        {log.map((l) => (
          <li key={l.i} className="unfold" style={{ display: "flex", flexWrap: "wrap", gap: "2px 12px", padding: "7px 13px", borderRadius: 10, background: "var(--surface-2)", fontSize: 14.5, color: "var(--ink)" }}>
            <b style={{ minWidth: 40, color: l.keep ? "var(--good)" : "var(--muted)" }}>{l.keep ? "keep" : "drop"}</b><span><b>{POOL[l.i].n}</b> {l.text}</span>
          </li>
        ))}
        {!log.length && <li style={{ fontSize: 14.5, color: "var(--muted)" }}>Nothing added yet. Tap a vector.</li>}
      </ol>
    </div>
  );
}
