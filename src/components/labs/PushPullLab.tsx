"use client";

import { useState } from "react";
import { LabBox, Tile, row, say, doIt, signed } from "@/components/labKit";
import { Plane, Arrow, Tags, planeOf, type V } from "@/components/plane";

// One step of learning with wrong pairs, in two dimensions. The true neighbour is pulled towards the word, three random words
// are pushed away. p = 1 / (1 + e^(-dot)), and each arrow moves by rate * (target - p) * the other one.

export const RATE = 0.4;
export const START: { word: V; ctx: { name: string; at: V; yes: boolean }[] } = {
  word: [1, 0.4],
  ctx: [{ name: "hot", at: [-0.4, 1], yes: true }, { name: "engine", at: [1.3, 0.9], yes: false }, { name: "hockey", at: [0.9, -1], yes: false }, { name: "church", at: [-1.1, -0.5], yes: false }],
};
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
export const prob = (a: V, b: V) => 1 / (1 + Math.exp(-dot(a, b)));
export function push(s: typeof START): typeof START {
  let g: V = [0, 0];
  const ctx = s.ctx.map((c) => { const e = (c.yes ? 1 : 0) - prob(s.word, c.at); g = [g[0] + e * c.at[0], g[1] + e * c.at[1]]; return { ...c, at: [c.at[0] + RATE * e * s.word[0], c.at[1] + RATE * e * s.word[1]] as V }; });
  return { word: [s.word[0] + RATE * g[0], s.word[1] + RATE * g[1]], ctx };
}
export const loss = (s: typeof START) => -s.ctx.reduce((t, c) => t + Math.log2(c.yes ? prob(s.word, c.at) : 1 - prob(s.word, c.at)), 0);
const P = planeOf([-2.6, 2.6], [-2, 2], 88);
const good = "var(--mark-trees)", bad = "var(--muted)", own = "var(--mark-neural)";

export function PushPullLab() {
  const [s, setS] = useState(START);
  const [n, setN] = useState(0);
  const go = (k: number) => { let q = s; for (let i = 0; i < k; i++) q = push(q); setS(q); setN(n + k); };
  return (
    <LabBox>
      <Plane p={P} max={460} label={`the word coffee and four other words after ${n} steps`}>
        {s.ctx.map((c) => <Arrow key={c.name} p={P} to={c.at} ink={c.yes ? good : bad} />)}
        <Arrow p={P} to={s.word} ink={own} w={4.2} />
        <Tags p={P} labels={[{ at: s.word, from: [0, 0] as V, text: "coffee", ink: "var(--c-neural)" }, ...s.ctx.map((c) => ({ at: c.at, from: [0, 0] as V, text: c.name, ink: c.yes ? "var(--c-trees)" : "var(--ink)" }))]} />
      </Plane>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center", margin: "4px 0 14px" }}>
        <button style={doIt} onClick={() => go(1)}>One step</button>
        <button style={{ ...doIt, background: "var(--surface-2)", color: "var(--ink)" }} onClick={() => go(10)}>Ten steps</button>
        <button style={{ ...doIt, background: "var(--surface-2)", color: "var(--ink)" }} onClick={() => { setS(START); setN(0); }}>Back to the start</button>
      </div>
      <div style={row}>{s.ctx.map((c) => <Tile key={c.name} label={<>coffee &amp; {c.name}</>} value={prob(s.word, c.at).toFixed(2)} note={`dot ${signed(dot(s.word, c.at))}, should be ${c.yes ? 1 : 0}`} color={(prob(s.word, c.at) > 0.5) === c.yes ? "var(--good)" : "var(--bad)"} />)}</div>
      <div role="status" style={say}>{n ? `After ${n} ${n === 1 ? "step" : "steps"}, the loss is ${loss(s).toFixed(2)}. It was ${loss(START).toFixed(2)} at the start.` : "“Hot” really stood next to “coffee”. The other three were drawn at random."}</div>
    </LabBox>
  );
}
