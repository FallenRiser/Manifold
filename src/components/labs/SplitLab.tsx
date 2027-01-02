"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say } from "@/components/labKit";
import { cut, votes } from "@/components/labs/SpacesLab";
import raw from "@/data/wordList.json";

// Three ways to put the spaces back: a list of 6,000 words with their counts, the trained network, and both together. The
// split with the best sum is found letter by letter, from left to right, like a shortest path.

const LIST = (() => { const m = new Map<string, number>(), a = raw.words.split(" "); for (let i = 0; i < a.length; i += 2) m.set(a[i], +a[i + 1]); return m; })();
export const known = (w: string) => LIST.has(w);
/** `k` says how much the network's votes count, `words` whether the list counts at all */
export function best(text: string, z: number[], k: number) {
  const n = text.length, v = [0], back = [0], no = z.map((x) => -Math.log(1 + Math.exp(x))), yes = z.map((x) => -Math.log(1 + Math.exp(-x))), sum = [0]; no.forEach((x) => sum.push(sum[sum.length - 1] + x));
  for (let i = 1; i <= n; i++) { v[i] = -Infinity; for (let j = Math.max(0, i - 20); j < i; j++) { const c = LIST.get(text.slice(j, i)), q = v[j] + (c ? Math.log(c / raw.n) : Math.log(10 / raw.n) - (i - j) * Math.LN10) + k * (sum[i - 1] - sum[j] + yes[i - 1]); if (q > v[i]) { v[i] = q; back[i] = j; } } }
  const out: string[] = []; for (let i = n; i > 0; i = back[i]) out.unshift(text.slice(back[i], i));
  return out;
}
export const TRY = ["wearenowhere", "ithinkkubernetesisfine", "putthemenatwork", "myneighbourshlomoisnice", "thecarsparkedhere"];

export function SplitLab() {
  const [text, setText] = useState(TRY[0]);
  const [k, setK] = useState(0.5);
  const { l, r } = votes(text), z = text.split("").map((_, i) => l[i] + r[i]), rows: [string, string[]][] = [["only the word list", best(text, z, 0)], ["only the network", cut(text, z).split(" ")], ["both together", best(text, z, k)]];
  return (
    <LabBox>
      <label style={{ display: "block", fontSize: 14, color: "var(--muted)" }}>letters without spaces
        <input value={text} maxLength={44} spellCheck={false} onChange={(e) => setText(e.target.value.toLowerCase().replace(/[^a-z]/g, ""))} style={{ display: "block", marginTop: 5, width: "100%", font: "17px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", color: "var(--ink)", background: "var(--surface-2)", border: "1px solid var(--border-strong)", borderRadius: 9, padding: "8px 11px" }} />
      </label>
      <div className="picks" style={{ marginTop: 9 }}>{TRY.map((s) => <button key={s} className="pick" style={{ background: "var(--surface-2)" }} onClick={() => setText(s)}>{s}</button>)}</div>
      <div style={{ display: "grid", gap: 10, margin: "16px 0" }}>
        {rows.map(([n, w]) => (
          <div key={n} style={{ display: "grid", gridTemplateColumns: "128px minmax(0, 1fr)", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 13.5, color: "var(--muted)" }}>{n}</span>
            <span style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>{w.map((q, i) => <span key={i} style={{ font: "16px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace", padding: "2px 8px", borderRadius: 7, color: "var(--ink)", background: known(q) ? "color-mix(in srgb, var(--lab) 26%, var(--surface))" : "color-mix(in srgb, var(--mark-neural) 34%, var(--surface))" }}>{q}</span>)}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 10 }}>blue: a word from the list. Orange: not in the list</div>
      <Slider label="how much the network counts, when both work together" show={k.toFixed(2)} value={k} min={0} max={4} step={0.25} onChange={setK} />
      <div style={{ ...row, marginTop: 10 }}>{rows.map(([n, w]) => <Tile key={n} label={n} value={`${w.length} words`} note={`${w.filter((q) => !known(q)).length} not in the list`} />)}</div>
      <div role="status" style={say}>{rows[0][1].join() === rows[1][1].join() ? "The list and the network agree." : rows[2][1].join() === rows[0][1].join() ? "They disagree, and together they side with the list." : rows[2][1].join() === rows[1][1].join() ? "They disagree, and together they side with the network." : "They disagree, and together they find a third way."}</div>
    </LabBox>
  );
}
