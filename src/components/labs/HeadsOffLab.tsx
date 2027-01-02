"use client";

import { useMemo, useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { verbAfter } from "@/components/labs/WordsLookLab";
import { NOUNS, PLACES, many, sentence } from "@/lib/recur";
import { mulberry32 } from "@/lib/fit";

// A trained transformer with two layers of two heads, live. Switch heads off and watch how many of 60 random sentences
// still get the right verb.

export const HEADS = ["0.0", "0.1", "1.0", "1.1"];
const NAME = (h: string) => `layer ${+h[0] + 1}, head ${+h[2] + 1}`;
/** 60 sentences with 1 to 4 nouns in between */
export const SET = (() => { const r = mulberry32(5), int = (n: number) => Math.floor(r() * n); return Array.from({ length: 60 }, () => { const pl = r() < 0.5, n = (p: boolean) => { const w = NOUNS[int(8)]; return p ? many(w) : w; }, t = ["the", n(pl)]; for (let i = 1 + int(4); i > 0; i--) t.push(PLACES[int(4)], "the", n(r() < 0.5)); return { t, pl }; }); })();
export const right = (off: string[]) => SET.filter((s) => verbAfter("two", s.t, off).plural > 0.5 === s.pl).length / SET.length;

export function HeadsOffLab() {
  const [off, setOff] = useState<string[]>([]);
  const [gap, setGap] = useState(2);
  const text = sentence(false, gap), r = verbAfter("two", text, off), last = text.length - 1, share = useMemo(() => right(off), [off]);
  return (
    <LabBox>
      <Slider label="nouns in between" show={gap} value={gap} min={1} max={6} step={1} onChange={setGap} />
      <div style={{ overflowX: "auto", marginTop: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: `138px repeat(${text.length}, minmax(50px, 1fr))`, gap: 5, minWidth: 144 + text.length * 54 }}>
          <span style={{ fontSize: 12.5, color: "var(--muted)", alignSelf: "end" }}>the last word looks at</span>{text.map((w, i) => <span key={i} style={{ textAlign: "center", fontSize: 13.5, color: "var(--ink)", fontWeight: i === 1 ? 700 : 400 }}>{w}</span>)}
          {HEADS.map((h) => { const dead = off.includes(h), w = r.maps[+h[0]][+h[2]][last]; return [
            <button key={h} aria-pressed={!dead} onClick={() => setOff(dead ? off.filter((o) => o !== h) : [...off, h])} style={{ textAlign: "left", border: "none", borderRadius: 8, padding: "8px 10px", cursor: "pointer", fontSize: 13, fontWeight: 650, color: "var(--ink)", background: dead ? "var(--surface-2)" : "color-mix(in srgb, var(--lab) 34%, var(--surface))", boxShadow: `inset 0 0 0 1.5px ${dead ? "var(--border-strong)" : "var(--lab)"}` }}>{NAME(h)}: {dead ? "off" : "on"}</button>,
            ...w.map((v, i) => <span key={`${h}${i}`} style={{ textAlign: "center", padding: "9px 0", borderRadius: 7, fontSize: 12.5, fontVariantNumeric: "tabular-nums", color: dead ? "var(--faint)" : "var(--ink)", background: dead ? "var(--surface-2)" : `color-mix(in srgb, var(--lab) ${Math.round(6 + v * 74)}%, var(--surface))` }}>{pct(v)}</span>),
          ]; })}
        </div>
      </div>
      <div style={{ ...row, marginTop: 14 }}>
        <Tile label="this sentence" value={r.plural > 0.5 ? "run" : "runs"} color={r.plural > 0.5 ? "var(--bad)" : "var(--good)"} note={`${pct(Math.max(r.plural, 1 - r.plural))} sure`} />
        <Tile label="right on 60 random sentences" value={pct(share)} color={share > 0.95 ? "var(--good)" : share < 0.7 ? "var(--bad)" : undefined} note="a coin flip gets 50%" />
      </div>
      <div role="status" style={say}>{off.length === 0 ? "All four heads are at work. Switch one off." : off.length === 4 ? "No head left. Each word knows only itself, and the last one is often a noun that misleads." : share > 0.95 ? "It doesn’t miss them. What they do isn’t needed here, or another head does it as well." : "That one was needed."}</div>
    </LabBox>
  );
}
