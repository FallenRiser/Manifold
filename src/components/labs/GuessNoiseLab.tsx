"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { asPicture, guess, LEFT, net } from "@/lib/diffuse";
import { DIGITS } from "@/lib/convo";

// A clean digit, a known noise, and the mixture. The network sees only the mixture and guesses the noise. What's left when you
// take its guess away? Live, without telling it which digit it is.

const rows8 = (x: number[]) => Array.from({ length: 8 }, (_, i) => x.slice(i * 8, i * 8 + 8).map((v) => Math.round(v * 100) / 100));
export function look(px: number[], t: number, seed: number) {
  const r = mulberry32(seed), e = px.map(() => bell(r)), a = LEFT[t - 1], z = px.map((v, i) => Math.sqrt(a) * (v * 2 - 1) + Math.sqrt(1 - a) * e[i]), g = guess(net("digits"), z, t, 10, 11), clean = z.map((v, i) => (v - Math.sqrt(1 - a) * g[i]) / Math.sqrt(a));
  return { e, z, g, clean, noise: g.reduce((s, v, i) => s + (v - e[i]) ** 2, 0) / 64 };
}

export function GuessNoiseLab() {
  const [t, setT] = useState(70);
  const [n, setN] = useState(0);
  const [s, setS] = useState(1);
  const D = DIGITS(), d = D[n % D.length], x = useMemo(() => d.px.flat(), [d]), q = look(x, t, s * 53 + n);
  const cell = (name: string, g: number[][], signed: boolean, note?: string) => <figure style={{ margin: 0 }}><Photo grid={g} signed={signed} max={signed ? undefined : 1} label={name} /><figcaption style={{ fontSize: 13, textAlign: "center", marginTop: 5 }}>{name}{note && <span style={{ display: "block", color: "var(--muted)" }}>{note}</span>}</figcaption></figure>;
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px" }}><Slider label="step, so how much noise" show={t} value={t} min={5} max={195} step={5} onChange={setT} /><Slider label="another digit" show={`a ${d.y}`} value={n} min={0} max={Math.min(D.length, 30) - 1} step={1} onChange={setN} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(105px, 1fr))", gap: 14, margin: "16px 0" }}>
        {cell("what it sees", asPicture(q.z), false, "digit and noise, mixed")}
        {cell("the true noise", rows8(q.e), true, "only you know it")}
        {cell("its guess of the noise", rows8(q.g), true)}
        {cell("minus the guess", asPicture(q.clean), false, "what it believes lies behind")}
        {cell("the clean digit", d.px, false)}
      </div>
      <button className="pick" onClick={() => setS(s + 1)} style={{ background: "var(--surface-2)", marginBottom: 12 }}>other noise</button>
      <div style={row}><Tile label="the loss: squared error of its guess" value={q.noise.toFixed(2)} note="1.00 would be: always guess 0" color={q.noise < 0.35 ? "var(--good)" : undefined} /><Tile label="of the digit, there’s left" value={`${Math.round(LEFT[t - 1] * 100)}%`} /></div>
      <div role="status" style={say}>{t < 30 ? "Hardly any noise. That makes the noise hard to guess, and the digit is as good as clean anyway." : t < 130 ? "Compare the two coloured pictures. Where the noise is hidden by the digit, it has to know what digits look like." : "Nearly everything is noise, so guessing the noise is easy: it’s what it sees. But what lies behind is a rough dream, often a mean of several digits."}</div>
    </LabBox>
  );
}
