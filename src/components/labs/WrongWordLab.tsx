"use client";

import { useState } from "react";
import { LabBox, Choose, Slider, say, pct } from "@/components/labKit";
import { Strip } from "@/components/textDraw";
import { english, french } from "@/lib/numberWords";
import { readNumber, write, plain } from "@/lib/translate";
import { big } from "@/lib/say";

// The same translator, live. At one place the reader of this page puts another word in its mouth, and it has to go on.

const NUMS = [97, 342, 5397, 41218] as const;
const SWAP = ["un", "six", "vingt", "cent", "mille", "et", "."];

export function WrongWordLab() {
  const [n, setN] = useState<(typeof NUMS)[number]>(5397);
  const [at, setAt] = useState(2);
  const [word, setWord] = useState<string>("six");
  const s = readNumber(n), own = write(s), k = Math.min(at, own.length - 1), other = write(s, { at: k, word }), fr = french(n);
  const same = plain(other).slice(k + 1).join(" ") === plain(own).slice(k + 1).join(" "), stopped = word === "." ;
  return (
    <LabBox>
      <Choose label="the number" value={n} options={NUMS.map((q) => [q, big(q)] as const)} onChange={setN} />
      <p style={{ margin: "10px 0 0", fontSize: 14, color: "var(--muted)" }}>{english(n).join(" ")}</p>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 12 }}>left alone, it writes</div>
      <Strip items={own.map((q) => (q.word === "." ? "(stop)" : q.word))} label={plain(own).join(" ")} />
      <Slider label="put a wrong word at place" show={k + 1} value={k} min={0} max={own.length - 1} step={1} onChange={setAt} />
      <div style={{ marginTop: 8 }}><Choose label="the wrong word" value={word} options={SWAP.map((w) => [w, w === "." ? "(stop)" : w] as const)} onChange={setWord} /></div>
      <div style={{ fontSize: 13.5, color: "var(--muted)", marginTop: 14 }}>after your word, it goes on like this</div>
      <Strip items={other.map((q) => (q.word === "." ? "(stop)" : q.word))} on={(_, i) => i === k} under={other.map((q) => (q.forced ? "yours" : pct(q.p)))} ink="var(--mark-neural)" label={plain(other).join(" ")} />
      <div role="status" style={say}>{own[k].word === word ? "That’s the word it would have chosen anyway." : stopped ? "A stop is a word like any other. After it, nothing more is written." : same ? <>It recovered. Everything after your word is as it was, so only one word is wrong.</> : <>One wrong word changed what follows. It should be <b>{fr.join(" ")}</b>.</>}</div>
    </LabBox>
  );
}
