"use client";

import { useState } from "react";
import D from "@/data/neo/learned.json";
import { HAZ, SAFE, say } from "@/components/capstone/neo";

// Four columns, one of them random numbers. The forest's own importance is on show; shuffling a column
// and scoring again is the reader's to do.

const F = D.forest["1"], NAME = ["absolute_magnitude", "relative_velocity", "miss_distance", "random numbers"];

export function NeoShuffleLab() {
  const [done, setDone] = useState<number[]>([]);
  const last = done[done.length - 1], bar = (v: number, max: number, c: string) => <span style={{ display: "block", height: 14, borderRadius: 7, background: "var(--surface)", overflow: "hidden" }}><span style={{ display: "block", height: "100%", borderRadius: 7, width: `${Math.max(0.6, (v / max) * 100)}%`, background: c, transition: "width var(--t-4) var(--glide)" }} /></span>;

  return (
    <div className="not-prose">
      <div style={{ display: "grid", gap: 8 }}>
        {NAME.map((t, i) => {
          const on = done.includes(i);
          return (
            <div key={t} style={{ background: "var(--surface-2)", borderRadius: 13, padding: "10px 13px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 7 }}>
                <span style={{ fontSize: 14.5, fontWeight: 650, color: "var(--ink)" }}>{t}</span>
                <button className="btn" disabled={on} onClick={() => setDone((d) => [...d, i])} style={{ background: "var(--surface)" }}>{on ? "Shuffled" : "Shuffle it"}</button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(88px, 128px) 1fr 48px", gap: "6px 10px", alignItems: "center", fontSize: 13, color: "var(--muted)" }}>
                <span>what the forest says</span>{bar(F.builtin[i], 0.65, SAFE)}<b style={{ color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>{F.builtin[i].toFixed(3)}</b>
                <span>score lost</span>{bar(on ? F.shuffle[i] : 0, 0.4, HAZ)}<b style={{ color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>{on ? F.shuffle[i].toFixed(3) : "?"}</b>
              </div>
            </div>
          );
        })}
      </div>
      <div role="status" style={say}>{last === undefined ? <>This forest got a fourth column made of random numbers. It scores {F.score}.</> : done.length === 4 ? <>The forest claims random numbers carry <b>a tenth</b> of the work, nearly as much as distance. Take them away and it loses nothing.</> : <>Scrambling <b>{NAME[last]}</b> costs the forest {F.shuffle[last].toFixed(3)} of its {F.score}.</>}</div>
    </div>
  );
}
