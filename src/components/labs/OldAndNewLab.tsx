"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, num, r2, Plot } from "@/components/labKit";
import facts from "@/data/llmFacts.json";

// A small model that knows forum posts learns the language of this site. What does it gain, and what does it lose?
// (scripts/llm_nets.py, part "borrow")

type B = { new: number; old: number; learn: number };
export const F = facts.borrow as unknown as { base: { new: number; old: number }; weights: number } & Record<string, B>;
export const WAYS = ["from nothing", "last layer", "thin 1", "thin 4", "thin 16", "everything"];
export const NAME: Record<string, string> = { "from nothing": "a new model, from nothing", "last layer": "only the last layer", "thin 1": "thin tables, r = 1", "thin 4": "thin tables, r = 4", "thin 16": "thin tables, r = 16", everything: "all weights" };
const INK: Record<string, string> = { "from nothing": "var(--muted)", "last layer": "var(--mark-data)", "thin 1": "color-mix(in srgb, var(--lab) 50%, var(--surface))", "thin 4": "color-mix(in srgb, var(--lab) 75%, var(--surface))", "thin 16": "var(--lab)", everything: "var(--mark-neural)" };

export function OldAndNewLab({ ways = WAYS }: { ways?: string[] }) {
  const [much, setMuch] = useState<"little" | "much">("little");
  const [on, setOn] = useState(ways[ways.length - 1]);
  const at = (w: string) => F[`${w} | ${much}`], pts = ways.map(at), xs = [...pts.map((p) => p.new), F.base.new], ys = [...pts.map((p) => p.old), F.base.old], x0 = Math.min(...xs) - 0.06, x1 = Math.max(...xs) + 0.1, y0 = Math.min(...ys) - 0.08, y1 = Math.max(...ys) + 0.1, H = 300, b = at(on);
  return (
    <LabBox>
      <Choose label="text to learn from" value={much} options={[["little", "30,000 letters, about 20 pages"], ["much", "all of this site"]] as const} onChange={setMuch} />
      <Plot h={H} label="Cost of new text from left to right, cost of old text upwards; less is better" style={{ marginTop: 14 }}>
        {(w) => { const x = (v: number) => 44 + ((v - x0) / (x1 - x0)) * (w - 60), y = (v: number) => 14 + ((y1 - v) / (y1 - y0)) * (H - 62), bx = x(F.base.new), by = y(F.base.old); return <>
          <rect x={44} y={14} width={r2(w - 60)} height={H - 62} rx={9} fill="var(--canvas)" stroke="var(--border-strong)" />
          <text x={50} y={H - 54} fontSize={12} fill="var(--good)">good at both</text>
          <text x={r2((w + 30) / 2)} y={H - 14} textAnchor="middle" fontSize={12.5} fill="var(--muted)">bits for each letter of this site</text>
          <text transform={`translate(28 ${r2((H - 40) / 2)}) rotate(-90)`} textAnchor="middle" fontSize={12.5} fill="var(--muted)">bits for each letter of the forum</text>
          {ways.filter((q) => q !== "from nothing").map((q) => <line key={q} x1={r2(bx)} y1={r2(by)} x2={r2(x(at(q).new))} y2={r2(y(at(q).old))} stroke={INK[q]} strokeWidth={q === on ? 2.6 : 1.4} opacity={q === on ? 1 : 0.45} />)}
          <circle cx={r2(bx)} cy={r2(by)} r={7} fill="var(--ink)" /><text x={r2(bx - 10)} y={r2(by + 20)} textAnchor="end" fontSize={12.5} fill="var(--ink)">before</text>
          {ways.map((q) => <circle key={q} cx={r2(x(at(q).new))} cy={r2(y(at(q).old))} r={q === on ? 10 : 7} fill={INK[q]} stroke={q === on ? "var(--ink)" : "var(--surface)"} strokeWidth={2} style={{ cursor: "pointer" }} onClick={() => setOn(q)} />)}
        </>; }}
      </Plot>
      <div className="picks" role="group" aria-label="what may learn" style={{ margin: "9px 0 12px" }}>{ways.map((q) => <button key={q} className="pick" aria-pressed={on === q} onClick={() => setOn(q)} style={{ background: "var(--surface-2)", boxShadow: on === q ? `inset 0 0 0 2px ${INK[q]}` : undefined }}><span aria-hidden style={{ display: "inline-block", width: 10, height: 10, borderRadius: 5, background: INK[q], marginRight: 7 }} />{NAME[q]}</button>)}</div>
      <div style={row}><Tile label="this site" value={b.new.toFixed(2)} note={`before: ${F.base.new.toFixed(2)}`} color={b.new < F.base.new ? "var(--good)" : "var(--bad)"} /><Tile label="the forum" value={b.old.toFixed(2)} note={`before: ${F.base.old.toFixed(2)}`} color={b.old > F.base.old + 0.05 ? "var(--bad)" : undefined} /><Tile label="weights that learn" value={num(b.learn)} note={`of ${num(F.weights)}`} /></div>
      <div role="status" style={say}>{on === "from nothing" ? "It starts with an empty head, and twenty pages aren’t enough to learn English." : b.old - F.base.old > 0.15 ? "It has learned the new text, and paid for it with some of the old." : "It has moved a little towards the new text and kept nearly all of the old."}</div>
    </LabBox>
  );
}
