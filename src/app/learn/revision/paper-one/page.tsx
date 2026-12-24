import Link from "next/link";
import { Callout, LessonHeader, PrevNext } from "@/components/lesson";
import { PaperRules } from "@/components/PaperRules";
import { TimedPaper } from "@/components/TimedPaper";
import { PAPER_ONE } from "@/content/revision/paperOne";

export const metadata = {
  title: "Timed paper one — Manifold",
  description:
    "A full paper: 65 new questions, 100 marks, three hours and a clock you can't pause. Marked at once, with every lost mark sorted by its reason.",
};

const LIME = "var(--c-fundamentals)";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };

export default function PaperOnePage() {
  return (
    <article>
      <LessonHeader
        chips={["Revision", "Against the clock"]}
        title={<>Timed paper one</>}
        intro={<>You can solve a problem when you have ten minutes for it. Can you still do it in under three, with sixty-four others waiting? That&rsquo;s a skill of its own, and this is where you practise it.</>}
      />

      <div className="lesson">
        <h2>What&rsquo;s in it</h2>
        <p>65 new questions from everything on the <Link href="/learn/revision" style={link}>study route</Link>, for 100 marks. The first ten are aptitude: words, numbers and shapes, with no subject behind them. Then come 25 questions with one mark, and 30 with two.</p>
        <PaperRules questions={PAPER_ONE} />

        <h2>How to sit it</h2>
        <ul>
          <li><strong>Three hours at one desk.</strong> No notes and no phone. The only calculator is the one on the screen.</li>
          <li><strong>Three passes.</strong> First take everything that you can do in under two minutes. Flag the rest. On the second pass, do the longer ones. On the third, check.</li>
          <li><strong>Don&rsquo;t fight.</strong> A question with two marks is worth about three and a half minutes. After five, flag it and go on.</li>
          <li><strong>The last ten minutes:</strong> put an answer in every question that costs nothing. Where a wrong choice costs marks, only guess once you&rsquo;ve ruled out at least one option.</li>
        </ul>
        <Callout color={LIME} title="Is a blind guess worth it?">
          <p style={{ margin: 0 }}>
            With four choices, a blind guess at a one-mark question gives +1 a quarter of the time and −⅓ the rest: exactly 0 on average. Rule out one choice, and it&rsquo;s worth <strong>+0.11</strong>. Rule out two, and it&rsquo;s <strong>+0.33</strong>. So blind guessing is pointless, and half-knowing something isn&rsquo;t.
          </p>
        </Callout>

        <TimedPaper id="one" title="Timed paper one" questions={PAPER_ONE} accent={LIME} />

        <h2>Afterwards</h2>
        <p>
          Your marks appear at once. Then the important hour begins: go through every lost mark and say why it was lost. The page collects the reasons and tells you which pages to go back to. Don&rsquo;t start{" "}
          <Link href="/learn/revision/paper-two" style={link}>the second paper</Link> before you&rsquo;ve done those repairs, or you&rsquo;ll measure the same gaps twice.
        </p>

        <PrevNext
          prev={{ href: "/learn/revision", label: "Everything, in study order" }}
          next={{ href: "/learn/revision/paper-two", label: "Timed paper two" }}
        />
      </div>
    </article>
  );
}
