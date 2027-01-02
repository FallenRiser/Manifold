"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say } from "@/components/labKit";
import { big } from "@/lib/say";

// A model writes one word after the other. Without a memory for keys and values, it works out everything again each time.

const TEXT = "the dog near the cats behind the kings runs home".split(" ");
/** keys and values worked out, and scores, until word n is written */
export const bill = (n: number, kept: boolean) => ({ made: kept ? n : (n * (n + 1)) / 2, scores: kept ? (n * (n + 1)) / 2 : (n * (n + 1) * (2 * n + 1)) / 6 });

export function KvCacheLab() {
  const [n, setN] = useState(4);
  const [how, setHow] = useState<"again" | "kept">("again");
  const kept = how === "kept", b = bill(n, kept), far = bill(1000, kept);
  return (
    <LabBox>
      <Choose label="what happens to keys and values" value={how} options={[["again", "work them out again"], ["kept", "keep them"]] as const} onChange={setHow} />
      <div style={{ marginTop: 12 }}><Slider label="words written" show={n} value={n} min={1} max={TEXT.length} step={1} onChange={setN} /></div>
      <div style={{ display: "grid", gap: 5, margin: "14px 0" }}>
        {Array.from({ length: n }, (_, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "58px minmax(0, 1fr)", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 12.5, color: "var(--muted)" }}>step {i + 1}</span>
            <span style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>{TEXT.slice(0, i + 1).map((w, j) => { const fresh = !kept || j === i; return <span key={j} style={{ fontSize: 12.5, padding: "3px 7px", borderRadius: 6, color: fresh ? "var(--ink)" : "var(--muted)", background: fresh ? `color-mix(in srgb, ${j === i ? "var(--lab)" : "var(--mark-neural)"} 42%, var(--surface))` : "var(--surface-2)" }}>{w}</span>; })}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 18px", fontSize: 13, color: "var(--muted)", marginBottom: 12 }}><span>blue: the new word</span><span>orange: worked out once more</span><span>grey: taken from memory</span></div>
      <div style={row}>
        <Tile label="keys and values worked out" value={big(b.made)} note={`after 1,000 words: ${big(far.made)}`} color={kept ? "var(--good)" : "var(--bad)"} />
        <Tile label="scores worked out" value={big(b.scores)} note={`after 1,000 words: ${big(far.scores)}`} />
        <Tile label="pairs kept in memory" value={kept ? n : 0} note="one key and one value for each word" />
      </div>
      <div role="status" style={say}>{kept ? "Old words never change, because they can’t see what comes later. So their keys and values can be kept." : "Everything in orange has been worked out before, with exactly the same result."}</div>
    </LabBox>
  );
}
