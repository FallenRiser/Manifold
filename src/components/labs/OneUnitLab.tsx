"use client";

import { useState } from "react";
import { LabBox, Plot, Axes, Choose, Slider, Tile, row, say, r2, signed, pct } from "@/components/labKit";
import { oneUnit, sentence, sign } from "@/lib/recur";

// The smallest recurrent network there is: its whole memory is one number. Words come in as +1 (plural noun), -1 (singular)
// or 0. With the right two weights it never forgets who the sentence is about.

/** share of all sentences with up to `gap` other nouns, in every mix of numbers, where the sign at the end is the subject's */
export function right(w: number, u: number, gap = 6) {
  let ok = 0, all = 0;
  for (let g = 0; g <= gap; g++) for (let m = 0; m < 2 ** (g + 1); m++) {
    const xs = [0, m & 1 ? 1 : -1]; for (let i = 1; i <= g; i++) xs.push(0, 0, (m >> i) & 1 ? 1 : -1);
    const h = oneUnit(xs, w, u), e = h[h.length - 1]; all += 1 / 2 ** (g + 1); ok += (e * xs[1] > 1e-9 ? 1 : 0) / 2 ** (g + 1);
  }
  return ok / all;
}

export function OneUnitLab() {
  const [w, setW] = useState(1.5);
  const [u, setU] = useState(0.5);
  const [gap, setGap] = useState(3);
  const [who, setWho] = useState<"one" | "many">("one");
  const text = sentence(who === "many", gap), xs = text.map(sign), h = oneUnit(xs, w, u), end = h[h.length - 1], good = end * xs[1] > 0, H = 250;
  return (
    <LabBox>
      <Choose label="the subject" value={who} options={[["one", "the dog …"], ["many", "the dogs …"]] as const} onChange={setWho} />
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 22px", marginTop: 12 }}>
        <Slider label="weight of the new word, w" show={w.toFixed(1)} value={w} min={0} max={3} step={0.1} onChange={setW} />
        <Slider label="weight of its own memory, u" show={u.toFixed(1)} value={u} min={0} max={4} step={0.1} onChange={setU} />
        <Slider label="nouns in between" show={gap} value={gap} min={0} max={6} step={1} onChange={setGap} />
      </div>
      <Plot h={H} label="The state after each word" style={{ marginTop: 10 }}>
        {(W) => {
          const l = 34, r = W - 8, bw = (r - l) / text.length, y = (v: number) => 24 + ((1 - v) / 2) * (H - 96), small = bw < 44;
          return (
            <>
              <Axes x={(v) => v} y={y} box={{ l, r, t: 24, b: H - 72 }} ys={[-1, 0, 1]} fy={(v) => signed(v, 0, true)} yName="the state, after each word" />
              {text.map((t, i) => { const v = h[i + 1], a = y(v), z = y(0), x = l + i * bw; return (
                <g key={i}>
                  <rect x={r2(x + bw * 0.16)} y={r2(Math.min(a, z))} width={r2(bw * 0.68)} height={r2(Math.max(1.5, Math.abs(a - z)))} rx={3} fill={v > 0 ? "var(--lab)" : "var(--mark-neural)"} style={{ transition: "all var(--t-2) var(--glide)" }} />
                  <text x={r2(x + bw / 2)} y={H - 54} textAnchor={small ? "end" : "middle"} transform={small ? `rotate(-55 ${r2(x + bw / 2)} ${H - 54})` : undefined} fontSize={12.5} fontWeight={xs[i] ? 700 : 400} fill={xs[i] ? "var(--ink)" : "var(--muted)"}>{t}</text>
                </g>); })}
            </>
          );
        }}
      </Plot>
      <div style={row}>
        <Tile label="its last note" value={signed(end, 2, true)} note={end > 0 ? "says: plural, “run”" : end < 0 ? "says: singular, “runs”" : "says nothing"} color={good ? "var(--good)" : "var(--bad)"} />
        <Tile label="right, over all sentences" value={pct(right(w, u))} note="0 to 6 nouns in between, every mix" />
      </div>
      <div role="status" style={say}>{right(w, u) > 0.999 ? "The first noun writes the note, and nothing that follows can turn it round. One number and two weights solve it, for any distance." : u < 0.05 ? "Without a memory, only the last word counts." : good ? "Right this time. Look at the share over all sentences, though." : "A later noun has overwritten the note."}</div>
    </LabBox>
  );
}
