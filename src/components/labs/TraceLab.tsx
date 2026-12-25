"use client";

import { useState } from "react";
import { colourCode } from "@/lib/colourCode";
import raw from "@/data/algorithms/traces.json";

// Step through a recorded Python run (scripts/trace_cases.py). Left: the code, with the line about to
// run. Right: names in the frame they belong to, and an arrow from each name to the object it points
// at. Two arrows into one box is the whole story of aliasing.
//
// Positions are worked out over the WHOLE run, so an object never moves and only its contents change.

type Ref = string | { ref: number };
type Obj = { kind: string; name?: string; items: (Ref | [string, Ref])[] };
type Step = { line: number; note: string; stack: { name: string; vars: [string, Ref][] }[]; heap: Record<string, Obj>; out: string };
type Trace = { title: string; code: string; steps: Step[] };
const TRACES = raw as unknown as Record<string, Trace>;

const W = 470, ROW = 27, CELL = 30, LEFT = 176, HEAP = 236;
const isRef = (r: Ref): r is { ref: number } => typeof r === "object";
const pairs = (o: Obj) => o.items as [string, Ref][];
const keyed = (o: Obj) => o.kind === "dict" || o.kind === "function";
const height = (o: Obj) => (keyed(o) ? 24 + Math.max(1, o.items.length) * ROW : 24 + CELL);
const text = (r: Ref) => (isRef(r) ? "" : r);
const wide = (s: string) => s.length * 8.2;

function layout(t: Trace) {
  const top: Record<string, number> = {};
  const tallest: Record<string, number> = {};
  for (const s of t.steps) for (const [k, o] of Object.entries(s.heap)) tallest[k] = Math.max(tallest[k] ?? 0, height(o));
  let y = 8;
  for (const k of Object.keys(tallest).sort((a, b) => Number(a) - Number(b))) { top[k] = y; y += tallest[k] + 16; }
  const stackH = Math.max(...t.steps.map((s) => s.stack.reduce((h, f) => h + 30 + Math.max(1, f.vars.length) * ROW, 0)));
  return { top, H: Math.max(y, stackH + 8, 120) };
}

