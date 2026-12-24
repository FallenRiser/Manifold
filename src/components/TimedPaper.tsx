"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { askText, LETTERS, One, type Problem } from "@/components/Practice";
import { Calculator } from "@/components/Calculator";
import { Snippet } from "@/components/Snippet";
import { getAnswers, saveAnswer, wanted } from "@/lib/answers";
import { trackOf } from "@/lib/families";
import {
  clock, costOf, EMPTY, isBlank, LIMIT, loadSitting, mark, marksOf, outcome, PART_LIST, PARTS, points, saveSitting, spell, STRETCHES, WHY,
  type Outcome, type PaperQuestion, type Sitting, type Why,
} from "@/lib/paper";

// One sitting of a timed paper. Before: a start button. During: a full screen with one question at a time, a
// clock that can't be stopped, and a map of the questions. After: the marks, where they went, and every question
// again as an ordinary problem. Each lost mark gets sorted by its reason, because the three reasons need three
// different repairs.
//
// Everything is kept in this browser (lib/paper.ts). The clock runs on the time of day, so closing the page
// doesn't stop it.

type Change = (f: (s: Sitting) => Sitting) => void;
const asProblem = (q: PaperQuestion, i: number): Problem => ({ ...q, band: marksOf(i + 1) });
const fraction = (n: number) => (marksOf(n) === 1 ? "⅓" : "⅔");

export function TimedPaper({ id, title, questions, accent }: { id: string; title: string; questions: PaperQuestion[]; accent: string }) {
  const [s, setS] = useState<Sitting | null>(null);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(0);
  const [fresh, setFresh] = useState(false); // handed in during this visit
  const left = s?.started ? s.started + LIMIT - now : LIMIT;

  useEffect(() => {
    const was = loadSitting(id);
    setNow(Date.now());
    setS(was);
    setOpen(Boolean(was.started && !was.ended));
  }, [id]);
  useEffect(() => { if (s) saveSitting(id, s); }, [id, s]);

  const running = Boolean(s?.started && !s.ended);
  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [running]);

  const change: Change = (f) => setS((x) => (x ? f(x) : x));
  function finish() {
    setOpen(false);
    setFresh(true);
    change((x) => {
      if (x.ended) return x;
      const ended = Math.min(Date.now(), x.started! + LIMIT);
      const marks = questions.reduce((t, q, i) => t + points(q, i + 1, x.given[q.id]), 0);
      return { ...x, ended, past: [...x.past, { at: ended, marks }] };
    });
  }
  useEffect(() => { if (running && now && left <= 0) finish(); }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!s) return <div className="paper-gate" />;
  if (s.ended) {
    return <Review key={s.ended} fresh={fresh} s={s} change={change} questions={questions} accent={accent} again={() => { setS({ ...EMPTY, past: s.past }); window.scrollTo({ top: 0 }); }} />;
  }
  return (
    <div className="paper-gate" style={{ ["--ask" as string]: accent }}>
      {running ? (
        <>
          <p><b>The clock is running: {clock(left)} left.</b> Your answers are safe. Leaving the page doesn&rsquo;t stop the time.</p>
          <button className="btn btn-main" onClick={() => setOpen(true)}>Back to the paper</button>
        </>
      ) : (
        <>
          <p><b>Ready?</b> Once you start, the clock can&rsquo;t be paused. Have paper and a pen beside you, and put your phone in another room.</p>
          <button className="btn btn-main" onClick={() => { const t = Date.now(); setNow(t); change((x) => ({ ...x, started: t, at: 0 })); setOpen(true); }}>Start the three hours</button>
        </>
      )}
      {s.past.length > 0 && <Past s={s} />}
      {running && open && <Room title={title} questions={questions} s={s} change={change} left={left} accent={accent} leave={() => setOpen(false)} finish={finish} />}
    </div>
  );
}

const Past = ({ s }: { s: Sitting }) => (
  <p className="paper-past">
    Earlier: {s.past.map((p) => `${mark(p.marks)} on ${new Date(p.at).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}`).join(", ")}
  </p>
);

