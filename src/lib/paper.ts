import type { Problem } from "@/components/Practice";
import { isRight } from "@/lib/answers";

// A timed paper: 65 questions, 100 marks, three hours. Where a question stands decides what it's worth, and its
// kind decides what a wrong answer costs. The runner is components/TimedPaper.tsx; what the reader has answered
// lives in this browser only.

export const PARTS = {
  aptitude: "Aptitude",
  probability: "Probability and statistics",
  algebra: "Linear algebra",
  calculus: "Calculus",
  code: "Programming and algorithms",
  data: "Databases",
  learning: "Machine learning",
  reasoning: "Search, logic and uncertainty",
} as const;
export type Part = keyof typeof PARTS;
export const PART_LIST = Object.keys(PARTS) as Part[];

export type PaperQuestion = Omit<Problem, "band"> & { part: Part };

export const LIMIT = 180 * 60 * 1000;
/** the three stretches of the paper, by question number */
export const STRETCHES: { name: string; from: number; to: number }[] = [
  { name: "Aptitude", from: 1, to: 10 },
  { name: "One mark each", from: 11, to: 35 },
  { name: "Two marks each", from: 36, to: 65 },
];

/** n counts from 1 */
export const marksOf = (n: number): 1 | 2 => (n <= 5 || (n > 10 && n <= 35) ? 1 : 2);
/** a wrong answer costs a third of the marks, but only where exactly one choice is right */
export const costOf = (q: PaperQuestion, n: number) => (q.options && !q.many ? marksOf(n) / 3 : 0);

export const isBlank = (given?: string[]) => !given?.some((s) => s.trim());
export type Outcome = "right" | "wrong" | "blank";
export const outcome = (q: PaperQuestion, given?: string[]): Outcome => (isBlank(given) ? "blank" : isRight(q, given!) ? "right" : "wrong");
export const points = (q: PaperQuestion, n: number, given?: string[]) => {
  const o = outcome(q, given);
  return o === "right" ? marksOf(n) : o === "wrong" ? -costOf(q, n) : 0;
};

/** why a mark was lost, in the reader's own judgement */
export const WHY = {
  gap: { name: "Didn’t know it", then: "Go back to these pages before anything else." },
  slip: { name: "Knew it, but slipped", then: "The idea is there. Do a few more problems on these pages, slowly." },
  time: { name: "Ran out of time", then: "Nothing to relearn here. Practise the order: easy ones first, on every pass." },
} as const;
export type Why = keyof typeof WHY;

export type Sitting = {
  started?: number;
  ended?: number;
  /** the question on screen, from 0 */
  at: number;
  /** letters for choices, typed text for numbers */
  given: Record<string, string[]>;
  flagged: string[];
  seen: string[];
  /** milliseconds spent on each question */
  spent: Record<string, number>;
  why: Record<string, Why>;
  /** earlier sittings: when, and the marks */
  past: { at: number; marks: number }[];
};
export const EMPTY: Sitting = { at: 0, given: {}, flagged: [], seen: [], spent: {}, why: {}, past: [] };

const KEY = "manifold-paper:";
export function loadSitting(id: string): Sitting {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY + id) || "{}") };
  } catch {
    return EMPTY;
  }
}
export function saveSitting(id: string, s: Sitting) {
  try {
    localStorage.setItem(KEY + id, JSON.stringify(s));
  } catch {
    // storage full or blocked: the paper still works, but closing the page loses it
  }
}

/** 61.333 → "61.33", 61 → "61", −0.667 → "−0.67" */
export const mark = (v: number) => String(Math.round(v * 100) / 100).replace("-", "−");
/** 5025000 → "1:23:45" */
export const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000)), two = (v: number) => String(v).padStart(2, "0");
  return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};
/** 95000 → "1 min 35 s" */
export const spell = (ms: number) => {
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ""}`;
};
