"use client";

import { useState } from "react";
import { M } from "@/components/Math";

// Every selection of k from n, written out, under the two switches that decide which formula applies.
// With order off and no repeats, each row holds the k! orderings of one choice, so the division in
// C(n, k) = P(n, k) / k! is something you can see.

const NAMES = "ABCDE";
const C = "var(--c-fundamentals)";
const fact = (n: number): number => (n < 2 ? 1 : n * fact(n - 1));

function lists(n: number, k: number, repeats: boolean): string[] {
  let out = [""];
  for (let i = 0; i < k; i++) out = out.flatMap((s) => NAMES.slice(0, n).split("").filter((c) => repeats || !s.includes(c)).map((c) => s + c));
  return out;
}

export function ChoosingLab() {
  const [n, setN] = useState(4);
  const [k, setK] = useState(2);
  const [order, setOrder] = useState(true);
  const [repeats, setRepeats] = useState(false);

  const all = lists(n, k, repeats);
  const groups = new Map<string, string[]>();
  for (const s of all) {
    const id = [...s].sort().join("");
    groups.set(id, [...(groups.get(id) ?? []), s]);
  }
  const count = order ? all.length : groups.size;
  const top = Array.from({ length: k }, (_, i) => (repeats ? n : n - i)).join(" \\times ");
  const tex = order
    ? `${repeats ? `${n}^${k}` : `\\frac{${n}!}{${n - k}!}`} = ${top} = ${count}`
    : repeats
      ? `\\binom{${n}+${k}-1}{${k}} = ${count}`
      : `\\binom{${n}}{${k}} = \\frac{${top}}{${k}!} = \\frac{${all.length}}{${fact(k)}} = ${count}`;

  return (
    <div className="not-prose">
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 26px", marginBottom: 14 }}>
        <Slide label={`things to choose from: ${n}`} min={2} max={5} value={n} set={(v) => { setN(v); setK(Math.min(k, v)); }} />
        <Slide label={`how many you take: ${k}`} min={1} max={Math.min(3, n)} value={k} set={setK} />
      </div>
      <div className="picks" style={{ marginBottom: 16, ["--ask" as string]: C }}>
        <Switch on={order} set={setOrder} yes="order matters" no="order doesn't matter" />
        <Switch on={repeats} set={setRepeats} yes="repeats allowed" no="no repeats" />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: order ? 5 : "7px 14px", minHeight: 96, alignContent: "flex-start" }}>
        {order
          ? all.map((s) => <Tile key={s} s={s} on />)
          : [...groups].map(([id, g]) => (
              <span key={id} style={{ display: "inline-flex", gap: 3 }}>
                {g.map((s, i) => <Tile key={s} s={s} on={i === 0} />)}
              </span>
            ))}
      </div>

      <div style={{ marginTop: 16, fontSize: 17, color: "var(--ink)", overflowX: "auto", overflowY: "hidden" }}><M>{tex}</M></div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 6, lineHeight: 1.55 }}>
        {order
          ? "Every tile is a different outcome."
          : repeats
            ? "Each group is one outcome. The groups have different sizes, so dividing by one number would fail."
            : `Each group is one outcome, written ${fact(k)} way${k > 1 ? "s" : ""}. Only the solid tile counts.`}
      </div>
    </div>
  );
}

function Tile({ s, on }: { s: string; on: boolean }) {
  return (
    <span style={{ font: "600 13px/1 ui-monospace, monospace", padding: "6px 8px", borderRadius: 7, letterSpacing: "0.06em", background: on ? C : "var(--surface-2)", color: on ? "var(--surface)" : "var(--muted)" }}>{s}</span>
  );
}
function Switch({ on, set, yes, no }: { on: boolean; set: (v: boolean) => void; yes: string; no: string }) {
  return (
    <span style={{ display: "inline-flex", gap: 4, background: "var(--surface-2)", borderRadius: 13, padding: 3 }}>
      {[true, false].map((v) => (
        <button key={String(v)} className={`pick${on === v ? " on" : ""}`} aria-pressed={on === v} style={{ background: on === v ? undefined : "transparent" }} onClick={() => set(v)}>{v ? yes : no}</button>
      ))}
    </span>
  );
}
function Slide({ label, min, max, value, set }: { label: string; min: number; max: number; value: number; set: (v: number) => void }) {
  return (
    <label style={{ fontSize: 13.5, color: "var(--muted)", flex: "1 1 200px" }}>{label}
      <input type="range" min={min} max={max} value={value} onChange={(e) => set(Number(e.target.value))} style={{ width: "100%", accentColor: C, marginTop: 4 }} />
    </label>
  );
}
