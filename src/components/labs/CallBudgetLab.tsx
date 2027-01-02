"use client";

import { useState } from "react";
import { LabBox, Keys, Plot, Slider, Tile, row, say, pct, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// One day: a thousand applicants, sorted by the model's percentage, and time for a number of calls
// (scripts/second_cases.py, part "budget").
const B = facts.budget as unknown as { p: number[]; late: number[]; bad: number };

export function calls(k: number) {
  let caught = 0, promised = 0;
  for (let i = 0; i < k; i++) { caught += B.late[i]; promised += B.p[i]; }
  const last = B.p[k - 1];
  return { caught, promised, last, price: (1 - last) / last, blind: (B.bad * k) / 1000 };
}

export function CallBudgetLab() {
  const [k, setK] = useState(50), q = calls(k), full = Math.floor(k / 20);
  return (
    <LabBox accent="var(--c-classification)">
      <Slider label="calls you can make today" show={`${k} of 1,000`} value={k} min={10} max={1000} step={10} onChange={setK} />
      <div style={{ height: 8 }} />
      <Keys items={[{ ink: "var(--bad)", name: "will default", dot: true }, { ink: "var(--border-strong)", name: "will pay", dot: true }, { ink: "var(--lab)", name: "you call everybody left of this line" }]} />
      <Plot h={176} label={`A thousand applicants from the riskiest to the safest. The first ${k} get a call`}>{(w) => {
        const s = (w - 4) / 50, h = 172 / 20;
        return (
          <>
            <rect x={2} y={2} width={r2(full * s)} height={172} fill="color-mix(in srgb, var(--lab) 16%, transparent)" />
            {k % 20 > 0 && <rect x={r2(2 + full * s)} y={2} width={r2(s)} height={r2((k % 20) * h)} fill="color-mix(in srgb, var(--lab) 16%, transparent)" />}
            {B.late.map((y, i) => <circle key={i} cx={r2(2 + (Math.floor(i / 20) + 0.5) * s)} cy={r2(2 + ((i % 20) + 0.5) * h)} r={r2(Math.min(s, h) * (y ? 0.42 : 0.26))} fill={y ? "var(--bad)" : "var(--border-strong)"} opacity={i < k ? 1 : 0.55} />)}
            <line x1={r2(2 + (k / 20) * s)} x2={r2(2 + (k / 20) * s)} y1={0} y2={176} stroke="var(--lab)" strokeWidth={2.5} />
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 12 }}>
        <Tile label="defaults caught" value={`${q.caught} of ${B.bad}`} note={`drawing names: ${Math.round(q.blind)}`} />
        <Tile label="promised beforehand" value={Math.round(q.promised)} note="the percentages, added up" />
        <Tile label="the last one you call" value={pct(q.last)} />
      </div>
      <div role="status" style={say}>
        {q.last < 0.1 && "The last calls go to people who are almost certain to pay. "}
        By stopping here, you act as if one missed default cost as much as <b>{q.price < 10 ? q.price.toFixed(1) : Math.round(q.price)}</b> wasted calls. Is that your price?
      </div>
    </LabBox>
  );
}
