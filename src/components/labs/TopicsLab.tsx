"use client";

import { useState } from "react";
import { LabBox, Choose, row, say, pct } from "@/components/labKit";
import data from "@/data/more/topics.json";

// Topics found in the forum posts without labels, and how much of each topic the posts of a group hold on average
// (scripts/more_cases.py, part "topics").
type K = { top: string[][]; share: number[][]; nmi: number; mixed: number; main: number[] };
const D = data as unknown as { groups: string[]; k: Record<string, K> };
const PLAIN: Record<string, string> = { "rec.sport.hockey": "hockey", "sci.space": "space", "sci.crypt": "encryption", "rec.motorcycles": "motorcycles", "talk.politics.mideast": "Middle East", "comp.graphics": "computer graphics", "sci.med": "medicine", "misc.forsale": "for sale" };
export function TopicsLab() {
  const [k, setK] = useState("10"), [g, setG] = useState("rec.sport.hockey"), q = D.k[k], S = q.share.map((r) => r[D.groups.indexOf(g)]), order = S.map((_, i) => i).sort((a, b) => S[b] - S[a]).slice(0, 5), top = Math.max(...S);
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="how many topics to look for" value={k} options={[["5", "5 topics"], ["10", "10 topics"], ["20", "20 topics"]] as const} onChange={setK} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "14px 0 6px" }}>What are the posts of this group made of? (The method never saw the names of the groups.)</div>
      <Choose label="a group of the forum" value={g} options={Object.entries(PLAIN).map(([id, n]) => [id, n] as const)} onChange={setG} />
      <div style={{ marginTop: 14 }}>
        {order.map((t, i) => (
          <div key={`${k} ${t}`} style={{ margin: "11px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 14 }}><span style={{ color: "var(--ink)", fontWeight: i ? 450 : 650 }}>{q.top[t].slice(0, 7).join(", ")}</span><b style={{ fontVariantNumeric: "tabular-nums" }}>{pct(S[t])}</b></div>
            <div style={{ height: 11, borderRadius: 6, background: "var(--surface-2)", marginTop: 4 }}><span style={{ display: "block", height: "100%", width: pct(S[t] / Math.max(top, 0.01), 1), borderRadius: 6, background: i ? "color-mix(in srgb, var(--lab) 55%, var(--surface))" : "var(--lab)", transition: "width var(--t-3) var(--glide)" }} /></div>
          </div>
        ))}
      </div>
      <div style={row} />
      <div role="status" style={say}>{S[order[0]] > 0.45 ? `Most of what these posts say is one topic. “${PLAIN[g]}” was found without anybody naming it.` : S[order[0]] - S[order[1]] < 0.06 ? "No topic stands out. With this number, the subject hasn’t got a topic of its own, or it’s spread over several." : "One topic leads, and a good part goes to general talk that turns up in every group."}</div>
    </LabBox>
  );
}
