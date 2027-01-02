"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { grid, NETS, through, type Net } from "@/lib/gen";

// A digit written as four entries from a list of sixteen. Change one entry, and the decoder draws another picture. Live.

type L = { dec: Net; book: number[][]; codes: number[][]; y: number[] };
const N = () => NETS.list as L;
export const draw = (code: number[]) => through(N().dec, code.flatMap((c) => N().book[c]));

export function CodeListLab() {
  const [n, setN] = useState(0);
  const [mine, setMine] = useState<number[] | null>(null);
  const [at, setAt] = useState(0);
  const own = N().codes[n], code = mine ?? own, changed = code.filter((c, i) => c !== own[i]).length;
  const ink = (c: number) => `hsl(${c * 22.5} 62% 48%)`;
  return (
    <LabBox accent="var(--c-dimred)">
      <Slider label="another digit" show={`a ${N().y[n]}`} value={n} min={0} max={39} step={1} onChange={(v) => { setN(v); setMine(null); }} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "center", margin: "16px 0" }}>
        <div style={{ width: 150 }}><Photo grid={grid(draw(code))} max={1} label={`drawn from the code ${code.map((c) => c + 1).join(", ")}`} /></div>
        <div style={{ flex: "1 1 260px" }}>
          <div style={{ display: "flex", gap: 9, marginBottom: 13 }} role="group" aria-label="the four places of the code">{code.map((c, i) => <button key={i} onClick={() => setAt(i)} aria-pressed={at === i} style={{ flex: 1, height: 58, borderRadius: 13, border: at === i ? "3px solid var(--ink)" : "3px solid transparent", background: ink(c), color: "#fff", fontSize: 21, fontWeight: 750, cursor: "pointer" }}>{c + 1}</button>)}</div>
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 7 }}>Put another entry of the list into place {at + 1}:</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 6 }}>{N().book.map((_, c) => <button key={c} onClick={() => setMine(code.map((v, i) => (i === at ? c : v)))} aria-label={`entry ${c + 1}`} style={{ height: 32, borderRadius: 8, border: 0, background: ink(c), color: "#fff", fontWeight: 700, opacity: code[at] === c ? 1 : 0.55, cursor: "pointer" }}>{c + 1}</button>)}</div>
        </div>
      </div>
      <div style={row}><Tile label="this digit, in full" value="16 bits" note="4 places, 16 entries: 4 bits each" /><Tile label="possible pictures" value="65,536" note="16 to the power of 4" /><Tile label="places changed" value={changed} /></div>
      <div role="status" style={say}>{changed === 0 ? "This is how the encoder wrote the digit down. Change one place and look at what happens to the picture." : changed === 1 ? "One place, and often only a part of the picture has changed." : "Most combinations never came up with real digits. Then something comes out that isn’t one."}</div>
    </LabBox>
  );
}
