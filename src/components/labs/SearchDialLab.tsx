"use client";

import { useState } from "react";

// One map, one dial. The search always takes the cell with the smallest g + W·h, where g is the number of steps so far and h the
// steps to the goal if there were no walls. W = 0 is uniform cost search, 1 is A*, and a large W is close to greedy search.

export const COLS = 11, ROWS = 8;
export type Cell = [number, number];
export const START: Cell = [1, 4], GOAL: Cell = [9, 4];
export const WALLS = ["3,3", "3,4", "3,5", "6,3", "7,3", "8,2", "8,3", "8,4", "8,5"];

/** ties go to the smaller h, then to the smaller column, then to the smaller row */
export function searchMap(walls: Set<string>, W: number) {
  const key = (c: Cell) => c.join(","), h = (c: Cell) => Math.abs(c[0] - GOAL[0]) + Math.abs(c[1] - GOAL[1]);
  const g = new Map([[key(START), 0]]), back = new Map<string, Cell | null>([[key(START), null]]), taken: string[] = [];
  let waiting: Cell[] = [START];
  while (waiting.length) {
    waiting.sort((a, b) => g.get(key(a))! + W * h(a) - g.get(key(b))! - W * h(b) || h(a) - h(b) || a[0] - b[0] || a[1] - b[1]);
    const c = waiting[0];
    waiting = waiting.slice(1);
    taken.push(key(c));
    if (c[0] === GOAL[0] && c[1] === GOAL[1]) break;
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const n: Cell = [c[0] + dx, c[1] + dy], k = key(n), cost = g.get(key(c))! + 1;
      if (n[0] < 0 || n[0] >= COLS || n[1] < 0 || n[1] >= ROWS || walls.has(k) || taken.includes(k) || cost >= (g.get(k) ?? Infinity)) continue;
      if (!g.has(k)) waiting.push(n);
      g.set(k, cost);
      back.set(k, c);
    }
  }
  const way: Cell[] = [];
  if (taken[taken.length - 1] === key(GOAL)) for (let c: Cell | null = GOAL; c; c = back.get(key(c))!) way.unshift(c);
  return { taken, way, cost: way.length - 1 };
}

const Z = 36, PURPLE = "var(--mark-theory)";
const at = (v: number) => 2 + v * Z + Z / 2;

export function SearchDialLab() {
  const [W, setW] = useState(1);
  const [walls, setWalls] = useState(() => new Set(WALLS));
  const r = searchMap(walls, W), best = searchMap(walls, 0), seen = new Set(r.taken);
  const flip = (k: string) => { const n = new Set(walls); if (n.has(k)) n.delete(k); else n.add(k); setWalls(n); };
  const name = W === 0 ? "uniform cost search" : W === 1 ? "A*" : W < 1 ? "between uniform cost and A*" : W >= 3 ? "nearly greedy search" : "A* with a strong pull";
  return (
    <div className="not-prose">
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)" }}>f = g + <b>{W}</b> · h, {name}
        <input type="range" min={0} max={4} step={0.5} value={W} onChange={(e) => setW(Number(e.target.value))} aria-label="weight of the guess h" style={{ width: "100%", accentColor: "var(--c-theory)", marginTop: 4 }} />
      </label>
      <svg viewBox={`0 0 ${COLS * Z + 4} ${ROWS * Z + 4}`} role="img" aria-label={`a map of ${COLS} by ${ROWS} cells; ${r.taken.length} cells were taken${r.way.length ? ` and the way has ${r.cost} steps` : ""}`} style={{ display: "block", width: "100%", maxWidth: 520, height: "auto", margin: "12px auto 0" }}>
        {Array.from({ length: ROWS }, (_, y) => Array.from({ length: COLS }, (_, x) => {
          const k = `${x},${y}`, wall = walls.has(k), fixed = k === START.join(",") || k === GOAL.join(",");
          return <rect key={k} x={2 + x * Z + 1} y={2 + y * Z + 1} width={Z - 2} height={Z - 2} rx={5} onClick={fixed ? undefined : () => flip(k)} style={{ cursor: fixed ? undefined : "pointer" }}
            fill={wall ? "var(--ink)" : seen.has(k) ? "color-mix(in srgb, var(--mark-theory) 30%, var(--surface))" : "var(--surface)"} stroke="var(--border-strong)" strokeWidth={wall ? 0 : 1} />;
        }))}
        {r.way.length > 1 && <path d={r.way.map((c, i) => `${i ? "L" : "M"}${at(c[0])} ${at(c[1])}`).join("")} fill="none" stroke={PURPLE} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" pointerEvents="none" />}
        {([[START, "S"], [GOAL, "G"]] as const).map(([c, t]) => <g key={t} pointerEvents="none"><circle cx={at(c[0])} cy={at(c[1])} r={14} fill="var(--c-neural)" /><text x={at(c[0])} y={at(c[1]) + 6} fontSize={17} fontWeight={700} textAnchor="middle" fill="var(--surface)">{t}</text></g>)}
      </svg>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10, alignItems: "center" }}>
        <button className="btn" onClick={() => setWalls(new Set())}>Clear all walls</button>
        <button className="btn" onClick={() => setWalls(new Set(WALLS))}>Walls back</button>
        <span style={{ fontSize: 14, color: "var(--muted)" }}>Tap a cell to build a wall or to tear it down.</span>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12, fontVariantNumeric: "tabular-nums" }}>
        {r.way.length ? <>
          <div>Cells taken: <b>{r.taken.length}</b>. With W = 0 it&rsquo;s {best.taken.length}.</div>
          <div>Steps of the way: <b>{r.cost}</b>. {r.cost === best.cost ? "No way is shorter." : `The shortest has ${best.cost}.`}</div>
        </> : <div><b>There&rsquo;s no way to G.</b> The search took all {r.taken.length} cells it could reach.</div>}
      </div>
    </div>
  );
}
