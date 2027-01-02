"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import data from "@/data/more/sharp.json";

// Ten digits shrunk to four numbers and blown up again in several ways (scripts/more_cases.py, part "sharp").
type Q = { off: number; contrast: number; clear: number; noticed: number };
const D = data as unknown as { ways: Record<string, Q>; show: Record<string, number[][]>; real: number[][]; small: number[][] };
const W = [["just enlarged", "just enlarged"], ["trained on the average miss", "smallest miss"], ["with a detective", "with a detective"]] as const;
const grid = (v: number[], n: number) => Array.from({ length: n }, (_, r) => v.slice(r * n, r * n + n).map((q) => q / 9));
export function SharpenLab() {
  const [k, setK] = useState<string>(W[1][0]), [i, setI] = useState(8), q = D.ways[k];
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="how it is blown up" value={k} options={W} onChange={setK} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, maxWidth: 520, margin: "16px auto 6px" }}>
        {([["all it gets", <Photo key="a" grid={grid(D.small[i], 2)} label="four grey squares" />], ["what it makes of it", <Photo key="b" grid={grid(D.show[k][i], 8)} label="the blown-up picture" />], ["what it was", <Photo key="c" grid={grid(D.real[i], 8)} label={`a real ${i}`} />]] as const).map(([t, p]) => <div key={t}>{p}<div style={{ textAlign: "center", fontSize: 13, color: "var(--muted)", marginTop: 5 }}>{t}</div></div>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 5, margin: "12px 0" }}>{D.show[k].map((v, j) => <button key={j} type="button" onClick={() => setI(j)} aria-label={`digit ${j}`} style={{ padding: 1, borderRadius: 6, cursor: "pointer", background: "none", border: j === i ? "2px solid var(--lab)" : "2px solid transparent" }}><Photo grid={grid(v, 8)} label={`digit ${j}`} /></button>)}</div>
      <div style={row}><Tile label="contrast, against real digits" value={pct(q.contrast)} color={Math.abs(q.contrast - 1) < 0.05 ? "var(--good)" : undefined} /><Tile label="off, pixel by pixel" value={q.off.toFixed(2)} note="0 would be perfect" /><Tile label="clearly a digit" value={pct(q.clear)} /></div>
      <div role="status" style={say}>{k === W[0][0] ? "Four numbers can’t hold more than this." : k === W[1][0] ? "The closest on average, and soft where it doesn’t know. A grey pixel is the safest bet between black and white." : "Bright and dark like a real one. It has made up its mind, and often it’s made up the wrong thing."}</div>
    </LabBox>
  );
}
