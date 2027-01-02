"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Slider, Tile, row, say, num, r2 } from "@/components/labKit";

// How much memory do the stored keys and values take? layers x groups x numbers in a head x 2 x 2 bytes, for every word.
const LAYERS = 32, HEADS = 32, WIDE = 128, CARD = 24;
export const gigabytes = (words: number, groups: number, texts: number) => (LAYERS * groups * WIDE * 2 * 2 * words * texts) / 1e9;
const WORDS = [1000, 4000, 8000, 32000, 128000], show = (g: number) => (g < 1 ? `${Math.round(g * 1000)} MB` : g < 10 ? `${g.toFixed(1)} GB` : `${num(Math.round(g))} GB`);
export function SharedKeysLab() {
  const [i, setI] = useState(2), [g, setG] = useState(32), [t, setT] = useState(4), G = gigabytes(WORDS[i], g, t), fits = Math.floor(CARD / gigabytes(WORDS[i], g, 1));
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="how many sets of keys and values" value={g} options={[[32, "32 heads, 32 sets"], [8, "8 sets, shared by 4 each"], [1, "1 set for all"]] as const} onChange={setG} />
      <div style={{ ...row, margin: "12px 0" }}>
        <Slider label="length of each text" show={`${num(WORDS[i])} words`} value={i} min={0} max={WORDS.length - 1} step={1} onChange={setI} />
        <Slider label="texts at the same time" show={t} value={t} min={1} max={32} step={1} onChange={setT} />
      </div>
      <Plot h={118} label={`32 heads ask their own questions and look into ${g} sets of keys`}>{(w) => {
        const x = (h: number) => 10 + (h + 0.5) * ((w - 20) / HEADS), each = HEADS / g;
        return (
          <>
            {Array.from({ length: HEADS }, (_, h) => { const k = Math.floor(h / each), kx = x(k * each + (each - 1) / 2); return <line key={h} x1={r2(x(h))} y1={34} x2={r2(kx)} y2={80} stroke="var(--border-strong)" strokeWidth={1.4} />; })}
            {Array.from({ length: HEADS }, (_, h) => <circle key={h} cx={r2(x(h))} cy={28} r={r2(Math.min(7, (w - 20) / HEADS / 2.6))} fill="var(--lab)" />)}
            {Array.from({ length: g }, (_, k) => { const kx = x(k * each + (each - 1) / 2), s = Math.min(16, ((w - 20) / HEADS) * 0.75); return <rect key={k} x={r2(kx - s / 2)} y={80} width={r2(s)} height={18} rx={4} fill="var(--mark-data)" />; })}
            <text x={10} y={13} fontSize={12.5} fill="var(--muted)">32 questions</text><text x={10} y={114} fontSize={12.5} fill="var(--muted)">{g} set{g > 1 ? "s" : ""} of keys and values to store</text>
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="memory for keys and values" value={show(G)} color={G > CARD ? "var(--bad)" : "var(--good)"} note={G > CARD ? `more than a card with ${CARD} GB holds` : `a card has ${CARD} GB`} />
        <Tile label="texts of this length that fit" value={num(fits)} note="without counting the weights" />
      </div>
      <div role="status" style={say}>{g === 32 ? "Each head keeps its own keys and values for every word it has read. That adds up fast." : `The same ${HEADS} questions, but ${g === 1 ? "all of them look into one set" : "four heads each look into the same set"}. ${HEADS / g} times less to store, and ${HEADS / g} times less to fetch from memory for every new word.`}</div>
    </LabBox>
  );
}
