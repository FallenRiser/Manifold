import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { OnePage } from "@/components/OnePage";
import { PROGRAMMING_SHEET } from "@/content/revision/sheetComputing";

export const metadata = {
  title: "Programming and algorithms, on one page — Manifold",
  description: "Python's surprises, growth rates, stacks to hash tables, six sorts compared and the graph algorithms, on one page. Cover the answers and test yourself, or print it.",
};

const LIME = "var(--c-fundamentals)";

export default function ProgrammingSheetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>Programming and algorithms, on one page</>}
        intro={<>What does this code print, and how long does it take? The habits of Python that surprise people, every structure with its costs, and the graph algorithms side by side.</>}
      />

      <div className="lesson">
        <div className="not-on-paper">
          <p>
            Read it once. Then cover the answers, go down the left side, and say each one aloud before you look. If one doesn&rsquo;t come, follow the small link under it.
          </p>
          <Callout color={LIME} title={<>Draw boxes and arrows</>}>
            <p style={{ margin: 0 }}>A box for each list, an arrow for each name. Most wrong answers about code come from a list that two names share, or from one round too many in a loop. On paper, you see both.</p>
          </Callout>
        </div>

        <OnePage blocks={PROGRAMMING_SHEET} accent={LIME} />

        <PrevNext
          prev={{ href: "/learn/revision/calculus", label: "Calculus" }}
          next={{ href: "/learn/revision/databases", label: "Databases" }}
        />
      </div>
    </article>
  );
}
