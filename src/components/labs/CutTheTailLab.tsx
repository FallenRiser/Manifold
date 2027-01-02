"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { shown } from "./OneJobLab";
import { O, STARTS } from "./TemperatureLab";

// Cut off the unlikely words before drawing: a fixed number (top-k), or as many as it takes to reach a share (top-p).

export function kept(list: [string, number][], how: "k" | "p", k: number, p: number) {
  if (how === "k") return Math.min(k, list.length);
  let s = 0, n = 0; while (n < list.length && s < p) s += list[n++][1];
  return n;
}

export function CutTheTailLab() {
  const [how, setHow] = useState<"k" | "p">("k");
  const [k, setK] = useState(5);
  const [p, setP] = useState(0.5);
  return (
    <LabBox>
      <Choose label="how to cut" value={how} options={[["k", "top-k: a fixed number"], ["p", "top-p: a fixed share"]] as const} onChange={setHow} />
      <div style={{ marginTop: 12 }}>{how === "k" ? <Slider label="keep the k likeliest" show={k} value={k} min={1} max={20} step={1} onChange={setK} /> : <Slider label="keep words until their chances add up to p" show={p.toFixed(2)} value={p} min={0.05} max={0.95} step={0.05} onChange={setP} />}</div>
      <div style={{ display: "grid", gap: 15, marginTop: 14 }}>
        {[STARTS[4], STARTS[0], STARTS[2]].map((s) => { const L = O[s], n = kept(L, how, k, p), sum = L.slice(0, n).reduce((a, q) => a + q[1], 0), rest = 1 - L.reduce((a, q) => a + q[1], 0); return (
          <div key={s}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 14, marginBottom: 5 }}><b>{s} …</b><span style={{ color: "var(--muted)", whiteSpace: "nowrap" }}>{n} word{n > 1 ? "s" : ""}, {pct(sum)}</span></div>
            <div role="img" aria-label={`${n} words kept, together ${pct(sum)}`} style={{ display: "flex", height: 34, borderRadius: 8, overflow: "hidden", gap: 1.5 }}>
              {L.map(([t, v], i) => <span key={i} title={shown(t)} style={{ width: `${(v * 100).toFixed(2)}%`, background: i < n ? "var(--lab)" : "var(--border-strong)", opacity: i < n ? 1 - 0.035 * i : 0.5, color: "var(--on-accent, #fff)", fontSize: 12, lineHeight: "34px", textAlign: "center", overflow: "hidden", whiteSpace: "nowrap", transition: "background var(--t-2), opacity var(--t-2)" }}>{v > 0.07 ? shown(t) : ""}</span>)}
              <span style={{ width: `${(rest * 100).toFixed(1)}%`, background: "var(--surface-2)", fontSize: 11.5, lineHeight: "34px", textAlign: "center", color: "var(--muted)", overflow: "hidden", whiteSpace: "nowrap" }}>{rest > 0.15 ? "all others" : ""}</span>
            </div>
          </div>); })}
      </div>
      <div style={{ ...row, marginTop: 14 }}>{[STARTS[4], STARTS[0], STARTS[2]].map((s) => <Tile key={s} label={`${s.split(" ").slice(0, 3).join(" ")} …`} value={kept(O[s], how, k, p)} note="words to choose from" />)}</div>
      <div role="status" style={say}>{how === "k" ? "The same number everywhere. After “to be or not to”, that lets in nonsense. After “my favourite animal is the”, it throws out perfectly good animals." : kept(O[STARTS[2]], "p", k, p) === 20 ? "Where the model is sure, one word is enough. Where it isn’t, more than the twenty shown here stay in." : "Where the model is sure, few words stay. Where it isn’t, many do. The cut follows the situation."}</div>
    </LabBox>
  );
}
