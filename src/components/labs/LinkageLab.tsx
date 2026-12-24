"use client";

import { useState } from "react";
import { Dendro } from "@/components/dendro";
import { Handle, Plane, Tags, planeOf } from "@/components/plane";
import { groupsAt, joinAll, treeText, type Linkage, type P2 } from "@/lib/linkage";

// Eleven points, eight in a row and three apart. Choose how the distance of two groups is measured and how many groups to keep.
// The groups, the tree and the cut are worked out from the points where they stand.

export const START: P2[] = [[1, 1.5], [2, 1], [3, 1.5], [4, 1], [5, 1.5], [6, 1], [7, 1.5], [8, 1], [3, 5], [4, 5.5], [4, 4.5]];
export const NAMES = [..."ABCDEFGHIJK"];
const WAYS: Linkage[] = ["single", "complete", "average", "Ward"];
const INKS = ["regression", "neural", "trees", "theory", "rl", "metrics"];
const P = planeOf([0, 9], [0, 6.6], 43);
const show = (v: number) => (Math.round(v * 100) / 100).toString();

export function LinkageLab() {
  const [pts, setPts] = useState(START);
  const [how, setHow] = useState<Linkage>("single");
  const [k, setK] = useState(2);
  const [hold, setHold] = useState(4);
  const merges = joinAll(pts, how), groups = groupsAt(pts.length, merges, k), of = (i: number) => groups.findIndex((g) => g.includes(i));
  const last = merges[pts.length - k - 1]?.h ?? 0, next = merges[pts.length - k]?.h;
  const cut = next === undefined ? undefined : (last + next) / 2, top = merges[merges.length - 1].h, tick = [1, 2, 5, 10, 20].find((s) => top / s <= 4.5) ?? 50;
  const ticks = Array.from({ length: Math.floor(top / tick) + 1 }, (_, i) => i * tick);
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px", alignItems: "center" }}>
        <div className="picks" style={{ ["--ask" as string]: "var(--c-clustering)" }}>
          {WAYS.map((w) => <button key={w} className={`pick${how === w ? " on" : ""}`} style={how === w ? undefined : { background: "var(--surface-2)" }} aria-pressed={how === w} onClick={() => setHow(w)}>{w}</button>)}
        </div>
        <label style={{ flex: "1 1 160px", fontSize: 14, color: "var(--ink)" }}>groups to keep: <b>{k}</b>
          <input type="range" min={1} max={6} step={1} value={k} onChange={(e) => setK(Number(e.target.value))} style={{ width: "100%", accentColor: "var(--c-clustering)", marginTop: 4 }} />
        </label>
      </div>
      <Plane p={P} drag label={`eleven points in ${k} groups by ${how} linkage: ${groups.map((g) => g.map((i) => NAMES[i]).join("")).join(", ")}`}>
        {pts.map((p, i) => <circle key={i} cx={P.X(p[0])} cy={P.Y(p[1])} r={8.5} fill={`var(--mark-${INKS[of(i)]})`} stroke="var(--surface)" strokeWidth={1.5} style={{ cursor: "pointer" }} onClick={() => setHold(i)} />)}
        <Tags p={P} labels={pts.map((p, i) => ({ at: p, text: NAMES[i], from: [p[0], p[1] - 1] as P2, gap: 18, size: 16 }))} />
        <Handle p={P} at={pts[hold]} set={(v) => setPts(pts.map((q, i) => (i === hold ? v : q)))} label={`point ${NAMES[hold]}`} ink="var(--c-clustering)" />
      </Plane>
      <div style={{ fontSize: 14, color: "var(--muted)" }}>Tap a point to pick it up, then drag it. The dashed line is where the tree is cut.</div>
      <Dendro t={treeText(NAMES, merges)} label={`the tree of ${how} linkage, last join at ${show(top)}`} ticks={ticks} cut={cut} width={400} height={150} max={560} ink={(v) => `var(--c-${INKS[of(NAMES.indexOf(v))]})`} />
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
        <div>{groups.map((g, i) => <b key={i} style={{ color: `var(--c-${INKS[i]})`, marginRight: 12 }}>{g.map((j) => NAMES[j]).sort().join("")}</b>)}</div>
        <div>{next === undefined ? `All in one group, joined at ${show(last)}.` : `Last join at ${show(last)}. The next one would cost ${show(next)}${how === "Ward" ? " in squared distance" : ""}.`}</div>
      </div>
      <button className="btn" style={{ marginTop: 10 }} onClick={() => setPts(START)}>First points again</button>
    </div>
  );
}
