"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { big } from "@/lib/say";
import facts from "@/data/seqFacts.json";

// Counting on 3.5 million words of forum posts (scripts/seq_cases.py, part "count"): how often the last n words of a new
// post had been seen before, and how well the counts guess.

const C = facts.count;

export function SeenBeforeLab() {
  const [n, setN] = useState(1);
  const gain = n ? C.perplexity[n - 1] - C.perplexity[n] : 0;
  return (
    <LabBox>
      <Slider label="words it looks back" show={n} value={n} min={0} max={5} step={1} onChange={setN} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "12px 0 0" }}>In new posts: these last words had come up before</div>
      <Bars top={1} wide={74} show={(v) => pct(v)} rows={C.seen.map((v, i) => ({ name: i === 1 ? "1 word" : `${i} words`, value: v, dim: i !== n })).slice(1)} />
      <div style={row}>
        <Tile label="different beginnings to store" value={big(C.contexts[n])} />
        <Tile label="perplexity on new posts" value={C.perplexity[n].toFixed(0)} color="var(--lab)" note={n ? `${gain.toFixed(gain < 10 ? 1 : 0)} better than with ${n - 1}` : "it knows only how common each word is"} />
      </div>
      <div role="status" style={say}>{n === 0 ? "No context at all: it always gives the same guess, and “the” is always likely." : n <= 2 ? "Each extra word helps a lot, and nearly every context has been seen." : n === 3 ? "Nearly half of all new contexts have never been seen. For those it has to fall back on fewer words." : "Nine out of ten beginnings it stores came up once and never again. It fills memory and hardly learns anything."}</div>
    </LabBox>
  );
}
