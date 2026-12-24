"use client";

import { useState } from "react";

// Numbered wagons arrive in order and can be shunted into a dead-end siding: a stack. The reader pushes
// and pops to send them off in a wanted order. Some orders cannot be made, and the lab says so at the
// moment it becomes true: the wanted wagon is inside with another one on top of it.

const TARGETS = [[2, 1, 4, 3], [3, 1, 4, 2], [3, 4, 2, 1], [2, 4, 1, 3], [4, 3, 2, 1]];
const N = 4, S = 38, STEP = 43, RAIL = 26, SIDING = 188, PIT = RAIL + S + 11;

/** Replay a list of moves: P pushes the next wagon, O pops the top one. */
function replay(moves: string) {
  const out: number[] = [], inside: number[] = [];
  let next = 1;
  for (const m of moves) {
    if (m === "P") inside.push(next++);
    else out.push(inside.pop()!);
  }
  return { out, inside, next };
}

export function StackYardLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [moves, setMoves] = useState("");
  const target = TARGETS[pick];
  const { out, inside, next } = replay(moves);
  const top = inside[inside.length - 1];
  const slip = out.findIndex((v, i) => v !== target[i]);
  const want = target[out.length];
  const stuck = slip < 0 && inside.includes(want) && top !== want;
  const done = slip < 0 && out.length === N;

  const say = done ? `Done, in ${moves.length} moves: each wagon goes in once and out once.`
    : slip >= 0 ? `${out[slip]} has left, but ${target[slip]} was wanted. Press Back.`
    : stuck ? `Stuck. ${want} is next, and ${top} is on top of it. ${top} isn't allowed out before ${want}, so this order can't be made.`
    : moves === "" ? `${want} has to leave first. What has to go in before you can let it out?`
    : `Next to leave: ${want}.`;

  // where each wagon is: gone on the left, inside the siding, or waiting on the right
  const spot = (w: number) => {
    const o = out.indexOf(w), i = inside.indexOf(w);
    return o >= 0 ? { x: 4 + o * STEP, y: RAIL } : i >= 0 ? { x: SIDING, y: PIT + (N - 1 - i) * STEP } : { x: SIDING + 54 + (w - next) * STEP, y: RAIL };
  };
  const H = PIT + N * STEP + 6;

  return (
    <div className="not-prose">
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 7 }}>Wanted order</div>
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {TARGETS.map((t, i) => (
          <button key={i} className={`pick${i === pick ? " on" : ""}`} style={i === pick ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === pick} onClick={() => { setPick(i); setMoves(""); }}>
            {t.join(" ")}
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 420 ${H}`} style={{ display: "block", width: "100%", maxWidth: 520, height: "auto", margin: "0 auto" }} role="img" aria-label={`Gone: ${out.join(" ") || "none"}. In the siding, bottom to top: ${inside.join(" ") || "none"}.`}>
        <text x={4} y={15} fontSize={15.5} fill="var(--muted)">gone</text>
        <text x={SIDING + 54} y={15} fontSize={15.5} fill="var(--muted)">arriving</text>
        <line x1={0} x2={420} y1={RAIL + S + 5} y2={RAIL + S + 5} stroke="var(--border-strong)" strokeWidth={2} />
        <path d={`M${SIDING - 6} ${RAIL + S + 6} V${H - 2} H${SIDING + S + 6} V${RAIL + S + 6}`} fill="var(--surface-2)" stroke="var(--border-strong)" strokeWidth={2} />
        <text x={SIDING - 14} y={H - 10} fontSize={15.5} textAnchor="end" fill="var(--muted)">the siding</text>
        {Array.from({ length: N }, (_, i) => i + 1).map((w) => {
          const { x, y } = spot(w), isTop = w === top, buried = stuck && w === want, gone = out.includes(w);
          return (
            <g key={w}>
              <rect x={x} y={y} width={S} height={S} rx={8} strokeWidth={1.8}
                fill={buried ? "var(--c-neural)" : isTop ? accent : gone ? `color-mix(in srgb, ${accent} 22%, var(--surface))` : "var(--surface)"}
                stroke={buried ? "var(--c-neural)" : isTop || gone ? accent : "var(--border-strong)"} />
              <text x={x + S / 2} y={y + 25} textAnchor="middle" fontSize={17} fontWeight={700} fill={buried || isTop ? "var(--surface)" : "var(--ink)"}>{w}</text>
            </g>
          );
        })}
      </svg>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "14px 0 10px" }}>
        <button className="btn btn-fam" disabled={next > N} onClick={() => setMoves(moves + "P")}>{next > N ? "Push" : `Push ${next}`}</button>
        <button className="btn btn-fam" disabled={!inside.length} onClick={() => setMoves(moves + "O")}>{inside.length ? `Pop ${top}` : "Pop"}</button>
        <button className="btn" disabled={!moves} onClick={() => setMoves(moves.slice(0, -1))}>Back</button>
        <button className="btn" disabled={!moves} onClick={() => setMoves("")}>Restart</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", minHeight: 45 }}>{say}</div>
    </div>
  );
}
