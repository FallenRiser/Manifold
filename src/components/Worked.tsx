"use client";

import { useState } from "react";
import { MathBlock } from "@/components/Math";
import { fieldOf } from "@/lib/families";

// A worked example, in the shape docs/math-pedagogy-plan.md §4.1 fixes.
//
// The failure mode of a textbook worked example is that it presents THE solution as if it were
// inevitable. A reader who can follow every step still cannot start the next problem, because the
// part nobody wrote down is why that first step. So the format forces two sections that a
// transcript does not have:
//
//   PLAN   which technique, why it, and what the alternative would have cost
//   CHECK  an independent way to believe the answer -- a limiting case, a dimension count, a
//          symmetry, a rough estimate. Never "substitute back", which only re-runs the algebra.
//
// The statement is always visible and the solution is behind a reveal, because the site's
// predict-first doctrine (PROJECT.md §4) applies to mathematics too: a reader who has tried for
// thirty seconds reads the solution completely differently.

// Steps are written for a reader who meets this for the first time: say what you're about to do, then show it. Where do the
// equations come from? Write that line down too. Number equations you refer to later, show every line of the working, and
// never put two moves behind one arrow. A question that asks for two things becomes two `parts`.

export type WorkedStep = {
  /** what happens now, in plain words. Stands above the algebra. */
  do?: React.ReactNode;
  /** the algebra, as a KaTeX display string */
  math?: string;
  /** what to notice about it, or why it was allowed. Stands below. */
  why?: React.ReactNode;
};
/** one question of several, with its own steps and its own result */
export type WorkedPart = { title: React.ReactNode; steps: WorkedStep[]; so?: React.ReactNode };

export function Worked({
  n,
  title,
  verify: _verify,
  technique,
  given,
  read,
  plan,
  steps,
  parts,
  answer,
  check,
  trap,
  accent = "var(--fam, var(--c-fundamentals))",
}: {
  n: number;
  title: string;
  /** the answer in sympy syntax. Never rendered: `scripts/math_check.py` parses this field out of
   *  the page and recomputes it independently, so a wrong worked example fails a check rather than
   *  teaching a wrong method to the one reader who cannot tell. */
  verify?: string;
  /** the named move this example teaches — shown with the solution, never before it */
  technique?: string;
  given: React.ReactNode;
  /** what the words are actually asking for, in one sentence */
  read?: React.ReactNode;
  plan: React.ReactNode;
  /** either one list of steps, or several parts */
  steps?: WorkedStep[];
  parts?: WorkedPart[];
  answer: React.ReactNode;
  check: React.ReactNode;
  trap?: React.ReactNode;
  accent?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      id={`worked-${n}`}
      className="ask"
      style={{ ["--ask" as string]: accent, ["--ground" as string]: fieldOf(accent), background: fieldOf(accent) }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 9, flexWrap: "wrap", marginBottom: 8 }}>
        <span className="ask-label">
          Worked example {n}
        </span>
        <span style={{ fontSize: 14.5, color: "var(--ink)", fontWeight: 500 }}>{title}</span>
      </div>

      <div style={{ fontSize: 15, lineHeight: 1.7, color: "var(--ink)" }}>{given}</div>

      {!open && (
        <button onClick={() => setOpen(true)} className="btn btn-fam" style={{ marginTop: 14 }}>
          Try it first, then show the solution
        </button>
      )}

      {open && (
        <div className="unfold" style={{ marginTop: 14 }}>
          {read && <Part label="What it is asking" accent={accent}>{read}</Part>}

          <Part label="The plan" accent={accent}>{plan}</Part>

          {steps && <Part label="The steps" accent={accent}><Steps steps={steps} /></Part>}

          {parts?.map((p, i) => (
            <div key={i} style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 15.5, fontWeight: 650, color: "var(--ink)", lineHeight: 1.5, margin: "4px 0 8px" }}>
                <span style={{ color: accent }}>Part {i + 1}.</span> {p.title}
              </div>
              <Steps steps={p.steps} />
              {p.so && <div style={{ fontSize: 15, lineHeight: 1.6, color: "var(--ink)", fontWeight: 500, background: "var(--surface)", borderRadius: 10, padding: "9px 13px", marginTop: 10 }}>{p.so}</div>}
            </div>
          ))}

          <Part label="Answer" accent={accent}>
            <div style={{ color: "var(--ink)", fontWeight: 500 }}>{answer}</div>
          </Part>

          <Part label="Check it independently" accent={accent}>{check}</Part>

          {trap && <Part label="The trap this is built to catch" accent={accent}>{trap}</Part>}

          {technique && (
            <p style={{ fontSize: 13, color: "var(--faint)", margin: "12px 0 0" }}>
              The move: <em>{technique}</em>
            </p>
          )}

          <button onClick={() => setOpen(false)} className="btn" style={{ marginTop: 12 }}>
            Hide the solution
          </button>
        </div>
      )}
    </div>
  );
}

export function Steps({ steps }: { steps: WorkedStep[] }) {
  return (
    <ol style={{ margin: 0, paddingLeft: "1.25em", display: "flex", flexDirection: "column", gap: 10, color: "var(--muted)" }}>
      {steps.map((s, i) => (
        <li key={i} style={{ lineHeight: 1.65 }}>
          {s.do && <div style={{ color: "var(--ink)", fontSize: 15 }}>{s.do}</div>}
          {s.math && <MathBlock tight>{s.math}</MathBlock>}
          {s.why && <div style={{ color: "var(--muted)", fontSize: 14.5 }}>{s.why}</div>}
        </li>
      ))}
    </ol>
  );
}

function Part({ label, accent, children }: { label: string; accent: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div
        className="font-display"
        style={{ fontSize: 13, fontWeight: 600, color: accent, marginBottom: 5 }}
      >
        {label}
      </div>
      <div style={{ fontSize: 14.5, lineHeight: 1.7, color: "var(--muted)" }}>{children}</div>
    </div>
  );
}
