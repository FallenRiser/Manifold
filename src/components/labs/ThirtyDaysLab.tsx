"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Axes, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/deskFacts.json";

// Thirty days with 60 digits each. From day 16 on, the forms have a printed frame (scripts/desk_cases.py, part "watch").

type W = { days: [number, number, number, number, number[]][] } & Record<"size" | "unsure" | "right", { from: number; to: number; alarm: number }>;
export const WATCH = facts.watch as unknown as W;
const LOOK = { size: [1, "size of the crop", "how large the cut-out piece is, against the field"], unsure: [2, "unsure answers", "share of digits under 80% certain"], right: [3, "right answers", "in real life, you get this number weeks later, if at all"] } as const;

export function ThirtyDaysLab() {
  const [k, setK] = useState<keyof typeof LOOK>("size");
  const [day, setDay] = useState(12);
  const [col, name, note] = LOOK[k], q = WATCH[k], v = WATCH.days.map((d) => d[col] as number), H = 260, seen = v.slice(0, day), alarm = seen.findIndex((x) => x < q.from || x > q.to), n = WATCH.days[day - 1][4];
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="what you watch" value={k} options={Object.entries(LOOK).map(([a, b]) => [a as keyof typeof LOOK, b[1]] as const)} onChange={setK} />
      <div style={{ marginTop: 11 }}><Slider label="today is day" show={day} value={day} min={1} max={30} step={1} onChange={setDay} /></div>
      <Plot h={H} label={`${name} over ${day} days`} style={{ marginTop: 9 }}>
        {(w) => { const r = w - 12, x = (d: number) => 52 + ((d - 0.5) / 30) * (r - 52), y = (p: number) => 12 + (1 - p) * (H - 54); return <><Axes x={x} y={y} box={{ l: 52, r, t: 12, b: H - 42 }} xs={[1, 5, 10, 15, 20, 25, 30]} ys={[0, 0.5, 1]} fy={(p) => pct(p)} xName="day" /><rect x={52} y={r2(y(Math.min(1, q.to)))} width={r2(r - 52)} height={r2(y(Math.max(0, q.from)) - y(Math.min(1, q.to)))} fill="var(--good)" opacity={0.17} /><path d={seen.map((p, i) => `${i ? "L" : "M"}${r2(x(i + 1))} ${r2(y(p))}`).join("")} fill="none" stroke={k === "right" ? "var(--muted)" : "var(--lab)"} strokeWidth={2.4} strokeDasharray={k === "right" ? "5 5" : undefined} />{seen.map((p, i) => <circle key={i} cx={r2(x(i + 1))} cy={r2(y(p))} r={i === day - 1 ? 7 : 4} fill={p < q.from || p > q.to ? "var(--bad)" : k === "right" ? "var(--muted)" : "var(--lab)"} />)}</>; }}
      </Plot>
      <div style={{ fontSize: 13, color: "var(--muted)", margin: "5px 0 11px" }}>{note[0].toUpperCase() + note.slice(1)}. Green: the usual range, from the first 15 days (mean plus and minus three spreads).</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 4, alignItems: "end", height: 64, marginBottom: 4 }}>{n.map((c, i) => <div key={i} style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", height: "100%", textAlign: "center", fontSize: 12.5 }}><span style={{ height: Math.max(2, c * 1.15), maxHeight: 46, background: "var(--border-strong)", borderRadius: 3, transition: "height var(--t-2) var(--glide)" }} />{i}</div>)}</div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 12 }}>What it said on this day, 60 digits.</div>
      <div style={row}><Tile label={name} value={pct(v[day - 1])} color={v[day - 1] < q.from || v[day - 1] > q.to ? "var(--bad)" : undefined} /><Tile label="alarm" value={alarm < 0 ? "none so far" : `on day ${alarm + 1}`} color={alarm < 0 ? undefined : "var(--bad)"} /></div>
      <div role="status" style={say}>{day <= 15 ? "Calm days. The numbers wobble, but they stay in the green band." : k === "right" ? "This curve is the one you’d like to have, and don’t have. Nobody tells you on day 16 which letters went astray." : "On day 16, something has changed. And you see it on the same day, without knowing a single right answer."}</div>
    </LabBox>
  );
}
