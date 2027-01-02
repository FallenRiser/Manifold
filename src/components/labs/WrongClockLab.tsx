"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { asPicture, guess, LEFT, net } from "@/lib/diffuse";
import { DIGITS } from "@/lib/convo";

// The network is told how far the ruin has gone. What if you lie to it? Live.

export function told(px: number[], t: number, say_: number, seed: number) {
  const r = mulberry32(seed), a = LEFT[t - 1], b = LEFT[say_ - 1], e = px.map(() => bell(r)), z = px.map((v, i) => Math.sqrt(a) * (v * 2 - 1) + Math.sqrt(1 - a) * e[i]), g = guess(net("digits"), z, say_, 10, 11);
  return { z, clean: z.map((v, i) => (v - Math.sqrt(1 - b) * g[i]) / Math.sqrt(b)), loss: g.reduce((s, v, i) => s + (v - e[i]) ** 2, 0) / 64 };
}

export function WrongClockLab() {
  const [t, setT] = useState(80);
  const [c, setC] = useState(80);
  const [n, setN] = useState(3);
  const D = DIGITS(), d = D[n % D.length], x = useMemo(() => d.px.flat(), [d]), q = told(x, t, c, 9 + n), right = told(x, t, t, 9 + n);
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="how far it really is" show={`step ${t}`} value={t} min={10} max={190} step={10} onChange={(v) => { setT(v); setC(v); }} /><Slider label="what you tell the network" show={`step ${c}`} value={c} min={10} max={190} step={10} onChange={setC} /><Slider label="another digit" show={`a ${d.y}`} value={n} min={0} max={Math.min(D.length, 20) - 1} step={1} onChange={setN} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(112px, 1fr))", gap: 14, margin: "16px 0" }}>{([["what it sees", asPicture(q.z)], ["cleaned, told the truth", asPicture(right.clean)], ["cleaned, told your number", asPicture(q.clean)]] as const).map(([a, g]) => <figure key={a} style={{ margin: 0 }}><Photo grid={g} max={1} label={a} /><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{a}</figcaption></figure>)}</div>
      <div style={row}><Tile label="mistake with the true time" value={right.loss.toFixed(2)} color="var(--good)" /><Tile label="mistake with your number" value={q.loss.toFixed(2)} color={q.loss > right.loss * 1.3 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{c === t ? "It’s told the truth. Now move only the second slider." : c > t + 25 ? "You’ve told it there’s far more noise than there really is. The strokes stay, but it blows up every small mistake in its guess, and specks appear around the digit." : c < t - 25 ? "You’ve told it that it’s nearly clean. So it takes too little away, and a light grain stays." : "A small lie hardly matters."}</div>
    </LabBox>
  );
}
