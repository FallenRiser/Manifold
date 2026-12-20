"use client";

import { useEffect, useState } from "react";
import fd from "@/data/inference/folds.json";

// Two recipes compared by cross-validation on fresh 2,000-row datasets from the world. Four tests judge each
// dataset: the paired t on the ten fold leads of one 10-fold CV, the same t on all 100 leads of ten repeated
// 10-fold CVs (the naive one, which trusts them as independent), the Nadeau-Bengio corrected version of it, and
// Dietterich's 5 x 2 CV t. Three worlds: no gap (the model's and the challenger's verdicts swapped case by case
// on a coin flip held fixed for the dataset), the real pair (the model's recipe against the challenger's) and a
// shallower tree that is a point behind.
//
// The datasets are replayed from the stored 1,000 per world, starting at (batch * 337) mod 1,000, so the root's
// data-batch says exactly which ones are on screen. Each dataset is stored as integer sums: [S10, V10, S100, V100,
// c11, d1..d5] with S the sum of the fold leads (counts on 200 cases), V = k * sum of squares - S^2, c11 the first
// 5 x 2 lead (count on 1,000 cases) and d_i the difference of halving i's two leads.
// Data: `python scripts/inference_cases.py folds`.

type WorldId = "null" | "real" | "gap";
type Test = "k10" | "naive" | "corr" | "x52";
const D = fd as unknown as {
  keep: number; fold: number; half: number; rest: number; tq: Record<string, number>;
  worlds: Record<WorldId, { mu18: number; mu10: number; rate: Record<Test, number>; d: number[][] }>;
};

