"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, signed } from "@/components/labKit";
import { Counts } from "@/components/textDraw";

// A row with a single 1 times a table, against reading one line of the table. Same result, different work.

export const WORDS = ["cake", "coffee", "soup", "tea", "warm"];
export const E = [[0.2, -0.5, 0.9], [0.8, 0.1, -0.3], [-0.4, 0.6, 0.7], [0.7, 0.2, -0.4], [-0.1, 0.9, 0.0]];
export const times = (k: number) => E[0].map((_, j) => WORDS.reduce((s, _w, i) => s + (i === k ? 1 : 0) * E[i][j], 0));

export function EmbeddingLookupLab() {
  const [k, setK] = useState(1);
  const [how, setHow] = useState<"times" | "look">("times");
  const v = times(k);
  return (
    <LabBox>
      <Choose label="which word" value={k} options={WORDS.map((w, i) => [i, w] as const)} onChange={setK} />
      <div style={{ marginTop: 12 }}><Choose label="how to get its vector" value={how} options={[["times", "multiply the whole table"], ["look", "read one line"]] as const} onChange={setHow} /></div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 26px", alignItems: "flex-start" }}>
        {how === "times" && <Counts corner="the word" cols={[`“${WORDS[k]}”`]} rows={WORDS.map((w, i) => ({ name: w, cells: [i === k ? 1 : 0] }))} on={(i) => i === k} />}
        <Counts corner="the table" cols={["1", "2", "3"]} rows={WORDS.map((w, i) => ({ name: w, cells: E[i] }))} digits={1} on={(i) => i === k} />
        <Counts corner="result" cols={["1", "2", "3"]} rows={[{ name: WORDS[k], cells: v }]} digits={1} />
      </div>
      <div style={row}>
        <Tile label="multiplications here" value={how === "times" ? WORDS.length * 3 : 0} />
        <Tile label="with 50,000 words and 300 numbers each" value={how === "times" ? "15 million" : 0} />
      </div>
      <div role="status" style={say}>({v.map((x) => signed(x, 1)).join(", ")}). {how === "times" ? "Four of the five lines were multiplied by 0. All that work changed nothing." : "Line " + (k + 1) + " of the table. That’s all an embedding layer does on the way forward."}</div>
    </LabBox>
  );
}
