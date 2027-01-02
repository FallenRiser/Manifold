"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { soft } from "@/lib/attend";
import { big } from "@/lib/say";

// Six experts and a doorkeeper that gives each word a score for each expert. Only the best k are asked. The scores are made up.

const NAMES = ["numbers", "places", "verbs", "names", "commas", "the rest"];
export const WORDS: [string, number[]][] = [["Paris", [0, 3, 0, 1.5, 0, 0.5]], ["has", [0, 0, 2.5, 0, 0, 1]], ["two", [3, 0, 0, 0, 0, 0.8]], ["million", [2.6, 0.4, 0, 0, 0, 0.6]], ["people", [0.3, 0, 0, 0.8, 0, 2]], [",", [0, 0, 0, 0, 3, 0.4]], ["says", [0, 0, 2.8, 0, 0, 0.5]], ["Marie", [0, 0.8, 0, 3, 0, 0.4]]];
export const asked = (s: number[], k: number) => { const top = s.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, k).map((q) => q[1]), w = soft(top.map((i) => s[i])); return top.map((i, j) => [i, w[j]] as const); };

export function ExpertsLab() {
  const [k, setK] = useState(2);
  const [at, setAt] = useState(0);
  const who = asked(WORDS[at][1], k), one = 8 * 512 * 512, load = NAMES.map((_, e) => WORDS.filter(([, s]) => asked(s, k).some(([i]) => i === e)).length);
  return (
    <LabBox>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginBottom: 6 }}>click a word</div>
      <div className="picks">{WORDS.map(([w], i) => <button key={w} className={`pick${i === at ? " on" : ""}`} aria-pressed={i === at} onClick={() => setAt(i)} style={i === at ? { ["--ask" as string]: "var(--lab)" } : { background: "var(--surface-2)" }}>{w}</button>)}</div>
      <div style={{ marginTop: 12 }}><Slider label="experts asked for each word" show={`${k} of 6`} value={k} min={1} max={6} step={1} onChange={setK} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(96px, 1fr))", gap: 8, margin: "14px 0" }}>
        {NAMES.map((n, e) => { const hit = who.find(([i]) => i === e); return (
          <div key={n} style={{ borderRadius: 11, padding: "10px 11px", background: hit ? `color-mix(in srgb, var(--lab) ${Math.round(18 + hit[1] * 50)}%, var(--surface))` : "var(--surface-2)", boxShadow: `inset 0 0 0 1.5px ${hit ? "var(--lab)" : "var(--border)"}`, color: hit ? "var(--ink)" : "var(--muted)", transition: "background var(--t-2) var(--glide)" }}>
            <b style={{ display: "block", fontSize: 14 }}>{n}</b><span style={{ fontSize: 12.5 }}>{hit ? `counts ${pct(hit[1])}` : "asleep"}</span>
          </div>); })}
      </div>
      <div style={row}>
        <Tile label="weights in the model" value={`${((6 * one) / 1e6).toFixed(1)} million`} note="six experts, d = 512" />
        <Tile label="at work for one word" value={`${((k * one) / 1e6).toFixed(1)} million`} note={pct(k / 6)} color="var(--lab)" />
        <Tile label="busiest and laziest expert" value={`${Math.max(...load)} and ${Math.min(...load)}`} note={`of ${WORDS.length} words`} />
      </div>
      <div role="status" style={say}>{k === 6 ? "All six are asked for every word. That’s an ordinary, wide layer, with a doorkeeper for nothing." : `“${WORDS[at][0]}” goes to ${who.map(([i]) => NAMES[i]).join(" and ")}. The other ${6 - k} cost nothing for this word, and ${big((6 - k) * one)} weights have to lie in memory all the same.`}</div>
    </LabBox>
  );
}
