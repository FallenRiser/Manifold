"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { M } from "@/components/Math";
import { Snippet } from "@/components/Snippet";
import { getAnswers, isRight, readNumber, sameNumber, saveAnswer, wanted } from "@/lib/answers";

// The graded problem set of docs/math-pedagogy-plan.md §5.
//
// Three bands, named for what the reader has to DO rather than for how hard they are:
//
//   1 Apply     one idea, direct. Confirms the definition landed.
//   2 Combine   two ideas at once, or the same idea behind an unfamiliar wrapper.
//   3 Outsmart  the direct computation exists and is too slow. The intended route is a
//               structural observation that collapses it.
//
// Band 3 is competitive-exam style and the page never says so: naming the PROPERTY is both truer
// and more useful to a reader who has never sat one of those exams. Two rules follow from that,
// and they are the difference between teaching the manner and merely posing hard problems:
//
//   * hints are progressive -- hint 1 names the region ("you do not need to expand this"),
//     hint 2 names the technique. A reader who takes hint 1 and finishes has learned more than
//     one who reads the solution.
//   * the technique tag appears WITH the solution, never before it, or the problem is spoiled.
//
// The reader answers before the solution opens, and the answer is marked. The marking reads the same
// `verify` field the checker does, so there is one answer per problem and it has been recomputed:
//   numbers       `verify` is all numbers: one box each, in the order the statement asks
//   options       `verify` is letters ("B", or "A, C"). With `many`, any number of them can be right
//                 and only the exact set counts
//   anything else (a formula) the reader compares with the solution and says how it went

export type Band = 1 | 2 | 3;

type Taught = { label: string; href: string };

export type Problem = {
  /** stable id — `scripts/math_check.py` recomputes the answer for this id independently */
  id: string;
  band: Band;
  statement: React.ReactNode;
  /** code the question is about. The checker runs exactly this text. */
  code?: string;
  /** choices, shown as A, B, C, D. `verify` holds the letters of the right ones. */
  options?: React.ReactNode[];
  /** several choices may be right. Says so, without saying how many. */
  many?: boolean;
  /** progressive: [region, technique] */
  hints?: React.ReactNode[];
  /** the answer alone, as KaTeX, so a reader can check without reading the whole solution.
   *  Not needed with `options`: the letters are the answer. */
  answer?: string;
  /** the same answer in sympy syntax — `scripts/math_check.py` parses this field out of the
   *  content module and compares it against its own independent computation. Never rendered. */
  verify: string;
  solution: React.ReactNode;
  /** the named move, revealed with the solution */
  technique?: string;
  /** mixed sets: the page that teaches this, or the two that meet in it. Shown with the solution and never before it */
  from?: Taught | Taught[];
};

export const BANDS: Record<Band, { name: string; blurb: string }> = {
  1: { name: "Apply", blurb: "One idea, used directly. If these are slow, re-read the page rather than pushing on." },
  2: { name: "Combine", blurb: "Two ideas at once, or the same idea wearing something unfamiliar." },
  3: {
    name: "Outsmart",
    blurb:
      "The brute-force route exists in every one of these, and in every one of them it is a trap. Each is built so that noticing one piece of structure turns ten minutes into thirty seconds — finding that structure is the skill being drilled, so take the first hint long before you take the second.",
  },
};

