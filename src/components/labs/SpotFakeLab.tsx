"use client";

import { useMemo, useState } from "react";
import { LabBox, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import { mulberry32 } from "@/lib/fit";
import { bell } from "@/lib/dice";
import { grid, NETS, through, type Net } from "@/lib/gen";
import { DIGITS } from "@/lib/convo";

// You are the detective. Eight little digits: some were written by people, the others come out of a trained forger, live.

export function hand(seed: number) {
  const r = mulberry32(seed * 131 + 5), D = DIGITS();
  return Array.from({ length: 8 }, () => { const real = r() < 0.5; return { real, px: real ? D[Math.floor(r() * D.length)].px : grid(through(NETS.digits as Net, Array.from({ length: 16 }, () => bell(r)))) }; });
}

export function SpotFakeLab() {
  const [n, setN] = useState(1);
  const [says, setSays] = useState<boolean[]>(Array(8).fill(false));     // true: "that's a fake"
  const [open, setOpen] = useState(false);
  const [sum, setSum] = useState([0, 0]);
  const H = useMemo(() => hand(n), [n]), ok = H.filter((h, i) => says[i] !== h.real).length;
  return (
    <LabBox accent="var(--c-dimred)">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(92px, 1fr))", gap: 13 }}>
        {H.map((h, i) => { const right = says[i] !== h.real; return <button key={`${n}${i}`} onClick={() => !open && setSays(says.map((v, j) => (j === i ? !v : v)))} aria-pressed={says[i]} aria-label={`picture ${i + 1}, you say ${says[i] ? "fake" : "real"}`} style={{ border: `3px solid ${open ? (right ? "var(--good)" : "var(--bad)") : says[i] ? "var(--lab)" : "transparent"}`, borderRadius: 14, padding: 5, background: "var(--surface-2)", cursor: open ? "default" : "pointer", color: "var(--ink)", transition: "border-color var(--t-2)" }}><Photo grid={h.px} max={1} label="" /><span style={{ display: "block", fontSize: 13, marginTop: 4, fontWeight: says[i] || open ? 700 : 400 }}>{open ? (h.real ? "written by hand" : "made up") : says[i] ? "fake!" : "real"}</span></button>; })}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 9, margin: "15px 0 12px" }}>{open ? <button className="pick" onClick={() => { setN(n + 1); setSays(Array(8).fill(false)); setOpen(false); }} style={{ background: "var(--surface-2)" }}>eight new ones</button> : <button className="pick" onClick={() => { setOpen(true); setSum([sum[0] + ok, sum[1] + 8]); }} style={{ background: "var(--surface-2)" }}>That&rsquo;s my verdict</button>}</div>
      <div style={row}><Tile label="this round" value={open ? `${ok} of 8` : "?"} /><Tile label="all rounds" value={sum[1] ? pct(sum[0] / sum[1]) : "–"} note={sum[1] ? `${sum[0]} of ${sum[1]}` : "guessing gives 50%"} /></div>
      <div role="status" style={say}>{!open ? "Click on every picture that you think is a fake." : ok >= 7 ? "A good detective. If you told the forger what gave it away, it would be better next time." : ok <= 4 ? "No better than tossing a coin. That’s exactly what the forger is after." : "Some got past you. What did you look for?"}</div>
    </LabBox>
  );
}
