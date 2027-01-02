"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { LANDS, walk, arrives, type Parts } from "@/lib/optim";
import { Ground, pathD, until, px, py } from "@/components/labs/DescentLab";

// Put an optimiser together from four parts and send it over all four landscapes at once with one step size.

const CHOICES: { [K in keyof Parts]: readonly (readonly [Parts[K], string])[] } = {
  take: [["plain", "the slope as it is"], ["clipped", "at most length 1"]],
  memory: [["none", "nothing"], ["ball", "a rolling ball"], ["ahead", "a ball that looks ahead"], ["mean", "a fading mean"]],
  scale: [["none", "not at all"], ["all", "all slopes so far"], ["recent", "recent slopes"], ["sign", "only the sign"]],
  pace: [["constant", "constant"], ["cooling", "cooling"], ["warm", "warm-up and cooling"]],
};
const ASK: Record<keyof Parts, string> = { take: "1. Which slope?", memory: "2. What does it remember?", scale: "3. How does it scale each weight?", pace: "4. How does the step size change?" };
export const nameOf = (p: Parts) => {
  const k = `${p.memory} ${p.scale}`, n: Record<string, string> = { "none none": "plain descent", "ball none": "momentum", "ahead none": "Nesterov", "none all": "AdaGrad", "none recent": "RMSProp", "mean recent": "Adam", "none sign": "sign descent", "mean sign": "close to Lion", "ahead recent": "close to Nadam" };
  return n[k] ? n[k] + (p.take === "clipped" ? " with clipping" : "") : "your own, it has no name";
};
export const STEPS = 300;
export const trial = (p: Parts, rate: number) => Object.values(LANDS).map((l) => { const path = walk(l, p, { rate, steps: STEPS }); return { land: l, path, n: arrives(l, path, STEPS, 0.01) }; });

export function MixerLab() {
  const [p, setP] = useState<Parts>({ take: "plain", memory: "none", scale: "none", pace: "constant" });
  const [lr, setLr] = useState(-1);
  const rate = +(10 ** lr).toPrecision(2), runs = useMemo(() => trial(p, rate), [p, rate]), done = runs.filter((r) => r.n !== null).length;
  return (
    <LabBox accent="var(--c-data)">
      {(Object.keys(CHOICES) as (keyof Parts)[]).map((k) => <div key={k} style={{ marginBottom: 11 }}><div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 5 }}>{ASK[k]}</div><Choose label={ASK[k]} value={p[k] as string} options={CHOICES[k] as readonly (readonly [string, string])[]} onChange={(v) => setP({ ...p, [k]: v })} /></div>)}
      <Slider label="step size" show={rate} value={lr} min={-2.6} max={0.3} step={0.05} onChange={setLr} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 12, margin: "12px 0" }}>
        {runs.map(({ land, path, n }) => { const e = path[path.length - 1], out = path.length <= STEPS || Math.max(...e.map(Math.abs)) > 50; return (
          <div key={land.name}>
            <Ground land={Object.keys(LANDS).find((k) => LANDS[k] === land)!} label={`path in the ${land.name}`}><path d={pathD(until(path))} fill="none" stroke="var(--mark-neural)" strokeWidth={3.4} strokeLinejoin="round" />{!out && <circle cx={px(e[0])} cy={py(e[1])} r={10} fill="var(--mark-neural)" stroke="var(--canvas)" strokeWidth={3} />}</Ground>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, marginTop: 4, color: "var(--muted)" }}><span>{land.name}</span><b style={{ color: n !== null ? "var(--good)" : "var(--bad)" }}>{n !== null ? `${n} steps` : out ? "flew off" : "not there"}</b></div>
          </div>); })}
      </div>
      <div style={row}><Tile label="you've built" value={<span style={{ fontSize: 21 }}>{nameOf(p)}</span>} /><Tile label="landscapes solved" value={`${done} of 4`} color={done === 4 ? "var(--good)" : undefined} note={done === 4 ? `${runs.reduce((s, r) => s + r.n!, 0)} steps in all` : `in at most ${STEPS} steps each`} /></div>
      <div role="status" style={say}>{done === 4 ? "One step size, four landscapes, all solved. Can you do it in fewer steps?" : "Change one part at a time, and watch which landscape it helps."}</div>
    </LabBox>
  );
}
