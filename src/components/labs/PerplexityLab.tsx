"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { big } from "@/lib/say";

// Five words, and the chance a model had given to each before it saw it. Bits for each word, their mean, and two to the
// power of that mean: the number of equally likely words that would leave you just as unsure.

const WORDS = ["the", "dog", "runs", "home", "."], STEPS = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.25, 0.5, 0.75, 1];
export const bits = (p: number) => -Math.log2(p);
export const perplexity = (ps: number[]) => 2 ** (ps.reduce((a, p) => a + bits(p), 0) / ps.length);

export function PerplexityLab() {
  const [at, setAt] = useState([8, 5, 7, 5, 8]);
  const ps = at.map((i) => STEPS[i]), pp = perplexity(ps), worst = ps.indexOf(Math.min(...ps));
  const show = pp < 10 ? pp.toFixed(2) : pp < 100 ? pp.toFixed(1) : big(Math.round(pp));
  return (
    <LabBox>
      <div style={{ display: "grid", gap: "6px 22px" }}>
        {WORDS.map((w, i) => <Slider key={i} label={`chance it gave to “${w}”`} show={`${pct(ps[i], ps[i] < 0.01 ? 1 : 0)}, ${bits(ps[i]).toFixed(1).replace("-0.0", "0.0")} bits`} value={at[i]} min={0} max={STEPS.length - 1} step={1} onChange={(v) => setAt(at.map((x, j) => (j === i ? v : x)))} />)}
      </div>
      <div className="picks" style={{ margin: "10px 0 12px" }}>
        <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setAt([6, 6, 6, 6, 6])}>10% for every word</button>
        <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setAt([10, 10, 10, 10, 0])}>certain, and once badly wrong</button>
        <button className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setAt([8, 5, 7, 5, 8])}>as at the start</button>
      </div>
      <div style={row}>
        <Tile label="bits a word, on average" value={Math.log2(pp).toFixed(2).replace("-0.00", "0.00")} />
        <Tile label="perplexity" value={show} color="var(--lab)" />
      </div>
      <div role="status" style={say}>{pp < 1.005 ? "It was certain every time, and right. Nothing surprised it: perplexity 1 is the best there is." : <>As unsure as somebody who picks from <b>{show}</b> equally likely words each time. {new Set(ps).size > 1 && <>The word “{WORDS[worst]}” surprised it most.</>}</>}</div>
    </LabBox>
  );
}
