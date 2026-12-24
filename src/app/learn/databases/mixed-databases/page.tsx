import Link from "next/link";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { Practice } from "@/components/Practice";
import { MIXED_DATABASES } from "@/content/databases/mixedDatabases";

export const metadata = {
  title: "Mixed set: databases — Manifold",
  description:
    "Twenty-five problems on design, algebra, SQL, normal forms, storage, indexes and warehouses, in no order and without labels. Finding out which idea a question needs is the exercise.",
};

const SKY = "var(--c-metrics)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const db = "/learn/databases/";

const CLUES: [string, string, string, string][] = [
  ["NULL anywhere in the data", "Ask for each comparison whether it’s true, false or unknown. Only true passes.", db + "sql-one-table", "SQL: one table"],
  ["LEFT JOIN with COUNT", "Which rows were filled with NULL, and does this count look at them?", db + "joins-and-groups", "Joins and groups"],
  ["“every”, “all of”, ÷, or two NOT EXISTS", "Look for what’s missing.", db + "sets-and-division", "Sets and division"],
  ["A list of rules with arrows", "Which columns are on no right side? Start the closure there.", db + "finding-keys", "Finding every key"],
  ["“the highest normal form”", "First all keys, then the prime columns, then each left side.", db + "normal-forms", "Normal forms"],
  ["A table cut into parts", "Two tests: is the common part a key of one side, and does each rule fit into one part?", db + "splitting-tables", "Splitting tables safely"],
  ["Bytes and blocks", "How many fit into one block, rounded down. Then how many blocks, rounded up.", db + "file-organisation", "How files are stored"],
  ["“at most” and “at least” in a tree", "Fill every node, then half empty every node.", db + "b-plus-trees", "B+ trees"],
  ["Totals of totals", "Which measures can be put together from parts?", db + "warehouse-schemas", "Schemas and measures"],
  ["How many tables, how many columns in a key", "One table for each many-to-many and each multivalued attribute.", db + "from-diagram-to-tables", "From diagram to tables"],
];

export default function MixedDatabasesPage() {
  return (
    <article>
      <LessonHeader
        chips={["Databases", "Practice"]}
        title={<>Mixed set: databases</>}
        intro={<>One question is about keys, the next about a query, and the one after that about blocks on a disk. Nobody tells you which. That&rsquo;s how questions come at work, too.</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Read the question and say which idea it needs <em>before</em> you write anything.</li>
          <li>For a query, write down the rows that are left after each step: join, <code>WHERE</code>, groups, <code>HAVING</code>. Nearly all mistakes happen when two steps are done at once.</li>
          <li>The solution tells you which page taught it. If you guessed a different page, read that solution twice.</li>
        </ul>

        <Practice accent={SKY} problems={MIXED_DATABASES} title="25 problems, no labels" mixed />

        <h2>If you couldn&rsquo;t tell what a question wanted</h2>
        <p>These signs often give it away:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 520 }}>
            <thead>
              <tr>{["what you see", "try this", "taught on"].map((h) => <th key={h} style={{ textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" }}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {CLUES.map(([says, move, href, label]) => (
                <tr key={says}>
                  <td style={cell}>{says}</td><td style={cell}>{move}</td><td style={cell}><Link href={href} style={link}>{label}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          What you got wrong waits for you under <Link href="/practice" style={link}>Come back</Link>. Try those again in a few days, when you&rsquo;ve forgotten the solutions.
        </p>

        <PrevNext
          prev={{ href: "/learn/databases/cubes", label: "Cubes and concept hierarchies" }}
          next={{ href: "/learn/search-and-reasoning", label: "Search and reasoning", lead: "Next track:" }}
        />
      </div>
    </article>
  );
}
