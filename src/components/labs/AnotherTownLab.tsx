"use client";

import { useMemo, useState } from "react";
import { LabBox, Axes, Choose, Keys, Plot, Slider, Tile, row, say, pct, pathOf, r2 } from "@/components/labKit";
import facts from "@/data/secondFacts.json";

// The loan model in a town where defaults are rarer or more common. The people keep their scores and only the mix changes, so
// each stored score simply counts with another weight (scripts/second_cases.py, part "town").
const T = facts.town as unknown as { home: number; late: number[]; paid: number[] };
const sig = (z: number) => 1 / (1 + Math.exp(-z)), logit = (p: number) => Math.log(p / (1 - p));

export function town(rate: number, move: boolean) {
  const s = move ? logit(rate) - logit(T.home) : 0, nL = T.late.length, nP = T.paid.length;
  const all = [...T.late.map((z) => ({ p: sig(z + s), y: 1, w: rate / nL })), ...T.paid.map((z) => ({ p: sig(z + s), y: 0, w: (1 - rate) / nP }))].sort((a, b) => a.p - b.p);
  const says = all.reduce((q, a) => q + a.p * a.w, 0), bins: { p: number; y: number }[] = [];
  let W = 0, P = 0, Y = 0;
  for (const a of all) { W += a.w; P += a.w * a.p; Y += a.w * a.y; if (W >= 0.125) { bins.push({ p: P / W, y: Y / W }); W = P = Y = 0; } }
  if (W > 0.03) bins.push({ p: P / W, y: Y / W });
  let below = 0, won = 0;
  for (const a of all) { if (a.y) won += below; else below++; }
  return { says, bins, auc: won / (nL * nP), shift: s };
}

export function AnotherTownLab() {
  const [rate, setRate] = useState(5), [move, setMove] = useState(0);
  const [plain, moved] = useMemo(() => [town(rate / 100, false), town(rate / 100, true)], [rate]), q = move ? moved : plain;
  // the same scale before and after, as large as this town needs
  const top = [0.2, 0.4, 0.6, 0.8, 1].find((v) => v > Math.max(...[plain, moved].flatMap((t) => t.bins.flatMap((k) => [k.p, k.y]))) + 0.02) ?? 1;
  const far = Math.abs(q.says - rate / 100) > 0.02;
  return (
    <LabBox accent="var(--c-classification)">
      <div style={{ ...row, marginBottom: 12 }}>
        <Slider label="in this town, this many in 100 default" show={rate} value={rate} min={2} max={50} step={1} onChange={setRate} />
        <Choose label="the intercept" value={move} options={[[0, "model as it is"], [1, "move the intercept"]] as const} onChange={setMove} />
      </div>
      <Keys items={[{ ink: "var(--lab)", name: "an eighth of the applicants", dot: true }, { ink: "var(--muted)", name: "here the model is right", dash: true }]} />
      <Plot h={290} label={`What the model says against what happens, with ${rate} defaults in 100`}>{(w) => {
        const b = { l: 44, r: w - 14, t: 22, b: 246 }, x = (v: number) => b.l + (v / top) * (b.r - b.l), y = (v: number) => b.b - (v / top) * (b.b - b.t), t = [0, 1, 2, 3, 4].map((i) => (i * top) / 4);
        return (
          <>
            <Axes x={x} y={y} box={b} xs={t} ys={t} fx={(v) => pct(v)} fy={(v) => pct(v)} xName="the model says" yName="really default" />
            <line x1={x(0)} y1={y(0)} x2={r2(x(top))} y2={y(top)} stroke="var(--muted)" strokeWidth={1.6} strokeDasharray="5 4" />
            <path d={pathOf(q.bins.map((k) => [x(k.p), y(k.y)] as const))} fill="none" stroke="var(--lab)" strokeWidth={2.4} strokeLinejoin="round" />
            {q.bins.map((k, i) => <circle key={i} cx={r2(x(k.p))} cy={r2(y(k.y))} r={5} fill="var(--lab)" stroke="var(--canvas)" strokeWidth={1.5} />)}
          </>
        );
      }}</Plot>
      <div style={{ ...row, marginTop: 10 }}>
        <Tile label="the model says, on average" value={pct(q.says, 1)} color={far ? "var(--bad)" : "var(--good)"} />
        <Tile label="really default" value={pct(rate / 100, 1)} />
        <Tile label="ranking (AUC)" value={q.auc.toFixed(2)} note="never changes" />
      </div>
      <div role="status" style={say}>
        {move
          ? `The intercept moved by ${q.shift < 0 ? "−" : "+"}${Math.abs(q.shift).toFixed(2)}. One number, and the points sit on the line again. Nobody changed places in the queue.`
          : far
            ? `It learned its percentages where ${Math.round(T.home * 100)} in 100 default. Here it’s ${q.says > rate / 100 ? "far too gloomy" : "far too cheerful"}, although it still puts people in the same order.`
            : "This is the kind of town it learned in, and its percentages are right."}
      </div>
    </LabBox>
  );
}
