"use client";

import { useState } from "react";
import { Choose, LabBox, Plot, Slider, Tile, row, signed } from "@/components/labKit";

// A small stretch around x goes through two functions, one after the other. All three number lines have the same scale, so
// what you see growing or shrinking is the real stretch. The two measured stretches multiply to the whole one exactly, at any
// size of the nudge, and as the nudge shrinks they turn into the two slopes of the chain rule.

type Pair = { key: string; name: string; u: (x: number) => number; y: (u: number) => number; inside: string; outside: string; lo: number; hi: number; start: number };
const PAIRS: Pair[] = [
  { key: "sin", name: "sin(3x)", u: (x) => 3 * x, y: Math.sin, inside: "u = 3x", outside: "y = sin u", lo: -1.5, hi: 1.5, start: 0 },
  { key: "exp", name: "e^(−x²)", u: (x) => -x * x, y: Math.exp, inside: "u = −x²", outside: "y = eᵘ", lo: -2, hi: 2, start: 0.8 },
  { key: "sq", name: "(2x − 1)²", u: (x) => 2 * x - 1, y: (u) => u * u, inside: "u = 2x − 1", outside: "y = u²", lo: -0.5, hi: 1.5, start: 1.2 },
  { key: "root", name: "√(1 + x²)", u: (x) => 1 + x * x, y: Math.sqrt, inside: "u = 1 + x²", outside: "y = √u", lo: -1.9, hi: 1.9, start: 1 },
];
const NUDGES = [[0.4, "nudge 0.4"], [0.1, "nudge 0.1"], [0.01, "nudge 0.01"]] as const;
const REACH = 5, H = 262, ROWS = [44, 132, 220], INKS = ["var(--mark-regression)", "var(--mark-neural)", "var(--mark-fundamentals)"];
/** the stretch from x − d/2 to x + d/2, after no step, one step and two */
const pass = (p: Pair, x: number, d: number) => { const e = [x - d / 2, x + d / 2], u = e.map(p.u); return [e, u, u.map(p.y)]; };

export function NudgeChainLab() {
  const [k, setK] = useState("sin");
  const [x, setX] = useState(0);
  const [d, setD] = useState<number>(0.4);
  const p = PAIRS.find((v) => v.key === k)!, ends = pass(p, x, d), len = ends.map(([a, b]) => b - a);
  const first = len[1] / len[0], second = Math.abs(len[1]) < 1e-12 ? null : len[2] / len[1], whole = len[2] / len[0];
  const show = (v: number | null) => (v === null ? "–" : `× ${signed(v, 2) || "0.00"}`);
  const names = ["x", p.inside, p.outside];

  return (
    <LabBox accent="var(--c-fundamentals)">
      <div style={{ display: "grid", gap: 10 }}>
        <Choose label="the function" options={PAIRS.map((v) => [v.key, v.name] as const)} value={k} onChange={(v) => { setK(v); setX(PAIRS.find((q) => q.key === v)!.start); }} />
        <Choose label="the size of the nudge" options={NUDGES} value={d} onChange={setD} />
      </div>
      <Plot h={H} label={`a stretch of ${d} around x = ${x}, after the first and after the second function`} style={{ marginTop: 6 }}>{(w) => {
        const X = (v: number) => w / 2 + (v / REACH) * (w / 2 - 8), f = (v: number) => X(v).toFixed(1);
        return (
          <g>
            {[0, 1].map((i) => <path key={i} d={`M${f(ends[i][0])} ${ROWS[i]}L${f(ends[i][1])} ${ROWS[i]}L${f(ends[i + 1][1])} ${ROWS[i + 1]}L${f(ends[i + 1][0])} ${ROWS[i + 1]}Z`} fill={`color-mix(in srgb, ${INKS[i + 1]} 30%, transparent)`} stroke={INKS[i + 1]} strokeWidth={0.8} />)}
            {ROWS.map((y, i) => (
              <g key={y}>
                <line x1={4} x2={w - 4} y1={y} y2={y} stroke="var(--border-strong)" strokeWidth={1.4} />
                {[-4, -2, 0, 2, 4].map((v) => <g key={v}><line x1={f(v)} x2={f(v)} y1={y - 4} y2={y + 4} stroke="var(--border-strong)" strokeWidth={1.4} /><text x={f(v)} y={y + 20} textAnchor="middle" fontSize={12.5} fill="var(--muted)">{signed(v, 0) || "0"}</text></g>)}
                <line x1={f(ends[i][0])} x2={f(ends[i][1])} y1={y} y2={y} stroke={INKS[i]} strokeWidth={8} />
                <circle cx={f(ends[i][1])} cy={y} r={5.5} fill={INKS[i]} stroke="var(--surface)" strokeWidth={1.6} />
                <text x={6} y={y - 14} fontSize={15} fontWeight={700} fill="var(--ink)" style={{ paintOrder: "stroke", stroke: "var(--ground, var(--surface))", strokeWidth: 5, strokeLinejoin: "round" }}>{names[i]}</text>
              </g>
            ))}
          </g>
        );
      }}</Plot>
      <Slider label="Where you nudge" show={`x = ${signed(x, 2) || "0"}`} value={x} min={p.lo} max={p.hi} step={0.05} onChange={(v) => setX(Math.round(v * 100) / 100)} />
      <div style={{ ...row, marginTop: 12 }} role="status">
        <Tile label="First step stretches" value={show(first)} color="var(--c-neural)" />
        <Tile label="Second step stretches" value={show(second)} color="var(--c-fundamentals)" />
        <Tile label="Both together" value={show(whole)} />
      </div>
    </LabBox>
  );
}
