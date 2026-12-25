"use client";

import { useState } from "react";
import { Axes, Keys, LabBox, pathOf, Plot, row, signed, Slider, Tile } from "@/components/labKit";

// Twelve points and a line that turns around their average point (6.5, 7.675). Any line through that point
// has residuals that add up to exactly zero, good fit or not, which is why the plain sum measures nothing.

const RAW: [number, number][] = [[1, 5.5], [2, 5.0], [3, 6.4], [4, 6.0], [5, 7.1], [6, 7.6], [7, 7.2], [8, 8.6], [9, 8.9], [10, 9.3], [11, 10.4], [12, 10.1]];
const MX = 6.5, MY = RAW.reduce((s, p) => s + p[1], 0) / 12;
const BEST = RAW.reduce((s, [x, y]) => s + (x - MX) * (y - MY), 0) / RAW.reduce((s, [x]) => s + (x - MX) ** 2, 0);

export function ResidualsLab() {
  const [m, setM] = useState(BEST);
  const at = (x: number) => MY + m * (x - MX), e = RAW.map(([x, y]) => y - at(x));
  const up = e.filter((v) => v > 0).reduce((s, v) => s + v, 0), down = e.filter((v) => v < 0).reduce((s, v) => s + v, 0);
  return (
    <LabBox>
      <div className="font-display" style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>The gap between the guess and the truth</div>
      <Keys items={[{ ink: "var(--mark-good)", name: "above the line: guessed too low" }, { ink: "var(--mark-bad)", name: "below the line: guessed too high" }]} />
      <Plot h={270} label="Twelve points, a line, and the vertical gap from each point to it">{(w) => {
        const box = { l: 30, r: w - 6, t: 6, b: 244 }, x = (v: number) => box.l + ((v - 0.2) / 12.6) * (box.r - box.l), y = (v: number) => box.b - ((v - 2) / 12) * (box.b - box.t);
        return (
          <>
            <Axes x={x} y={y} box={box} xs={[2, 4, 6, 8, 10, 12]} ys={[4, 6, 8, 10, 12]} />
            <path d={pathOf([[x(0.5), y(at(0.5))], [x(12.5), y(at(12.5))]])} stroke="var(--mark-regression)" strokeWidth={2.8} fill="none" />
            {RAW.map(([a, b], i) => <line key={a} x1={x(a)} x2={x(a)} y1={y(b).toFixed(1)} y2={y(at(a)).toFixed(1)} stroke={e[i] > 0 ? "var(--mark-good)" : "var(--mark-bad)"} strokeWidth={3} />)}
            {RAW.map(([a, b], i) => (
              <g key={a}>
                <circle cx={x(a).toFixed(1)} cy={y(b).toFixed(1)} r={4.6} fill="var(--ink)" />
                <text x={x(a).toFixed(1)} y={(y(b) + (e[i] > 0 ? -10 : 18)).toFixed(1)} textAnchor="middle" fontSize={w > 430 ? 12 : 10} fill="var(--muted)">{signed(e[i], w > 430 ? 2 : 1, true)}</text>
              </g>
            ))}
          </>
        );
      }}</Plot>
      <div style={{ margin: "8px 0 12px" }}><Slider label="Tilt of the line" show={Math.abs(m - BEST) < 0.012 ? "the best fit" : signed(m)} value={m} min={BEST - 0.8} max={BEST + 0.5} step={0.02} onChange={setM} /></div>
      <div style={row}>
        <Tile label="all the gaps above" value={signed(up, 2, true)} color="var(--t-good)" />
        <Tile label="all the gaps below" value={signed(down)} color="var(--t-bad)" />
        <Tile label="everything added up" value={signed(up + down)} />
      </div>
    </LabBox>
  );
}
