import Link from "next/link";
import { PROJECTS, ROUTES, type Need, type Step } from "@/lib/readingOrder";

// Every track, and what to read before it. A route is a list you read downwards; the names on the right are the only tracks
// a line really needs. The data, and the check that keeps it honest, are in src/lib/readingOrder.ts.
function Needs({ needs }: { needs?: Need[] }) {
  if (!needs) return <span className="route-need">start any time</span>;
  return <span className="route-need">after {needs.map((q, i) => <span key={q.href}>{i > 0 && (i === needs.length - 1 ? " and " : ", ")}<Link href={q.href}>{q.label}</Link></span>)}</span>;
}
const Row = ({ s, i }: { s: Step; i?: number }) => (
  <li>
    <span className="route-dot" aria-hidden="true">{i}</span>
    <span className="route-main"><Link href={s.href}>{s.title}</Link>{s.gives && <span className="route-gives">{s.gives}</span>}</span>
    <Needs needs={s.needs} />
  </li>
);
export function ReadingOrder() {
  return (
    <div className="routes">
      {ROUTES.map((r) => (
        <section key={r.name} style={{ "--route": r.color } as React.CSSProperties}>
          <h3>{r.name}</h3>
          <p>{r.lead}</p>
          <ol>{r.steps.map((s, i) => <Row key={s.href} s={s} i={i + 1} />)}</ol>
        </section>
      ))}
      <section style={{ "--route": "var(--c-space)" } as React.CSSProperties}>
        <h3>The projects</h3>
        <p>One real problem each, from the first question to the last decision. Do one as soon as you’ve read what it needs.</p>
        <ol>{PROJECTS.map((s, i) => <Row key={s.href} s={s} i={i + 1} />)}</ol>
      </section>
    </div>
  );
}
