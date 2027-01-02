"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say } from "@/components/labKit";
import { Bars, Strip } from "@/components/textDraw";
import { bleu, french } from "@/lib/numberWords";

// One right answer, five candidates, and the usual score for translations: how many words, pairs, triples and runs of
// four are in the right answer too, and is the candidate long enough?

export const RIGHT = french(5397);
export const CANDS: Record<string, { name: string; text: string[]; what: string }> = {
  same: { name: "the same words", text: RIGHT, what: "Every run is found again, so the score is 1." },
  wrong: { name: "5,398 instead", text: french(5398), what: "Only the last word differs. For the score that’s a tiny slip. For somebody who gets a bill, it’s the wrong number." },
  belgian: { name: "as in Brussels", text: french(5397, true, true), what: "Correct French, the way it’s said in Belgium and Switzerland. The score can’t know that. It only compares words." },
  mixed: { name: "words shuffled", text: "sept dix vingt quatre cent trois mille cinq".split(" "), what: "All words are right, and no two of them stand together as they should." },
  short: { name: "stopped early", text: RIGHT.slice(0, 5), what: "Everything it says is right, so all four shares are full. That’s why there’s a punishment for being too short." },
};

export function BleuLab() {
  const [k, setK] = useState("wrong");
  const c = CANDS[k], b = bleu(c.text, RIGHT);
  return (
    <LabBox>
      <div style={{ fontSize: 13.5, color: "var(--muted)" }}>the right answer for 5,397</div>
      <Strip items={RIGHT} label={RIGHT.join(" ")} />
      <Choose label="what the model wrote" value={k} options={Object.entries(CANDS).map(([a, v]) => [a, v.name] as const)} onChange={setK} />
      <Strip items={c.text} on={(w) => !RIGHT.includes(w)} ink="var(--mark-neural)" label={c.text.join(" ")} />
      <Bars top={1} wide={104} rows={b.p.map((q, i) => ({ name: ["single words", "pairs", "triples", "runs of four"][i], value: q.hit / q.all, note: `(${q.hit} of ${q.all})` }))} show={(v) => v.toFixed(2)} />
      <div style={row}>
        <Tile label="long enough?" value={b.short.toFixed(2)} note={`${c.text.length} words, wanted ${RIGHT.length}`} />
        <Tile label="BLEU" value={b.score.toFixed(2)} color="var(--lab)" note="1 is the best" />
      </div>
      <div role="status" style={say}>{c.what}</div>
    </LabBox>
  );
}
