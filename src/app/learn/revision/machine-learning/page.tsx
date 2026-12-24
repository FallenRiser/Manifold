import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { OnePage } from "@/components/OnePage";
import { LEARNING_SHEET } from "@/content/revision/sheetComputing";

export const metadata = {
  title: "Machine learning, on one page — Manifold",
  description: "Every model by hand on one page: least squares, ridge, logistic regression, neighbours, naive Bayes, Fisher, support vectors, trees, networks, clustering, components and metrics. Cover the answers, or print it.",
};

const LIME = "var(--c-fundamentals)";

export default function LearningSheetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>Machine learning, on one page</>}
        intro={<>Every model on the route as arithmetic: what it minimises, how you do one step by hand, how many numbers it learns, and how you judge it.</>}
      />

      <div className="lesson">
        <div className="not-on-paper">
          <p>
            Read it once. Then cover the answers, go down the left side, and say each one aloud before you look. If one doesn&rsquo;t come, follow the small link under it.
          </p>
          <Callout color={LIME} title={<>The ideas are fine, the slips aren&rsquo;t</>}>
            <p style={{ margin: 0 }}>Subtract the mean. Weight by size. Take the root at the end. Count the bias. Write each step down, even when it feels too easy to be worth a line.</p>
          </Callout>
        </div>

        <OnePage blocks={LEARNING_SHEET} accent={LIME} />

        <PrevNext
          prev={{ href: "/learn/revision/databases", label: "Databases" }}
          next={{ href: "/learn/revision/search-and-logic", label: "Search, logic and uncertainty" }}
        />
      </div>
    </article>
  );
}
