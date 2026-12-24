"use client";

import { useState } from "react";
import { GraphDraw } from "@/components/drawings";
import { search } from "@/lib/pathfind";

// One graph, two ways to order the waiting list, and memory on or off. Each press takes one state from the front of the list.
// All steps come from the search itself, worked out in advance for the chosen settings.

export const MAZE = "S-A S-B S-C A-B A-D B-E C-F D-H H-G E-G";
const AT: Record<string, [number, number]> = { S: [0, 1], A: [1, 0], B: [1, 1], C: [1, 2], D: [2, 0], E: [2, 1], F: [2, 2], H: [3, 0], G: [3.3, 1] };
const PURPLE = "var(--c-theory)", CAP = 40;

export function FrontierLab() {
  const [kind, setKind] = useState<"queue" | "stack">("queue");
  const [remember, setRemember] = useState(true);
  const [k, setK] = useState(0);
  const steps = search(MAZE, "S", "G", kind, { remember, cap: CAP }), now = k ? steps[k - 1] : null;
  const waiting = now ? now.waiting.map((w) => w.at) : ["S"], done = now ? now.done : [], over = k === steps.length;
  const way = now ? now.take.path : [], onWay = (u: string, v: string) => way.some((x, i) => i > 0 && ((x === v && way[i - 1] === u) || (x === u && way[i - 1] === v)));
  const restart = (f: () => void) => { f(); setK(0); };
  const shown = waiting.slice(0, 11);
  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 20px", alignItems: "center" }}>
        <div className="picks" style={{ ["--ask" as string]: PURPLE }}>
          {([["queue", "oldest first"], ["stack", "newest first"]] as const).map(([v, text]) => <button key={v} className={`pick${kind === v ? " on" : ""}`} style={kind === v ? undefined : { background: "var(--surface-2)" }} aria-pressed={kind === v} onClick={() => restart(() => setKind(v))}>{text}</button>)}
        </div>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 14, color: "var(--ink)" }}><input type="checkbox" checked={remember} onChange={(e) => { const v = e.target.checked; restart(() => setRemember(v)); }} style={{ accentColor: PURPLE }} />remember what you&rsquo;ve seen</label>
      </div>
      <div style={{ margin: "14px 0 6px" }}>
        <GraphDraw g={MAZE} at={AT} unit={86} max={430} accent={PURPLE} label={`a graph with nine states; taken so far: ${done.join(", ") || "none"}; waiting: ${waiting.join(", ") || "none"}`}
          tone={(n) => (now?.take.at === n ? "on" : waiting.includes(n) ? "warm" : done.includes(n) ? "soft" : undefined)} edgeTone={(u, v) => (onWay(u, v) ? "on" : undefined)} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", minHeight: 34, fontSize: 14.5, color: "var(--ink)" }}>
        <span style={{ marginRight: 4 }}>waiting:</span>
        {shown.map((n, i) => <span key={i} style={{ minWidth: 28, textAlign: "center", padding: "2px 7px", borderRadius: 8, fontWeight: 650, background: i === 0 && !over ? "var(--c-neural)" : "var(--surface-2)", color: i === 0 && !over ? "var(--surface)" : "var(--ink)" }}>{n}</span>)}
        {waiting.length > shown.length && <span>and {waiting.length - shown.length} more</span>}
        {!waiting.length && <span>nothing</span>}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
        <button className="btn btn-fam" disabled={over} onClick={() => setK(Math.min(steps.length, k + 1))}>Take the first one</button>
        <button className="btn" disabled={over} onClick={() => setK(steps.length)}>Run to the end</button>
        <button className="btn" disabled={!k} onClick={() => setK(0)}>Start again</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12 }}>
        {!now ? <div>Only the start is waiting. Orange states wait, the filled one is being looked at.</div>
          : now.goal ? <div><b>Found: {way.join(" ")}</b>, {way.length - 1} steps, after taking {k} states.</div>
          : k === CAP ? <div><b>Still searching after {CAP} states.</b> The way so far: {way.slice(0, 9).join(" ")} … It&rsquo;s going round in circles.</div>
          : <div>Took <b>{now.take.at}</b>, reached by {way.length > 9 ? `${way.slice(0, 8).join(" ")} …` : way.join(" ")}. {now.added.length ? `Added ${now.added.join(", ")}.` : "Nothing new to add."} {k} taken so far.</div>}
      </div>
    </div>
  );
}
