"use client";

import { useState } from "react";
import { LabBox, Choose, say, pct } from "@/components/labKit";
import facts from "@/data/graphFacts.json";

// 9,725 forum posts, 20 groups, 10 labels for each. Eight ways of naming the group of all the others, five splits each
// (scripts/graph_cases.py, part "posts").

type Q = { mean: number; starts: number[]; "by answers": number[]; seconds: number };
export const RIGHT = (facts as unknown as { posts: { right: Record<string, Q> } }).posts.right;
export const WAYS: [string, string, "words" | "friends" | "net"][] = [["words only, straight", "words, a straight classifier", "words"], ["words only, network", "words, a small network", "words"], ["friends only", "labels handed on, no words", "friends"], ["words averaged, straight", "words averaged over friends, then straight", "friends"], ["words first, then hand on", "words first, then handed on", "friends"], ["gcn", "network: fair averages (GCN)", "net"], ["sage", "network: self and friends apart (SAGE)", "net"], ["gat", "network: own weights (attention)", "net"]];
const INK = { words: "var(--mark-data)", friends: "var(--good)", net: "var(--mark-space)" };

export function RivalsLab() {
  const [k, setK] = useState<"all" | "0" | "1" | "2">("all");
  const v = (n: string) => (k === "all" ? RIGHT[n].mean : RIGHT[n]["by answers"][+k]), L = [...WAYS].sort((a, b) => v(b[0]) - v(a[0]));
  return (
    <LabBox accent="var(--c-neural)">
      <Choose label="count only posts with" value={k} options={[["all", "all"], ["0", "one friend"], ["1", "two or three"], ["2", "four or more"]] as const} onChange={setK} />
      <ol style={{ listStyle: "none", margin: "16px 0", padding: 0, position: "relative", height: WAYS.length * 47 }}>{WAYS.map(([n, name, kind]) => { const i = L.findIndex((q) => q[0] === n); return <li key={n} style={{ position: "absolute", left: 0, right: 0, top: i * 47, transition: "top var(--t-3) var(--glide)" }}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}><span>{name}</span><b style={{ fontVariantNumeric: "tabular-nums" }}>{pct(v(n), 1)}</b></div><div style={{ height: 17, borderRadius: 6, background: "var(--surface-2)", marginTop: 3 }}><span style={{ display: "block", height: "100%", width: pct(v(n), 1), borderRadius: 6, background: INK[kind], transition: "width var(--t-3) var(--glide)" }} /></div></li>; })}</ol>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, fontSize: 13, marginBottom: 11 }}>{([["words", "looks only at the words"], ["friends", "uses the links, without a network"], ["net", "a network on the graph"]] as const).map(([a, b]) => <span key={a} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><span style={{ width: 13, height: 13, borderRadius: 4, background: INK[a] }} />{b}</span>)}</div>
      <div role="status" style={say}>{k === "all" ? "All the posts together. Look at what’s right above and below the first violet bar." : k === "0" ? "Posts with a single friend. There isn’t much to ask." : k === "1" ? "Two or three friends. Their words begin to add up." : "Four or more friends: now the links are worth the most."}</div>
    </LabBox>
  );
}
