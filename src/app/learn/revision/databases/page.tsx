import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { OnePage } from "@/components/OnePage";
import { DATABASE_SHEET } from "@/content/revision/sheetComputing";

export const metadata = {
  title: "Databases, on one page — Manifold",
  description: "Keys, algebra, SQL and NULL, normal forms, files, indexes, B+ trees, scaling and cubes, on one page. Cover the answers and test yourself, or print it.",
};

const LIME = "var(--c-fundamentals)";

export default function DatabaseSheetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>Databases, on one page</>}
        intro={<>From the first diagram to the warehouse: keys, queries, normal forms, blocks and cubes. What each question is really asking, and the one place where it bites.</>}
      />

      <div className="lesson">
        <div className="not-on-paper">
          <p>
            Read it once. Then cover the answers, go down the left side, and say each one aloud before you look. If one doesn&rsquo;t come, follow the small link under it.
          </p>
          <Callout color={LIME} title={<>Ask about the missing row</>}>
            <p style={{ margin: 0 }}>Before you choose an answer, ask what the query does with a NULL, and with somebody who has no rows at all. That&rsquo;s where two queries that look alike begin to differ.</p>
          </Callout>
        </div>

        <OnePage blocks={DATABASE_SHEET} accent={LIME} />

        <PrevNext
          prev={{ href: "/learn/revision/programming-and-algorithms", label: "Programming and algorithms" }}
          next={{ href: "/learn/revision/machine-learning", label: "Machine learning" }}
        />
      </div>
    </article>
  );
}
