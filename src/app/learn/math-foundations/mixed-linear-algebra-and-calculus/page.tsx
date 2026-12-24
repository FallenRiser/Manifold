import Link from "next/link";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { Practice } from "@/components/Practice";
import { MIXED_LINEAR } from "@/content/math/mixedLinear";

export const metadata = {
  title: "Mixed set: linear algebra and calculus — Manifold",
  description:
    "Twenty-five problems on matrices, limits, derivatives and extremes, in no order and without labels. Some need two ideas at once, and finding out which is the exercise.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
const mf = "/learn/math-foundations/";

const CLUES: [string, string, string, string][] = [
  ["Trace and determinant, or powers of a matrix", "Eigenvalues. The trace is their sum, the determinant their product.", mf + "eigenvectors", "Eigenvalues and eigenvectors"],
  ["“for every b”, “exactly one solution”", "Rank against rows and columns.", mf + "rank-and-systems", "When Ax = b has a solution"],
  ["“the dimension of the space of all …”", "Count the free entries, and take away the conditions.", mf + "basis-and-dimension", "Basis and dimension"],
  ["“closest to”, “the distance from a plane”", "A projection. The error is perpendicular.", mf + "projections", "Projections"],
  ["x² and xy together, “positive everywhere”", "Write the symmetric matrix, and look at the signs of its eigenvalues.", mf + "spd-matrices", "Quadratic forms"],
  ["An equation for the matrix, such as A² = 2A − I", "Every eigenvalue solves it too.", mf + "diagonalisation", "Diagonalising a matrix"],
  ["0/0, or ∞ − ∞", "Factor, multiply by the sum, or use the first terms of a series.", mf + "limits", "Limits"],
  ["A high derivative at 0", "Read it from the series.", mf + "taylor-series", "Series and Taylor expansion"],
  ["“how many real solutions”", "Find the hills and valleys, and compare their heights with 0.", mf + "maxima-and-minima", "Maxima and minima"],
  ["“smallest and largest on …”", "Ends, corners, and zeros of the derivative. Compare them all.", mf + "optimising-on-an-interval", "Optimising over an interval"],
];

export default function MixedLinearPage() {
  return (
    <article>
      <LessonHeader
        chips={["Linear algebra & calculus", "Practice"]}
        title={<>Mixed set: linear algebra and calculus</>}
        intro={<>Is it a question about rank, about eigenvalues, or about a derivative? Nobody tells you here. Some of these 25 problems even need a matrix and a derivative together.</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Read the question and say which idea it needs <em>before</em> you calculate. Even a wrong guess helps.</li>
          <li>Give yourself about three minutes for each. If you&rsquo;re in the middle of a long calculation, stop and look for a shorter way. Most of these have one.</li>
          <li>The solution tells you which page taught it. If you guessed a different page, read that solution twice.</li>
        </ul>

        <Practice accent={LIME} problems={MIXED_LINEAR} title="25 problems, no labels" mixed />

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
          prev={{ href: "/learn/math-foundations/subgradients", label: "Subgradients & non-smooth objectives" }}
          next={{ href: "/learn/math-foundations/counting", label: "Counting: orders and choices" }}
        />
      </div>
    </article>
  );
}
