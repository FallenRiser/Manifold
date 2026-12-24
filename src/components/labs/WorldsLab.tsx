"use client";

import { useState } from "react";
import { M } from "@/components/Math";
import { parse, rowsOf, tex, truth } from "@/lib/logic";

// Eight worlds for three letters. What you know rules worlds out. A question is answered by looking at the worlds that are left:
// true in all of them, false in all of them, or neither. Nothing is worked out from rules, only by looking.

export const KNOW = ["P | Q", "Q -> R", "~Q", "P -> Q", "~R"];
export const ASK = ["R", "P | R", "P", "P -> R", "~P & Q"];
export const WORLDS = rowsOf(["P", "Q", "R"]);
export const left = (kb: string[]) => WORLDS.filter((on) => kb.every((s) => truth(parse(s), on)));
const ORCHID = "var(--c-theory)";

export function WorldsLab() {
  const [kb, setKb] = useState([KNOW[0]]);
  const [q, setQ] = useState(ASK[1]);
  const open = left(kb), yes = open.filter((on) => truth(parse(q), on)).length;
  const toggle = (s: string) => setKb(kb.includes(s) ? kb.filter((x) => x !== s) : [...kb, s]);
  const F = ({ s }: { s: string }) => <M>{tex(s)}</M>;
  return (
    <div className="not-prose">
      <div style={{ fontSize: 14, color: "var(--ink)", marginBottom: 6 }}>What you know. Tap to add or take away:</div>
      <div className="picks" style={{ ["--ask" as string]: ORCHID }}>
        {KNOW.map((s) => <button key={s} className={`pick${kb.includes(s) ? " on" : ""}`} style={kb.includes(s) ? undefined : { background: "var(--surface-2)" }} aria-pressed={kb.includes(s)} onClick={() => toggle(s)}><F s={s} /></button>)}
      </div>
      <div style={{ fontSize: 14, color: "var(--ink)", margin: "14px 0 6px" }}>Does this follow?</div>
      <div className="picks" style={{ ["--ask" as string]: "var(--c-neural)" }}>
        {ASK.map((s) => <button key={s} className={`pick${q === s ? " on" : ""}`} style={q === s ? undefined : { background: "var(--surface-2)" }} aria-pressed={q === s} onClick={() => setQ(s)}><F s={s} /></button>)}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))", gap: 8, marginTop: 16 }}>
        {WORLDS.map((on) => {
          const ok = open.includes(on), t = truth(parse(q), on);
          return (
            <div key={on.join() || "none"} role="img" aria-label={`world with ${on.join(", ") || "nothing"} true: ${ok ? `still possible, the sentence is ${t ? "true" : "false"} there` : "ruled out"}`}
              style={{ borderRadius: 12, padding: "8px 6px", textAlign: "center", border: `1.6px ${ok ? "solid" : "dashed"} ${ok ? ORCHID : "var(--border)"}`, background: ok ? `color-mix(in srgb, ${ORCHID} 14%, var(--surface))` : "transparent", opacity: ok ? 1 : 0.55 }}>
              <div style={{ fontSize: 15, letterSpacing: 2, fontWeight: 650 }}>{["P", "Q", "R"].map((l) => <span key={l} style={{ color: on.includes(l) ? "var(--ink)" : "var(--muted)", textDecoration: on.includes(l) ? undefined : "line-through", fontWeight: on.includes(l) ? 700 : 400 }}>{l}</span>)}</div>
              <div style={{ fontSize: 13, marginTop: 2, color: ok ? (t ? "var(--c-neural)" : "var(--muted)") : "var(--muted)", fontWeight: 600 }}>{!ok ? "ruled out" : t ? "yes" : "no"}</div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 14, color: "var(--muted)", marginTop: 8 }}>Letters that are crossed out are false in that world.</div>
      <div role="status" style={{ fontSize: 14.5, lineHeight: 1.7, color: "var(--ink)", background: "var(--surface-2)", borderRadius: 11, padding: "10px 14px", marginTop: 10 }}>
        <div>{open.length} of 8 worlds are left. <F s={q} /> is true in {yes} of them.</div>
        <div>{!open.length ? <b>What you know contradicts itself. So everything follows, and nothing is worth knowing.</b> : yes === open.length ? <b>It follows.</b> : yes === 0 ? <b>It&rsquo;s false in all of them, so its negation follows.</b> : <b>It doesn&rsquo;t follow, and its negation doesn&rsquo;t either.</b>}</div>
      </div>
    </div>
  );
}
