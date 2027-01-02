"use client";

import { useState } from "react";
import { LabBox, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Strip } from "@/components/textDraw";
import { english, french } from "@/lib/numberWords";
import { readNumber, write, plain } from "@/lib/translate";
import { big } from "@/lib/say";

// Type a number, and a trained network translates its English name into French, word by word, live in the page.

const TRY = [41, 97, 280, 5397, 80000, 271571];

export function NumberTranslatorLab() {
  const [n, setN] = useState(97);
  const [at, setAt] = useState(0);
  const en = english(n), fr = french(n), w = write(readNumber(n)), k = Math.min(at, w.length - 1), ok = plain(w).join(" ") === fr.join(" ");
  const pick = (v: number) => { setN(Math.max(0, Math.min(999999, Math.floor(v) || 0))); setAt(0); };
  return (
    <LabBox>
      <label style={{ fontSize: 14, color: "var(--muted)", display: "block" }}>a number up to 999,999
        <input type="number" min={0} max={999999} value={n} onChange={(e) => pick(+e.target.value)} style={{ display: "block", marginTop: 5, width: "min(100%, 200px)", font: "inherit", fontSize: 19, color: "var(--ink)", background: "var(--surface-2)", border: "1px solid var(--border-strong)", borderRadius: 9, padding: "7px 11px" }} />
      </label>
      <div className="picks" style={{ marginTop: 9 }}>{TRY.map((t) => <button key={t} className={`pick${t === n ? " on" : ""}`} onClick={() => pick(t)} style={t === n ? { ["--ask" as string]: "var(--lab)" } : { background: "var(--surface-2)" }}>{big(t)}</button>)}</div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14 }}>the reader reads</div>
      <Strip items={en} label={en.join(" ")} />
      <div style={{ fontSize: 13.5, color: "var(--muted)" }}>one row of 64 numbers goes across, and the writer writes</div>
      <Strip items={w.map((q) => (q.word === "." ? "(stop)" : q.word))} on={(_, i) => i === k} under={w.map((q) => pct(q.p))} label={plain(w).join(" ")} />
      <Slider label="look at one step of the writer" show={`word ${k + 1} of ${w.length}`} value={k} min={0} max={w.length - 1} step={1} onChange={setAt} />
      <div style={{ ...row, marginTop: 10 }}>{w[k].top.map(([t, p], i) => <Tile key={t} label={["its first choice", "second", "third"][i]} value={t === "." ? "(stop)" : t} note={p < 0.001 ? "under 0.1%" : pct(p, 1)} color={i ? undefined : "var(--lab)"} />)}</div>
      <div role="status" style={say}>{ok ? <>Right: {big(n)} is <b>{fr.join(" ")}</b>.</> : <>Wrong. {big(n)} is <b>{fr.join(" ")}</b>.</>}</div>
    </LabBox>
  );
}
