"use client";

import { useMemo, useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, signed, pct } from "@/components/labKit";
import { net, read, sentence } from "@/lib/recur";

// A trained LSTM with 16 memory cells, live. For one cell: how far each gate opens at each word, and what the cell holds.

/** the cell whose content differs most between "the dog ..." and "the dogs ..." at the end of the sentence */
export function telling(gap = 6) {
  const a = read("LSTM", sentence(false, gap)).path.at(-1)!.c!, b = read("LSTM", sentence(true, gap)).path.at(-1)!.c!;
  return Array.from(a, (v, i) => [i, Math.abs(v - b[i])] as const).sort((x, y) => y[1] - x[1]).map((q) => q[0]);
}

export function LstmGatesLab() {
  const order = useMemo(() => telling(), []);
  const [who, setWho] = useState<"one" | "many">("one");
  const [gap, setGap] = useState(3);
  const [rank, setRank] = useState(0);
  const text = sentence(who === "many", gap), { path, plural } = read("LSTM", text), i = order[rank], end = path[text.length], d = net("LSTM").d;
  const lane = (name: string, v: (t: number) => number, ink: (x: number) => string, digits = 2) => (
    <>
      <span style={{ fontSize: 13, color: "var(--muted)", alignSelf: "center", lineHeight: 1.25 }}>{name}</span>
      {text.map((_, t) => { const x = v(t); return <span key={t} style={{ textAlign: "center", padding: "8px 1px", borderRadius: 7, fontSize: 12.5, fontVariantNumeric: "tabular-nums", color: "var(--ink)", background: ink(x), transition: "background var(--t-2) var(--glide)" }}>{signed(x, digits)}</span>; })}
    </>
  );
  const gate = (c: string) => (x: number) => `color-mix(in srgb, ${c} ${Math.round(x * 60)}%, var(--surface-2))`;
  return (
    <LabBox>
      <Choose label="the subject" value={who} options={[["one", "the dog …"], ["many", "the dogs …"]] as const} onChange={setWho} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="nouns in between" show={gap} value={gap} min={0} max={6} step={1} onChange={setGap} />
        <Slider label="which memory cell" show={rank === 0 ? "the most telling one" : `number ${rank + 1} of ${d}`} value={rank} min={0} max={d - 1} step={1} onChange={setRank} />
      </div>
      <div style={{ overflowX: "auto", margin: "12px 0" }}>
        <div style={{ display: "grid", gridTemplateColumns: `62px repeat(${text.length}, minmax(48px, 1fr))`, gap: 4, minWidth: 66 + text.length * 52 }}>
          <span />{text.map((w, t) => <span key={t} style={{ textAlign: "center", fontSize: 13, color: "var(--ink)", fontWeight: t === 1 ? 700 : 400 }}>{w}</span>)}
          {lane("keep", (t) => path[t + 1].gates!.keep[i], gate("var(--mark-neural)"))}
          {lane("write", (t) => path[t + 1].gates!.write[i], gate("var(--lab)"))}
          {lane("show", (t) => path[t + 1].gates!.show[i], gate("var(--mark-trees)"))}
          {lane("memory", (t) => path[t + 1].c![i], (x) => `color-mix(in srgb, ${x > 0 ? "var(--lab)" : "var(--mark-neural)"} ${Math.round(Math.min(1, Math.abs(x) / 2.5) * 60)}%, var(--surface))`)}
        </div>
      </div>
      <div style={row}>
        <Tile label="this cell at the end" value={signed(end.c![i], 2, true)} />
        <Tile label="the network writes" value={plural[text.length] > 0.5 ? "run" : "runs"} color={plural[text.length] > 0.5 === (who === "many") ? "var(--good)" : "var(--bad)"} note={`${pct(Math.max(plural[text.length], 1 - plural[text.length]))} sure`} />
      </div>
      <div role="status" style={say}>{rank === 0 ? "Switch between the dog and the dogs, and watch the bottom line change its sign." : "Most cells do a bit of everything. Nobody told them what to be responsible for."}</div>
    </LabBox>
  );
}
