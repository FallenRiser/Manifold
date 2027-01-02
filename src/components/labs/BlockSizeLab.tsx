"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, Tile, row, say, pct } from "@/components/labKit";
import { Bars } from "@/components/textDraw";
import { big } from "@/lib/say";

// Counting the weights of a transformer, part by part. Tables only; biases and norms are half a percent and left out.

export function count({ d, L, V, m }: { d: number; L: number; V: number; m: number }) { return { words: V * d, look: L * 4 * d * d, second: L * 2 * m * d * d }; }
const D = [64, 128, 256, 512, 768, 1024, 2048, 4096], LS = [1, 2, 4, 6, 12, 24, 32, 48], VS = [100, 1000, 5000, 10000, 50257, 128000];
const PRE = { tiny: [1, 1, 3], gpt2: [4, 4, 4], big: [7, 6, 5] } as const;
const short = (v: number) => (v >= 1e9 ? `${(v / 1e9).toFixed(1)} billion` : v >= 1e6 ? `${(v / 1e6).toFixed(1)} million` : big(v));

export function BlockSizeLab() {
  const [at, setAt] = useState<number[]>([4, 4, 4]);
  const [heads, setHeads] = useState(8);
  const d = D[at[0]], L = LS[at[1]], V = VS[at[2]], c = count({ d, L, V, m: 4 }), all = c.words + c.look + c.second;
  const set = (i: number) => (v: number) => setAt(at.map((x, j) => (j === i ? v : x)));
  return (
    <LabBox>
      <Choose label="ready-made sizes" value={(Object.keys(PRE) as (keyof typeof PRE)[]).find((k) => PRE[k].join() === at.join()) ?? null} options={[["tiny", "tiny"], ["gpt2", "like GPT-2 small"], ["big", "a large one"]] as const} onChange={(k) => setAt([...PRE[k]])} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="numbers in each vector, d" show={big(d)} value={at[0]} min={0} max={D.length - 1} step={1} onChange={set(0)} />
        <Slider label="blocks, L" show={L} value={at[1]} min={0} max={LS.length - 1} step={1} onChange={set(1)} />
        <Slider label="words it knows, V" show={big(V)} value={at[2]} min={0} max={VS.length - 1} step={1} onChange={set(2)} />
        <Slider label="heads" show={heads} value={heads} min={1} max={64} step={1} onChange={setHeads} />
      </div>
      <Bars top={1} wide={136} show={(v) => pct(v)} rows={[{ name: "word vectors", value: c.words / all }, { name: "looking back", value: c.look / all }, { name: "second half", value: c.second / all }]} />
      <div style={row}>
        <Tile label="weights altogether" value={short(all)} color="var(--lab)" />
        <Tile label="one block" value={short((c.look + c.second) / L)} note="12 d²" />
        <Tile label="memory with 2 bytes each" value={`${((all * 2) / 1e9).toFixed(all * 2 < 1e8 ? 3 : 1)} GB`} />
      </div>
      <div role="status" style={say}>{c.words > (c.look + c.second) ? "The table of words outweighs all the blocks. Typical for small models." : "The blocks carry the weight, and two thirds of it sit in their second halves."} The heads change nothing.</div>
    </LabBox>
  );
}
