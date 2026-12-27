"use client";

import { useState } from "react";
import { fieldOf } from "@/lib/families";

// Chapter checkpoint quiz (PROJECT.md §4 active-recall doctrine): 2–3
// instant-feedback questions at the end of each chapter. Retrieval beats
// re-reading — the reader commits to an answer before seeing the truth.

export type QuizQuestion = {
  q: React.ReactNode;
  options: React.ReactNode[];
  answer: number; // index into options
  explain: React.ReactNode; // shown after answering, right or wrong
};

export function Quiz({
  title,
  questions,
  accent = "var(--c-regression)",
  quick = false,
}: {
  title?: string;
  questions: QuizQuestion[];
  accent?: string;
  /** one or two questions between two ideas: no introduction and no score */
  quick?: boolean;
}) {
  const [picked, setPicked] = useState<(number | null)[]>(questions.map(() => null));

  const answered = picked.filter((p) => p !== null).length;
  const correct = picked.filter((p, i) => p === questions[i].answer).length;
  const done = answered === questions.length;

  return (
    <div className="ask" style={{ ["--ask" as string]: accent, background: fieldOf(accent) }}>
      <div className="ask-label">{title ?? (quick ? "Quick check" : "Checkpoint")}</div>
      {!quick && <div className="ask-hint">Answer from memory before you move on — that&rsquo;s the part that makes it stick.</div>}

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {questions.map((qq, qi) => {
          const p = picked[qi];
          const revealed = p !== null;
          return (
            <div key={qi}>
              <div className="ask-q">
                {questions.length > 1 && <span className="ask-n">{qi + 1}</span>}
                <span>{qq.q}</span>
              </div>
              <div className="ask-options">
                {qq.options.map((opt, oi) => {
                  const state = !revealed ? "" : oi === qq.answer ? " right" : p === oi ? " wrong" : " dim";
                  return (
                    <button
                      key={oi}
                      className={`option${state}`}
                      onClick={() => setPicked((prev) => prev.map((v, i) => (i === qi ? oi : v)))}
                      disabled={revealed}
                    >
                      <span className="option-mark" data-letter={String.fromCharCode(65 + oi)} />
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {revealed && (
                <div className="ask-why" role="status">
                  {p === qq.answer ? (
                    <strong style={{ color: "var(--good)" }}>Right. </strong>
                  ) : (
                    <strong style={{ color: "var(--bad)" }}>Not quite — {String.fromCharCode(65 + qq.answer)}. </strong>
                  )}
                  {qq.explain}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {done && !quick && (
        <div className="ask-total">
          <strong>
            {correct} / {questions.length}.
          </strong>{" "}
          {correct === questions.length
            ? "All of it stuck — carry on."
            : "Worth a skim back over the ones you missed before moving on — the next chapter builds on them."}
        </div>
      )}
    </div>
  );
}
