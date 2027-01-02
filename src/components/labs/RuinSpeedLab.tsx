"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Axes, Slider, Tile, Keys, row, say, r2, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { asPicture, LEFT } from "@/lib/diffuse";
import { DIGITS } from "@/lib/convo";

// Two ways of ruining a picture in 200 steps: evenly growing noise, or along a cosine. How much is left after each step?

export const EVEN = (() => { let a = 1; return Array.from({ length: 200 }, (_, i) => (a *= 1 - (1e-4 + ((0.02 - 1e-4) * i) / 199) * 5)); })();
export const useful = (L: number[]) => L.filter((a) => a > 0.05 && a < 0.95).length;

export function RuinSpeedLab() {
  const [k, setK] = useState<"even" | "cosine">("even");
  const [t, setT] = useState(100);
  const L = k === "even" ? EVEN : LEFT, d = DIGITS()[1], x = d.px.flat(), H = 230;
  const show = (q: number) => { const r = mulberry32(5), a = q ? L[q - 1] : 1; return asPicture(x.map((v) => Math.sqrt(a) * (v * 2 - 1) + Math.sqrt(1 - a) * bell(r))); };
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="how the noise grows" value={k} options={[["even", "evenly growing steps"], ["cosine", "along a cosine"]] as const} onChange={setK} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 5, margin: "15px 0 12px" }}>{Array.from({ length: 9 }, (_, i) => i * 25).map((q) => <button key={q} onClick={() => setT(q)} aria-label={`step ${q}`} style={{ border: q === t ? "2.5px solid var(--lab)" : "2.5px solid transparent", borderRadius: 9, padding: 1, background: "none", cursor: "pointer", color: "var(--muted)", fontSize: 11.5 }}><Photo grid={show(q)} max={1} label="" style={{ borderRadius: 6 }} />{q}</button>)}</div>
      <Keys items={[{ ink: "var(--mark-data)", name: "evenly growing" }, { ink: "var(--lab)", name: "cosine" }]} />
      <Plot h={H} label="Share of the picture that's left after each step">
        {(w) => { const r = w - 10, x_ = (v: number) => 46 + (v / 200) * (r - 46), y = (v: number) => 12 + (1 - v) * (H - 54); return <><Axes x={x_} y={y} box={{ l: 46, r, t: 12, b: H - 42 }} xs={[0, 50, 100, 150, 200]} ys={[0, 0.5, 1]} fy={(v) => pct(v)} xName="steps, share left upwards" />{([[EVEN, "var(--mark-data)", "even"], [LEFT, "var(--lab)", "cosine"]] as const).map(([q, ink, n]) => <path key={n} d={`M${r2(x_(0))} ${r2(y(1))}` + q.map((v, i) => `L${r2(x_(i + 1))} ${r2(y(v))}`).join("")} fill="none" stroke={ink} strokeWidth={n === k ? 3 : 1.6} opacity={n === k ? 1 : 0.45} />)}<circle cx={r2(x_(t))} cy={r2(y(t ? L[t - 1] : 1))} r={6} fill={k === "even" ? "var(--mark-data)" : "var(--lab)"} stroke="var(--surface)" strokeWidth={2} /></>; }}
      </Plot>
      <Slider label="step" show={t} value={t} min={0} max={200} step={1} onChange={setT} />
      <div style={{ ...row, marginTop: 11 }}><Tile label="left of the picture" value={pct(t ? L[t - 1] : 1, 1)} /><Tile label="steps in which there’s really something to learn" value={`${useful(L)} of 200`} note="between 5% and 95% left" color={useful(L) > 130 ? "var(--good)" : undefined} /></div>
      <div role="status" style={say}>{k === "even" ? "The picture is gone early. In nearly half of the steps, there’s nothing but noise, and the network practises on nothing." : "The picture disappears slowly and evenly. Nearly every step has something to teach."}</div>
    </LabBox>
  );
}
