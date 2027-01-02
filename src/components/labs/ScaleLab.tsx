"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Tile, Keys, row, say, r2, num } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// Four sizes of the same model, four amounts of text, the same number of steps (scripts/llm_nets.py, part "scale").

export const S = facts.scale as unknown as { letters: number[]; weights: number[]; bits: Record<string, number[]>; "steps at 64": Record<string, number> };
export const D = ["16", "32", "64", "128"];
const INK = ["color-mix(in srgb, var(--lab) 35%, var(--muted))", "color-mix(in srgb, var(--lab) 60%, var(--muted))", "color-mix(in srgb, var(--lab) 85%, var(--ink))", "var(--mark-neural)"];
const short = (n: number) => (n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n));

export function ScaleLab() {
  const [by, setBy] = useState<"text" | "size">("text");
  const [i, setI] = useState(3), [j, setJ] = useState(3);
  const all = Object.values(S.bits).flat(), lo = Math.min(...all) - 0.12, hi = Math.max(...all) + 0.12, H = 290;
  const series = by === "text" ? D.map((d, a) => ({ name: `${short(S.weights[a])} weights`, ink: INK[a], pts: S.letters.map((n, b) => [n, S.bits[d][b]] as const) })) : S.letters.map((n, b) => ({ name: `${short(n)} letters`, ink: INK[b], pts: D.map((d, a) => [S.weights[a], S.bits[d][b]] as const) }));
  const xs = by === "text" ? S.letters : S.weights;
  return (
    <LabBox>
      <Choose label="from left to right" value={by} options={[["text", "more text"], ["size", "a larger model"]] as const} onChange={setBy} />
      <div style={{ marginTop: 12 }}><Keys items={series.map((s) => ({ ink: s.ink, name: s.name }))} /></div>
      <Plot h={H} label="Bits for each letter against size or text, both on a scale of factors">
        {(w) => {
          const r = w - 14, a = Math.log(xs[0]), z = Math.log(xs[xs.length - 1]), x = (v: number) => 50 + ((Math.log(v) - a) / (z - a)) * (r - 62), y = (v: number) => 24 + ((hi - v) / (hi - lo)) * (H - 68);
          return (
            <>
              <Axes x={x} y={y} box={{ l: 40, r, t: 24, b: H - 44 }} xs={xs} ys={[2, 2.5, 3, 3.5].filter((v) => v > lo && v < hi)} fx={short} xName={by === "text" ? "letters of training text, each step ten times more" : "weights"} yName="bits for each letter" />
              {series.map((s, k) => <g key={s.name}><path d={s.pts.map(([p, q], m) => `${m ? "L" : "M"}${r2(x(p))} ${r2(y(q))}`).join("")} fill="none" stroke={s.ink} strokeWidth={2.5} strokeLinejoin="round" />{s.pts.map(([p, q], m) => { const me = by === "text" ? k === i && m === j : k === j && m === i; return <circle key={m} cx={r2(x(p))} cy={r2(y(q))} r={me ? 8 : 5} fill={s.ink} stroke="var(--surface)" strokeWidth={2} style={{ cursor: "pointer" }} onClick={() => { if (by === "text") { setI(k); setJ(m); } else { setJ(k); setI(m); } }} />; })}</g>)}
            </>
          );
        }}
      </Plot>
      <div style={{ ...row, marginTop: 10 }}><Tile label="this one" value={S.bits[D[i]][j].toFixed(2)} note={`${num(S.weights[i])} weights, ${num(S.letters[j])} letters`} /><Tile label="four times the weights would give" value={i < 3 ? S.bits[D[i + 1]][j].toFixed(2) : "–"} /><Tile label="ten times the text would give" value={j < 3 ? S.bits[D[i]][j + 1].toFixed(2) : "–"} /></div>
      <div role="status" style={say}>{j === 0 ? "Hardly any text. Here, a larger model only learns it by heart sooner." : i === 0 ? "A tiny model. More text soon stops helping, because it can’t hold more." : "Click on other points. The gain from each further step gets smaller, but it doesn’t stop."}</div>
    </LabBox>
  );
}
