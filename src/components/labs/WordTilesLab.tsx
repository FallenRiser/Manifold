"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";

// A tiny painter: 12 by 12 places, each one asks the words of a sentence. The questions are made up by hand, so that the idea can
// be seen without a real network. The looks say where, the words say what.

const S = 12;
type Thing = "ball" | "cube" | "tree";
type Ground = "grass" | "sand" | "water";
type Ink = "red" | "blue" | "yellow";
const INKS: Record<Ink, number[]> = { red: [214, 64, 54], blue: [58, 104, 214], yellow: [240, 190, 50] };
const GROUND: Record<Ground, number[]> = { grass: [86, 158, 74], sand: [222, 196, 140], water: [70, 150, 190] };
const SKY = [206, 224, 238];
const inside: Record<Thing, (x: number, y: number) => boolean> = { ball: (x, y) => Math.hypot(x - 5.5, y - 5.5) < 3, cube: (x, y) => Math.abs(x - 5.5) < 2.6 && Math.abs(y - 5.5) < 2.6, tree: (x, y) => (y < 7 && Math.abs(x - 5.5) < 0.8 + (y - 2) * 0.55 && y >= 2) || (y >= 7 && y < 9 && Math.abs(x - 5.5) < 1) };
/** how much each place looks at [colour, thing, ground, the rest] */
export function looks(thing: Thing) {
  return Array.from({ length: S * S }, (_, i) => { const x = i % S, y = Math.floor(i / S), a = inside[thing](x, y) ? 2.6 : -1.5, g = y > 8 ? 2.4 : -1.5, near = Math.hypot(x - 5.5, y - 5.5) < 4.6 ? 0.2 : -1.2, e = [a + near * 0.3, a + 0.4, a > 0 ? -2 : g, 0.6].map(Math.exp), t = e.reduce((p, q) => p + q, 0); return e.map((v) => v / t); });
}
export function paint(L: number[][], ink: Ink, ground: Ground) {
  return L.map(([c, t, g, r]) => { const w = c + t + g + r; return [0, 1, 2].map((k) => Math.round((INKS[ink][k] * (c + t) + GROUND[ground][k] * g + SKY[k] * r) / w)); });
}
const rgb = (p: number[]) => `rgb(${p.join(",")})`;

export function WordTilesLab() {
  const [ink, setInk] = useState<Ink>("red");
  const [thing, setThing] = useState<Thing>("ball");
  const [ground, setGround] = useState<Ground>("grass");
  const [word, setWord] = useState(1);
  const [kept, setKept] = useState<Thing | null>(null);
  const L = looks(kept ?? thing), P = paint(L, ink, ground), words = ["a", ink, thing, "on", ground], col = [3, 0, 1, 3, 2][word], top = L.map((v) => v[col]), n = top.filter((v) => v > 0.4).length;
  const board = (label: string, fill: (i: number) => string, dim?: (i: number) => number) => <figure style={{ margin: 0 }}><div role="img" aria-label={label} style={{ display: "grid", gridTemplateColumns: `repeat(${S}, 1fr)`, gap: 1, borderRadius: 10, overflow: "hidden", background: "var(--canvas)" }}>{L.map((_, i) => <span key={i} style={{ aspectRatio: "1", background: fill(i), opacity: dim ? dim(i) : 1, transition: "background var(--t-2) linear, opacity var(--t-2) linear" }} />)}</div><figcaption style={{ fontSize: 13, color: "var(--muted)", textAlign: "center", marginTop: 5 }}>{label}</figcaption></figure>;
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px" }}><Choose label="colour" value={ink} options={[["red", "red"], ["blue", "blue"], ["yellow", "yellow"]] as const} onChange={setInk} /><Choose label="thing" value={thing} options={[["ball", "ball"], ["cube", "cube"], ["tree", "tree"]] as const} onChange={setThing} /><Choose label="ground" value={ground} options={[["grass", "grass"], ["sand", "sand"], ["water", "water"]] as const} onChange={setGround} /></div>
      <div style={{ marginTop: 11 }}><Choose label="where to look" value={kept ? "keep" : "own"} options={[["own", "worked out from the words"], ["keep", `kept from "${kept ?? thing}"`]] as const} onChange={(v) => setKept(v === "keep" ? thing : null)} /></div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "15px 0 6px" }}>Tap a word: who looks at it?</div>
      <div className="picks" role="group" aria-label="words of the order">{words.map((w, i) => <button key={i} className={`pick${word === i ? " on" : ""}`} aria-pressed={word === i} onClick={() => setWord(i)} style={{ ["--ask" as string]: "var(--lab)", ...(word === i ? {} : { background: "var(--surface-2)" }) }}>{w}</button>)}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 18, margin: "15px auto", maxWidth: 560 }}>{board("the picture", (i) => rgb(P[i]))}{board(`who looks at “${words[word]}”`, () => "var(--lab)", (i) => Math.round((0.04 + 0.96 * top[i]) * 100) / 100)}</div>
      <div style={row}><Tile label={`places that look mostly at “${words[word]}”`} value={`${n} of ${S * S}`} /><Tile label="the strongest look" value={pct(Math.max(...top))} /></div>
      <div role="status" style={say}>{kept && kept !== thing ? `The word says “${thing}”, but the places still look as they did for “${kept}”. So the outline stays, and only what goes into it is new.` : word === 1 ? `The colour word gets looked at by the same places as “${thing}”. That’s how the ${ink} finds its way into the ${thing}.` : word === 0 || word === 3 ? "Small words get what’s left over: the places that nobody else has a claim on." : "Bright means: this place takes its answer mostly from this word."}</div>
    </LabBox>
  );
}