export function TraceLab({ cases, accent = "var(--c-code)" }: { cases: string[]; accent?: string }) {
  const [pick, setPick] = useState(cases[0]);
  const [at, setAt] = useState(0);
  const t = TRACES[pick];
  const s = t.steps[at], last = t.steps.length - 1;
  const { top, H } = layout(t);
  const width = t.steps.some((x) => Object.keys(x.heap).length) ? W : LEFT + 6;     // no objects, no right half
  const lines = t.code.split("\n");

  let y = 8;
  const arrows: { d: string; k: string }[] = [];
  const point = (x: number, yy: number, r: { ref: number }, k: string) => {
    const ty = (top[r.ref] ?? 0) + 24 + CELL / 2;
    arrows.push({ k, d: `M${x} ${yy} C${x + 34} ${yy}, ${HEAP - 40} ${ty}, ${HEAP - 7} ${ty}` });
  };

  return (
    <div className="not-prose">
      {cases.length > 1 && (
        <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
          {cases.map((c) => (
            <button key={c} className={`pick${c === pick ? " on" : ""}`} style={c === pick ? undefined : { background: "var(--surface-2)" }} aria-pressed={c === pick} onClick={() => { setPick(c); setAt(0); }}>
              {TRACES[c].title}
            </button>
          ))}
        </div>
      )}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
        <div style={{ flex: "1 1 270px", minWidth: 0 }}>
          <div style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: "9px 0", overflowX: "auto" }}>
            {lines.map((l, i) => {
              const on = s.line === i + 1;
              return (
                <div key={i} style={{ display: "flex", gap: 10, padding: "1px 14px 1px 10px", font: "13.5px/1.7 ui-monospace, monospace", whiteSpace: "pre", background: on ? `color-mix(in srgb, ${accent} 24%, transparent)` : "transparent" }}>
                  <span style={{ width: 16, textAlign: "right", color: on ? "var(--ink)" : "var(--faint)", flexShrink: 0 }}>{on ? "▸" : i + 1}</span>
                  <code className="sh-block" dangerouslySetInnerHTML={{ __html: colourCode(l || " ") }} />
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12 }}>
            <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
            <button className="btn btn-fam" disabled={at === last} onClick={() => setAt(at + 1)}>Step</button>
            <button className="btn" disabled={at === 0} onClick={() => setAt(0)}>Restart</button>
            <span style={{ fontSize: 13, color: "var(--muted)" }}>{at} of {last}</span>
          </div>
          <div role="status" style={{ fontSize: 14, color: "var(--ink)", marginTop: 10, minHeight: 21 }}>
            {s.note === "finished" ? "Finished." : s.note ? `Line ${s.line} ${s.note}.` : `About to run line ${s.line}.`}
          </div>
          <pre style={{ margin: "8px 0 0", padding: "8px 12px", borderRadius: 10, background: "var(--surface-2)", color: s.out ? "var(--ink)" : "var(--muted)", font: "13px/1.6 ui-monospace, monospace", whiteSpace: "pre-wrap", minHeight: 37 }}>
            {s.out || "nothing printed yet"}
          </pre>
        </div>

        <svg viewBox={`0 0 ${width} ${H}`} style={{ flex: width === W ? "1.3 1 330px" : "0 1 230px", width: "100%", minWidth: 0, height: "auto", alignSelf: "flex-start" }} role="img" aria-label="Names on the left, the objects they point to on the right">
          {s.stack.map((f, fi) => {
            const y0 = y, h = 24 + Math.max(1, f.vars.length) * ROW, live = fi === s.stack.length - 1;
            y += h + 6;
            return (
              <g key={fi}>
                <rect x={1} y={y0} width={LEFT} height={h} rx={9} fill="var(--surface-2)" stroke={live ? accent : "var(--border)"} strokeWidth={live ? 2 : 1} />
                <text x={11} y={y0 + 17} fontSize={14} fontWeight={600} fill={live ? accent : "var(--muted)"}>{f.name === "<lambda>" ? "lambda" : f.name}</text>
                {f.vars.map(([n, v], i) => {
                  const vy = y0 + 24 + i * ROW + ROW / 2 - 3;
                  if (isRef(v)) point(LEFT - 14, vy, v, `${fi}-${n}`);
                  return (
                    <g key={n}>
                      <text x={11} y={vy + 5} fontSize={15.5} fontFamily="ui-monospace, monospace" fill="var(--ink)">{n}</text>
                      {isRef(v)
                        ? <circle cx={LEFT - 14} cy={vy} r={4} fill={accent} />
                        : <text x={LEFT - 9} y={vy + 5} textAnchor="end" fontSize={15.5} fontWeight={600} fontFamily="ui-monospace, monospace" fill="var(--ink)">{v}</text>}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {Object.entries(s.heap).map(([k, o]) => {
            const y0 = top[k];
            const label = o.kind === "function" ? (o.name === "lambda" ? "function (lambda)" : `function ${o.name}`) : o.kind;
            const items = o.items as Ref[];
            const w = items.map((r) => (isRef(r) ? CELL : Math.max(CELL, wide(r) + 12)));
            return (
              <g key={k}>
                <text x={HEAP} y={y0 + 16} fontSize={14} fill="var(--muted)">{label}{o.items.length === 0 && o.kind !== "function" ? ", empty" : ""}</text>
                {o.kind === "function" && o.items.length === 0 && (
                  <>
                    <rect x={HEAP} y={y0 + 24} width={128} height={ROW - 2} rx={6} fill="none" stroke={accent} strokeDasharray="3 3" />
                    <text x={HEAP + 9} y={y0 + 41} fontSize={12.5} fill="var(--muted)">holds nothing</text>
                  </>
                )}
                {keyed(o)
                  ? pairs(o).map(([name, r], i) => {
                      const cy = y0 + 24 + i * ROW;
                      return (
                        <g key={name}>
                          <rect x={HEAP} y={cy} width={128} height={ROW - 2} rx={6} fill="var(--surface)" stroke={accent} />
                          <text x={HEAP + 9} y={cy + 17} fontSize={13.5} fontFamily="ui-monospace, monospace" fill="var(--ink)">{name}</text>
                          {isRef(r)
                            ? <><circle cx={HEAP + 116} cy={cy + 12} r={4} fill={accent} /><path d={`M${HEAP + 120} ${cy + 12} C${HEAP + 168} ${cy + 12}, ${HEAP + 168} ${top[r.ref] + 24 + CELL / 2}, ${HEAP + 132} ${top[r.ref] + 24 + CELL / 2}`} fill="none" stroke={accent} strokeWidth={1.6} strokeDasharray="4 3" markerEnd="url(#trace-tip)" /></>
                            : <text x={HEAP + 119} y={cy + 17} textAnchor="end" fontSize={13.5} fontWeight={600} fontFamily="ui-monospace, monospace" fill="var(--ink)">{r}</text>}
                        </g>
                      );
                    })
                  : items.length === 0
                    ? <rect x={HEAP} y={y0 + 24} width={CELL} height={CELL} rx={7} fill="none" stroke={accent} strokeDasharray="3 3" />
                    : items.map((r, i) => {
                        const x = HEAP + w.slice(0, i).reduce((a, b) => a + b, 0) + i * 3;
                        return (
                          <g key={i}>
                            <rect x={x} y={y0 + 24} width={w[i]} height={CELL} rx={7} fill="var(--surface)" stroke={accent} />
                            {isRef(r)
                              ? <><circle cx={x + CELL / 2} cy={y0 + 24 + CELL / 2} r={4} fill={accent} /><path d={`M${x + CELL / 2} ${y0 + 24 + CELL / 2} C${W - 20 + i * 5} ${y0 + 40}, ${W - 20 + i * 5} ${top[r.ref] + 39}, ${HEAP + (s.heap[r.ref]?.kind === "function" ? 131 : (s.heap[r.ref]?.items.length ?? 1) * (CELL + 3) + 2)} ${top[r.ref] + (s.heap[r.ref]?.kind === "function" ? 36 : 39)}`} fill="none" stroke={accent} strokeWidth={1.6} strokeDasharray="4 3" markerEnd="url(#trace-tip)" /></>
                              : <text x={x + w[i] / 2} y={y0 + 24 + 20} textAnchor="middle" fontSize={14} fontWeight={600} fontFamily="ui-monospace, monospace" fill="var(--ink)">{text(r)}</text>}
                          </g>
                        );
                      })}
              </g>
            );
          })}

          {arrows.map(({ d, k }) => <path key={k} d={d} fill="none" stroke={accent} strokeWidth={2} markerEnd="url(#trace-tip)" />)}
          <defs>
            <marker id="trace-tip" viewBox="0 0 8 8" refX={6} refY={4} markerWidth={5} markerHeight={5} orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" fill={accent} /></marker>
          </defs>
        </svg>
      </div>
    </div>
  );
}
