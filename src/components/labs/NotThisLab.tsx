"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { asPicture, draw, net } from "@/lib/diffuse";

// Order a digit, and say which one it must not look like. Live: 12 steps for each picture.

export const make = (label: number, not: number | undefined, push: number, seed: number) => asPicture(draw(net("digits"), 64, mulberry32(seed), { steps: 12, dice: 0, label, labels: 11, push, not, clip: true }).at(-1)!);

export function NotThisLab() {
  const [y, setY] = useState(4);
  const [no, setNo] = useState<number | null>(null);
  const [w, setW] = useState(2);
  const [s, setS] = useState(1);
  const P = useMemo(() => Array.from({ length: 8 }, (_, i) => make(y, no ?? undefined, w, s * 100 + i)), [y, no, w, s]);
  const pick = (label: string, v: number | null, set: (n: number) => void, off?: boolean) => <div><div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 5 }}>{label}</div><div className="picks" role="group" aria-label={label}>{Array.from({ length: 10 }, (_, i) => <button key={i} disabled={off && i === y} className={`pick${v === i ? " on" : ""}`} aria-pressed={v === i} onClick={() => set(i)} style={{ ["--ask" as string]: off ? "var(--mark-neural)" : "var(--lab)", ...(v === i ? {} : { background: "var(--surface-2)" }), padding: "5px 11px" }}>{i}</button>)}</div></div>;
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "grid", gap: 11 }}>{pick("paint a", y, (v) => { setY(v); if (no === v) setNo(null); })}{pick("and not a", no, (v) => setNo(no === v ? null : v), true)}</div>
      <div style={{ marginTop: 11 }}><Slider label="how hard to push" show={w} value={w} min={0} max={8} step={0.5} onChange={setW} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(74px, 1fr))", gap: 10, margin: "15px 0" }}>{P.map((g, i) => <Photo key={i} grid={g} max={1} label={`a made-up ${y}`} />)}</div>
      <button className="pick" onClick={() => setS(s + 1)} style={{ background: "var(--surface-2)", marginBottom: 12 }}>other noise</button>
      <div style={row}><Tile label="guesses for each step" value={w === 0 ? "1" : "2"} note={w === 0 ? "with the order" : no === null ? "with the order, and without any" : `with a ${y}, and with a ${no}`} /><Tile label="steps for each picture" value="12" /></div>
      <div role="status" style={say}>{w === 0 ? "Only the order, without a push. Varied, and now and then one that you can’t read." : no !== null ? `It’s pushed away from the ${no}. Whatever a ${y} has in common with a ${no} gets weaker, and what sets them apart gets stronger.` : w > 5 ? "Pushed hard: clear, and all of them alike. The strokes get heavy." : "Pushed towards the order: clearer than before."}</div>
    </LabBox>
  );
}
