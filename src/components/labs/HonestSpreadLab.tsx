"use client";

import { useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Slider, Tile, row, say, pathOf, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// Trips in a city: the longer, the less certain. One network says a number, the other a number and a spread
// (scripts/second_cases.py, part "promise").
type Head = { curve: number[]; band: number[]; "inside, short": number; "inside, long": number; inside: number };
const P = facts.promise as unknown as { grid: number[]; dots: [number, number][]; heads: Record<string, Head> };
const K = { one: "nothing", two: "a number and a spread" } as const;
export function HonestSpreadLab() {
  const [k, setK] = useState<"one" | "two">("one"), [i, setI] = useState(10), q = P.heads[K[k]], lo = Math.max(0, q.curve[i] - 1.96 * q.band[i]), hi = q.curve[i] + 1.96 * q.band[i], km = P.grid[i];
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ ...row, marginBottom: 12 }}>
        <Choose<"one" | "two"> label="what the network gives you" value={k} options={[["one", "a number, and one error for all"], ["two", "a number and its own spread"]] as const} onChange={setK} />
        <Slider label="length of the trip" show={`${km.toFixed(1)} km`} value={i} min={0} max={60} step={1} onChange={setI} />
      </div>
      <Keys items={[{ ink: "var(--lab)", name: "the network’s number" }, { ink: "color-mix(in srgb, var(--lab) 35%, var(--canvas))", name: "“95 in 100 trips end in here”" }, { ink: "var(--border-strong)", name: "one trip", dot: true }]} />
      <Plot h={280} label={`Minutes for trips of 0 to 12 kilometres. At ${km} kilometres the network says ${q.curve[i]} minutes`}>{(w) => {
        const b = { l: 36, r: w - 12, t: 14, b: 238 }, x = (v: number) => b.l + (v / 12) * (b.r - b.l), y = (v: number) => b.b - (Math.max(-12, Math.min(75, v)) + 12) / 87 * (b.b - b.t);
        const up = P.grid.map((g, j) => [x(g), y(q.curve[j] + 1.96 * q.band[j])] as const), dn = P.grid.map((g, j) => [x(g), y(q.curve[j] - 1.96 * q.band[j])] as const).reverse();
        return (
          <>
            <Axes x={x} y={y} box={b} xs={[0, 3, 6, 9, 12]} ys={[0, 20, 40, 60]} xName="kilometres" />
            <path d={`${pathOf([...up, ...dn])}Z`} fill="color-mix(in srgb, var(--lab) 20%, transparent)" />
            {P.dots.map(([a, c], j) => <circle key={j} cx={r2(x(a))} cy={r2(y(c))} r={2.8} fill="var(--border-strong)" />)}
            <path d={pathOf(P.grid.map((g, j) => [x(g), y(q.curve[j])] as const))} fill="none" stroke="var(--lab)" strokeWidth={2.6} />
            <line x1={r2(x(km))} x2={r2(x(km))} y1={r2(y(q.curve[i] - 1.96 * q.band[i]))} y2={r2(y(hi))} stroke="var(--ink)" strokeWidth={3} />
            <circle cx={r2(x(km))} cy={r2(y(q.curve[i]))} r={6} fill="var(--ink)" />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="for this trip it says" value={`${Math.round(q.curve[i])} min`} note={`between ${Math.round(lo)} and ${Math.round(hi)}`} />
        <Tile label="short trips inside" value={`${Math.round(q["inside, short"] * 100)} in 100`} note="promised: 95" color={Math.abs(q["inside, short"] - 0.95) < 0.02 ? "var(--good)" : undefined} />
        <Tile label="long trips inside" value={`${Math.round(q["inside, long"] * 100)} in 100`} note="promised: 95" color={q["inside, long"] < 0.85 ? "var(--bad)" : undefined} />
      </div>
      <div role="status" style={say}>{k === "one" ? "The same band everywhere. Far too wide for a trip round the corner, too narrow for one across town." : "The band grows with the trip. Short ones keep their promise almost exactly. Long ones come much closer, though not quite: their delays aren’t a neat bell curve."}</div>
    </LabBox>
  );
}
