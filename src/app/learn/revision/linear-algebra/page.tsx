import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { OnePage } from "@/components/OnePage";
import { ALGEBRA_SHEET } from "@/content/revision/sheetMaths";

export const metadata = {
  title: "Linear algebra, on one page — Manifold",
  description: "All of linear algebra on one page: subspaces, systems, determinants, rank, eigenvalues, projections, quadratic forms and singular values. Cover the answers and test yourself, or print it.",
};

const LIME = "var(--c-fundamentals)";

export default function AlgebraSheetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>Linear algebra, on one page</>}
        intro={<>A matrix lies in front of you. Before you eliminate anything, what can you simply read off? This page lists what to look for, and what follows.</>}
      />

      <div className="lesson">
        <div className="not-on-paper">
          <p>
            Read it once. Then cover the answers, go down the left side, and say each one aloud before you look. If one doesn&rsquo;t come, follow the small link under it.
          </p>
          <Callout color={LIME} title={<>Look before you multiply</>}>
            <p style={{ margin: 0 }}>Trace, determinant, row sums, symmetry: ten seconds of looking often replace ten minutes of elimination. And at the end, check your eigenvalues. Do they add up to the trace?</p>
          </Callout>
        </div>

        <OnePage blocks={ALGEBRA_SHEET} accent={LIME} />

        <PrevNext
          prev={{ href: "/learn/revision/probability-and-statistics", label: "Probability and statistics" }}
          next={{ href: "/learn/revision/calculus", label: "Calculus" }}
        />
      </div>
    </article>
  );
}