export function Practice({
  problems,
  accent = "var(--fam, var(--c-fundamentals))",
  title = "Practice",
  intro,
  mixed = false,
}: {
  problems: Problem[];
  accent?: string;
  title?: string;
  intro?: React.ReactNode;
  /** a set across several pages: no bands and no topics, because telling them apart is the exercise */
  mixed?: boolean;
}) {
  const [band, setBand] = useState<Band | "all">("all");
  const shown = problems.filter((p) => band === "all" || p.band === band);
  const count = (b: Band) => problems.filter((p) => p.band === b).length;

  return (
    <div style={{ margin: "2rem 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
        <h2 style={{ margin: 0 }}>{title}</h2>
        <span style={{ fontSize: 12, color: "var(--faint)" }}>{problems.length} problems · full solutions</span>
      </div>

      {intro && <p style={{ color: "var(--muted)" }}>{intro}</p>}

      {!mixed && <div style={{ display: "flex", gap: 6, flexWrap: "wrap", margin: "12px 0 6px" }}>
        <Chip on={band === "all"} accent={accent} onClick={() => setBand("all")}>
          all {problems.length}
        </Chip>
        {([1, 2, 3] as Band[]).map((b) => (
          <Chip key={b} on={band === b} accent={accent} onClick={() => setBand(b)}>
            {BANDS[b].name} {count(b)}
          </Chip>
        ))}
      </div>}

      {band !== "all" && (
        <p style={{ fontSize: 13.5, color: "var(--muted)", lineHeight: 1.6, margin: "6px 0 0" }}>
          {BANDS[band].blurb}
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
        {shown.map((p, i) => (
          <One key={p.id} p={p} n={i + 1} accent={accent} showBand={band === "all" && !mixed} />
        ))}
      </div>
    </div>
  );
}

export const LETTERS = "ABCDEFGH";
const isNumeric = (p: Problem) => !p.options && wanted(p).every((s) => !Number.isNaN(readNumber(s)));

/** The words of a question, for the list at /practice. `box` is anything around its `.problem-ask`. */
export function askText(box: Element | null) {
  const s = box?.querySelector(".problem-ask")?.cloneNode(true) as HTMLElement | undefined;
  s?.querySelectorAll(".katex-mathml, pre").forEach((e) => e.remove());
  return (s?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130);
}

export function One({ p, n, accent, showBand }: { p: Problem; n: number; accent: string; showBand: boolean }) {
  const [hints, setHints] = useState(0);
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [typed, setTyped] = useState<string[]>([]);
  // null: not answered in this visit. `past` is what this browser remembers from before.
  const [ok, setOk] = useState<boolean | null>(null);
  const [past, setPast] = useState<boolean | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const key = `${usePathname()}#${p.id}`;
  const total = p.hints?.length ?? 0;
  const numeric = isNumeric(p);
  const marked = numeric || !!p.options;
  const want = wanted(p);
  const ready = p.options ? picked.length > 0 : want.every((_, i) => typed[i]?.trim());

  useEffect(() => { setPast(getAnswers()[key]?.ok ?? null); }, [key]);

  function record(good: boolean) {
    setOk(good);
    setPast(good);
    saveAnswer(key, { ok: good, at: Date.now(), page: document.title.split(" — ")[0], text: askText(box.current) });
  }
  function check() {
    record(isRight(p, p.options ? picked.map((i) => LETTERS[i]) : typed));
  }
  function choose(i: number) {
    if (ok) return;
    setOk(null);
    setPicked((was) => (!p.many ? [i] : was.includes(i) ? was.filter((x) => x !== i) : [...was, i]));
  }
  function reveal() {
    if (!open && marked && ok === null && past !== true) record(false);
    setOpen(!open);
  }

  return (
    <div ref={box} id={p.id} className="problem" style={{ ["--ask" as string]: accent }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 9, flexWrap: "wrap", marginBottom: 6 }}>
        <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, color: "var(--faint)" }}>{n}</span>
        {showBand && <span className={`band-tag band-tag-${p.band}`}>{BANDS[p.band].name}</span>}
        {ok === null && past !== null && (
          <span className={`problem-past ${past ? "good" : "bad"}`}>{past ? "solved before" : "come back to this"}</span>
        )}
      </div>

      <div className="problem-ask">
        <>{p.statement}</>
        {p.code && <Snippet>{p.code}</Snippet>}
      </div>

      {p.options && (
        <>
          {p.many && <div className="problem-note">Choose every one that is right. There may be one, or several.</div>}
          <div className="ask-options" style={{ marginTop: 10 }}>
            {p.options.map((o, i) => {
              const right = want.includes(LETTERS[i]), on = picked.includes(i), shown = ok || open;
              const cls = shown && right ? " right" : (shown || ok === false) && on && !right ? " wrong" : shown ? " dim" : on ? " picked" : "";
              return (
                <button key={i} className={`option${cls}`} aria-pressed={on} disabled={!!shown} onClick={() => choose(i)}>
                  <span className="option-mark" data-letter={LETTERS[i]} aria-hidden="true" />
                  <span style={{ minWidth: 0 }}>{o}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {numeric && (
        <form className="problem-boxes" onSubmit={(e) => { e.preventDefault(); if (ready) check(); }}>
          {want.map((_, i) => (
            <input
              key={i}
              className={ok === null ? "" : sameNumber(typed[i] ?? "", want[i]) ? "good" : "bad"}
              inputMode="text"
              autoComplete="off"
              value={typed[i] ?? ""}
              placeholder={want.length > 1 ? `answer ${i + 1}` : "your answer"}
              aria-label={want.length > 1 ? `Answer ${i + 1} of ${want.length}` : "Your answer"}
              onChange={(e) => { const v = e.target.value; setTyped((t) => want.map((_, k) => (k === i ? v : t[k] ?? ""))); setOk(null); }}
            />
          ))}
          <button type="submit" hidden />
        </form>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 13 }}>
        {marked && ok !== true && !open && (
          <button onClick={check} disabled={!ready} className="btn btn-main">Check</button>
        )}
        {hints < total && ok !== true && (
          <button onClick={() => setHints(hints + 1)} className="btn btn-fam">
            {hints === 0 ? "Hint" : `Hint ${hints + 1} of ${total}`}
          </button>
        )}
        <button onClick={reveal} className="btn">
          {open ? "Hide the solution" : marked && ok === null && past !== true ? "Skip to the solution" : "Full solution"}
        </button>
      </div>

      {ok !== null && marked && (
        <div className={`problem-verdict ${ok ? "good" : "bad"}`} role="status">
          {ok
            ? "Right. Read the solution anyway if you want a quicker route."
            : open
              ? "It's on your list to come back to."
              : p.many ? "Not quite the full set. Try again, or take a hint." : "Not yet. Try again, or take a hint."}
        </div>
      )}

      {hints > 0 && (
        <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 7 }}>
          {p.hints!.slice(0, hints).map((h, i) => (
            <div
              key={i}
              style={{
                fontSize: 14, lineHeight: 1.6, color: "var(--muted)",
                borderLeft: `2px solid color-mix(in srgb, ${accent} 45%, var(--border))`,
                paddingLeft: 11,
              }}
            >
              {h}
            </div>
          ))}
        </div>
      )}

      {open && (
        <div
          className="unfold"
          style={{
            marginTop: 12,
            paddingTop: 11,
            borderTop: "1px solid var(--border)",
            fontSize: 14.5,
            lineHeight: 1.7,
            color: "var(--muted)",
          }}
        >
          <p style={{ margin: "0 0 10px", overflowX: "auto", overflowY: "hidden" }}>
            <strong style={{ color: "var(--ink)" }}>Answer:</strong>{" "}
            {p.answer ? <M>{p.answer}</M> : want.join(" and ")}
          </p>
          {/* in a fragment of its own: on a page this long it arrives late, and React would ask an only child for a key */}
          <>{p.solution}</>
          {p.technique && (
            <p style={{ fontSize: 13, color: "var(--faint)", marginBottom: 0 }}>
              The move: <em>{p.technique}</em>
            </p>
          )}
          {p.from && (
            <p style={{ fontSize: 13.5, margin: "8px 0 0" }}>
              Taught on {[p.from].flat().map((f, i) => <span key={f.href}>{i > 0 && " and "}<Link href={f.href} style={{ color: "var(--brand)" }}>{f.label}</Link></span>)}
            </p>
          )}
          {!marked && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
              <button className={`btn${ok === true ? " btn-fam" : ""}`} aria-pressed={ok === true} onClick={() => record(true)}>I got this</button>
              <button className={`btn${ok === false ? " btn-fam" : ""}`} aria-pressed={ok === false} onClick={() => record(false)}>Come back to it</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Chip({ on, accent, onClick, children }: { on: boolean; accent: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`pick${on ? " on" : ""}`} aria-pressed={on} style={{ ["--ask" as string]: accent }}>
      {children}
    </button>
  );
}
