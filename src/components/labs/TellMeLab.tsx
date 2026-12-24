"use client";

import { useState } from "react";
import { NetDraw, wordsOf } from "@/components/netDraw";
import { given, parseNet, weightOf, type World } from "@/lib/bayes";
import { ROAD, ROAD_ROWS, ROAD_WORDS } from "@/lib/roadNet";

// Tap a variable to say what you've seen, and every other chance is worked out again, by adding up all worlds that agree.

const net = parseNet(ROAD), say = wordsOf(ROAD_WORDS);
const FULL: Record<string, [string, string]> = {
  R: ["it rains", "it doesn’t rain"], W: ["there are road works", "there are no road works"], J: ["there’s a jam", "there’s no jam"],
  L: ["you’re late", "you’re on time"], U: ["the umbrellas are wet", "the umbrellas are dry"],
};
const pc = (v: number) => `${(100 * v).toFixed(v > 0 && v < 1 && (v < 0.1 || v > 0.9) ? 1 : 0)}%`;

export function TellMeLab() {
  const [seen, setSeen] = useState<World>({});
  const [before, setBefore] = useState<World>({});
  const tap = (v: string) => {
    const next = { ...seen };
    if (!(v in seen)) next[v] = true; else if (seen[v]) next[v] = false; else delete next[v];
    setBefore(seen); setSeen(next);
  };
  const facts = Object.entries(seen).map(([v, b]) => FULL[v][b ? 0 : 1]), open = net.map((v) => v.name).filter((v) => !(v in seen));
  return (
    <div className="not-prose">
      <div style={{ fontSize: 14, color: "var(--ink)" }}>Tap something: once if you see it, twice if you see that it isn&rsquo;t so, three times to forget it.</div>
      <NetDraw net={ROAD} rows={ROAD_ROWS} words={ROAD_WORDS} max={430} label={`five things and who listens to whom. ${facts.length ? `Known: ${facts.join(", ")}` : "Nothing is known yet"}`} onPick={tap}
        tone={(v) => (v in seen ? (seen[v] ? "on" : "warm") : "soft")} fill={(v) => (v in seen ? undefined : given(net, v, seen))}
        note={(v) => (v in seen ? (seen[v] ? "seen: yes" : "seen: no") : pc(given(net, v, seen)))} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "8px 0 12px" }}>
        <button className="btn" disabled={!facts.length} onClick={() => { setBefore(seen); setSeen({}); }}>Forget everything</button>
      </div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.65, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px" }}>
        <div>{facts.length ? <>You know: <b>{facts.join(", ")}</b>. That happens on {pc(weightOf(net, seen))} of all mornings.</> : <>You know nothing yet. These are the chances on any morning.</>}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "2px 18px", marginTop: 6 }}>
          {open.map((v) => { const a = given(net, v, before), b = given(net, v, seen), d = b - a; return <div key={v}><b>{v}</b> {say[v]}: {v in before || Math.abs(d) < 5e-4 ? <b>{pc(b)}</b> : <>{pc(a)} → <b>{pc(b)}</b></>}</div>; })}
        </div>
      </div>
    </div>
  );
}
