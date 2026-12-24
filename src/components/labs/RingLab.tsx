"use client";

import { useState } from "react";
import { CellRow } from "@/components/drawings";

// A queue in six fixed slots. Nothing ever moves: `front` and `rear` walk round the slots instead. The
// whole state is how many items have been taken and how many are waiting, so the two pointers and every
// slot are worked out from those. Full and empty give the same pair of pointers, which is the point.

const M = 6;
const f1 = (v: number) => Math.round(v * 10) / 10;
const spot = (i: number, R: number) => ({ x: f1(130 + R * Math.sin((i * Math.PI) / 3)), y: f1(118 - R * Math.cos((i * Math.PI) / 3)) });
const START = { taken: 2, size: 3 };

export function RingLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [{ taken, size }, set] = useState(START);
  const [spare, setSpare] = useState(false);
  const room = spare ? M - 1 : M;
  const front = taken % M, rear = (taken + size) % M;
  const slots = Array.from({ length: M }, (_, s) => { const i = (s - front + M) % M; return i < size ? taken + i + 1 : null; });
  const full = size === room;

  const say = size === 0 ? "Empty. front and rear are the same slot."
    : full && !spare ? "Full, and front and rear are the same slot again. That's also what empty looks like, so the two numbers alone can't tell you which it is."
    : full ? "Full: one step past rear is front. The spare slot is never used, so front = rear can only mean empty."
    : rear > 0 && rear < front ? `Wrapped round: item ${taken + size} went into slot ${(rear + M - 1) % M}, which an earlier item left free.`
    : "Nobody has moved. Only the two pointers do.";

  const change = (on: boolean) => { setSpare(on); if (on && size === M) set({ taken, size: M - 1 }); };
  const pointer = (name: string, at: number, ink: string, dy: number) => {
    const p = spot(at, 41);
    return <text x={p.x} y={p.y + 4 + dy} textAnchor="middle" fontSize={13} fontWeight={700} fill={ink}>{name}</text>;
  };

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {[["use every slot", false], ["keep one slot spare", true]].map(([name, v]) => (
          <button key={String(name)} className={`pick${v === spare ? " on" : ""}`} style={v === spare ? undefined : { background: "var(--surface-2)" }} aria-pressed={v === spare} onClick={() => change(v as boolean)}>{name}</button>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 26px", alignItems: "center" }}>
        <svg viewBox="0 0 260 236" style={{ flex: "1 1 230px", width: "100%", maxWidth: 300, minWidth: 0, height: "auto", margin: "0 auto" }} role="img" aria-label={`A ring of six slots with ${size} waiting. front is slot ${front}, rear is slot ${rear}.`}>
          <circle cx={130} cy={118} r={84} fill="none" stroke="var(--border-strong)" strokeWidth={1.6} />
          {slots.map((v, s) => {
            const p = spot(s, 84), first = s === front && v !== null;
            return (
              <g key={s}>
                <rect x={f1(p.x - 20)} y={f1(p.y - 20)} width={40} height={40} rx={9} strokeWidth={1.8} strokeDasharray={v === null ? "4 3" : undefined}
                  fill={first ? accent : v === null ? "var(--surface)" : `color-mix(in srgb, ${accent} 22%, var(--surface))`} stroke={v === null ? "var(--border-strong)" : accent} />
                <text x={p.x} y={p.y + (v === null ? 4 : 6)} textAnchor="middle" fontSize={v === null ? 12 : 17} fontWeight={v === null ? 400 : 700} fill={first ? "var(--surface)" : v === null ? "var(--muted)" : "var(--ink)"}>{v ?? s}</text>
              </g>
            );
          })}
          {pointer("front", front, accent, front === rear ? -8 : 0)}
          {pointer("rear", rear, "var(--c-neural)", front === rear ? 8 : 0)}
        </svg>
        <div style={{ flex: "1.1 1 250px", minWidth: 0 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 5 }}>The same six slots, as they sit in memory</div>
          <CellRow cells={slots} label="The slots in a row" tone={(i) => (slots[i] === null ? undefined : i === front ? "on" : "soft")} marks={{ front, rear }} accent={accent} max={270} />
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 14px", margin: "10px 0 0", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
            <span>waiting</span><b>{size}</b>
            <span>front</span><b>slot {front}</b>
            <span>rear, the next free slot</span><b>({front} + {size}) mod {M} = {rear}</b>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "16px 0 10px" }}>
        <button className="btn btn-fam" disabled={full} onClick={() => set({ taken, size: size + 1 })}>{full ? "No room" : `Add ${taken + size + 1}`}</button>
        <button className="btn btn-fam" disabled={!size} onClick={() => set({ taken: taken + 1, size: size - 1 })}>{size ? `Take ${taken + 1}` : "Nothing to take"}</button>
        <button className="btn" onClick={() => set(START)}>Restart</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", minHeight: 45 }}>{say}</div>
    </div>
  );
}
