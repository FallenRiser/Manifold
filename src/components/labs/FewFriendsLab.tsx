"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, Plot, row, say, r2, num } from "@/components/labKit";

// How many people does one answer need? Friends of friends of friends, all of them or only a few of each.

export const needed = (friends: number, rounds: number, few: number | null) => { const f = few === null ? friends : Math.min(few, friends); let s = 1, edge = 1; for (let k = 0; k < rounds; k++) { edge *= k === 0 ? f : few === null ? friends - 1 : Math.min(few, friends - 1); s += edge; } return s; };

export function FewFriendsLab() {
  const [friends, setFriends] = useState(20);
  const [rounds, setRounds] = useState(2);
  const [few, setFew] = useState(5);
  const all = needed(friends, rounds, null), some = needed(friends, rounds, few), H = 250;
  const tree = (f: number, ink: string, w: number, l: number) => { const rows: number[][] = [[0.5]]; for (let k = 0; k < rounds; k++) { const n = Math.min(90, rows[k].length * (k ? f - 1 || 1 : f)); rows.push(Array.from({ length: n }, (_, i) => (i + 0.5) / n)); } return rows.flatMap((q, k) => q.map((p, i) => { const x = r2(l + p * w), y = r2(20 + (k * (H - 40)) / Math.max(1, rounds)), up = k ? rows[k - 1][Math.min(rows[k - 1].length - 1, Math.floor((i / q.length) * rows[k - 1].length))] : 0; return <g key={`${k} ${i}`}>{k > 0 && <line x1={x} y1={y} x2={r2(l + up * w)} y2={r2(20 + ((k - 1) * (H - 40)) / rounds)} stroke={ink} opacity={0.35} strokeWidth={0.8} />}<circle cx={x} cy={y} r={k === 0 ? 8 : q.length > 40 ? 2.2 : 4.2} fill={ink} /></g>; })); };
  return (
    <LabBox accent="var(--c-neural)">
      <Slider label="friends per person" show={friends} value={friends} min={3} max={100} step={1} onChange={setFriends} />
      <Slider label="rounds" show={rounds} value={rounds} min={1} max={4} step={1} onChange={setRounds} />
      <Slider label="ask only this many of them" show={few} value={few} min={1} max={25} step={1} onChange={setFew} />
      <Plot h={H} label="who is asked for one answer: everybody on the left, only a few on the right" style={{ marginTop: 12 }}>{(w) => <><rect width={r2(w)} height={H} rx={12} fill="var(--canvas)" />{tree(friends, "var(--mark-neural)", w / 2 - 24, 12)}{tree(Math.min(few, friends), "var(--lab)", w / 2 - 24, w / 2 + 12)}</>}</Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "6px 0 11px" }}>Left: ask everybody. Right: ask only a few. At most 90 dots per row are drawn.</div>
      <div style={row}><Tile label="needed for one answer, everybody" value={num(all)} color={all > 5000 ? "var(--bad)" : undefined} /><Tile label="needed, only a few" value={num(some)} color="var(--good)" /><Tile label="saved" value={all > some ? `${num(Math.round(all / some))} times` : "nothing"} /></div>
      <div role="status" style={say}>{all > 1e6 ? "More than a million people for a single answer. On a real network, that’s practically everybody." : rounds === 1 ? "One round is harmless. Add another one." : "Each round multiplies the number. If you ask only a few, it still multiplies, but by a small number."} In real networks, friends of friends overlap, so it’s somewhat fewer.</div>
    </LabBox>
  );
}