const AMBER = "var(--c-fundamentals)";
const mono: React.CSSProperties = { fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" };
const r1 = (v: number) => Math.round(v * 10) / 10;
const SHOW = 20;

const WORLDS: { id: WorldId; label: string }[] = [
  { id: "null", label: "no gap: verdicts swapped on a coin flip" },
  { id: "real", label: "the model's recipe vs the challenger's" },
  { id: "gap", label: "vs a depth-4 tree, a point behind" },
];
const TESTS: Test[] = ["k10", "naive", "corr", "x52"];
const NAME: Record<Test, string> = {
  k10: "10-fold paired t",
  naive: "10 × 10 repeated, naive",
  corr: "10 × 10 repeated, corrected",
  x52: "5 × 2 CV t",
};

type Iv = { m: number; h: number; rej: boolean };
type Row = Record<Test, Iv>;

function judge(m: number, h: number): Iv {
  return { m, h, rej: m !== 0 && Math.abs(m) >= h };
}

// the four intervals (as proportions) for one stored dataset
function rowFor(d: number[]): Row {
  const [S10, V10, S100, V100, c11, ...dd] = d;
  const f = D.fold, hf = D.half;
  const m10 = S10 / (10 * f), s10 = Math.sqrt(V10 / 90) / f;
  const m100 = S100 / (100 * f), s100 = Math.sqrt(V100 / 9900) / f;
  let ss = 0;
  for (const x of dd) ss += (x / hf) ** 2 / 2;
  const s52 = Math.sqrt(ss / 5);
  return {
    k10: judge(m10, D.tq["9"] * s10 / Math.sqrt(10)),
    naive: judge(m100, D.tq["99"] * s100 / 10),
    corr: judge(m100, D.tq["99"] * s100 * Math.sqrt(1 / 100 + 1 / 9)),
    x52: judge(c11 / hf, D.tq["5"] * s52),
  };
}

const big = (v: number) => v.toLocaleString("en-US");
const pct1 = (v: number) => (v * 100).toFixed(1);
const sgn = (v: number, d: number) => `${v < 0 ? "−" : "+"}${Math.abs(v).toFixed(d)}`;
const pts = (v: number) => sgn(100 * v, 2);

export default function FoldTestLab() {
  const [world, setWorld] = useState<WorldId>("null");
  const [batch, setBatch] = useState(0);
  const [count, setCount] = useState(0);

  useEffect(() => { setCount(100); }, []);

  const W = D.worlds[world];
  const start = (batch * 337) % D.keep;
  const rows: Row[] = [];
  for (let i = 0; i < count; i++) rows.push(rowFor(W.d[(start + i) % D.keep]));
  const total = rows.length;
  const hits: Record<Test, number> = { k10: 0, naive: 0, corr: 0, x52: 0 };
  for (const r of rows) for (const t of TESTS) if (r[t].rej) hits[t]++;
  const cur = total ? rows[total - 1] : null;

  const restart = (w: WorldId) => { setBatch(batch + 1); setWorld(w); setCount(100); };
  const more = (k: number) => setCount(Math.min(D.keep, count + k));

  // ---- left: the latest SHOW intervals of each test, newest on top -----------------------------------------
  const XL = -8, XR = 8;
  const SL = 12, SR = 290;
  const gx = (v: number) => r1(SL + ((100 * v - XL) / (XR - XL)) * (SR - SL));
  const BAND = 56, BT = 14, AX = BT + 4 * BAND - 2;
  const recent = rows.slice(-SHOW).reverse();
  const truth = (t: Test) => (t === "x52" ? W.mu10 : W.mu18);

  // ---- right: share rejected, yours against the long run -------------------------------------------------------
  const PL = 12, PR = 290;
  const bx = (v: number) => r1(PL + v * (PR - PL));

  const note = !cur ? "Drawing…" :
    `Latest dataset: 10-fold mean lead ${pts(cur.k10.m)} points (interval ± ${(100 * cur.k10.h).toFixed(2)}); ` +
    `ten repetitions ${pts(cur.naive.m)} (naive ± ${(100 * cur.naive.h).toFixed(2)}, corrected ± ${(100 * cur.corr.h).toFixed(2)}); ` +
    `5 × 2 first lead ${pts(cur.x52.m)} (± ${(100 * cur.x52.h).toFixed(2)}). ` +
    (world === "null" ? "There is no gap here, so every rejection is a false alarm."
      : `The recipes' true gap: ${pts(W.mu18)} points trained on 1,800 rows, ${pts(W.mu10)} on 1,000.`);

  type Tile = { k: string; v: string; s: string };
  const tiles: Tile[] = TESTS.map((t) => ({
    k: `${NAME[t]}: rejected`,
    v: `${big(hits[t])} of ${big(total)}`,
    s: `${total ? pct1(hits[t] / total) : "–"}% · long run ${pct1(W.rate[t])}%`,
  }));

  const chip = (on: boolean): React.CSSProperties => ({
    fontSize: 12, padding: "4px 9px", borderRadius: 999, cursor: "pointer", border: `1px solid ${on ? AMBER : "var(--border)"}`,
    background: on ? "var(--surface)" : "transparent", color: on ? "var(--ink)" : "var(--muted)", fontWeight: on ? 600 : 400,
  });
  const action: React.CSSProperties = { ...chip(false), color: "var(--ink)", border: "1px solid var(--border-strong)" };
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px", marginBottom: 6 };
  const lab: React.CSSProperties = { fontSize: 12.5, color: "var(--muted)" };
  const tile: React.CSSProperties = { background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 10px", minWidth: 0 };
  const panel: React.CSSProperties = { margin: 0, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10, padding: "8px 8px 6px", minWidth: 0 };
  const cap: React.CSSProperties = { fontSize: 12, color: "var(--ink)", marginBottom: 2, lineHeight: 1.4 };
  const ticks = [-8, -6, -4, -2, 0, 2, 4, 6, 8];

  return (
    <div data-batch={batch} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: 14, padding: "12px 14px" }}>
      <div style={row}>
        <span style={lab}>world</span>
        <div role="group" aria-label="world" style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
          {WORLDS.map((w) => (
            <button key={w.id} onClick={() => restart(w.id)} style={chip(world === w.id)} aria-pressed={world === w.id}>{w.label}</button>
          ))}
        </div>
      </div>
      <div style={{ ...row, marginBottom: 10 }}>
        <span style={lab}>draw</span>
        {[1, 20, 100, 1000].map((k) => (
          <button key={k} onClick={() => more(k)} style={action} disabled={total >= D.keep}>
            {k === 1 ? "1 dataset" : `${big(k)} datasets`}
          </button>
        ))}
        <button onClick={() => restart(world)} style={action}>start over</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))", gap: 10, marginBottom: 10 }}>
        <figure style={panel}>
          <figcaption style={cap}>
            95% intervals for the challenger&apos;s lead from the latest {Math.min(SHOW, total)} datasets, newest on top; amber: the test rejects
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={`intervals from the latest datasets; ${TESTS.map((t) => `${NAME[t]} rejected ${hits[t]} of ${total}`).join(", ")}`}>
            <defs>
              <clipPath id="ftl-plot"><rect x={SL} y={BT} width={SR - SL} height={AX - BT} /></clipPath>
            </defs>
            {ticks.map((t) => (
              <line key={t} x1={gx(t / 100)} x2={gx(t / 100)} y1={BT} y2={AX} stroke="var(--border)" strokeWidth={1} />
            ))}
            {TESTS.map((t, b) => {
              const top = BT + b * BAND;
              return (
                <g key={t}>
                  {b > 0 && <line x1={SL} x2={SR} y1={top - 2} y2={top - 2} stroke="var(--border-strong)" strokeWidth={1} />}
                  <text x={SL + 3} y={top + 10} fontSize={10.5} fill="var(--muted)">{NAME[t]}</text>
                  <g clipPath="url(#ftl-plot)">
                    <line x1={gx(0)} x2={gx(0)} y1={top + 13} y2={top + BAND - 3} stroke="var(--ink)" strokeWidth={1} />
                    <line x1={gx(truth(t))} x2={gx(truth(t))} y1={top + 13} y2={top + BAND - 3} stroke={AMBER} strokeWidth={1.3} strokeDasharray="3 2" />
                    {recent.map((r, j) => {
                      const iv = r[t];
                      const y = top + 15 + j * 2;
                      return (
                        <line key={j} x1={gx(iv.m - iv.h)} x2={gx(iv.m + iv.h)} y1={y} y2={y}
                          stroke={iv.rej ? AMBER : "var(--ink)"} strokeOpacity={iv.rej ? 0.95 : j === 0 ? 0.75 : 0.32}
                          strokeWidth={j === 0 ? 1.8 : 1.1} />
                      );
                    })}
                  </g>
                </g>
              );
            })}
            <line x1={SL} x2={SR} y1={AX} y2={AX} stroke="var(--ink)" strokeWidth={1} />
            {ticks.map((t, j) => (
              <text key={t} x={gx(t / 100)} y={AX + 13} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 ? "start" : j === ticks.length - 1 ? "end" : "middle"}>{t > 0 ? `+${t}` : t < 0 ? `−${-t}` : "0"}</text>
            ))}
            <text x={r1((SL + SR) / 2)} y={AX + 27} fontSize={10.5} textAnchor="middle" fill="var(--muted)">the challenger&apos;s lead (points)</text>
            <line x1={SL} x2={SL + 12} y1={AX + 39} y2={AX + 39} stroke={AMBER} strokeWidth={1.3} strokeDasharray="3 2" />
            <text x={SL + 16} y={AX + 42.5} fontSize={10.5} fill="var(--muted)">
              {world === "null" ? "the truth: no gap" : "the truth (5 × 2: trained on 1,000 rows)"}
            </text>
          </svg>
        </figure>

        <figure style={panel}>
          <figcaption style={cap}>
            Share of datasets each test rejects at 0.05: yours (bars) and over 2,000 datasets (black ticks)
          </figcaption>
          <svg viewBox="0 0 300 300" role="img" style={{ width: "100%", height: "auto", display: "block" }}
            aria-label={TESTS.map((t) => `${NAME[t]}: ${total ? pct1(hits[t] / total) : 0}% rejected, long run ${pct1(W.rate[t])}%`).join("; ")}>
            {[0, 0.25, 0.5, 0.75, 1].map((v) => (
              <line key={v} x1={bx(v)} x2={bx(v)} y1={22} y2={238} stroke="var(--border)" strokeWidth={1} />
            ))}
            <line x1={bx(0.05)} x2={bx(0.05)} y1={22} y2={238} stroke={AMBER} strokeWidth={1} strokeDasharray="4 3" />
            {TESTS.map((t, j) => {
              const y = 30 + j * 54;
              const mine = total ? hits[t] / total : 0;
              return (
                <g key={t}>
                  <text x={PL} y={y + 6} fontSize={10.5} fill="var(--muted)">{NAME[t]}</text>
                  <text x={PR} y={y + 6} fontSize={10.5} textAnchor="end" fill="var(--ink)" style={mono}>{total ? `${pct1(mine)}%` : "–"}</text>
                  <rect x={PL} y={y + 13} width={Math.max(0, bx(mine) - PL)} height={16} fill={AMBER} fillOpacity={0.85} rx={2} />
                  <rect x={PL} y={y + 13} width={PR - PL} height={16} fill="none" stroke="var(--border-strong)" strokeWidth={1} rx={2} />
                  <line x1={bx(W.rate[t])} x2={bx(W.rate[t])} y1={y + 9} y2={y + 33} stroke="var(--ink)" strokeWidth={2} />
                </g>
              );
            })}
            <line x1={PL} x2={PR} y1={238} y2={238} stroke="var(--ink)" strokeWidth={1} />
            {[0, 0.25, 0.5, 0.75, 1].map((v, j) => (
              <text key={v} x={bx(v)} y={251} fontSize={10.5} fill="var(--faint)" style={mono}
                textAnchor={j === 0 ? "start" : j === 4 ? "end" : "middle"}>{`${Math.round(v * 100)}%`}</text>
            ))}
            <text x={r1((PL + PR) / 2)} y={265} fontSize={10.5} textAnchor="middle" fill="var(--muted)">share rejected</text>
            <line x1={PL} x2={PL + 12} y1={281} y2={281} stroke={AMBER} strokeWidth={1} strokeDasharray="4 3" />
            <text x={PL + 16} y={284.5} fontSize={10.5} fill="var(--muted)">
              {world === "null" ? "0.05: what a fair test should show here" : "0.05, for reference"}
            </text>
          </svg>
        </figure>
      </div>
      <p style={{ fontSize: 12, color: "var(--muted)", margin: "0 4px 10px", lineHeight: 1.45 }}>{note}</p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {[tiles.slice(0, 2), tiles.slice(2)].map((pair, i) => (
          <div key={i} style={{ display: "flex", flexWrap: "wrap", gap: 8, flex: "1 1 calc((40em - 100%) * 999)" }}>
            {pair.map((t) => (
              <div key={t.k} style={{ ...tile, flex: "1 1 calc((19em - 100%) * 999)" }}>
                <div style={{ fontSize: 11.5, color: "var(--muted)" }}>{t.k}</div>
                <div style={{ ...mono, fontSize: 16, color: "var(--ink)" }}>{t.v}</div>
                <div style={{ fontSize: 11.5, color: "var(--faint)" }}>{t.s}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
