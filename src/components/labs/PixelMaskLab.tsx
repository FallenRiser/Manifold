"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import facts from "@/data/seeFacts.json";
import { pixels, stored } from "@/lib/trays";

// A label for each pixel, from three networks. Only the shortcuts and the last enlarging differ (scripts/see_cases.py, part "masks").

const INK = ["#e4572e", "#f2a541", "#f6e27f", "#8cc152", "#2ea87e", "#35b5c9", "#4a7fe0", "#8e6bd6", "#d568b2", "#c9c3b4"];
export const KINDS = [["only coarse", "coarse, then enlarged"], ["without shortcuts", "hourglass without shortcuts"], ["U-Net", "U-Net"]] as const;
export const Q = facts.masks as unknown as Record<string, { "pixels right": number; digits: number; ink: number; weights: number }> & { "nothing everywhere": number };
/** how many of the 1,024 pixels differ from the truth */
export const off = (kind: string, i: number) => { const a = stored<string[][]>(`masks ${kind}`)[i], b = stored<string[][]>("masks true")[i]; return a.reduce((s, r, y) => s + [...r].filter((c, x) => c !== b[y][x]).length, 0); };

function Map_({ rows, label }: { rows: string[]; label: string }) {
  return <svg viewBox="0 0 32 32" role="img" aria-label={label} style={{ width: "100%", display: "block", borderRadius: 12, background: "#101214" }} shapeRendering="crispEdges">{rows.flatMap((r, y) => [...r].map((c, x) => (c === "." ? null : <rect key={`${y} ${x}`} x={x} y={y} width={1.02} height={1.02} fill={INK[+c]} />)))}</svg>;
}

export function PixelMaskLab({ only }: { only?: boolean }) {
  const [k, setK] = useState<string>(only ? "U-Net" : "only coarse");
  const [i, setI] = useState(0);
  const true_ = stored<string[][]>("masks true"), wrong = off(k, i), kinds = [...new Set(true_[i].join("").replace(/\./g, ""))].sort();
  return (
    <LabBox accent="var(--c-clustering)">
      {!only && <Choose label="network" value={k} options={KINDS} onChange={setK} />}
      <div style={{ marginTop: 11 }}><Slider label="another tray" show={i + 1} value={i} min={0} max={true_.length - 1} step={1} onChange={setI} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 16, margin: "15px 0 10px" }}>{([["the tray", <Photo key="a" grid={pixels(stored<string[][]>("masks trays")[i])} max={1} label="the tray" />], ["the truth", <Map_ key="b" rows={true_[i]} label="the true label of each pixel" />], ["what the network says", <Map_ key="c" rows={stored<string[][]>(`masks ${k}`)[i]} label="the network's label of each pixel" />]] as const).map(([n, el]) => <figure key={n} style={{ margin: 0 }}>{el}<figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{n}</figcaption></figure>)}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 13, marginBottom: 11 }}>{kinds.map((c) => <span key={c} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 13, height: 13, borderRadius: 4, background: INK[+c] }} />belongs to a {c}</span>)}</div>
      <div style={row}><Tile label="pixels wrong on this tray" value={`${wrong} of 1,024`} /><Tile label="overlap over all ten digits, 300 trays" value={pct(Q[k].digits)} color={Q[k].digits > 0.7 ? "var(--good)" : undefined} /><Tile label="pixels right" value={pct(Q[k]["pixels right"], 1)} note={`always “nothing”: ${pct(Q["nothing everywhere"], 1)}`} /></div>
      <div role="status" style={say}>{k === "only coarse" ? "It knows what lies where. But it decides for blocks of 4 by 4 pixels, so the strokes melt." : k === "without shortcuts" ? "The picture was squeezed and unfolded again. Fine strokes have to be guessed from memory." : "The fine strokes come through the shortcuts, straight from the picture. The knowledge of which digit it is comes from below."}</div>
    </LabBox>
  );
}
