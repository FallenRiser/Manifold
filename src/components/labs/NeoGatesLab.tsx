"use client";

import { useState } from "react";
import { HAZ, LIMIT, metres, num, Plot, r2, Rock, SAFE, say, Sky, Slider } from "@/components/capstone/neo";
import G from "@/data/neo/gate.json";

// NASA's definition as two gates: how big the rock is and how near its orbit comes to Earth's orbit.
// Covering the second one shows what the file knows.

const BIG = G.find((g) => g[0] === 22)![2];
const NEXT_TO: [number, string][] = [[12, "a bus"], [93, "the Statue of Liberty"], [330, "the Eiffel Tower"], [830, "the Burj Khalifa"], [8849, "Mount Everest"]];

export function NeoGatesLab() {
  const [h, setH] = useState(20);
  const [gap, setGap] = useState(14);
  const [cover, setCover] = useState(false);
  const big = h <= 22, near = gap <= LIMIT, hot = big && near, m = metres(h);
  const like = NEXT_TO.reduce((a, b) => (Math.abs(Math.log(b[0] / m)) < Math.abs(Math.log(a[0] / m)) ? b : a));
  const verdict = cover ? (big ? "can't tell" : "harmless") : hot ? "potentially hazardous" : "not hazardous";

  return (
    <Sky>
      <Plot h={230} label={`An asteroid ${m} metres wide. Its orbit comes within ${gap.toFixed(1)} million kilometres of Earth's orbit. ${verdict}.`}>
        {(w) => {
          const mid = w * 0.6, earth = 178, k = 5.6, rock = r2(earth - gap * k), arc = (y: number, bend: number) => `M${r2(mid - w * 0.385)} ${y + bend} Q${r2(mid)} ${r2(y - bend)} ${r2(mid + w * 0.385)} ${y + bend}`;
          const lim = r2(earth - LIMIT * k);
          return (
            <>
              <path d={`${arc(earth, 18)}`} fill="none" stroke="var(--mark-regression)" strokeWidth={3} />
              <circle cx={r2(mid - w * 0.26)} cy={earth + 5} r={9} fill="var(--mark-regression)" />
              <text x={w - 6} y={earth + 38} textAnchor="end" fontSize={13} fill="var(--muted)">Earth&rsquo;s orbit</text>
              {!cover && <>
                <rect x={r2(mid - w * 0.4)} y={lim} width={r2(w * 0.8)} height={r2(earth - lim)} fill={near ? HAZ : "var(--mark-space)"} opacity={0.2} rx={6} />
                
                <path d={arc(rock, -14)} fill="none" stroke={near ? HAZ : SAFE} strokeWidth={2.5} strokeDasharray="7 5" />
                <line x1={r2(mid)} x2={r2(mid)} y1={rock + 2} y2={earth - 2} stroke="var(--ink)" strokeWidth={1.5} />
                <text x={w - 6} y={12} textAnchor="end" fontSize={12.5} fill="var(--muted)" stroke="var(--space-sky)" strokeWidth={4} paintOrder="stroke">shaded: within 0.05 AU, {LIMIT.toFixed(1)} million km</text>
              </>}
              {cover && <text textAnchor="middle" fontSize={14} fill="var(--muted)"><tspan x={mid} y={84}>The file doesn&rsquo;t say</tspan><tspan x={mid} y={104}>how near the orbits come.</tspan></text>}
              <Rock x={Math.max(54, w * 0.11)} y={96} r={Math.max(4, Math.min(46, 12 + 16 * Math.log10(m / 40)))} seed={5} fill={cover ? (big ? "#9d99c9" : SAFE) : hot ? HAZ : SAFE} />
              <text x={Math.max(54, w * 0.11)} y={166} textAnchor="middle" fontSize={15} fontWeight={700} fill="var(--ink)">{m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${num(m)} m`}</text>
              <text x={Math.max(54, w * 0.11)} y={184} textAnchor="middle" fontSize={12.5} fill="var(--muted)">{like[1].replace(/^the /, "")}</text>
            </>
          );
        }}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 26px", margin: "8px 0 14px" }}>
        <Slider label="Size gate: absolute magnitude H" show={h.toFixed(1)} value={h} min={16} max={28} step={0.5} onChange={setH} />
        <Slider label="Orbit gate: nearest the orbits come" show={cover ? "not in the file" : `${gap.toFixed(1)} million km`} value={gap} min={0} max={30} step={0.5} onChange={setGap} disabled={cover} />
      </div>
      <button className="btn" aria-pressed={cover} onClick={() => setCover((c) => !c)}>{cover ? "Show both gates" : "Cover what the file doesn't have"}</button>
      <div role="status" style={say}>
        {cover ? (big ? <><b>Can&rsquo;t tell.</b> Of the flybys by asteroids this big, {Math.round(BIG * 100)}% belong to one with the flag. The size alone won&rsquo;t say which.</> : <><b style={{ color: SAFE }}>Harmless, almost surely.</b> It fails the first gate, so the second doesn&rsquo;t matter.</>)
          : <><b style={{ color: hot ? HAZ : SAFE }}>{hot ? "Potentially hazardous." : "Not hazardous."}</b> {big ? (near ? "Big enough, and its orbit comes near enough." : "Big enough, but its orbit stays too far away.") : near ? "Its orbit comes near enough, but the rock is too small." : "Too small, and too far away."}</>}
      </div>
    </Sky>
  );
}
