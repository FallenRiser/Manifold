"use client";

import { useState } from "react";
import { LabBox, Choose, row, say } from "@/components/labKit";
import { nearestSpellings } from "@/lib/spell";
import { WORDS } from "@/lib/wordVectors";

// A spelling corrector with two ideas: the nearest word, and among equally near ones the most frequent. Its vocabulary are the
// 1,756 most frequent words of the forum posts, sorted by frequency.
const TRY = ["goverment", "beleive", "frm", "wierd", "massage", "thier"];
export function SpellFixLab() {
  const [w, setW] = useState("goverment"), known = WORDS.includes(w), N = w.length > 1 ? nearestSpellings(w, WORDS, 6) : [], best = N[0], ties = N.filter((n) => n.d === best?.d).length;
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="a word to correct" value={w} options={TRY.map((t) => [t, t] as const)} onChange={setW} />
      <label style={{ display: "block", fontSize: 14, color: "var(--muted)", marginTop: 12 }}>or type your own
        <input value={w} onChange={(e) => setW(e.target.value.toLowerCase().replace(/[^a-z]/g, "").slice(0, 16))} spellCheck={false} autoCapitalize="off" autoCorrect="off" style={{ display: "block", width: "100%", fontSize: 18, fontWeight: 600, padding: "8px 12px", marginTop: 3, borderRadius: 10, border: "1px solid var(--border-strong)", background: "var(--canvas)", color: "var(--ink)" }} />
      </label>
      <div style={{ ...row, marginTop: 12 }}>
        {N.map((n, i) => (
          <div key={n.v} style={{ flex: "1 1 110px", borderRadius: 12, padding: "10px 12px", background: i === 0 && !known ? "color-mix(in srgb, var(--lab) 22%, var(--surface))" : "var(--surface-2)" }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: "var(--ink)" }}>{n.v}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", lineHeight: 1.45 }}>{n.d} away<br />place {(n.r + 1).toLocaleString("en-US")} by frequency</div>
          </div>
        ))}
      </div>
      <div role="status" style={say}>{!best ? "Type at least two letters." : known ? `“${w}” is in the list, so it stays as it is. Whether it was meant, the corrector can’t know.` : ties > 1 ? `${ties} words are equally near, ${best.d} away. The most frequent one wins: “${best.v}”.` : `Only “${best.v}” is this near.`}</div>
    </LabBox>
  );
}
