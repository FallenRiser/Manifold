"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAnswers } from "@/lib/answers";
import route from "@/data/route.json";

// Every page in study order, day by day, with a tick for each. The order comes from src/data/route.json, which
// `python scripts/exam_audit.py --write` generates from the study calendar, so it is never typed here.
//
// A tick is the reader's own judgement and is set by hand. The number beside a page is not: it counts the problems there
// that were solved. Both live in this browser only.

type Stop = { href: string; title: string; problems: number; read: { href: string; title: string }[] };
type Task = { text: string; href?: string };
type Day = { day: number; maths: Stop[]; computing: Stop[]; tasks: Task[] };
type Kept = { done: Record<string, number>; start?: string; hide?: boolean };

const PHASES = route as { title: string; days: Day[] }[];
const DAYS = PHASES.flatMap((p) => p.days);
const stopsOf = (d: Day) => [...d.maths, ...d.computing];
const PAGES = DAYS.flatMap(stopsOf);
const taskKey = (d: Day, i: number) => `day ${d.day}, ${i + 1}`;

const KEY = "manifold-route";
function load(): Kept {
  try {
    return { done: {}, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return { done: {} };
  }
}

const DAY = 86400000;
/** a date without its hour, as a number that can be subtracted */
const flat = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
const read = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const say = (t: number) => new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export function StudyRoute() {
  const [kept, setKept] = useState<Kept>({ done: {} });
  const [solved, setSolved] = useState<Record<string, number>>({});
  const [today, setToday] = useState<number | null>(null); // unknown while the page is being built

  useEffect(() => {
    setKept(load());
    setToday(flat(new Date()));
    const n: Record<string, number> = {};
    for (const [key, a] of Object.entries(getAnswers())) if (a.ok) { const page = key.split("#")[0]; n[page] = (n[page] ?? 0) + 1; }
    setSolved(n);
  }, []);

  function change(next: Kept) {
    setKept(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* the page still works, it just won't remember */ }
  }
  const tick = (key: string) => {
    const done = { ...kept.done };
    if (done[key]) delete done[key]; else done[key] = Date.now();
    change({ ...kept, done });
  };

  const start = kept.start ? read(kept.start) : null;
  const dayNow = start !== null && today !== null ? Math.round((today - start) / DAY) + 1 : null;
  const count = PAGES.filter((p) => kept.done[p.href]).length;
  const next = PAGES.find((p) => !kept.done[p.href]);
  /** pages the route has up to the evening of a day */
  const due = (day: number) => DAYS.filter((d) => d.day <= day).flatMap(stopsOf).length;
  const over = (d: Day) => stopsOf(d).every((p) => kept.done[p.href]) && d.tasks.every((_, i) => kept.done[taskKey(d, i)]);

  return (
    <div className="route">
      <div className="route-top">
        <div className="route-count"><b>{count}</b><span>of {PAGES.length} pages done</span></div>
        <div className="route-now">
          <div className="route-bar" aria-hidden="true"><i style={{ width: `${(100 * count) / PAGES.length}%` }} /></div>
          <p>
            {next ? <>Next: <Link href={next.href}>{next.title}</Link>.</> : <>Every page is done. What&rsquo;s left is the last stretch.</>}
            {dayNow !== null && dayNow < 1 && <> You start on {say(start!)}.</>}
            {dayNow !== null && dayNow >= 1 && dayNow <= DAYS.length && (
              <> Today is day {dayNow}. {count >= due(dayNow) ? "You’re on time." : count >= due(dayNow - 1) ? `${due(dayNow) - count} more by tonight.` : `By last night, the route had ${due(dayNow - 1)} pages. You’re ${due(dayNow - 1) - count} behind.`}</>
            )}
          </p>
        </div>
        <div className="route-set">
          <label>Day 1 is <input type="date" value={kept.start ?? ""} onChange={(e) => change({ ...kept, start: e.target.value || undefined })} /></label>
          <button className="btn" aria-pressed={Boolean(kept.hide)} onClick={() => change({ ...kept, hide: !kept.hide })}>{kept.hide ? "Show all days" : "Hide finished days"}</button>
        </div>
      </div>

      {PHASES.map((p) => {
        const mine = p.days.flatMap(stopsOf), got = mine.filter((x) => kept.done[x.href]).length;
        const days = p.days.filter((d) => !(kept.hide && over(d)));
        return (
          <section key={p.title}>
            <h2>{p.title}{mine.length > 0 && <span>{got} of {mine.length}</span>}</h2>
            {days.length === 0 && <p className="route-none">All of it is done.</p>}
            {days.map((d) => (
              <div key={d.day} className={`route-day${d.day === dayNow ? " today" : ""}`}>
                <div className="route-when">
                  <b>Day {d.day}</b>
                  {start !== null && <span>{say(start + (d.day - 1) * DAY)}</span>}
                </div>
                <div className="route-stops">
                  {d.maths.length > 0 && <div>{d.maths.map((x) => <StopRow key={x.href} x={x} on={Boolean(kept.done[x.href])} solved={solved[x.href] ?? 0} tick={() => tick(x.href)} />)}</div>}
                  {d.computing.length > 0 && <div>{d.computing.map((x) => <StopRow key={x.href} x={x} on={Boolean(kept.done[x.href])} solved={solved[x.href] ?? 0} tick={() => tick(x.href)} />)}</div>}
                  {d.tasks.length > 0 && (
                    <div className="route-tasks">
                      {d.tasks.map((t, i) => {
                        const key = taskKey(d, i);
                        return (
                          <div key={key} className={`route-stop${kept.done[key] ? " done" : ""}`}>
                            <Tick on={Boolean(kept.done[key])} name={t.text} onClick={() => tick(key)} />
                            <div>{t.href ? <Link href={t.href}>{t.text}</Link> : <span className="route-text">{t.text}</span>}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}

function StopRow({ x, on, solved, tick }: { x: Stop; on: boolean; solved: number; tick: () => void }) {
  return (
    <div className={`route-stop${on ? " done" : ""}`}>
      <Tick on={on} name={x.title} onClick={tick} />
      <div>
        <Link href={x.href}>{x.title}</Link>
        <span className="route-solved">{Math.min(solved, x.problems)} of {x.problems} solved</span>
        {x.read.length > 0 && (
          <span className="route-read">Read first: {x.read.map((r, i) => <span key={r.href}>{i > 0 && ", "}<Link href={r.href}>{r.title}</Link></span>)}</span>
        )}
      </div>
    </div>
  );
}

const Tick = ({ on, name, onClick }: { on: boolean; name: string; onClick: () => void }) => (
  <button className="route-tick" role="checkbox" aria-checked={on} aria-label={name} onClick={onClick}>{on ? "✓" : ""}</button>
);
