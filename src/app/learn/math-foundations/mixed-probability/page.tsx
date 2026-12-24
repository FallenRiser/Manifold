import Link from "next/link";
import { LessonHeader, PrevNext } from "@/components/lesson";
import { Practice } from "@/components/Practice";
import { MIXED_PROBABILITY } from "@/content/math/mixedProbability";

export const metadata = {
  title: "Mixed set: probability and statistics — Manifold",
  description:
    "Twenty-five problems from every page on probability and basic statistics, in no order and without labels. Knowing which idea a question wants is half of solving it, and this is where you practise that half.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const mf = "/learn/math-foundations/", si = "/learn/statistical-inference/";

const CLUES: [string, string, string, string][] = [
  ["“given that”, “it turned out that”", "Divide by the probability of what you know.", mf + "events-and-conditioning", "Events and conditional probability"],
  ["You know how likely the sign is, and want the cause", "Bayes. Odds are quickest.", mf + "bayes", "Bayes’ rule"],
  ["“at least one”, “the largest”, “the smallest”", "Take the opposite, or the CDF.", si + "the-cdf", "The CDF"],
  ["“how many of them”, “the expected number of”", "A sum of yes-or-no variables. Means always add.", mf + "expectation-and-variance", "Expectation"],
  ["“until”, “ever reaches”", "Condition on the first or the last step.", mf + "expectation-and-variance", "First-step thinking"],
  ["“3 per hour”, “on average every 10 minutes”", "Poisson for counts, exponential for waiting times.", mf + "poisson", "Poisson"],
  ["A random number of random amounts", "Condition on the number.", mf + "conditional-expectation", "Conditional expectation and variance"],
  ["The total or the average of many", "Normal, with a standard deviation that uses √n.", mf + "lln-and-clt", "The CLT"],
  ["A small sample, and σ estimated from it", "Student’s t with n − 1.", si + "t-tests", "t-tests"],
  ["Counts in categories against what you’d expect", "Chi-squared.", si + "chi-squared-tests", "Chi-squared tests"],
];

export default function MixedProbabilityPage() {
  return (
    <article>
      <LessonHeader
        chips={[{ label: "Probability", color: LIME }, { label: "Practice", color: LIME }]}
        time="about 90 minutes, or three sittings of eight"
        title={<>Mixed set: probability and statistics</>}
        intro={<>On every other page you knew what the problems were about, because you&rsquo;d just read it. Here you don&rsquo;t. Which idea does a question want? That&rsquo;s the first thing to find
          out, and it&rsquo;s a skill of its own.</>}
      />

      <div className="lesson">
        <h2>How to use this</h2>
        <ul>
          <li>Read the question and say which idea it needs <em>before</em> you calculate. Even a wrong guess helps.</li>
          <li>Give yourself about three minutes for each. Then skip it and come back.</li>
          <li>The solution tells you which page taught it. If you guessed a different page, read that solution twice.</li>
        </ul>

        <Practice accent={LIME} problems={MIXED_PROBABILITY} title="25 problems, no labels" mixed />

        <h2>If you couldn&rsquo;t tell what a question wanted</h2>
        <p>These words often give it away:</p>
        <div style={{ overflowX: "auto", overflowY: "hidden", margin: "1.2rem 0" }}>
          <table style={{ borderCollapse: "collapse", fontSize: 14.5, minWidth: 520 }}>
            <thead>
              <tr>{["the question says", "try this", "taught on"].map((h) => <th key={h} style={{ textAlign: "left", padding: "7px 14px 7px 0", borderBottom: "1.5px solid var(--border-strong)" }}>{h}</th>)}</tr>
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
          prev={{ href: "/learn/math-foundations/lln-and-clt", label: <>← The law of large numbers &amp; the CLT</> }}
          next={{ href: "/learn/math-foundations/markov-chebyshev", label: <>Next up · Markov &amp; Chebyshev →</> }}
        />
      </div>
    </article>
  );
}

const cell: React.CSSProperties = { padding: "8px 14px 8px 0", borderBottom: "1px solid var(--border)", verticalAlign: "top" };
