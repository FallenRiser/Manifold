import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { OnePage } from "@/components/OnePage";
import { CALCULUS_SHEET } from "@/content/revision/sheetMaths";

export const metadata = {
  title: "Calculus, on one page — Manifold",
  description: "All of one-variable calculus on one page: standard limits, continuity, Taylor series, maxima and minima, integrals. Cover the answers and test yourself, or print it.",
};

const LIME = "var(--c-fundamentals)";

export default function CalculusSheetPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "On one page"]}
        title={<>Calculus, on one page</>}
        intro={<>Limits, slopes, series, peaks and areas. Everything about functions of one variable that you need to have ready, with the conditions that people forget.</>}
      />

      <div className="lesson">
        <div className="not-on-paper">
          <p>
            Read it once. Then cover the answers, go down the left side, and say each one aloud before you look. If one doesn&rsquo;t come, follow the small link under it.
          </p>
          <Callout color={LIME} title={<>Test it with a number</>}>
            <p style={{ margin: 0 }}>A limit, a derivative or an expansion can be checked by putting in 0.1. That takes twenty seconds, and it finds a wrong sign or a forgotten factor nearly every time.</p>
          </Callout>
        </div>

        <OnePage blocks={CALCULUS_SHEET} accent={LIME} />

        <PrevNext
          prev={{ href: "/learn/revision/linear-algebra", label: "Linear algebra" }}
          next={{ href: "/learn/revision/programming-and-algorithms", label: "Programming and algorithms" }}
        />
      </div>
    </article>
  );
}
