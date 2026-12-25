"use client";

import { useState } from "react";
import { fieldOf } from "@/lib/families";

// A decision point (PROJECT.md §10.4): the reader chooses what they would do next
// BEFORE seeing what we did. Every option gets honest feedback — some choices are
// defensible, one is the senior move.
//
// This is a SITE-WIDE primitive, not a capstone one. It used to live under
// components/capstone/, which is exactly why it went unused outside them: the
// strongest teaching device on the site existed in six places. See PROJECT.md §14.3.

export type DPOption = {
  label: string;
  verdict: "best" | "close" | "miss";
  response: React.ReactNode;
};

const VERDICT = {
  best: { tag: "The senior move", color: "var(--good)" },
  close: { tag: "Defensible — but", color: "var(--warn)" },
  miss: { tag: "Tempting — and wrong here", color: "var(--bad)" },
} as const;

export function DecisionPoint({
  question,
  options,
  accent = "var(--c-regression)",
}: {
  question: React.ReactNode;
  options: DPOption[];
  accent?: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);

  return (
    <div className="ask" style={{ ["--ask" as string]: accent, background: fieldOf(accent) }}>
      <div className="ask-label">Your call</div>
      <div className="ask-q"><span>{question}</span></div>

      <div className="ask-options">
        {options.map((o, i) => {
          const isPicked = picked === i;
          const revealed = picked !== null;
          const v = VERDICT[o.verdict];
          const state = !revealed ? "" : o.verdict === "best" ? " right" : !isPicked ? " dim" : o.verdict === "close" ? " close" : " wrong";
          return (
            <div key={i}>
              <button onClick={() => setPicked(i)} disabled={revealed} className={`option${state}`}>
                <span className="option-mark" data-letter={String.fromCharCode(65 + i)} />
                <span style={{ flex: 1 }}>{o.label}</span>
                {revealed && (isPicked || o.verdict === "best") && (
                  <span className="option-tag" style={{ color: v.color }}>{v.tag}</span>
                )}
              </button>
              {isPicked && <div className="ask-why" role="status">{o.response}</div>}
            </div>
          );
        })}
      </div>

      {picked !== null && options[picked].verdict !== "best" && (
        <div className="ask-total">
          <strong style={{ color: "var(--good)" }}>
            {String.fromCharCode(65 + options.findIndex((o) => o.verdict === "best"))} was the senior move:
          </strong>{" "}
          {options.find((o) => o.verdict === "best")!.response}
        </div>
      )}
    </div>
  );
}
