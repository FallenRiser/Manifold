"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/seeFacts.json";
import { stored } from "@/lib/trays";

// Tiles of a digit are hidden, and a trained network fills them in (scripts/see_cases.py, part "hide"). Test digits.

type Packed = number[][];                                    // sixteen tiles of sixteen pixels, then the numbers of the visible ones
export const HIDDEN = [[0.25, "25%"], [0.5, "50%"], [0.75, "75%"], [0.875, "87.5%"]] as const;
const E = facts.hide as unknown as Record<string, { "error on hidden tiles": number }>;
const together = (f: (k: number, p: number) => number) => Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => f(Math.floor(y / 4) * 4 + Math.floor(x / 4), (y % 4) * 4 + (x % 4))));

export function HideMostLab() {
  const [h, setH] = useState(0.75);
  const [i, setI] = useState(0);
  const true_ = stored<number[][][]>("hidden true"), q = stored<Packed[]>(`hidden ${h}`)[i], see = new Set(q[16]), t = true_[i];
  const pics = [["what it sees", together((k, p) => (see.has(k) ? t[k][p] : 0.32))], ["what it paints", together((k, p) => (see.has(k) ? t[k][p] : q[k][p]))], ["the truth", together((k, p) => t[k][p])]] as const;
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="hidden" value={h} options={HIDDEN} onChange={setH} />
      <div style={{ marginTop: 11 }}><Slider label="another digit" show={i + 1} value={i} min={0} max={true_.length - 1} step={1} onChange={setI} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 16, margin: "15px 0" }}>{pics.map(([n, g], j) => <figure key={n} style={{ margin: 0, position: "relative" }}><Photo grid={g} max={1} label={n} />{j === 1 && <svg viewBox="0 0 4 4" aria-hidden style={{ position: "absolute", top: 0, left: 0, width: "100%", aspectRatio: "1" }}>{Array.from({ length: 16 }, (_, k) => (see.has(k) ? null : <rect key={k} x={(k % 4) + 0.03} y={Math.floor(k / 4) + 0.03} width={0.94} height={0.94} fill="none" stroke="var(--mark-neural)" strokeWidth={0.045} />))}</svg>}<figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{n}</figcaption></figure>)}</div>
      <div style={row}><Tile label="tiles it sees" value={`${see.size} of 16`} /><Tile label="mean error at the hidden tiles" value={E[String(h)]["error on hidden tiles"].toFixed(3)} note="597 new digits" /></div>
      <div role="status" style={say}>{h <= 0.25 ? "The strokes simply go on. For that, it doesn’t have to know what the digit is." : h <= 0.5 ? "Half is gone. Mostly, it can still tell which digit it is." : h <= 0.75 ? "Four tiles are left. Now it has to have an idea of what digits look like." : "Two tiles. The rest is a guess, and often a blurred mean of several digits."}</div>
    </LabBox>
  );
}
