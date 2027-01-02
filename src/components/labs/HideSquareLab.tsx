"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/convFacts.json";
import type { Grid } from "@/lib/convo";

// A network that was trained on pictures in which every 7 carries a small mark in the corner. A grey square is laid over one
// place after the other, and we note how much of the certainty for "7" is lost (scripts/conv_cases.py, part "cheat").

const C = facts.cheat as unknown as { map: Grid; picture: Grid } & Record<string, { mean: number }>;
/** the place where covering hurts most: row, column, loss */
export const worst = () => { let b = [0, 0, -1]; C.map.forEach((r, y) => r.forEach((v, x) => { if (v > b[2]) b = [y, x, v]; })); return b; };
export const onDigit = () => Math.max(...C.map.flatMap((r, y) => r.filter((_, x) => y >= 5 && y <= 13 && x >= 5 && x <= 13)));

export function HideSquareLab() {
  const [at, setAt] = useState<[number, number]>([9, 9]);
  const [show, setShow] = useState(false);
  const loss = C.map[at[0]][at[1]], seen = C.picture.map((r, y) => r.map((v, x) => (y >= at[0] && y < at[0] + 3 && x >= at[1] && x < at[1] + 3 ? 0.45 : v))), heat = Array.from({ length: 20 }, (_, y) => Array.from({ length: 20 }, (_, x) => C.map[Math.max(0, Math.min(17, y - 1))][Math.max(0, Math.min(17, x - 1))]));
  return (
    <LabBox accent="var(--c-clustering)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 220px", maxWidth: 300 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>click to move the grey square</div>
          <div role="application" aria-label="picture with a movable square" tabIndex={0} style={{ cursor: "crosshair" }}
            onKeyDown={(e) => { const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (d) { e.preventDefault(); setAt([Math.max(0, Math.min(17, at[0] + d[0])), Math.max(0, Math.min(17, at[1] + d[1]))]); } }}
            onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(), f = (v: number) => Math.max(0, Math.min(17, Math.floor(v * 20) - 1)); setAt([f((e.clientY - b.top) / b.height), f((e.clientX - b.left) / b.width)]); }}>
            <Photo grid={seen} max={1} label="a seven with a mark in the corner" />
          </div>
        </div>
        <div style={{ flex: "1 1 220px", maxWidth: 300 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>{show ? "all places at once: the brighter, the more it needs them" : "all places at once"}</div>
          {show ? <Photo grid={heat} label="how much each place matters" max={Math.max(...C.map.flat())} /> : <button className="pick" style={{ background: "var(--surface-2)", width: "100%", aspectRatio: "1", fontSize: 15 }} onClick={() => setShow(true)}>show the map</button>}
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}><Tile label="certainty for “7” lost here" value={pct(Math.max(0, loss))} color={loss > 0.2 ? "var(--bad)" : undefined} /><Tile label="the most you can take from the digit itself" value={show ? pct(Math.max(0, onDigit())) : "?"} /></div>
      <div role="status" style={say}>{loss > 0.2 ? "Found it. This is what the network calls a seven." : at[0] >= 5 && at[0] <= 13 && at[1] >= 5 && at[1] <= 13 ? "The square covers a part of the digit, and the network hardly cares." : "Nothing much here. Try other places, also in the empty parts."}</div>
    </LabBox>
  );
}
