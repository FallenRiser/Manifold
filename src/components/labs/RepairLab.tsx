"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { grid, NETS, through, wrong, type Net } from "@/lib/gen";
import { DIGITS } from "@/lib/convo";

// A digit gets dirty, and a network that has learned to rebuild clean digits from dirty ones repairs it. Live.

const N = () => NETS.repair as { enc: Net; dec: Net };
export function dirty(x: number[], s: number, seed: number) { const r = mulberry32(seed); return x.map((v) => Math.max(0, Math.min(1, v + s * bell(r)))); }
export const repair = (x: number[]) => through(N().dec, through(N().enc, x));
export function blur(x: number[]) { return x.map((_, i) => { const y = Math.floor(i / 8), c = i % 8; let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += x[Math.min(7, Math.max(0, y + a)) * 8 + Math.min(7, Math.max(0, c + b))] * [2, 1][Math.abs(a)] * [2, 1][Math.abs(b)]; return s / 16; }); }

export function RepairLab() {
  const [n, setN] = useState(0);
  const [s, setS] = useState(0.3);
  const [t, setT] = useState(1);
  const D = DIGITS(), d = D[n % D.length], x = useMemo(() => d.px.flat(), [d]), y = dirty(x, s, t * 31 + n), z = repair(y), b = blur(y);
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="dirt" show={s.toFixed(2)} value={s} min={0} max={0.9} step={0.05} onChange={setS} /><Slider label="another digit" show={`a ${d.y}`} value={n} min={0} max={Math.min(D.length, 30) - 1} step={1} onChange={setN} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))", gap: 14, margin: "16px 0" }}>
        {([["clean", x], ["dirty", y], ["blurred", b], ["repaired by the network", z]] as const).map(([name, p]) => <figure key={name} style={{ margin: 0 }}><Photo grid={grid(p)} max={1} label={`${name}: a ${d.y}`} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{name}</figcaption></figure>)}
      </div>
      <button className="pick" onClick={() => setT(t + 1)} style={{ background: "var(--surface-2)", marginBottom: 12 }}>other dirt</button>
      <div style={row}><Tile label="mistake of the dirty one" value={wrong(y, x).toFixed(3)} /><Tile label="blurred" value={wrong(b, x).toFixed(3)} /><Tile label="repaired" value={wrong(z, x).toFixed(3)} color={wrong(z, x) < wrong(y, x) ? "var(--good)" : "var(--bad)"} /></div>
      <div role="status" style={say}>{s < 0.08 ? "Hardly any dirt. The network makes it worse, because everything has to go through the narrow part." : s < 0.5 ? "It doesn’t remove the dirt. It draws the digit that it believes to see behind it." : "So much dirt that it has to guess. What it draws looks clean and convincing, and it may be another digit."}</div>
    </LabBox>
  );
}
