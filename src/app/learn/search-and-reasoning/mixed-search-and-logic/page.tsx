import Link from "next/link";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { Practice } from "@/components/Practice";
import { MIXED_SEARCH } from "@/content/search/mixedSearch";

export const metadata = {
  title: "Mixed set: search, logic and uncertainty — Manifold",
  description:
    "Twenty-five problems on searches, games, formulas, quantifiers and Bayesian networks, in no order and without labels. Finding out which idea a question needs is the exercise.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const sr = "/learn/search-and-reasoning/";

const CLUES: [string, string, string, string][] = [
  ["A graph with costs, and “the way it finds”", "What does this search look at: steps, cost so far, guess, or both?", sr + "greedy-and-a-star", "Greedy search and A*"],
  ["“the smallest number of steps”", "What’s a state, and what does one step do? Then go level by level, perhaps from both ends.", "/learn/search-and-reasoning", "States and uninformed search"],
  ["“never too high”", "Compare the guess with the true remaining cost.", sr + "heuristics", "Heuristics you can trust"],
  ["Two players", "Start at the ends. For a heap, find the lost positions one after another.", sr + "minimax", "Minimax"],
  ["“how many ends are looked at”", "Carry α and β along, and stop when they meet.", sr + "alpha-beta-pruning", "Alpha-beta pruning"],
  ["“only if”, “unless”, “necessary”", "Which single case does the sentence rule out?", sr + "propositional-logic", "Propositional logic"],
  ["“does it follow?”", "Look for a world in which all you know is true and the sentence is false.", sr + "models-and-entailment", "Models and entailment"],
  ["“every”, “some”, “nobody else”", "All goes with an arrow, some with an “and”. Then check who comes first.", sr + "quantifiers", "Quantifiers"],
  ["Arrows between variables, “given …”", "Name the pattern at each middle variable. Two arrows that meet are the special case.", sr + "independence-from-a-graph", "Reading independence from a graph"],
  ["A posterior from tables", "One weight for yes, one for no, and divide.", sr + "bayesian-networks", "Bayesian networks"],
  ["Draws that are thrown away or weighed", "How many draws count? That number goes into the error.", sr + "inference-by-sampling", "Inference by sampling"],
];

export default function MixedSearchPage() {
  return (
    <article>
      <LessonHeader
        chips={["Search & reasoning", "Practice"]}
        title={<>Mixed set: search, logic and uncertainty</>}
        intro={<>Find a way, beat an opponent, conclude something for certain, or settle for how likely it is. Which of the four does a question want? Here nobody tells you.</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Read the question and say which idea it needs <em>before</em> you calculate. Even a wrong guess helps.</li>
          <li>Draw. A tree, a list of worlds or a small graph costs ten seconds and saves most mistakes.</li>
          <li>The solution tells you which page taught it. If you guessed a different page, read that solution twice.</li>
        </ul>

        <Practice accent={ORCHID} problems={MIXED_SEARCH} title="25 problems, no labels" mixed />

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
          prev={{ href: "/learn/search-and-reasoning/inference-by-sampling", label: "Inference by sampling" }}
          next={{ href: "/learn/search-and-reasoning/where-subjects-meet", label: "Mixed set: where subjects meet" }}
        />
      </div>
    </article>
  );
}
