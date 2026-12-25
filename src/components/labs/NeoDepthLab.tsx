"use client";

import { useState } from "react";
import D from "@/data/neo/depth.json";
import { num, Plot, say, ScoreMap, Slider } from "@/components/capstone/neo";

// How deep should the tree grow? The reader sees the training score and the held-back score at every
// depth. The test set opens once, for the depth they commit to.

const name = (d: number) => (d ? `${d}` : "no limit");

export function NeoDepthLab() {
  const [i, setI] = useState(2);
  const [seen, setSeen] = useState<number[]>([2]);
  const [pick, setPick] = useState<number | null>(null);
  const s = D.steps[i], best = D.steps.reduce((a, b, k) => (b.cv > D.steps[a].cv ? k : a), 0);
  const move = (k: number) => { setI(k); setSeen((v) => (v.includes(k) ? v : [...v, k])); };

  return (
    <div className="not-prose">
      <Slider label="How many questions deep the tree may go" show={name(s.depth)} value={i} min={0} max={D.steps.length - 1} step={1} onChange={move} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, marginTop: 12 }}>
        <Plot h={252} style={{ flex: "1.2 1 290px" }} label={`The tree's hazard score by size and distance at depth ${name(s.depth)}, with ${s.leaves} end boxes`}>{(w) => <ScoreMap map={s.map} axes={D.axes} w={w} h={252} xName="passed at this many million km" />}</Plot>
        <Plot h={252} style={{ flex: "1 1 260px" }} label="Training and held-back scores at the depths tried so far">
          {(w) => {
            const x = (k: number) => 40 + (k / (D.steps.length - 1)) * (w - 58), y = (v: number) => 214 - v * 200, tried = [...seen].sort((a, b) => a - b);
            return (
              <>
                {[0, 0.25, 0.5, 0.75, 1].map((v) => <g key={v}><line x1={34} x2={w - 8} y1={y(v)} y2={y(v)} stroke="var(--border)" /><text x={29} y={y(v) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">{v}</text></g>)}
                {D.steps.map((t, k) => <text key={k} x={x(k)} y={232} textAnchor="middle" fontSize={12} fontWeight={k === i ? 700 : 400} fill={k === i ? "var(--ink)" : "var(--muted)"}>{t.depth || "∞"}</text>)}
                <text x={(34 + w) / 2} y={249} textAnchor="middle" fontSize={12.5} fill="var(--muted)">depth</text>
                {(["train", "cv"] as const).map((c) => <g key={c} data-still=""><path d={tried.map((k, n) => `${n ? "L" : "M"}${x(k)} ${y(D.steps[k][c])}`).join("")} fill="none" stroke={c === "cv" ? "var(--mark-space)" : "var(--muted)"} strokeWidth={c === "cv" ? 3 : 2} strokeDasharray={c === "cv" ? undefined : "5 4"} />{tried.map((k) => <circle key={k} cx={x(k)} cy={y(D.steps[k][c])} r={k === i ? 6 : 3.5} fill={c === "cv" ? "var(--mark-space)" : "var(--muted)"} />)}</g>)}
                {pick !== null && <><circle cx={x(pick)} cy={y(D.steps[pick].test)} r={7.5} fill="var(--mark-neural)" stroke="var(--surface)" strokeWidth={2} /></>}
              </>
            );
          }}
        </Plot>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", fontSize: 13.5, color: "var(--muted)", marginTop: 6 }}><span>┄ rows it trained on: <b style={{ color: "var(--ink)" }}>{s.train.toFixed(3)}</b></span><span style={{ color: "var(--c-space)" }}>● training asteroids held back: <b>{s.cv.toFixed(3)}</b></span><span>{num(s.leaves)} boxes</span></div>
      <button className="btn btn-main" style={{ marginTop: 12 }} disabled={pick !== null || seen.length < 3} onClick={() => setPick(i)}>{pick !== null ? "The test set has been opened" : seen.length < 3 ? "Try a few depths first" : `Commit to depth ${name(s.depth)} and open the test set`}</button>
      {pick !== null && <div role="status" style={say}>Depth {name(D.steps[pick].depth)} scores <b>{D.steps[pick].test.toFixed(3)}</b> on asteroids nobody had touched. {pick === best ? "And you picked it without peeking: that's the depth the held-back asteroids point to." : `The held-back asteroids pointed to depth ${name(D.steps[best].depth)}, which scores ${D.steps[best].test.toFixed(3)}.`} You only get to open it once, so there&rsquo;s no second go.</div>}
    </div>
  );
}
