import Link from "next/link";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { Practice } from "@/components/Practice";
import { MIXED_LEARNING } from "@/content/learning/mixedLearning";

export const metadata = {
  title: "Mixed set: machine learning by hand — Manifold",
  description:
    "Twenty-five problems on regression, classifiers, trees, networks, validation, metrics, clustering and components, in no order and without labels. Some put two methods on the same data.",
};

const ORCHID = "var(--c-theory)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };

const CLUES: [string, string, string, string][] = [
  ["“twice as likely in one class”, a table of counts", "Work with odds, and multiply.", "/learn/naive-bayes/by-hand", "Naive Bayes by hand"],
  ["Shares of a rare class", "Write the four counts first. Everything else is a quotient of them.", "/learn/evaluation/by-hand", "Metrics by hand"],
  ["“the widest”, two points facing each other", "Geometry first: the width is a distance, and |w| is 2 divided by it.", "/learn/support-vector-machines/by-hand", "Support vector machines by hand"],
  ["How many models, how many rows", "One line for each loop: folds, settings, and the last training.", "/learn/model-selection/by-hand", "Cross-validation by hand"],
  ["“what changes if you scale a feature?”", "Does the method use distances, or only order?", "/learn/k-nearest-neighbors/by-hand", "k-nearest neighbours by hand"],
  ["A penalty with λ", "Put λ where it belongs: next to the sum of squares.", "/learn/regularized-regression/ridge-by-hand", "Ridge by hand"],
  ["A covariance matrix", "Trace and determinant give the variances along the components.", "/learn/pca/by-hand", "Principal components by hand"],
  ["“when it stops”, “the last join”", "Do the steps. They’re short, and guessing goes wrong.", "/learn/k-means/by-hand", "k-means by hand"],
  ["“which can classify all rows?”", "What shape can the border have?", "/learn/perceptron-to-mlp/by-hand", "Networks by hand"],
];

export default function MixedLearningPage() {
  return (
    <article>
      <LessonHeader
        chips={["Machine learning", "Practice"]}
        title={<>Mixed set: machine learning by hand</>}
        intro={<>Fourteen pages, spread over many tracks, have each taught one method with small numbers. Here they&rsquo;re all mixed up, and some questions put two of them on the same data. Who would win?</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Read the question and say which method and which quantity it&rsquo;s about, <em>before</em> you calculate.</li>
          <li>For a statement about a method, ask what the method listens to: all points or only some, distances or only order, each feature alone or together. That answers most of them.</li>
          <li>The solution tells you which page taught it. If you guessed a different page, read that solution twice.</li>
        </ul>

        <Practice accent={ORCHID} problems={MIXED_LEARNING} title="25 problems, no labels" mixed />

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
          prev={{ href: "/learn/model-selection/the-checklist", label: "The model-selection checklist" }}
          next={{ href: "/learn/learning-theory", label: "Learning theory", lead: "Next track:" }}
        />
      </div>
    </article>
  );
}