/* ---------- during ---------- */

function Room({ title, questions, s, change, left, accent, leave, finish }: {
  title: string; questions: PaperQuestion[]; s: Sitting; change: Change; left: number; accent: string; leave: () => void; finish: () => void;
}) {
  const [map, setMap] = useState(false);
  const [calc, setCalc] = useState(false);
  const [sure, setSure] = useState(false);
  const { family } = trackOf(usePathname());
  const room = useRef<HTMLDivElement>(null), body = useRef<HTMLDivElement>(null), head = useRef<HTMLHeadingElement>(null);
  const at = s.at, q = questions[at], n = at + 1;

  // nothing behind the paper can be scrolled, clicked or tabbed to
  useEffect(() => {
    const rest = [...document.body.children].filter((e) => e !== room.current && !e.contains(room.current)) as HTMLElement[];
    rest.forEach((e) => { e.inert = true; });
    document.body.style.overflow = "hidden";
    return () => { rest.forEach((e) => { e.inert = false; }); document.body.style.overflow = ""; };
  }, []);

  // the time each question gets, and that it has been looked at
  useEffect(() => {
    const since = Date.now(), id = questions[at].id;
    change((x) => (x.seen.includes(id) ? x : { ...x, seen: [...x.seen, id] }));
    body.current?.scrollTo({ top: 0 });
    head.current?.focus({ preventScroll: true });
    const stop = () => change((x) => ({ ...x, spent: { ...x.spent, [id]: (x.spent[id] ?? 0) + Date.now() - since } }));
    return stop;
  }, [at]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (i: number) => { setMap(false); setSure(false); change((x) => ({ ...x, at: Math.min(questions.length - 1, Math.max(0, i)) })); };
  const answer = (f: (was: string[]) => string[]) => change((x) => ({ ...x, given: { ...x.given, [q.id]: f(x.given[q.id] ?? []) } }));
  const pick = (L: string) => answer((was) => (was.includes(L) ? was.filter((g) => g !== L) : q.many ? [...was, L] : [L]));
  const given = s.given[q.id] ?? [], flagged = s.flagged.includes(q.id);
  const blanks = questions.flatMap((p, i) => (isBlank(s.given[p.id]) ? [{ i, free: costOf(p, i + 1) === 0 }] : []));
  const free = blanks.filter((b) => b.free);
  const kind = !q.options ? "Type a number" : q.many ? "One or more are right" : "One is right";

  return createPortal(
    <div ref={room} className="paper" data-fam={family} role="dialog" aria-modal="true" aria-label={title} style={{ ["--ask" as string]: accent }}>
      <div className="paper-bar">
        <span className="paper-title">{title}</span>
        <span className={`paper-clock${left < 10 * 60000 ? " late" : ""}`} role="timer" aria-label={`${clock(left)} left`}>{clock(left)}</span>
        <span className="paper-tools">
          <button className="btn" aria-pressed={calc} onClick={() => setCalc(!calc)}>Calculator</button>
          <button className="btn paper-map-btn" aria-pressed={map} onClick={() => setMap(!map)}>Questions</button>
          <button className="btn btn-main" onClick={() => { setMap(false); setCalc(false); setSure(true); }}>Hand in</button>
        </span>
      </div>

      <div ref={body} className="paper-body">
        <div className="paper-main">
          {sure ? (
            <div className="paper-sure">
              <h2>Hand it in?</h2>
              {blanks.length === 0
                ? <p>Every question has an answer. You have {clock(left)} left.</p>
                : <p>{blanks.length} question{blanks.length === 1 ? " is" : "s are"} still blank, and you have {clock(left)} left.</p>}
              {free.length > 0 && (
                <>
                  <p><b>{free.length === 1 ? "One of them costs" : `${free.length} of them cost`} nothing if you&rsquo;re wrong.</b> Put your best guess in each:</p>
                  <p className="paper-cells">{free.map((b) => <button key={b.i} className="paper-cell seen" onClick={() => go(b.i)} aria-label={`Go to question ${b.i + 1}`}>{b.i + 1}</button>)}</p>
                </>
              )}
              <div className="paper-row">
                <button className="btn btn-main" onClick={finish}>Hand it in</button>
                <button className="btn" onClick={() => setSure(false)}>Keep going</button>
                <button className="btn" onClick={leave}>Leave the screen, the clock runs on</button>
              </div>
            </div>
          ) : (
            <div key={q.id} className="problem paper-q">
              <div className="paper-head">
                <h2 ref={head} tabIndex={-1}>Question {n}</h2>
                <span>{kind} · {marksOf(n)} mark{marksOf(n) === 2 && "s"}{costOf(q, n) > 0 ? `, −${fraction(n)} if wrong` : ", nothing lost if wrong"}</span>
              </div>
              <div className="problem-ask">
                <>{q.statement}</>
                {q.code && <Snippet>{q.code}</Snippet>}
              </div>
              {q.options ? (
                <div className="ask-options" style={{ marginTop: 14 }}>
                  {q.options.map((o, i) => {
                    const L = LETTERS[i], on = given.includes(L);
                    return (
                      <button key={i} className={`option${on ? " picked" : ""}`} aria-pressed={on} onClick={() => pick(L)}>
                        <span className="option-mark" data-letter={L} aria-hidden="true" />
                        <span style={{ minWidth: 0 }}>{o}</span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <form className="problem-boxes" onSubmit={(e) => { e.preventDefault(); go(at + 1); }}>
                  {wanted(q).map((_, i) => (
                    <input key={i} autoComplete="off" value={given[i] ?? ""} placeholder="your answer" aria-label="Your answer"
                      onChange={(e) => { const v = e.target.value; answer((was) => wanted(q).map((_, k) => (k === i ? v : was[k] ?? ""))); }} />
                  ))}
                  <button type="submit" hidden />
                </form>
              )}
            </div>
          )}
        </div>
        <QuestionMap questions={questions} s={s} at={sure ? -1 : at} go={go} open={map} />
      </div>

      {!sure && (
        <div className="paper-foot">
          <button className="btn" disabled={at === 0} onClick={() => go(at - 1)}>← Back</button>
          <button className="btn" aria-pressed={flagged} onClick={() => change((x) => ({ ...x, flagged: flagged ? x.flagged.filter((f) => f !== q.id) : [...x.flagged, q.id] }))}>
            {flagged ? "Remove flag" : "Flag for later"}
          </button>
          <button className="btn" disabled={isBlank(given)} onClick={() => answer(() => [])}>Clear</button>
          <button className="btn btn-fam" onClick={() => (at === questions.length - 1 ? setSure(true) : go(at + 1))}>{at === questions.length - 1 ? "Finish" : "Next →"}</button>
        </div>
      )}
      {calc && <Calculator onClose={() => setCalc(false)} />}
    </div>,
    document.body,
  );
}

function QuestionMap({ questions, s, at, go, open }: { questions: PaperQuestion[]; s: Sitting; at: number; go: (i: number) => void; open: boolean }) {
  const done = questions.filter((q) => !isBlank(s.given[q.id])).length;
  return (
    <nav className={`paper-map${open ? " open" : ""}`} aria-label="All questions">
      <p className="paper-count"><b>{done}</b> of {questions.length} answered{s.flagged.length > 0 && <>, <b>{s.flagged.length}</b> flagged</>}</p>
      {STRETCHES.map((t) => (
        <div key={t.name}>
          <h3>{t.name}</h3>
          <div className="paper-cells">
            {questions.slice(t.from - 1, t.to).map((q, k) => {
              const i = t.from - 1 + k, has = !isBlank(s.given[q.id]), flag = s.flagged.includes(q.id), seen = s.seen.includes(q.id);
              return (
                <button key={q.id} onClick={() => go(i)} aria-current={i === at ? "true" : undefined}
                  className={`paper-cell${has ? " has" : seen ? " seen" : ""}${flag ? " flag" : ""}`}
                  aria-label={`Question ${i + 1}, ${has ? "answered" : seen ? "seen, no answer" : "not seen yet"}${flag ? ", flagged" : ""}`}>
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <ul className="paper-key">
        <li><i className="paper-cell has" />answered</li>
        <li><i className="paper-cell seen" />seen, still blank</li>
        <li><i className="paper-cell" />not seen yet</li>
        <li><i className="paper-cell flag" />flagged</li>
      </ul>
    </nav>
  );
}

/* ---------- after ---------- */

function Review({ fresh, s, change, questions, accent, again }: { fresh: boolean; s: Sitting; change: Change; questions: PaperQuestion[]; accent: string; again: () => void }) {
  const [show, setShow] = useState<"lost" | "right" | "all">(() => (questions.every((q) => outcome(q, s.given[q.id]) === "right") ? "all" : "lost"));
  const [sure, setSure] = useState(false);
  const [filed, setFiled] = useState(false);
  const path = usePathname(), list = useRef<HTMLDivElement>(null), top = useRef<HTMLDivElement>(null);
  const rows = questions.map((q, i) => ({ q, i, n: i + 1, o: outcome(q, s.given[q.id]) as Outcome, got: points(q, i + 1, s.given[q.id]), ms: s.spent[q.id] ?? 0 }));
  const total = rows.reduce((t, r) => t + r.got, 0), count = (o: Outcome) => rows.filter((r) => r.o === o).length;
  const paid = rows.reduce((t, r) => t + Math.min(0, r.got), 0);
  const lost = rows.filter((r) => r.o !== "right"), freeBlanks = lost.filter((r) => r.o === "blank" && costOf(r.q, r.n) === 0).length;
  const lostMarks = (why?: Why) => lost.filter((r) => (why ? s.why[r.q.id] === why : !s.why[r.q.id])).reduce((t, r) => t + marksOf(r.n) - r.got, 0);
  const jump = typeof window === "undefined" ? "" : decodeURIComponent(window.location.hash.slice(1));

  // Every question goes on the list at /practice once, the way it was answered in the paper. Then the problems
  // below are drawn again, so that they know.
  useEffect(() => {
    const known = getAnswers(), page = document.title.split(" — ")[0];
    list.current?.querySelectorAll<HTMLElement>(".paper-line").forEach((e) => {
      const r = rows.find((x) => x.q.id === e.dataset.id)!, key = `${path}#${r.q.id}`;
      if (!(known[key]?.at >= s.ended!)) saveAnswer(key, { ok: r.o === "right", at: s.ended!, page, text: askText(e) });
    });
    setFiled(true);
    if (fresh) top.current?.scrollIntoView();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!filed || !jump) return;
    if (rows.find((r) => r.q.id === jump)?.o === "right") setShow("all");
    document.getElementById(jump)?.scrollIntoView();
  }, [filed]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={top} className="paper-review" style={{ ["--ask" as string]: accent }}>
      <div className="paper-score">
        <div><b>{mark(total)}</b><span>of 100 marks</span></div>
        <p>
          {count("right")} right, {count("wrong")} wrong, {count("blank")} blank, in {clock(s.ended! - s.started!)}.
          {paid < 0 && <> Wrong choices cost you {mark(-paid)} marks.</>}
          {freeBlanks > 0 && <> {freeBlanks} of the blanks carried no penalty. Next time, put your best guess there.</>}
        </p>
        {s.past.length > 1 && <Past s={{ ...s, past: s.past.slice(0, -1) }} />}
      </div>

      <h2>Where the marks went</h2>
      <div style={{ overflowX: "auto" }}>
        <table className="paper-table">
          <thead><tr><th>part</th><th>marks</th><th aria-hidden="true" /><th>time</th></tr></thead>
          <tbody>
            {PART_LIST.map((part) => {
              const mine = rows.filter((r) => r.q.part === part), of = mine.reduce((t, r) => t + marksOf(r.n), 0), got = mine.reduce((t, r) => t + r.got, 0);
              return (
                <tr key={part}>
                  <td>{PARTS[part]}</td>
                  <td>{mark(got)} of {of}</td>
                  <td aria-hidden="true"><span className="paper-meter"><i style={{ width: `${Math.max(0, (100 * got) / of)}%` }} /></span></td>
                  <td>{Math.round(mine.reduce((t, r) => t + r.ms, 0) / 60000)} min</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {lost.length > 0 && (
        <>
          <h2>Sort every lost mark</h2>
          <p>Go through the questions below and say why each one was lost. Be honest: the three reasons need three different repairs.</p>
          <div className="paper-whys">
            {(Object.keys(WHY) as Why[]).map((w) => {
              const mine = lost.filter((r) => s.why[r.q.id] === w);
              const pages = [...new Map(mine.flatMap((r) => [r.q.from ?? []].flat()).map((f) => [f.href, f.label])).entries()];
              return (
                <div key={w}>
                  <b>{WHY[w].name}</b>
                  <span className="paper-why-n">{mark(lostMarks(w))} marks</span>
                  {mine.length > 0 && <p>{WHY[w].then}</p>}
                  {w !== "time" && pages.length > 0 && <ul>{pages.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>}
                </div>
              );
            })}
          </div>
          {lostMarks() > 0 && <p className="paper-past">{mark(lostMarks())} marks still to sort.</p>}
        </>
      )}

      <h2>Every question again</h2>
      <p>Try the ones you lost once more before you open the solution. Whatever you don&rsquo;t solve here waits for you under <Link href="/practice" style={{ color: "var(--brand)" }}>Practice</Link>.</p>
      <div className="picks" style={{ margin: "14px 0" }}>
        {([["lost", `Lost ${lost.length}`], ["right", `Right ${count("right")}`], ["all", "All 65"]] as const).map(([k, says]) => (
          <button key={k} className={`pick${show === k ? " on" : ""}`} aria-pressed={show === k} onClick={() => setShow(k)}>{says}</button>
        ))}
      </div>
      <div ref={list} key={filed ? "filed" : "first"} className="paper-list">
        {rows.map(({ q, i, n, o, got, ms }) => (
          <div key={q.id} data-id={q.id} className="paper-line" hidden={show !== "all" && (show === "right") !== (o === "right")}>
            <div className="paper-line-head">
              <span className={o === "right" ? "good" : o === "wrong" ? "bad" : ""}>
                {o === "blank" ? "Left blank" : `You said ${s.given[q.id].filter((g) => g.trim()).sort().join(", ")}`}: {got > 0 && "+"}{mark(got)}
              </span>
              <span>{PARTS[q.part]}{ms >= 1000 && `, ${spell(ms)}`}</span>
            </div>
            <One p={asProblem(q, i)} n={n} accent={accent} showBand={false} />
            {o !== "right" && (
              <div className="paper-why" role="group" aria-label={`Why was question ${n} lost?`}>
                {(Object.keys(WHY) as Why[]).map((w) => (
                  <button key={w} className={`pick${s.why[q.id] === w ? " on" : ""}`} aria-pressed={s.why[q.id] === w}
                    onClick={() => change((x) => { const why = { ...x.why }; if (why[q.id] === w) delete why[q.id]; else why[q.id] = w; return { ...x, why }; })}>
                    {WHY[w].name}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <h2>Sit it again</h2>
      <p>You&rsquo;ve seen the solutions now, so wait a few weeks. Your marks stay on the page, your answers don&rsquo;t.</p>
      {sure ? (
        <div className="paper-row">
          <button className="btn btn-main" onClick={again}>Clear my answers</button>
          <button className="btn" onClick={() => setSure(false)}>Keep them</button>
        </div>
      ) : (
        <button className="btn" onClick={() => setSure(true)}>Start over</button>
      )}
    </div>
  );
}
