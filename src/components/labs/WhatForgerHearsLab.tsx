"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, Keys, row, say, r2, num } from "@/components/labKit";
import facts from "@/data/genFacts.json";

// A detective trains against a forger that stands still. How large is the lesson the forger would get? (scripts/gan_cases.py, "hears")

export const E = facts.hears as unknown as { steps: number[] } & Record<string, number[]>;
const LINES = [["the formula as it stands", "var(--mark-data)"], ["the usual change", "var(--lab)"], ["moving earth", "var(--good)"]] as const;

export function WhatForgerHearsLab() {
  const [i, setI] = useState(2);
  const all = LINES.flatMap(([k]) => E[k]).filter((v) => v > 0), lo = Math.floor(Math.log10(Math.min(...all))), hi = Math.ceil(Math.log10(Math.max(...all))), H = 270, n = E.steps.length;
  return (
    <LabBox accent="var(--c-dimred)">
      <Keys items={LINES.map(([name, ink]) => ({ ink, name }))} />
      <Plot h={H} label="Size of the forger's gradient while the detective gets better">
        {(w) => { const r = w - 12, x = (j: number) => 56 + (j / (n - 1)) * (r - 70), y = (v: number) => 14 + ((hi - Math.log10(Math.max(v, 10 ** lo))) / (hi - lo)) * (H - 58); return <><Axes x={x} y={(e) => y(10 ** e)} box={{ l: 48, r, t: 14, b: H - 44 }} xs={E.steps.map((_, j) => j)} ys={Array.from({ length: hi - lo + 1 }, (_, j) => lo + j)} fx={(j) => num(E.steps[j])} fy={(e) => (e >= 0 ? String(10 ** e) : (10 ** e).toFixed(-e))} xName="steps the detective has trained" /><line x1={r2(x(i))} x2={r2(x(i))} y1={14} y2={H - 44} stroke="var(--ink)" strokeDasharray="4 4" />{LINES.map(([k, ink]) => <g key={k}><path d={E[k].map((v, j) => `${j ? "L" : "M"}${r2(x(j))} ${r2(y(v))}`).join("")} fill="none" stroke={ink} strokeWidth={2.6} strokeLinejoin="round" /><circle cx={r2(x(i))} cy={r2(y(E[k][i]))} r={5.5} fill={ink} stroke="var(--surface)" strokeWidth={2} /></g>)}</>; }}
      </Plot>
      <Slider label="steps the detective has trained" show={num(E.steps[i])} value={i} min={0} max={n - 1} step={1} onChange={setI} />
      <div style={{ ...row, marginTop: 11 }}><Tile label="it takes a forgery for real with" value={`${(E["says real"][i] * 100).toFixed(E["says real"][i] < 0.01 ? 3 : 1)}%`} />{LINES.map(([k, ink]) => <Tile key={k} label={k} value={E[k][i] < 0.001 ? E[k][i].toExponential(0).replace("e-", " · 10^−") : +E[k][i].toPrecision(2)} color={ink} />)}</div>
      <div role="status" style={say}>{i <= 1 ? "The detective hasn’t learned much yet. All three have something to say." : i >= 5 ? "The better this detective gets, the less the forger learns from it. Except from the one that measures distances." : "Follow the three lines to the right."}</div>
    </LabBox>
  );
}
