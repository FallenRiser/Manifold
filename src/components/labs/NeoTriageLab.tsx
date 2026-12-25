"use client";

import { useState } from "react";
import D from "@/data/neo/triage.json";
import { Choose, HAZ, metres, num, Rock, SAFE, say, Sky } from "@/components/capstone/neo";

// Twelve real asteroids, three of them hazardous, drawn blindly. The reader flags three. Among all
// asteroids the biggest are a good bet; among the big ones that trick is worse than picking blind.

type Card = [name: string, h: number, m: number, speed: number, miss: number, hazard: number];
type Round = "all" | "big";
const ROUNDS = [["all", "Round 1: any asteroid"], ["big", "Round 2: only big ones"]] as const;
const zero = { all: [0, 0], big: [0, 0] };

export function NeoTriageLab() {
  const [round, setRound] = useState<Round>("all");
  const [deal, setDeal] = useState({ all: 0, big: 0 });
  const [picked, setPicked] = useState<number[]>([]);
  const [open, setOpen] = useState(false);
  const [score, setScore] = useState<Record<Round, number[]>>(zero);
  const cards = D.deals[round][deal[round]] as Card[];
  const biggest = cards.map((c, i) => [c[1], i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((c) => c[1]);
  const hits = picked.filter((i) => cards[i][5]).length;
  const flag = (i: number) => !open && setPicked((p) => (p.includes(i) ? p.filter((k) => k !== i) : p.length < 3 ? [...p, i] : p));
  const reveal = () => { setOpen(true); setScore((s) => ({ ...s, [round]: [s[round][0] + hits, s[round][1] + 3] })); };
  const go = (r: Round, next = false) => { setRound(r); setPicked([]); setOpen(false); if (next) setDeal((d) => ({ ...d, [r]: (d[r] + 1) % D.deals[r].length })); };

  return (
    <Sky>
      <Choose label="Round" options={ROUNDS} value={round} onChange={(r) => go(r)} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(132px, 1fr))", gap: 8, margin: "14px 0" }}>
        {cards.map(([name, h, m, speed, miss, hazard], i) => {
          const on = picked.includes(i), hot = open && hazard === 1;
          return (
            <button key={`${round}${deal[round]}${i}`} onClick={() => flag(i)} aria-pressed={on} disabled={open}
              style={{ display: "flex", flexDirection: "column", alignItems: "stretch", textAlign: "left", padding: "8px 11px 10px", borderRadius: 14, cursor: open ? "default" : "pointer", color: "var(--ink)", background: on ? "color-mix(in oklab, var(--mark-space) 34%, var(--surface))" : "var(--surface)", border: `2px solid ${hot ? HAZ : on ? "var(--mark-space)" : "transparent"}`, opacity: open && !hot && !on ? 0.72 : 1, transition: "background-color var(--t-2), border-color var(--t-2), opacity var(--t-2)" }}>
              <svg viewBox="0 0 110 62" width="100%" height={62} aria-hidden="true"><Rock x={55} y={31} r={Math.max(3, Math.min(29, 8 + 13 * Math.log10(Math.max(m, 8) / 40)))} seed={Math.round(h * 100) + i} fill={open ? (hazard ? HAZ : SAFE) : "#9d99c9"} /></svg>
              <div style={{ fontSize: 12.5, color: "var(--muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name.replace(/^.*\(|\)$/g, "")}</div>
              <div style={{ fontSize: 14, lineHeight: 1.45 }}><b>{num(metres(h))} m</b> wide<br />{speed},000 km/h<br />at {miss} million km</div>
              <div style={{ fontSize: 13, fontWeight: 700, minHeight: 20, marginTop: 2, color: hot ? HAZ : "var(--muted)" }}>{open ? (hazard ? (on ? "✓ hazardous" : "hazardous") : on ? "✗ harmless" : "") : on ? "flagged" : ""}</div>
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        {open ? <button className="btn btn-main" onClick={() => go(round, true)}>Deal twelve more</button> : <button className="btn btn-main" disabled={picked.length < 3} onClick={reveal}>{picked.length < 3 ? `Flag ${3 - picked.length} more` : "Check my three"}</button>}
        <span style={{ fontSize: 14, color: "var(--muted)" }}>{ROUNDS.map(([k], i) => (score[k][1] ? `Round ${i + 1}: ${score[k][0]} of ${score[k][1]} found` : "")).filter(Boolean).join(" · ")}</span>
      </div>
      <div role="status" style={say}>
        {open ? <>You found <b>{hits} of 3</b>. Flagging the three biggest would have found <b>{biggest.filter((i) => cards[i][5]).length}</b>.</> : <>Three of these twelve carry NASA&rsquo;s hazardous flag. You have three analysts free. Which three asteroids do they look at?</>}
      </div>
    </Sky>
  );
}
