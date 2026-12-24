"use client";

import { useState } from "react";
import { GraphDraw, parseEdges } from "@/components/drawings";

// Take tasks in any order you like, as long as nothing before them is left. The number under a task is
// how many it still waits for. The readout counts the finished orders that are still possible, split by
// what you take next, by trying them all. One extra arrow makes a loop, and then nobody can finish.

const TASKS = ["A", "B", "C", "D", "E", "F"];
const AT: Record<string, [number, number]> = { A: [0, 0], C: [1.4, 0], E: [2.8, 0], B: [0, 1.35], D: [1.4, 1.35], F: [2.8, 1.35] };
const PLAIN = "A>C B>C B>D C>E D>E D>F";
const PRESETS = [{ name: "six arrows", g: PLAIN }, { name: "one more, E to B", g: `${PLAIN} E>B` }];

const waits = (g: string, v: string, done: string[]) => parseEdges(g).filter((e) => e.v === v && !done.includes(e.u)).map((e) => e.u);
const ready = (g: string, done: string[]) => TASKS.filter((v) => !done.includes(v) && !waits(g, v, done).length);
const count = (g: string, done: string[]): number =>
  done.length === TASKS.length ? 1 : ready(g, done).reduce((n, v) => n + count(g, [...done, v]), 0);

export function TopoLab({ accent = "var(--c-metrics)" }: { accent?: string }) {
  const [pick, setPick] = useState(0);
  const [done, setDone] = useState<string[]>([]);
  const [tried, setTried] = useState("");
  const g = PRESETS[pick].g, open = ready(g, done), ways = count(g, done);
  const left = TASKS.filter((v) => !done.includes(v));
  const over = left.length === 0, stuck = !over && open.length === 0;

  const take = (v: string) => {
    if (done.includes(v)) return;
    if (waits(g, v, done).length) { setTried(v); return; }
    setTried(""); setDone([...done, v]);
  };
  const reset = (i: number, d: string[]) => { setPick(i); setDone(d); setTried(""); };

  const says = tried
    ? `${tried} isn't ready. It still waits for ${waits(g, tried, done).join(" and ")}.`
    : over ? "Everything is lined up, and every arrow points forward."
    : stuck ? `Stuck. ${left.join(", ")} are all waiting for something else that is left.`
    : `Ready now: ${open.join(", ")}.`;

  return (
    <div className="not-prose">
      <div className="picks" style={{ marginBottom: 14, ["--ask" as string]: accent }}>
        {PRESETS.map((p, i) => <button key={p.name} className={`pick${i === pick ? " on" : ""}`} style={i === pick ? undefined : { background: "var(--surface-2)" }} aria-pressed={i === pick} onClick={() => reset(i, [])}>{p.name}</button>)}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "flex-start" }}>
        <div style={{ flex: "1.3 1 270px", minWidth: 0 }}>
          <GraphDraw g={g} at={AT} unit={92} accent={accent} label="Six tasks, with an arrow from each task to the ones that need it"
            tone={(v) => (done.includes(v) ? "dim" : open.includes(v) ? "on" : undefined)}
            edgeTone={(u, v) => (done.includes(u) ? "dim" : u === "E" && v === "B" ? "warm" : undefined)}
            sub={(v) => (done.includes(v) ? undefined : waits(g, v, done).length)}
            onPick={take} />
        </div>
        <div style={{ flex: "1 1 230px", minWidth: 0 }}>
          <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 6 }}>Take the next task</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {TASKS.map((v) => <button key={v} className={`btn${open.includes(v) ? " btn-fam" : ""}`} disabled={done.includes(v)} aria-label={`Take ${v}`} onClick={() => take(v)}>{v}</button>)}
          </div>
          <div style={{ display: "flex", gap: 8, margin: "12px 0" }}>
            <button className="btn" disabled={!done.length} onClick={() => reset(pick, done.slice(0, -1))}>Back</button>
            <button className="btn" disabled={!done.length && !tried} onClick={() => reset(pick, [])}>Restart</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 14px", fontSize: 14.5, color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}>
            <span>lined up</span><b>{done.join(" ") || "nothing yet"}</b>
            <span>full orders from here</span><b>{over ? "this one" : ways}</b>
          </div>
          {!over && ways > 0 && open.length > 1 && (
            <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 4 }}>
              {open.map((v) => `${count(g, [...done, v])} if you take ${v}`).join(", ")}
            </div>
          )}
        </div>
      </div>
      <div role="status" style={{ fontSize: 14.5, color: stuck || tried ? "var(--c-neural)" : "var(--ink)", marginTop: 12, minHeight: 22, lineHeight: 1.5 }}>{says}</div>
    </div>
  );
}
