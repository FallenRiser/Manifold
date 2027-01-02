"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import data from "@/data/more/hole.json";

// Six digits with a piece missing and what different methods put there (scripts/more_cases.py, part "hole").
type Q = { "same digit": number; clear: number; variety: number };
const D = data as unknown as { cut: Record<string, Record<string, Q>>; show: Record<string, Record<string, number[][]>>; real: number[][] };
const CUT = Object.keys(D.cut), WAY = ["the average digit", "from the most similar digit", "invented by the network", "the same, 5 times back and forth"], LAB = ["average digit", "copy from the most similar", "invented", "invented, back and forth"];
const grid = (v: number[]) => Array.from({ length: 8 }, (_, r) => v.slice(r * 8, r * 8 + 8).map((q) => q / 9)), known = (cut: string, i: number) => (cut === "lower half gone" ? i < 32 : cut === "right half gone" ? i % 8 < 4 : !(i >> 3 >= 2 && i >> 3 < 6 && i % 8 >= 2 && i % 8 < 6));
export function FillHoleLab() {
  const [c, setC] = useState(CUT[0]), [w, setW] = useState(WAY[2]), [more, setMore] = useState(0), q = D.cut[c][w], net = w === WAY[2], V = D.show[c][net && more ? "another try" : w];
  const strip = (name: string, P: (i: number) => number[][], frame?: boolean) => (
    <div style={{ marginBottom: 10 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>{name}</div><div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 8 }}>{D.real.map((_, i) => <div key={i} style={frame ? { outline: "2px solid var(--lab)", outlineOffset: 2, borderRadius: 6 } : undefined}><Photo grid={P(i)} label={`${name}, digit ${i + 1}`} /></div>)}</div></div>
  );
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="what is missing" value={c} options={CUT.map((k) => [k, k] as const)} onChange={setC} />
      <div style={{ height: 8 }} />
      <Choose label="how the hole is filled" value={w} options={WAY.map((k, i) => [k, LAB[i]] as const)} onChange={(k) => { setW(k); setMore(0); }} />
      <div style={{ height: 14 }} />
      {strip("what is known", (i) => grid(D.real[i].map((v, j) => (known(c, j) ? v : 0))))}
      {strip("filled in", (i) => grid(V[i]), true)}
      {strip("what was there", (i) => grid(D.real[i]))}
      {net && <button type="button" className="pick" style={{ background: "var(--surface-2)", marginBottom: 12 }} onClick={() => setMore(1 - more)}>Roll the dice again</button>}
      <div style={row}><Tile label="still read as the same digit" value={pct(q["same digit"])} note="over 597 digits" /><Tile label="clearly a digit" value={pct(q.clear)} /><Tile label="differs from try to try" value={q.variety === 0 ? "no" : "yes"} note={q.variety ? `by ${pct(q.variety)} of the brightness` : "one answer only"} /></div>
      <div role="status" style={say}>{w === WAY[0] ? "A grey smear. It’s the average of all digits, and the average of all digits isn’t one." : w === WAY[1] ? "Taken from the training digit whose known part fits best. Hard to beat with small pictures like these, as long as something similar is there." : net ? (more ? "Another try, another digit. The known part is the same." : "Made up, stroke by stroke. Sometimes it doesn’t meet the known part quite right.") : "Now the two parts had time to agree with each other. The strokes meet more often."}</div>
    </LabBox>
  );
}
