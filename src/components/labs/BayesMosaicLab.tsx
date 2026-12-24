"use client";

import { useState } from "react";

// Bayes' rule as area. The square is the whole world: column widths are the priors, the filled part of
// each column is how often that cause produces the evidence. Filled area = P(evidence). The posterior
// of a cause is its share of the filled area, and the bar underneath is that filled area laid flat.

type Case = { name: string; seen: string; causes: string[]; prior: number[]; like: number[] };
const CASES: Case[] = [
  { name: "A rare disease", seen: "a positive test", causes: ["sick", "healthy"], prior: [1, 99], like: [90, 10] },
  { name: "Three factories", seen: "a faulty part", causes: ["factory A", "factory B", "factory C"], prior: [50, 30, 20], like: [2, 3, 5] },
  { name: "Spam", seen: "the word “prize”", causes: ["spam", "not spam"], prior: [20, 80], like: [60, 5] },
];
const INKS = ["var(--mark-fundamentals)", "var(--mark-regression)", "var(--mark-neural)"];
const W = 560, H = 210;

export function BayesMosaicLab() {
  const [c, setC] = useState(0);
  const [prior, setPrior] = useState(CASES[0].prior);
  const [like, setLike] = useState(CASES[0].like);
  const cs = CASES[c];
  const load = (i: number) => { setC(i); setPrior(CASES[i].prior); setLike(CASES[i].like); };
  /** move one prior and share the rest out in the old proportions */
  function setP(i: number, v: number) {
    const rest = 100 - prior[i];
    setPrior(prior.map((p, j) => (j === i ? v : rest > 0 ? (p * (100 - v)) / rest : (100 - v) / (prior.length - 1))));
  }
  const joint = prior.map((p, i) => (p / 100) * (like[i] / 100));
  const total = joint.reduce((a, b) => a + b, 0);
  const post = joint.map((j) => (total ? j / total : 0));
  const left = prior.map((_, i) => prior.slice(0, i).reduce((a, b) => a + b, 0));
  const pct = (v: number) => (v < 10 && v % 1 ? v.toFixed(1) : v.toFixed(0));

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: "var(--c-fundamentals)" }}>
        {CASES.map((k, i) => <button key={k.name} className={`pick${c === i ? " on" : ""}`} style={c === i ? undefined : { background: "var(--surface-2)" }} aria-pressed={c === i} onClick={() => load(i)}>{k.name}</button>)}
      </div>
      <svg viewBox={`0 0 ${W} ${H + 74}`} style={{ width: "100%", height: "auto", display: "block" }} role="img" aria-label="Each cause as a column, filled by how often it produces the evidence">
        {prior.map((p, i) => {
          const x = (left[i] / 100) * W, w = Math.max(1.5, (p / 100) * W - 2), h = (like[i] / 100) * H;
          return (
            <g key={i}>
              <rect x={x} y={0} width={w} height={H} rx={5} fill={INKS[i]} opacity={0.16} />
              <rect x={x} y={H - h} width={w} height={h} rx={Math.min(5, h / 2)} fill={INKS[i]} />
              {w > 66 && <text x={x + 9} y={19} fontSize={13} fontWeight={600} fill="var(--ink)">{cs.causes[i]} · {pct(p)}%</text>}
            </g>
          );
        })}
        <text x={0} y={H + 26} fontSize={13} fill="var(--muted)">Only {cs.seen}:</text>
        {post.map((p, i) => {
          const x = post.slice(0, i).reduce((a, b) => a + b, 0) * W, w = p * W;
          return (
            <g key={i}>
              <rect x={x} y={H + 36} width={Math.max(0, w - 2)} height={36} rx={5} fill={INKS[i]} />
              {w > 88 && <text x={x + 10} y={H + 59} fontSize={13.5} fontWeight={600} fill="var(--surface)">{cs.causes[i]} {(p * 100).toFixed(1)}%</text>}
            </g>
          );
        })}
      </svg>
      <div style={{ fontSize: 14.5, color: "var(--ink)", margin: "12px 0 14px", lineHeight: 1.6 }}>
        P({cs.causes[0]} given {cs.seen}) = {(joint[0]).toFixed(4)} / {total.toFixed(4)} = <b>{(post[0] * 100).toFixed(1)}%</b>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "12px 26px" }}>
        {cs.causes.map((name, i) => (
          <div key={name} style={{ fontSize: 13.5, color: "var(--muted)" }}>
            <div style={{ color: "var(--ink)", fontWeight: 600, marginBottom: 3 }}><i style={{ display: "inline-block", width: 10, height: 10, borderRadius: 3, background: INKS[i], marginRight: 7 }} />{name}</div>
            <label style={{ display: "block" }}>how common: {pct(prior[i])}%
              <input type="range" min={1} max={98} step={1} value={prior[i]} onChange={(e) => setP(i, Number(e.target.value))} style={{ width: "100%", accentColor: INKS[i] }} />
            </label>
            <label style={{ display: "block" }}>gives {cs.seen}: {like[i]}% of the time
              <input type="range" min={0} max={100} step={1} value={like[i]} onChange={(e) => setLike(like.map((l, j) => (j === i ? Number(e.target.value) : l)))} style={{ width: "100%", accentColor: INKS[i] }} />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
