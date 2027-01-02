"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, num, signed } from "@/components/labKit";
import { Bars } from "@/components/textDraw";

// How often two words stand together, against how often they would by pure chance: N pairs of neighbours, a of them with the
// first word, b with the second. The surprise is log2 of the ratio.

export const N = 100000;
export const chance = (a: number, b: number) => (a * b) / N;
export const surprise = (k: number, a: number, b: number) => Math.log2(k / chance(a, b));

export function SurpriseLab() {
  const [b, setB] = useState(5000);
  const [k, setK] = useState(20);
  const a = 400, e = chance(a, b), s = surprise(k, a, b), top = Math.max(k, e, 40);
  return (
    <LabBox>
      <div style={{ fontSize: 14.5, color: "var(--ink)", lineHeight: 1.6, marginBottom: 12 }}>{num(N)} pairs of neighbours. In {a} of them, the first word is <b>coffee</b>.</div>
      <Slider label="pairs with the other word" show={num(b)} value={b} min={100} max={20000} step={100} onChange={setB} />
      <div style={{ marginTop: 10 }}><Slider label="pairs where the two stand together" show={k} value={k} min={1} max={100} step={1} onChange={setK} /></div>
      <div style={{ marginTop: 10 }}>
        <Bars top={top} wide={128} show={(v) => (v < 10 ? String(Math.round(v * 10) / 10) : String(Math.round(v)))} rows={[{ name: "together, counted", value: k }, { name: "together, by chance", value: e, dim: true }]} />
      </div>
      <div style={row}>
        <Tile label="counted ÷ chance" value={(k / e).toFixed(2)} />
        <Tile label="surprise, in bits" value={signed(s, 2, true)} color={s > 0.05 ? "var(--good)" : s < -0.05 ? "var(--bad)" : undefined} />
      </div>
      <div role="status" style={say}>{Math.abs(s) <= 0.05 ? "Exactly what chance would give. The pair says nothing about either word." : s > 0 ? `Together ${(k / e).toFixed(1)} times as often as chance would have it.` : "Less often than chance: the two rather avoid each other."}</div>
    </LabBox>
  );
}
