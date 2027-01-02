"use client";

import { useState } from "react";
import { LabBox, Choose, Plot, Axes, Slider, Tile, Keys, row, say, r2, pct, num } from "@/components/labKit";
import facts from "@/data/deskFacts.json";

// 500 codes of six digits by 80 new writers. If the least certain of the six digits is below the threshold, a person reads the code
// (scripts/desk_cases.py, part "codes").

type C = { "digits right": number; "codes right": number; "by certainty": [number, number, number, number | null][] };
export const CODES = facts.codes as unknown as Record<"desk" | "office", C>;
/** what a day with 10,000 letters costs, if a look by a person costs `look` and a letter in the wrong town `wrong` */
export const costOf = (r: [number, number, number, number | null], look: number, wrong: number) => 10000 * (r[1] * look + r[2] * wrong);

export function SixDigitsLab() {
  const [who, setWho] = useState<"desk" | "office">("office");
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState(3);
  const L = CODES[who]["by certainty"], look = 0.1, q = L[i], cost = L.map((r) => costOf(r, look, wrong)), best = cost.indexOf(Math.min(...cost)), H = 250, top = Math.max(...cost) * 1.05;
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="network" value={who} options={[["desk", "the first day’s, with all steps"], ["office", "the repaired one"]] as const} onChange={setWho} />
      <div style={{ marginTop: 11 }}><Slider label="a person reads it if one digit is less certain than" show={q[0] === 0 ? "never" : pct(q[0], q[0] > 0.98 ? 1 : 0)} value={i} min={0} max={L.length - 1} step={1} onChange={setI} /><Slider label="what a letter in the wrong town costs" show={`${wrong.toFixed(1)} (a look by a person: 0.10)`} value={wrong} min={0.5} max={10} step={0.5} onChange={setWrong} /></div>
      <div style={{ margin: "15px 0 7px", display: "flex", height: 34, borderRadius: 9, overflow: "hidden", fontSize: 13, fontWeight: 600 }}>{([[1 - q[1] - q[2], "var(--good)", "right town"], [q[2], "var(--bad)", "wrong town"], [q[1], "var(--mark-data)", "read by a person"]] as const).map(([v, ink, n]) => <span key={n} style={{ width: pct(v, 1), background: ink, color: n === "read by a person" ? "#111" : "#fff", display: "grid", placeItems: "center", whiteSpace: "nowrap", overflow: "hidden", transition: "width var(--t-2) var(--glide)" }}>{v > 0.17 ? n : ""}</span>)}</div>
      <Keys items={[{ ink: "var(--lab)", name: "cost of a day with 10,000 letters" }]} />
      <Plot h={H} label="Cost for each threshold">
        {(w) => { const r = w - 12, x = (j: number) => 62 + (j / (L.length - 1)) * (r - 76), y = (v: number) => 12 + (1 - v / top) * (H - 54), t = [0, Math.round(top / 2 / 100) * 100, Math.round(top / 100) * 100]; return <><Axes x={x} y={y} box={{ l: 56, r, t: 12, b: H - 42 }} xs={L.map((_, j) => j)} ys={t} fx={(j) => (w < 480 && j % 2 ? "" : L[j][0] === 0 ? "never" : `${r2(L[j][0] * 100)}`)} fy={(v) => num(v)} xName="threshold in %" /><path d={cost.map((v, j) => `${j ? "L" : "M"}${r2(x(j))} ${r2(y(v))}`).join("")} fill="none" stroke="var(--lab)" strokeWidth={2.6} />{cost.map((v, j) => <circle key={j} cx={r2(x(j))} cy={r2(y(v))} r={j === i ? 7.5 : 4} fill={j === best ? "var(--good)" : "var(--lab)"} stroke="var(--surface)" strokeWidth={2} />)}</>; }}
      </Plot>
      <div style={{ ...row, marginTop: 11 }}><Tile label="letters in the wrong town" value={num(Math.round(q[2] * 10000))} note="of 10,000" color={q[2] < 0.01 ? "var(--good)" : q[2] > 0.05 ? "var(--bad)" : undefined} /><Tile label="read by a person" value={num(Math.round(q[1] * 10000))} /><Tile label="cost of the day" value={num(Math.round(cost[i]))} note={i === best ? "the lowest here" : `lowest: ${num(Math.round(cost[best]))}`} color={i === best ? "var(--good)" : undefined} /></div>
      <div role="status" style={say}>{i === 0 ? "Without a threshold, everything goes on, whatever it says." : i === best ? "At this price, this is the best threshold. Change the price, and it moves." : i < best ? "Too trusting: the letters in the wrong town cost more than the looks you save." : "Too anxious: people read codes that the network would have read rightly."}</div>
    </LabBox>
  );
}
