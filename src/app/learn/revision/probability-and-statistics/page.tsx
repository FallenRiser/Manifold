import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { OnePage } from "@/components/OnePage";
import { PROBABILITY_SHEET } from "@/content/revision/sheetMaths";

export const metadata = {
  title: "Probability and statistics, on one page — Manifold",
  description: "All of probability and statistics on one page: counting, Bayes, means and variances, the distributions, intervals and which test to use. Cover the answers and test yourself, or print it.",
};

const LIME = "var(--c-fundamentals)";

export default function ProbabilitySheetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>Probability and statistics, on one page</>}
        intro={<>&ldquo;At least one&rdquo;, &ldquo;on average&rdquo;, &ldquo;until it happens&rdquo;: each of these phrases points at one move. Here they all are, from counting to testing.</>}
      />

      <div className="lesson">
        <div className="not-on-paper">
          <p>
            Read it once. Then cover the answers, go down the left side, and say each one aloud before you look. If one doesn&rsquo;t come, follow the small link under it.
          </p>
          <Callout color={LIME} title={<>First, name the question</>}>
            <p style={{ margin: 0 }}>Is it a count, a chance, a mean or a decision? Many marks are lost to a neighbouring question: A given B instead of B given A, or the variance where the standard deviation was asked for.</p>
          </Callout>
        </div>

        <OnePage blocks={PROBABILITY_SHEET} accent={LIME} />

        <PrevNext
          prev={{ href: "/learn/revision/paper-two", label: "Timed paper two" }}
          next={{ href: "/learn/revision/linear-algebra", label: "Linear algebra" }}
        />
      </div>
    </article>
  );
}
