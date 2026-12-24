"use client";

import { useState } from "react";

// Grow and prune a binary tree on fifteen fixed spots (the children of spot i are 2i + 1 and 2i + 2).
// Everything on the right is counted from the tree itself. One number refuses to move: leaves minus
// nodes with two children.

const ROWS = 4, SPOTS = 2 ** ROWS - 1, STEP = 44, GY = 58, R = 15;
const W = 2 ** (ROWS - 1) * STEP + 8, H = (ROWS - 1) * GY + 2 * R + 14;
const row = (i: number) => Math.floor(Math.log2(i + 1) + 1e-9);
const X = (i: number) => { const d = row(i); return 4 + ((i + 1 - 2 ** d + 0.5) * (W - 8)) / 2 ** d; };
const Y = (i: number) => R + 6 + row(i) * GY;
const START = [0, 1, 2, 3, 4, 9];
const PRESETS: { name: string; spots: number[] }[] = [
  { name: "start", spots: START },
  { name: "a line", spots: [0, 1, 4, 9] },
  { name: "two or none", spots: [0, 1, 2, 3, 4, 9, 10] },
  { name: "all full", spots: Array.from({ length: SPOTS }, (_, i) => i) },
];

export function TreeShapeLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [spots, setSpots] = useState(START);
  const has = new Set(spots);
  const kids = (i: number) => [2 * i + 1, 2 * i + 2].filter((k) => has.has(k)).length;
  const n = spots.length, leaves = spots.filter((i) => kids(i) === 0).length, two = spots.filter((i) => kids(i) === 2).length;
  const h = Math.max(...spots.map(row));

  const under = (i: number, top: number): boolean => i === top || (i > top && under(Math.floor((i - 1) / 2), top));
  const press = (i: number) => setSpots(has.has(i) ? (i === 0 ? spots : spots.filter((k) => !under(k, i))) : [...spots, i]);
  const button = (i: number, name: string) => ({
    role: "button", tabIndex: 0, "aria-label": name, style: { cursor: "pointer" }, onClick: () => press(i),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); press(i); } },
  });
  const open = Array.from({ length: SPOTS }, (_, i) => i).filter((i) => i > 0 && !has.has(i) && has.has(Math.floor((i - 1) / 2)));

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {PRESETS.map((p) => {
          const on = p.spots.length === n && p.spots.every((i) => has.has(i));
          return <button key={p.name} className={`pick${on ? " on" : ""}`} style={on ? undefined : { background: "var(--surface-2)" }} aria-pressed={on} onClick={() => setSpots(p.spots)}>{p.name}</button>;
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ flex: "1.4 1 290px", width: "100%", minWidth: 0, maxWidth: 440, height: "auto" }} role="group" aria-label={`A binary tree with ${n} nodes, height ${h}`}>
          {open.map((i) => <line key={`e${i}`} x1={X(Math.floor((i - 1) / 2))} y1={Y(Math.floor((i - 1) / 2))} x2={X(i)} y2={Y(i)} stroke="var(--border)" strokeWidth={1.4} strokeDasharray="3 4" />)}
          {spots.filter((i) => i > 0).map((i) => <line key={`l${i}`} x1={X(Math.floor((i - 1) / 2))} y1={Y(Math.floor((i - 1) / 2))} x2={X(i)} y2={Y(i)} stroke="var(--border-strong)" strokeWidth={2} />)}
          {open.map((i) => (
            <g key={`o${i}`} {...button(i, `Add a node on row ${row(i)}`)}>
              <circle cx={X(i)} cy={Y(i)} r={20} fill="transparent" />
              <circle cx={X(i)} cy={Y(i)} r={11} fill="var(--surface)" stroke="var(--border-strong)" strokeDasharray="3 3" />
              <text x={X(i)} y={Y(i) + 5} textAnchor="middle" fontSize={15} fill="var(--muted)">+</text>
            </g>
          ))}
          {spots.map((i) => {
            const k = kids(i);
            return (
              <g key={`n${i}`} {...(i ? button(i, `Cut off this node and everything below it, row ${row(i)}`) : {})}>
                <circle cx={X(i)} cy={Y(i)} r={R} fill={k === 2 ? accent : k === 0 ? `color-mix(in srgb, ${accent} 24%, var(--surface))` : "var(--surface)"} stroke={k === 1 ? "var(--border-strong)" : accent} strokeWidth={1.8} />
                <text x={X(i)} y={Y(i) + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill={k === 2 ? "var(--surface)" : "var(--ink)"}>{k}</text>
              </g>
            );
          })}
        </svg>
        <div style={{ flex: "1 1 210px", minWidth: 0 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "5px 14px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
            <span>nodes</span><b>{n}</b>
            <span>edges</span><b>{n - 1}</b>
            <span>height</span><b>{h}</b>
            <span>leaves (marked 0)</span><b>{leaves}</b>
            <span>nodes with two children (marked 2)</span><b>{two}</b>
            <span style={{ borderTop: "1px solid var(--border)", paddingTop: 5 }}>leaves − two-child nodes</span>
            <b style={{ borderTop: "1px solid var(--border)", paddingTop: 5, color: accent }}>{leaves - two}</b>
          </div>
          <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 10, lineHeight: 1.55 }}>
            A tree of height {h} holds {h === 0 ? "exactly 1 node" : `${h + 1} to ${2 ** (h + 1) - 1} nodes`}. Yours holds {n}.
          </div>
        </div>
      </div>
    </div>
  );
}
