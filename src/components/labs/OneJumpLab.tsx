"use client";

import { useState } from "react";
import { LabBox, Choose, Tile, row, say, pct } from "@/components/labKit";
import { Photo } from "@/components/pixDraw";
import data from "@/data/more/onestep.json";

// The same twenty handfuls of noise, turned into digits by the teacher in 1, 4 or 50 steps and by the student in one
// (scripts/more_cases.py, part "onestep").
type Q = { clear: number; far: number };
const D = data as unknown as { teacher: Record<string, Q>; student: Q; show: Record<string, number[][]> };
const W = [["the teacher, 1 step", "teacher, 1 step"], ["the teacher, 4 steps", "teacher, 4 steps"], ["the teacher, 50 steps", "teacher, 50 steps"], ["the student, 1 step", "student, 1 step"]] as const;
const grid = (v: number[]) => Array.from({ length: 8 }, (_, r) => v.slice(r * 8, r * 8 + 8).map((q) => q / 9));
export function OneJumpLab() {
  const [k, setK] = useState<string>(W[0][0]), student = k.includes("student"), steps = student ? 1 : +k.match(/\d+/)![0], q = student ? D.student : D.teacher[String(steps)], V = D.show[k];
  return (
    <LabBox accent="var(--c-dimred)">
      <Choose label="who draws" value={k} options={W} onChange={setK} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 6, margin: "16px 0" }}>{V.map((v, i) => <Photo key={i} grid={grid(v)} label={`a ${i % 10} from the same noise`} />)}</div>
      <div style={row}><Tile label="passes through a network" value={`${steps}×`} color={steps === 1 ? "var(--good)" : undefined} /><Tile label="clearly a digit" value={pct(q.clear)} /><Tile label="distance to real digits" value={q.far.toFixed(1)} note="0 would be perfect" color={q.far > 5 ? "var(--bad)" : "var(--good)"} /></div>
      <div role="status" style={say}>{student ? "The same digits as the teacher makes in 50 steps, hardly different, at a fiftieth of the price." : steps === 1 ? "Asked for everything at once, the teacher answers with an average of all digits of that kind. Blurred, and all alike." : steps === 4 ? "Four steps are nearly enough on pictures this small." : "The original: fifty careful steps."}</div>
    </LabBox>
  );
}
