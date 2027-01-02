"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { asPicture, LEFT, T } from "@/lib/diffuse";
import { DIGITS } from "@/lib/convo";

// A digit is ruined in 200 small steps. Scrub through them, forwards and backwards.

export function ruined(px: number[], t: number, seed: number) { const r = mulberry32(seed), a = t ? LEFT[t - 1] : 1; return px.map((v) => Math.sqrt(a) * (v * 2 - 1) + Math.sqrt(1 - a) * bell(r)); }

export function RuinLab() {
  const [t, setT] = useState(40);
  const [n, setN] = useState(0);
  const D = DIGITS(), d = D[n % D.length], x = useMemo(() => d.px.flat(), [d]), a = t ? LEFT[t - 1] : 1, z = ruined(x, t, 77 + n);
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: 22, alignItems: "center" }}>
        <div style={{ width: 190, flex: "none", margin: "0 auto" }}><Photo grid={asPicture(z)} max={1} label={`a ${d.y} after ${t} steps of ruin`} /></div>
        <div style={{ flex: "1 1 280px" }}>
          <Slider label="steps of ruin" show={`${t} of ${T}`} value={t} min={0} max={T} step={1} onChange={setT} />
          <Slider label="another digit" show={t > 130 ? "a …?" : `a ${d.y}`} value={n} min={0} max={Math.min(D.length, 20) - 1} step={1} onChange={setN} />
          <div style={{ display: "flex", height: 28, borderRadius: 9, overflow: "hidden", margin: "12px 0 5px" }}><span style={{ width: pct(a, 1), background: "var(--lab)", transition: "width var(--t-1) linear" }} /><span style={{ flex: 1, background: "var(--mark-neural)", opacity: 0.7 }} /></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)" }}><span>digit, {pct(a)}</span><span>noise, {pct(1 - a)}</span></div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 6, margin: "17px 0 12px" }}>{Array.from({ length: 8 }, (_, i) => Math.round((i / 7) * T)).map((q) => <button key={q} onClick={() => setT(q)} aria-label={`step ${q}`} style={{ border: q === t ? "2.5px solid var(--lab)" : "2.5px solid transparent", borderRadius: 10, padding: 1, background: "none", cursor: "pointer", color: "var(--muted)", fontSize: 12 }}><Photo grid={asPicture(ruined(x, q, 77 + n))} max={1} label="" style={{ borderRadius: 7 }} />{q}</button>)}</div>
      <div style={row}><Tile label="of the digit" value={pct(a, a < 0.1 ? 1 : 0)} note="of the variance is left" /><Tile label="could you still read it?" value={a > 0.45 ? "yes" : a > 0.12 ? "with effort" : "no"} /></div>
      <div role="status" style={say}>{t === 0 ? "Untouched. Now take it apart." : t < 60 ? "A little dirt. One step more or less, and you’d hardly see a difference. That’s the point: each step back is easy as well." : t < 150 ? "Try to say what a clean version would look like. You’re doing now what the network will learn." : "Pure noise. Nothing in it tells you which digit it was. And it’s the same noise for every digit."}</div>
    </LabBox>
  );
}
