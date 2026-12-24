import Link from "next/link";
import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { PaperRules } from "@/components/PaperRules";
import { TimedPaper } from "@/components/TimedPaper";
import { PAPER_TWO } from "@/content/revision/paperTwo";

export const metadata = {
  title: "Timed paper two — Manifold",
  description:
    "The second full paper: 65 other questions, the same three hours. Sit it after you've repaired what the first one showed, and see whether it worked.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function PaperTwoPage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "Against the clock"]}
        title={<>Timed paper two</>}
        intro={<>The first paper showed you where you lose marks, and you&rsquo;ve spent a few days on that. Now find out whether it helped. Same rules, same three hours, 65 other questions.</>}
      />

      <div className="lesson">
        <h2>What&rsquo;s in it</h2>
        <p>The same shape as <Link href="/learn/revision/paper-one" style={link}>the first paper</Link>, with other topics from every subject. Together, the two touch most pages of the <Link href="/learn/revision" style={link}>study route</Link>.</p>
        <PaperRules questions={PAPER_TWO} />

        <h2>Before you start</h2>
        <ul>
          <li>Are all the lost marks of the first paper sorted, and the pages behind them reread? If not, do that first.</li>
          <li>Sit it at the hour of the day at which it will count. Your head works differently at half past nine and at half past two.</li>
          <li>Pick one thing to do better than last time, and only one: a faster first pass, no question over five minutes, or no blanks where a guess is free.</li>
        </ul>
        <Callout color={LIME} title="How to compare the two results">
          <p style={{ margin: 0 }}>
            A few marks up or down is luck. Look at the reasons instead. If &ldquo;didn&rsquo;t know it&rdquo; got smaller, the repair worked. If &ldquo;knew it, but slipped&rdquo; is now the largest, stop learning new things and practise writing every step down.
          </p>
        </Callout>

        <TimedPaper id="two" title="Timed paper two" questions={PAPER_TWO} accent={LIME} />

        <h2>Afterwards</h2>
        <p>
          Repair once more, but only what&rsquo;s quick. After that, there&rsquo;s nothing big left to learn. Spend the last days on the problems that still wait under <Link href="/practice" style={link}>Practice</Link>, and on the seven pages that follow.
        </p>

        <PrevNext
          prev={{ href: "/learn/revision/paper-one", label: "Timed paper one" }}
          next={{ href: "/learn/revision/probability-and-statistics", label: "Probability and statistics" }}
        />
      </div>
    </article>
  );
}
