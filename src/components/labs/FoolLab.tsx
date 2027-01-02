"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/convFacts.json";

// A small change to every pixel, chosen against the network, next to a change of the same size by chance. Six test digits,
// two networks (scripts/conv_cases.py, part "fool").

type One = { y: number; pushed: [number[], number[]][]; chance: [number[], number[]][] };
const F = facts.fool as unknown as { eps: number[] } & Record<string, unknown>;
export const show = (net: "ordinary" | "trained on them") => F[`${net}, show`] as One[];
export const share = (net: string, i: number) => (F[net] as number[])[i];
const grid = (p: number[]) => Array.from({ length: 8 }, (_, y) => p.slice(y * 8, y * 8 + 8).map((v) => v / 99));

export function FoolLab() {
  const [net, setNet] = useState<"ordinary" | "trained on them">("ordinary");
  const [k, setK] = useState(2);
  const [i, setI] = useState(2);
  const d = show(net)[k], says = (c: number[]) => c.indexOf(Math.max(...c)), side = (n: string, [p, c]: [number[], number[]]) => { const s = says(c); return (
    <div style={{ flex: "1 1 130px", maxWidth: 190 }}><div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 4 }}>{n}</div><Photo grid={grid(p)} max={1} label={`${n}: a ${d.y}`} /><div style={{ fontSize: 14, marginTop: 6, color: "var(--ink)" }}>says <b style={{ color: s === d.y ? "var(--good)" : "var(--bad)" }}>{s}</b>, {pct(c[s])} sure</div></div>); };
  return (
    <LabBox accent="var(--c-clustering)">
      <Choose label="network" value={net} options={[["ordinary", "ordinary network"], ["trained on them", "trained on such changes"]] as const} onChange={setNet} />
      <div className="picks" style={{ marginTop: 9 }} role="group" aria-label="digit">{show(net).map((q, j) => <button key={j} className={`pick${k === j ? " on" : ""}`} onClick={() => setK(j)} style={k === j ? { ["--ask" as string]: "var(--lab)" } : { background: "var(--surface-2)" }}>{q.y}</button>)}</div>
      <div style={{ marginTop: 12 }}><Slider label="how much each pixel may change" show={pct(F.eps[i])} value={i} min={0} max={F.eps.length - 1} step={1} onChange={setI} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, margin: "14px 0" }}>{side("as it was", d.pushed[0])}{side("changed by chance", d.chance[i])}{side("changed on purpose", d.pushed[i])}</div>
      <div style={row}><Tile label="all test digits, changed on purpose" value={pct(share(net, i))} color={share(net, i) < 0.5 ? "var(--bad)" : undefined} note="still read correctly" /><Tile label="changed by chance" value={pct(share(`${net}, by chance`, i))} note="still read correctly" /></div>
      <div role="status" style={say}>{i === 0 ? "Nothing changed yet." : says(d.pushed[i][1]) !== d.y ? "You’d still read it. The network doesn’t, because every pixel moved in the direction that hurts it most." : "It still holds."}</div>
    </LabBox>
  );
}
