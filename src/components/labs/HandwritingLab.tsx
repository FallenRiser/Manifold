"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import facts from "@/data/deskFacts.json";

// 600 drawings by 60 new writers, sorted by digit, by style and by writer, for three networks (scripts/desk_cases.py, part "hands").

type H = { all: number; "by digit": number[]; "by style": Record<string, [number, number]>; "by writer": number[] };
export const HANDS = facts.hands as unknown as Record<"desk" | "bent" | "office", H> & { "mixed up": number[][] };
const DRAW: Record<string, string> = { "1 a stroke": "M20 4V36", "1 with a hook": "M10 13L22 4V36", "1 with hook and foot": "M10 13L22 4V36M11 36H32", "4 closed": "M24 4L6 26H35M27 15V36", "4 open": "M9 4L8 21H31M29 4L27 36", "7 plain": "M6 5H34L17 36", "7 with a bar": "M6 5H34L17 36M13 20H30" };

export function HandwritingLab({ only }: { only?: "desk" }) {
  const [k, setK] = useState<"desk" | "bent" | "office">("desk");
  const [by, setBy] = useState<"digit" | "style" | "writer">("digit");
  const q = HANDS[only ?? k], bar = (name: React.ReactNode, v: number, key: string) => <div key={key} style={{ display: "grid", gridTemplateColumns: "minmax(0, 10.5em) 1fr 3.2em", gap: 11, alignItems: "center", fontSize: 14 }}><span style={{ textAlign: "right", display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 9 }}>{name}</span><span style={{ height: 20, borderRadius: 6, background: "var(--surface-2)" }}><span style={{ display: "block", height: "100%", minWidth: 2, width: pct(v, 1), borderRadius: 6, background: v < 0.5 ? "var(--bad)" : v > 0.95 ? "var(--good)" : "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></span><b>{pct(v)}</b></div>;
  const low = by === "digit" ? Math.min(...q["by digit"]) : by === "style" ? Math.min(...Object.values(q["by style"]).map((v) => v[0])) : q["by writer"][0];
  return (
    <LabBox accent="var(--c-neural)">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 22px" }}><Choose label="sorted by" value={by} options={[["digit", "digit"], ["style", "how it’s written"], ["writer", "writer"]] as const} onChange={setBy} />{!only && <Choose label="network" value={k} options={[["desk", "from the desk"], ["bent", "with bent digits"], ["office", "with 100 drawings"]] as const} onChange={setK} />}</div>
      <div style={{ display: "grid", gap: 6, margin: "17px 0" }}>
        {by === "digit" && q["by digit"].map((v, i) => bar(<b>{i}</b>, v, `d${i}`))}
        {by === "style" && Object.entries(q["by style"]).map(([n, [v, m]]) => bar(<><span>{n.slice(2)} <small style={{ color: "var(--muted)" }}>({m})</small></span><svg viewBox="0 0 40 40" width={30} height={30} aria-hidden><path d={DRAW[n]} fill="none" stroke="var(--ink)" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg></>, v, n))}
        {by === "writer" && <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(42px, 1fr))", gap: 5 }}>{q["by writer"].map((v, i) => <span key={i} title={`writer ${i + 1}: ${pct(v)}`} style={{ aspectRatio: "1.3", borderRadius: 7, display: "grid", placeItems: "center", fontSize: 12.5, fontWeight: 650, color: "#111", background: v < 0.5 ? "#ef8877" : v < 0.8 ? "#f3c45f" : v < 1 ? "#cfe08a" : "#8fd0a0" }}>{Math.round(v * 10)}</span>)}</div>}
      </div>
      <div style={row}><Tile label="right overall" value={pct(q.all)} /><Tile label={`the worst ${by === "style" ? "way of writing" : by}`} value={pct(low)} color={low < 0.5 ? "var(--bad)" : undefined} /></div>
      <div role="status" style={say}>{by === "writer" ? "Each square is one person: how many of their ten digits are read rightly. For some of them, this machine works well. For others, it’s useless." : by === "style" ? "The number in brackets says how many of the 60 people write it like that." : "The mean hides that single digits hardly ever get through."}</div>
    </LabBox>
  );
}
