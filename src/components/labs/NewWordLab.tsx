"use client";

import { useState } from "react";
import { LabBox, Choose, say } from "@/components/labKit";
import data from "@/data/more/pieces.json";

// Eleven words, cut into their pieces, with the vector the pieces add up to and the words nearest to it
// (scripts/more_cases.py, part "pieces").
const N = (data as unknown as { new: Record<string, { "in the table": boolean; near: string[]; "pieces known": number }> }).new;
export const piecesOf = (w: string) => [3, 4, 5].flatMap((k) => { const s = `<${w}>`; return Array.from({ length: Math.max(0, s.length + 1 - k) }, (_, i) => s.slice(i, i + k)); });
const TOLD: Record<string, string> = {
  motorcycling: "Never seen, and placed exactly right. The pieces of “motorcycle” did the work.", hockeyish: "A made-up word, and it lands among hockey words.", encryptable: "Right among its relatives.", reinstalling: "“install” is in it, and that’s enough.",
  godlessness: "It lands in religion. But look: the pieces know nothing of “-less”. It’s near “glory”, not near “atheism”.", spacecrafty: "Close to its relatives, although nobody would write it.", rebooting: "Correct, down to the things that make people reboot.",
  unprintable: "Among printers, not among insults. The pieces take a word literally.", windshields: "“wind” is in it, and it sends the word the wrong way. Parts of cars are nowhere near.", zebra: "Its pieces look like those of “hebrew”. An animal lands in the Bible.", pizza: "It looks like “piece” and “pile”, so that’s where it goes. Spelling isn’t meaning.",
};
export function NewWordLab() {
  const [w, setW] = useState("motorcycling"), q = N[w], P = piecesOf(w);
  return (
    <LabBox accent="var(--c-regression)">
      <Choose label="a word the table has never held" value={w} options={Object.keys(N).map((n) => [n, n] as const)} onChange={setW} />
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "16px 0 6px" }}>its pieces of 3, 4 and 5 letters ({q["pieces known"]} of {P.length} have a vector)</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{P.map((p, i) => <span key={i} style={{ fontSize: 13, padding: "3px 8px", borderRadius: 7, background: "var(--surface-2)", color: "var(--ink)" }}>{p}</span>)}</div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", margin: "16px 0 6px" }}>add up their vectors, and the nearest words are</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{q.near.map((n, i) => <span key={n} style={{ fontSize: 16, fontWeight: i ? 500 : 700, padding: "7px 13px", borderRadius: 10, background: `color-mix(in srgb, var(--lab) ${26 - i * 4}%, var(--surface))`, color: "var(--ink)" }}>{n}</span>)}</div>
      <div role="status" style={say}>{TOLD[w]}</div>
    </LabBox>
  );
}
