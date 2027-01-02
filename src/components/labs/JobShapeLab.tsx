"use client";

import { useState } from "react";
import { LabBox, Plot, Choose, say, r2 } from "@/components/labKit";

// The same cell in four arrangements: which steps read something, and which steps answer.

type Job = { name: string; ins: string[]; outs: string[]; n: number; shape: string; why: string };
export const JOBS: Record<string, Job> = {
  verb: { name: "choose the verb", ins: ["the", "dog", "near", "cats"], outs: ["", "", "", "runs"], n: 4, shape: "many in, one out", why: "Only the last state answers. It has to hold everything that matters in the sentence." },
  next: { name: "guess every next word", ins: ["the", "dog", "runs", "home"], outs: ["dog", "runs", "home", "."], n: 4, shape: "one out for each one in", why: "Every step answers, and each answer is the word that comes next. One sentence gives four lessons instead of one." },
  label: { name: "mark where words end", ins: ["t", "o", "g", "o"], outs: ["no", "yes", "no", "yes"], n: 4, shape: "one out for each one in", why: "Every step answers for its own letter. The answer exists before the end has been read, unless you read both ways." },
  make: { name: "write a name from a topic", ins: ["“café”", "", "", ""], outs: ["Blue", "Cup", "Corner", "."], n: 4, shape: "one in, many out", why: "One thing goes in at the start. After that, each word it writes is the next thing it reads." },
  both: { name: "translate", ins: ["forty", "one", "", "", ""], outs: ["", "", "quarante", "et", "un"], n: 5, shape: "many in, then many out", why: "First it reads everything, then it writes. The two lengths have nothing to do with each other." },
};

export function JobShapeLab() {
  const [k, setK] = useState("verb");
  const j = JOBS[k], H = 214;
  return (
    <LabBox>
      <Choose label="the job" value={k} options={Object.entries(JOBS).map(([a, b]) => [a, b.name] as const)} onChange={setK} />
      <Plot h={H} label={`${j.name}: ${j.shape}`} style={{ marginTop: 12 }}>
        {(W) => {
          const w = Math.min(W, 620), x0 = (W - w) / 2, gap = w / j.n, cx = (i: number) => r2(x0 + gap * (i + 0.5)), b = Math.min(74, gap * 0.62), small = gap < 90;
          return Array.from({ length: j.n }, (_, i) => (
            <g key={`${k}${i}`} fontSize={small ? 12.5 : 14} textAnchor="middle" fill="var(--ink)">
              {i > 0 && <g stroke="var(--ink)" strokeWidth={2} fill="none"><line x1={r2(cx(i - 1) + b / 2)} x2={r2(cx(i) - b / 2 - 5)} y1={107} y2={107} /><path d={`M${r2(cx(i) - b / 2 - 10)} 102 l6 5 l-6 5`} /></g>}
              <rect x={r2(cx(i) - b / 2)} y={82} width={b} height={50} rx={11} fill="color-mix(in srgb, var(--lab) 26%, var(--surface))" stroke="var(--lab)" strokeWidth={1.5} />
              <text x={cx(i)} y={111} fontSize={12.5}>state</text>
              {j.ins[i] && <><line x1={cx(i)} x2={cx(i)} y1={176} y2={138} stroke="var(--muted)" strokeWidth={1.6} /><path d={`M${r2(cx(i) - 5)} 144 l5 -6 l5 6`} fill="none" stroke="var(--muted)" strokeWidth={1.6} /><text x={cx(i)} y={196}>{j.ins[i]}</text></>}
              {j.outs[i] && <><line x1={cx(i)} x2={cx(i)} y1={80} y2={42} stroke="var(--mark-neural)" strokeWidth={2} /><path d={`M${r2(cx(i) - 5)} 48 l5 -6 l5 6`} fill="none" stroke="var(--mark-neural)" strokeWidth={2} /><text x={cx(i)} y={28} fontWeight={700}>{j.outs[i]}</text></>}
            </g>
          ));
        }}
      </Plot>
      <div role="status" style={say}><b>{j.shape[0].toUpperCase() + j.shape.slice(1)}.</b> {j.why}</div>
    </LabBox>
  );
}
