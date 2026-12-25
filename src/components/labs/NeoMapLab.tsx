"use client";

import { useState } from "react";
import D from "@/data/neo/learned.json";
import { cellAt, HAZ, LIMIT, metres, num, Plot, say, ScoreMap, Sky, Slider } from "@/components/capstone/neo";

// Ask the finished model about any size and any closest pass. The reader hunts for the places where it
// changes its mind, uncovers the whole map, and lays NASA's two limits over it.

export function NeoMapLab() {
  const [h, setH] = useState(19);
  const [d, setD] = useState(30);
  const [open, setOpen] = useState(false);
  const [nasa, setNasa] = useState(false);
  const a = D.axes, i = Math.min(a.nx - 1, Math.floor((d / a.x1) * a.nx)), j = Math.min(a.ny - 1, Math.max(0, Math.floor(((h - a.y0) / (a.y1 - a.y0)) * a.ny))), v = cellAt(D.map, a, i, j);

  return (
    <Sky>
      <Plot h={290} label={open ? "The model's hazard score for every size and closest pass" : `The model scores an asteroid ${metres(h)} metres wide that came within ${d} million kilometres ${v.toFixed(2)}`}>
        {(w) => (
          <ScoreMap map={open ? D.map : "0".repeat(D.map.length)} axes={a} w={w} h={290} xName="closest pass on record, million km">
            {(x, y) => (
              <>
                {nasa && <g><line x1={x(LIMIT)} x2={x(LIMIT)} y1={8} y2={254} stroke="var(--ink)" strokeWidth={2.5} strokeDasharray="7 5" /><line x1={x(0)} x2={x(a.x1)} y1={y(22)} y2={y(22)} stroke="var(--ink)" strokeWidth={2.5} strokeDasharray="7 5" /><text x={x(LIMIT) + 8} y={26} fontSize={13.5} fontWeight={700} fill="var(--ink)" stroke="var(--space-sky)" strokeWidth={4} paintOrder="stroke">0.05 AU</text><text x={x(a.x1) - 6} y={y(22) + 19} opacity={d > 8 && h > 21.9 && h < 22.9 ? 0 : 1} textAnchor="end" fontSize={13.5} fontWeight={700} fill="var(--ink)">140 metres (H = 22)</text></g>}
                <circle cx={x(d)} cy={y(h)} r={11} fill={`color-mix(in oklab, ${HAZ} ${Math.round(v * 100)}%, var(--field-space))`} stroke="var(--ink)" strokeWidth={2.5} />
                <text x={x(d) + (d > 28 ? -18 : 18)} y={y(h) + 5} textAnchor={d > 28 ? "end" : "start"} fontSize={15} fontWeight={700} fill="var(--ink)" stroke="var(--space-sky)" strokeWidth={4} paintOrder="stroke">{v.toFixed(2)}</text>
              </>
            )}
          </ScoreMap>
        )}
      </Plot>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "12px 26px", margin: "8px 0 14px" }}>
        <Slider label="Closest pass on record" show={`${d} million km`} value={d} min={0.5} max={39.5} step={0.5} onChange={setD} />
        <Slider label="Size" show={`${num(metres(h))} m`} value={-h} min={-24} max={-17.2} step={0.1} onChange={(q) => setH(Math.round(-q * 10) / 10)} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        <button className="btn btn-main" onClick={() => setOpen((o) => !o)}>{open ? "Cover the map" : "Uncover the whole map"}</button>
        <button className="btn" aria-pressed={nasa} disabled={!open} onClick={() => setNasa((n) => !n)}>{nasa ? "Take NASA's limits away" : "Lay NASA's two limits over it"}</button>
      </div>
      <div role="status" style={say}>{nasa && open ? <>Nobody told the model either number. <b>It found both edges in the data.</b></> : <>The model gives this asteroid <b>{v.toFixed(2)}</b>. {open ? "" : "Slide until it changes its mind."}</>}</div>
    </Sky>
  );
}
