"use client";

import { useState } from "react";
import { Snippet } from "@/components/Snippet";

// The same small job done twice: keep the even numbers, square them, take the first two. With lists every
// stage finishes before the next begins. With generators one number travels all the way through, and
// nothing is worked out until somebody asks for it.

const SOURCE = [1, 2, 3, 4, 5, 6, 7, 8], WANT = 2;
type Shot = { tested: number[]; even: number[]; squares: number[]; kept: number[]; now: number | null; said: string };

const blank: Shot = { tested: [], even: [], squares: [], kept: [], now: null, said: "Nothing has been worked out yet." };

function withLists(): Shot[] {
  const out = [blank];
  let s = blank;
  const push = (d: Partial<Shot>) => { s = { ...s, ...d }; out.push(s); };
  for (const n of SOURCE) push({ tested: [...s.tested, n], even: n % 2 ? s.even : [...s.even, n], now: n, said: `Is ${n} even? ${n % 2 ? "No." : "Yes, so it goes into the first list."}` });
  for (const n of s.even) push({ squares: [...s.squares, n * n], now: n, said: `Square ${n} and store ${n * n} in the second list.` });
  push({ kept: s.squares.slice(0, WANT), now: null, said: `Only now are the first ${WANT} taken. The rest was work for nothing.` });
  return out;
}
function withGenerators(): Shot[] {
  const out = [blank];
  let s = blank;
  const push = (d: Partial<Shot>) => { s = { ...s, ...d }; out.push(s); };
  for (const n of SOURCE) {
    push({ tested: [...s.tested, n], even: n % 2 ? [] : [n], squares: [], now: n, said: `Somebody wants a result, so ask for a number. Is ${n} even? ${n % 2 ? "No, ask for another." : "Yes, pass it on."}` });
    if (n % 2) continue;
    push({ even: [], squares: [n * n], said: `Square ${n} at once and pass ${n * n} on.` });
    push({ squares: [], kept: [...s.kept, n * n], now: null, said: s.kept.length + 1 === WANT ? `That makes ${WANT}. Nobody asks again, so everything stops here.` : `${n * n} arrives. One more is wanted.` });
    if (s.kept.length === WANT) break;
  }
  return out;
}
const MODES = [
  { name: "lists", shots: withLists(), code: "even = [x for x in range(1, 9) if x % 2 == 0]\nsquares = [x * x for x in even]\nprint(squares[:2])" },
  { name: "generators", shots: withGenerators(), code: "even = (x for x in range(1, 9) if x % 2 == 0)\nsquares = (x * x for x in even)\nprint(next(squares), next(squares))" },
];

export function PipelineLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [mode, setMode] = useState(0);
  const [at, setAt] = useState(0);
  const { shots, code } = MODES[mode], last = shots.length - 1, s = shots[Math.min(at, last)];
  const upTo = shots.slice(0, Math.min(at, last) + 1);
  const most = Math.max(...upTo.map((x) => x.even.length + x.squares.length));
  const squared = upTo.reduce((n, x, i) => n + (i && x.squares.length > upTo[i - 1].squares.length ? 1 : 0), 0);

  const row = (name: string, items: (number | null)[], tone: (v: number) => string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 40 }}>
      <span style={{ width: 92, flexShrink: 0, fontSize: 13.5, color: "var(--muted)" }}>{name}</span>
      <span style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        {items.map((v, i) => v !== null && (
          <span key={i} style={{ minWidth: 27, textAlign: "center", padding: "4px 6px", borderRadius: 7, font: "600 14.5px ui-monospace, monospace", border: `1.5px solid ${tone(v) === "on" ? accent : "var(--border-strong)"}`, background: tone(v) === "on" ? accent : tone(v) === "done" ? "var(--surface-2)" : "var(--surface)", color: tone(v) === "on" ? "var(--surface)" : tone(v) === "done" ? "var(--muted)" : "var(--ink)" }}>{v}</span>
        ))}
      </span>
    </div>
  );

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 12, ["--ask" as string]: accent }}>
        {MODES.map((m, i) => <button key={m.name} className={`pick${i === mode ? " on" : ""}`} style={i === mode ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === mode} onClick={() => { setMode(i); setAt(0); }}>with {m.name}</button>)}
      </div>
      <Snippet>{code}</Snippet>
      <div style={{ margin: "12px 0" }}>
        {row("numbers", SOURCE, (v) => (v === s.now ? "on" : s.tested.includes(v) ? "done" : ""))}
        {row("even", s.even, (v) => (v === s.now ? "on" : ""))}
        {row("squares", s.squares, () => "")}
        {row("result", s.kept, () => "on")}
      </div>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button className="btn" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
        <button className="btn btn-fam" disabled={at >= last} onClick={() => setAt(at + 1)}>Step</button>
        <button className="btn" onClick={() => setAt(at >= last ? 0 : last)}>{at >= last ? "Restart" : "Run it all"}</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink)", minHeight: 46, marginTop: 10 }}>{s.said}</div>
      <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "3px 16px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
        <span>numbers tested</span><b>{s.tested.length}</b>
        <span>squares worked out</span><b>{squared}</b>
        <span>most numbers stored at once, before the result</span><b>{most}</b>
      </div>
    </div>
  );
}
