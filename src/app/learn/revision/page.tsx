import Link from "next/link";
import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { StudyRoute } from "@/components/StudyRoute";
import route from "@/data/route.json";

const DAYS = route.flatMap((p) => p.days).length;

export const metadata = {
  title: "Everything, in study order — Manifold",
  description:
    `One route through probability, linear algebra, calculus, programming, databases, machine learning, search and logic: ${DAYS} days, page by page, with a tick for each.`,
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const head: React.CSSProperties = { textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)", whiteSpace: "nowrap" };

const TIME: [string, string][] = [
  ["4 hours", "All of it."],
  ["3 hours", "Skip the proof, and the third group of problems."],
  ["2 hours", "The explanation, the lab, two worked examples and the first group of problems. Save the rest for the repair days."],
];
const FULL: [string, string][] = [
  ["/learn/math-foundations/events-and-conditioning", "events and conditional probability"],
  ["/learn/math-foundations/random-variables", "mass functions"],
  ["/learn/math-foundations/expectation-and-variance", "expectation"],
  ["/learn/math-foundations/densities", "densities"],
  ["/learn/math-foundations/gaussian-elimination", "elimination"],
  ["/learn/math-foundations/four-subspaces", "rank"],
  ["/learn/math-foundations/eigenvectors", "eigenvalues"],
  ["/learn/programming-and-algorithms", "names in Python"],
  ["/learn/programming-and-algorithms/reading-recursion", "recursion"],
  ["/learn/programming-and-algorithms/growth-rates-and-recurrences", "growth rates"],
  ["/learn/programming-and-algorithms/graphs-and-paths", "graphs"],
  ["/learn/databases/relational-algebra", "relational algebra"],
  ["/learn/databases/functional-dependencies", "dependencies"],
  ["/learn/search-and-reasoning/greedy-and-a-star", "A*"],
  ["/learn/search-and-reasoning/propositional-logic", "propositional logic"],
  ["/learn/search-and-reasoning/bayesian-networks", "Bayesian networks"],
];

export default function RevisionPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "The study route"]}
        title={<>Everything, in study order</>}
        intro={<>You want to learn all of it, from counting to Bayesian networks, and you have about two months. Where do you start, and what comes next? Here&rsquo;s one route through it, day by day.</>}
      />

      <div className="lesson">
        <h2>How a day works</h2>
        <ul>
          <li><strong>Two halves.</strong> Maths first, while your head is fresh. Then the computing pages. The two halves lean on each other as little as possible, so a bad day in one doesn&rsquo;t stop the other.</li>
          <li><strong>Yesterday&rsquo;s mistakes.</strong> Finish each day with the problems that wait under <Link href="/practice" style={link}>Practice</Link>. Ten minutes a day, and they never pile up.</li>
          <li><strong>Tick a page when you can do its problems</strong>, not when you&rsquo;ve read it. The number beside each page counts what you&rsquo;ve solved there.</li>
        </ul>

        <Callout color={LIME} title="If you fall behind, drop depth and keep every topic">
          <p style={{ margin: 0 }}>
            A rough idea of everything is worth more than a perfect half, because questions come from anywhere. So shorten the pages, and don&rsquo;t skip any. The table says how.
          </p>
        </Callout>

        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 420 }}>
            <thead><tr>{["time a day", "what to do on each page"].map((h) => <th key={h} style={head}>{h}</th>)}</tr></thead>
            <tbody>{TIME.map(([t, what]) => <tr key={t}><td style={{ ...cell, whiteSpace: "nowrap" }}>{t}</td><td style={cell}>{what}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          Do these in full, whatever happens, because later pages stand on them:{" "}
          {FULL.map(([href, name], i) => <span key={href}>{i > 0 && ", "}<Link href={href} style={link}>{name}</Link></span>)}.
        </p>

        <h2>The route</h2>
        <p>Say when day 1 is, and every day gets its date. Everything you set here stays in this browser.</p>
      </div>

      <StudyRoute />

      <div className="lesson">
        <h2>The last stretch</h2>
        <p>
          The two timed papers, <Link href="/learn/revision/paper-one" style={link}>one</Link> and <Link href="/learn/revision/paper-two" style={link}>two</Link>, have 65 questions each, and they show you what still slips under pressure. For the last evening, there&rsquo;s{" "}
          <Link href="/learn/revision/probability-and-statistics" style={link}>one page for each subject</Link>. Reread those, and nothing else.
        </p>

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning", label: "Search and reasoning" }}
          next={{ href: "/learn/revision/paper-one", label: "Timed paper one" }}
        />
      </div>
    </article>
  );
}
