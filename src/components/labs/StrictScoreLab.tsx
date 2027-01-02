"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Slider, Tile, row, say, r2, pct } from "@/components/labKit";
import facts from "@/data/seeFacts.json";

// How sure must a box be before it's reported? Every threshold gives another balance between found and right. Measured on 400 trays
// that the network has never seen (scripts/see_cases.py, part "boxes").

export const T = facts.boxes["by threshold"] as [number, number, number][];

export function StrictScoreLab() {
  const [i, setI] = useState(4);
  const [t, right, found] = T[i], f1 = (2 * right * found) / Math.max(1e-9, right + found), H = 270;
  return (
    <LabBox accent="var(--c-clustering)">
      <Slider label="report a box if it’s at least this sure" show={pct(t)} value={i} min={0} max={T.length - 1} step={1} onChange={setI} />
      <Plot h={H} label="Share of reports that are right, against the share of things found" style={{ marginTop: 10 }}>
        {(w) => { const lo = Math.max(0, Math.floor(Math.min(...T.map((q) => Math.min(q[1], q[2]))) * 10 - 1) / 10), l = 52, r = w - 14, b = H - 42, x = (v: number) => l + ((v - lo) / (1 - lo)) * (r - l), y = (v: number) => 26 + ((1 - v) / (1 - lo)) * (b - 26), tk = [lo, (lo + 1) / 2, 1]; return <><Axes x={x} y={y} box={{ l, r, t: 26, b }} xs={tk} ys={tk} fx={(v) => pct(v)} fy={(v) => pct(v)} xName="share of the things that are found" yName="share of the reports that are right" /><path d={T.map((q, k) => `${k ? "L" : "M"}${r2(x(q[2]))} ${r2(y(q[1]))}`).join("")} fill="none" stroke="var(--lab)" strokeWidth={2.6} />{T.map((q, k) => <circle key={k} cx={r2(x(q[2]))} cy={r2(y(q[1]))} r={k === i ? 8 : 4} fill={k === i ? "var(--mark-neural)" : "var(--lab)"} stroke="var(--surface)" strokeWidth={2} onClick={() => setI(k)} style={{ cursor: "pointer" }} />)}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 11 }}><Tile label="of the reports are right" value={pct(right)} note="precision" /><Tile label="of the things are found" value={pct(found)} note="recall" /><Tile label="both in one number" value={pct(f1)} note="F1" /></div>
      <div role="status" style={say}>{i < 2 ? "Report nearly everything: hardly anything gets missed, but there are false alarms among it." : i > T.length - 3 ? "Report only what’s practically certain: nearly every report is right, and a lot goes unreported." : "A compromise. Which point is the best one depends on what a mistake costs."}</div>
    </LabBox>
  );
}
