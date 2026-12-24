import Link from "next/link";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { Practice } from "@/components/Practice";
import { WHERE_SUBJECTS_MEET } from "@/content/search/whereSubjectsMeet";

export const metadata = {
  title: "Mixed set: where subjects meet — Manifold",
  description:
    "Twenty-five problems that each need two subjects at once: probability in a hash table, matrices that count walks, a dependency that's a perfect split. No order, no labels.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };

const BRIDGES: [string, string][] = [
  ["“on average” in an algorithm", "Give each pair or each step a counter that’s 0 or 1, and add up the means."],
  ["A graph and a matrix", "Powers of the matrix count walks. A table of edges joined with itself does the same."],
  ["“most likely value”, “smallest loss”", "Take a logarithm if there’s a product, and set the derivative to 0."],
  ["Something repeats for a very long time", "What doesn’t change in one step? That’s an eigenvector for the eigenvalue 1."],
  ["An arrow in logic, inside probability", "Think of sets. One lies inside the other."],
  ["Least squares", "It’s a projection. The residuals are perpendicular to the columns."],
  ["A dependency in a table", "Equal on the left, equal on the right. For a tree, that’s a pure split."],
  ["A share that comes from a test", "It has a standard error, whether it’s an accuracy, a recall or an estimate from samples."],
  ["Two comparisons that disagree", "Look for a third thing behind both."],
];

export default function WhereSubjectsMeetPage() {
  return (
    <article>
      <LessonHeader
        chips={["All subjects", "Practice"]}
        title={<>Mixed set: where subjects meet</>}
        intro={<>How many keys collide in a hash table? That&rsquo;s a question about programming, and the answer comes from probability. Each of these 25 problems lives in one subject and gets solved in another.</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Do this set last. It takes something from nearly every track on the site.</li>
          <li>Before you calculate, say <em>two</em> things: what the question is about, and which tool answers it. They&rsquo;re from different subjects.</li>
          <li>Each solution names two pages. If one of them was the reason you got stuck, that&rsquo;s the page to go back to.</li>
        </ul>

        <Practice accent={ORCHID} problems={WHERE_SUBJECTS_MEET} title="25 problems, two subjects each" mixed />

        <h2>Bridges worth remembering</h2>
        <p>The same few ideas connect the subjects again and again:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 440 }}>
            <thead>
              <tr>{["what you see", "try this"].map((h) => <th key={h} style={{ textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" }}>{h}</th>)}</tr>
            </thead>
            <tbody>{BRIDGES.map(([says, move]) => <tr key={says}><td style={cell}>{says}</td><td style={cell}>{move}</td></tr>)}</tbody>
          </table>
        </div>
        <p>
          What you got wrong waits for you under <Link href="/practice" style={link}>Come back</Link>. Try those again in a few days, when you&rsquo;ve forgotten the solutions.
        </p>

        <PrevNext
          prev={{ href: "/learn/search-and-reasoning/mixed-search-and-logic", label: "Mixed set: search, logic & uncertainty" }}
          next={{ href: "/learn/revision", label: "Revision", lead: "Next track:" }}
        />
      </div>
    </article>
  );
}
