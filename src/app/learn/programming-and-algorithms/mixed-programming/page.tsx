import Link from "next/link";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { Practice } from "@/components/Practice";
import { MIXED_PROGRAMMING } from "@/content/algorithms/mixedProgramming";

export const metadata = {
  title: "Mixed set: programming and algorithms — Manifold",
  description:
    "Twenty-five problems from every page on Python, data structures, sorting and graphs, in no order and without labels. Read the code, spot the structure, and choose the method yourself.",
};

const IRIS = "var(--c-code)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const pa = "/learn/programming-and-algorithms";

const CLUES: [string, string, string, string][] = [
  ["Two names, and a list that changes", "Draw the names, and arrows to what they point to.", pa, "Names and what they point to"],
  ["A function inside a function, or a lambda", "Ask where it was written. That’s where it looks up its names.", pa + "/scope-and-closures", "Scope and closures"],
  ["A function that calls itself", "Write down the small values first, and build upwards.", pa + "/reading-recursion", "Reading recursion"],
  ["“how often does the line run”, “how does it grow”", "Count the inner line for each round, then add up.", pa + "/growth-rates-and-recurrences", "Growth rates and recurrences"],
  ["“in which order do they come out”", "Last in, first out is a stack. First in, first out is a queue.", pa + "/stacks", "Stacks"],
  ["The smallest one, again and again", "A heap.", pa + "/heaps", "Heaps"],
  ["Something is sorted, or could be", "Halve it. Binary search takes about log₂ n looks.", pa + "/linear-and-binary-search", "Linear and binary search"],
  ["“the fewest moves”", "Breadth-first search. If the moves have different costs, Dijkstra.", pa + "/breadth-first-search", "Breadth-first search"],
  ["“has to come before”", "A topological order. Then go through it from left to right.", pa + "/topological-order", "Topological order"],
  ["“how many shapes”, “how many orders”", "Fix the root or the first step. Then count the parts and multiply.", pa + "/binary-trees", "Binary trees: shape and counting"],
];

export default function MixedProgrammingPage() {
  return (
    <article>
      <LessonHeader
        chips={["Programming & algorithms", "Practice"]}
        title={<>Mixed set: programming and algorithms</>}
        intro={<>A page on heaps asks about heaps. A real problem doesn&rsquo;t tell you what it&rsquo;s about. Here are 25 problems in no order, and finding out what each one wants is part of the
          exercise.</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Take pen and paper, and no computer. For code, write down each name and its value, and change them line by line.</li>
          <li>Say which idea a question needs <em>before</em> you start. Even a wrong guess helps.</li>
          <li>Give yourself about three minutes for each. Then skip it and come back.</li>
          <li>The solution tells you which page taught it. If you guessed a different page, read that solution twice.</li>
        </ul>

        <Practice accent={IRIS} problems={MIXED_PROGRAMMING} title="25 problems, no labels" mixed />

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
          prev={{ href: "/learn/programming-and-algorithms/all-pairs-shortest-paths", label: "All pairs at once" }}
          next={{ href: "/learn/databases", label: "Databases", lead: "Next track:" }}
        />
      </div>
    </article>
  );
}
