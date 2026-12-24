"use client";

import { useState } from "react";
import { GraphDraw } from "@/components/drawings";
import { neighbours, search } from "@/lib/pathfind";

// A small graph whose guesses can be changed. Which guesses are too high, which steps they fall too fast along, and what A*
// returns with and without opening states again, is all worked out from the current numbers.

export const NET = "S>A:2 S>B:4 A>B:1 A>C:5 B>C:2 B>G:6 C>G:3";
export const GUESS: Record<string, number> = { S: 7, A: 5, B: 4, C: 2, G: 0 };
const AT: Record<string, [number, number]> = { S: [0, 1], A: [1.1, 0], B: [1.4, 1.6], C: [2.5, 0.2], G: [3.6, 1.1] };
const NODES = Object.keys(AT), STEP = neighbours(NET), PURPLE = "var(--c-theory)";

/** true remaining costs, by going round until nothing gets cheaper */
export const REST = (() => {
  const d: Record<string, number> = Object.fromEntries(NODES.map((n) => [n, n === "G" ? 0 : Infinity]));
  for (let i = 0; i < NODES.length; i++) for (const u of NODES) for (const [v, w] of STEP[u]) d[u] = Math.min(d[u], w + d[v]);
  return d;
})();
export const verdict = (h: Record<string, number>) => ({
  high: NODES.filter((n) => h[n] > REST[n]),
  steep: NODES.flatMap((u) => STEP[u].filter(([v, w]) => h[u] > w + h[v]).map(([v]) => [u, v])),
  once: search(NET, "S", "G", (i) => i.g + h[i.at]).at(-1)!.take,
  again: search(NET, "S", "G", (i) => i.g + h[i.at], { reopen: true }).at(-1)!.take,
});

export function HeuristicLab() {
  const [h, setH] = useState(GUESS);
  const [n, setN] = useState("A");
  const v = verdict(h), best = REST.S, bad = (c: number) => (c > best ? "var(--bad)" : "var(--good)");
  return (
    <div className="not-prose">
      <GraphDraw g={NET} at={AT} unit={84} max={430} accent={PURPLE} above={["A", "C"]} onPick={(x) => x !== "G" && setN(x)} label={`a graph with guesses ${NODES.map((x) => `${x} ${h[x]}`).join(", ")}`}
        noteSize={15} sub={(x) => `h ${h[x]} of ${REST[x]}`} tone={(x) => (x === n ? "on" : v.high.includes(x) ? "warm" : undefined)} edgeTone={(a, b) => (v.steep.some(([p, q]) => p === a && q === b) ? "warm" : undefined)} />
      <div className="picks" style={{ marginTop: 10, alignItems: "center", ["--ask" as string]: PURPLE }}>
        <span style={{ fontSize: 14, color: "var(--ink)" }}>change the guess of</span>
        {NODES.filter((x) => x !== "G").map((x) => <button key={x} className={`pick${n === x ? " on" : ""}`} style={n === x ? undefined : { background: "var(--surface-2)" }} aria-pressed={n === x} onClick={() => setN(x)}>{x}</button>)}
      </div>
      <label style={{ display: "block", fontSize: 14, color: "var(--ink)", marginTop: 10 }}>h({n}) = <b>{h[n]}</b>, and the true remaining cost is {REST[n]}
        <input type="range" min={0} max={12} step={1} value={h[n]} onChange={(e) => setH({ ...h, [n]: Number(e.target.value) })} style={{ width: "100%", accentColor: PURPLE, marginTop: 4 }} />
      </label>
      <button className="btn" style={{ marginTop: 6 }} onClick={() => setH(GUESS)}>First guesses again</button>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 12 }}>
        <div>{v.high.length ? <><b>Too high</b> at {v.high.join(" and ")}.</> : <><b>Never too high.</b> So it&rsquo;s admissible.</>}</div>
        <div>{v.steep.length ? <>It falls faster than you pay from {v.steep.map(([a, b]) => `${a} to ${b}`).join(", and from ")}.</> : <><b>It never falls faster than you pay.</b> So it&rsquo;s consistent.</>}</div>
        <div>A* finds a way for <b style={{ color: bad(v.once.g) }}>{v.once.g}</b>{v.again.g !== v.once.g && <>, or for <b style={{ color: bad(v.again.g) }}>{v.again.g}</b> if it opens states again</>}. The cheapest costs {best}.</div>
      </div>
    </div>
  );
}
