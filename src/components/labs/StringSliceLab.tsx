"use client";

import { useState } from "react";

// s[start:stop:step] on one word. The numbers sit on the cuts between letters, which is why the stop is
// never included. A negative step walks the other way, and there the letters taken are the ones just
// before each cut in walking order, so the lab numbers the letters too.

const WORD = "ALGORITHM", N = WORD.length, CELL = 42, X0 = 22;

/** The positions Python visits, by its own clipping rules. */
function visit(start: number, stop: number, step: number) {
  const at = (v: number) => (v < 0 ? v + N : v);
  let i = at(start), end = at(stop);
  if (step > 0) { i = Math.min(Math.max(i, 0), N); end = Math.min(Math.max(end, 0), N); }
  else { i = Math.min(Math.max(i, -1), N - 1); end = Math.min(Math.max(end, -1), N - 1); }
  const out: number[] = [];
  for (; step > 0 ? i < end : i > end; i += step) out.push(i);
  return out;
}

export function StringSliceLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [start, setStart] = useState(2);
  const [stop, setStop] = useState(7);
  const [step, setStep] = useState(1);
  const taken = visit(start, stop, step), text = taken.map((i) => WORD[i]).join("");
  const from = start < 0 ? start + N : start, to = stop < 0 ? stop + N : stop;
  const say = !taken.length
    ? `From ${start} to ${stop} in steps of ${step} goes the wrong way, so there is nothing to take. No error, just an empty string.`
    : `It starts on letter ${from}, moves by ${step}, and stops before it reaches ${to}. That takes ${taken.length} letter${taken.length > 1 ? "s" : ""}.`;

  return (
    <div className="not-prose">
      <div style={{ font: "700 19px ui-monospace, monospace", color: "var(--ink)", marginBottom: 12 }}>
        s[<span style={{ color: accent }}>{start}</span>:<span style={{ color: accent }}>{stop}</span>:<span style={{ color: accent }}>{step}</span>] is &quot;{text}&quot;
      </div>
      <svg viewBox={`0 0 ${N * CELL + 2 * X0} 110`} style={{ display: "block", width: "100%", maxWidth: 470, height: "auto" }} role="img" aria-label={`The word ${WORD}. Letters taken: ${text || "none"}`}>
        {[...WORD].map((c, i) => {
          const k = taken.indexOf(i), on = k >= 0, x = X0 + i * CELL;
          return (
            <g key={i}>
              <rect x={x + 2} y={28} width={CELL - 4} height={38} rx={7} fill={on ? accent : "var(--surface)"} stroke={on ? accent : "var(--border-strong)"} strokeWidth={1.6} />
              <text x={x + CELL / 2} y={53} textAnchor="middle" fontSize={18} fontWeight={700} fontFamily="ui-monospace, monospace" fill={on ? "var(--surface)" : "var(--ink)"}>{c}</text>
              {on && <text x={x + CELL / 2} y={18} textAnchor="middle" fontSize={15} fontWeight={700} fill={accent}>{k + 1}</text>}
              <text x={x + CELL / 2} y={84} textAnchor="middle" fontSize={15} fill="var(--ink)">{i}</text>
              <text x={x + CELL / 2} y={102} textAnchor="middle" fontSize={15} fill="var(--muted)">{i - N}</text>
            </g>
          );
        })}
        {[from, to].map((v, i) => v >= 0 && v <= N && (
          <path key={i} d={`M${X0 + v * CELL} 24 V70`} stroke="var(--c-neural)" strokeWidth={3} strokeDasharray={i ? "4 4" : undefined} strokeLinecap="round" />
        ))}
      </svg>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", minHeight: 46, margin: "8px 0 6px" }}>{say}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "8px 22px" }}>
        {([["start", start, setStart, -N, N], ["stop", stop, setStop, -N, N], ["step", step, setStep, -3, 3]] as const).map(([name, v, set, min, max]) => (
          <label key={name} style={{ fontSize: 13.5, color: "var(--muted)" }}>{name}: <b style={{ color: "var(--ink)" }}>{v}</b>
            <input type="range" min={min} max={max} value={v} onChange={(e) => { const x = Number(e.target.value); set(name === "step" && x === 0 ? (v > 0 ? -1 : 1) : x); }} style={{ width: "100%", accentColor: accent }} />
          </label>
        ))}
      </div>
    </div>
  );
}
