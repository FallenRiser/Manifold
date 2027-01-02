import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { SplitLuckLab } from "@/components/labs/SplitLuckLab";

export const metadata = {
  title: "How lucky was that split? — Manifold",
  description:
    "The same 400 rows and the same model score anything from 78% to 88%, depending on which rows land in the test set. What five folds repair, what they can't, and how to write down a score so that nobody is fooled.",
};

const TEAL = "var(--c-metrics)";
const R = "/learn/evaluation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const L = facts.luck as unknown as { one: number[]; five: number[]; true: number; "always no": number; "off by": Record<string, number>; tables: number };
const lo = (v: number[]) => share(Math.min(...v), 1), hi = (v: number[]) => share(Math.max(...v), 1), off = L["off by"], pts = (v: number) => (v * 100).toFixed(1);

export default function SplitLuckPage() {
  return (
    <article>
      <LessonHeader
        chips={["Evaluation & metrics", "Practitioner"]}
        title={<>How lucky was that split?</>}
        intro={<>You split your table, train, test, and get 85%. A colleague takes the same table and the same model and gets 80%. Who made the mistake?</>}
      />

      <div className="lesson">
        <h2>Nobody did</h2>
        <p>
          The table has 400 rows. Each of you kept 80 of them aside for the test. But not the same 80. If a few strange customers land in your test set, the score drops. If they land in the training rows, it rises. So let&rsquo;s do it again and again.
        </p>

        <PredictPrompt
          accent={TEAL}
          prompt={<>Same 400 rows, same model, 200 different splits. How far apart are the best and the worst score?</>}
          options={["About 1 point", "About 4 points", "About 10 points"]}
          nudge="Locked in. Press “20 more” a few times in the lab."
        />
        <LabFrame
          accent={TEAL}
          tryThis={<>Press &ldquo;Split again&rdquo; ten times, slowly, and read the first two tiles each time. Then add twenty at once until the piles are high. Guess where the truth is, and only then uncover it.</>}
          insight={<>A single split says anything from {lo(L.one)} to {hi(L.one)}. The average of five folds stays between {lo(L.five)} and {hi(L.five)}. The truth, measured on 100,000 new rows, is {share(L.true, 1)}. And always answering &ldquo;no&rdquo; gets {share(L["always no"], 1)}. So the model you might have praised for its 87.5% is hardly better than no model.</>}
        >
          <SplitLuckLab />
        </LabFrame>

        <h2>What five folds do</h2>
        <p>
          Cut the table into five parts. Train on four, test on the fifth, and go round until each part has been the test once. Then take the average of the five scores. Now all 400 rows have been tested, not 80, so a few strange ones can&rsquo;t tip it. The recipe, the pictures and the choice of the number of folds are on <Link href="/learn/model-selection/cross-validation" style={link}>Cross-validation</Link>.
        </p>

        <h2>What they can&rsquo;t repair</h2>
        <p>
          In the lab, even the lower pile sits a little to the right of the truth. Shuffle as often as you like, it stays there. The reason isn&rsquo;t the splitting. These 400 rows happen to be a bit easier than the rest of the world.
        </p>
        <p>How much does that matter? I drew {L.tables} new tables of 400 rows each and compared every estimate with the truth. Typically they were off by:</p>
        <Facts
          head={["How the score was measured", "Typically off by"]}
          nums={[1]}
          rows={[
            ["one split", `${pts(off["one split"])} points`],
            ["five folds", `${pts(off["five folds"])} points`],
            ["five folds, repeated five times", `${pts(off["five folds, five times"])} points`],
          ]}
        />
        <p>
          Going from one split to five folds helps a lot. Repeating them four more times brings almost nothing. What&rsquo;s left is the luck of the table itself, and only <strong>more rows</strong> help against that.
        </p>

        <h2>And never score the rows you trained on</h2>
        <p>
          That isn&rsquo;t luck, it&rsquo;s cheating. The more freedom a model has, the better it gets on rows it has seen, whatever it learned. The curve that shows it is on <Link href="/learn/linear-regression/cross-validation-bias-variance" style={link}>Cross-validation &amp; bias&ndash;variance</Link>.
        </p>
        <Callout color={TEAL} title={<>Cheating by accident</>}>
          Anything that <em>learns</em> from the data belongs inside the fold: the averages for scaling, the filling of gaps, the choice of columns. If you compute the average of a column over all 400 rows first, the training rows already know something about the test rows. Put every step into a <Link href="/learn/data-workflow/pipelines-and-the-fold" style={link}>pipeline</Link>, and the mistake can&rsquo;t happen.
        </Callout>

        <h2>How to write it down</h2>
        <p>Not &ldquo;85%&rdquo;. Write three things:</p>
        <ol>
          <li><strong>The score and how you got it:</strong> 81.5%, five folds, 400 rows.</li>
          <li><strong>How sure you are:</strong> typically off by 2 points. For 400 rows and a score near 80%, the <Link href="/learn/statistical-inference/accuracy-intervals" style={link}>interval for an accuracy</Link> tells you so without a single experiment.</li>
          <li><strong>The rival:</strong> always &ldquo;no&rdquo; gets 80.4%.</li>
        </ol>
        <p>With that, nobody has to ask who made the mistake.</p>

        <Quiz
          accent={TEAL}
          questions={[
            { q: "Two people test the same model on the same 200 rows, each with their own random split. They get 74% and 82%. What’s the best explanation?", options: ["One of them has a bug", "With 40 test rows, such a gap is normal", "The model changed"], answer: 1, explain: "One row more or less is already 2.5 points when only 40 are tested. A gap of three or four rows is ordinary luck." },
            { q: "You repeat five folds a hundred times and take the average. How close is it to the truth now?", options: ["As close as you like, if you repeat often enough", "Hardly closer than one round of five folds", "Further away"], answer: 1, explain: "Repeating removes the luck of the shuffling. The luck of these particular rows stays, and it’s the larger part. More rows help, more shuffles don’t." },
            { q: "You scale all columns with the average of the whole table, and then cross-validate. What’s wrong?", options: ["Nothing, scaling is harmless", "The training folds have already seen something of the test fold", "Scaling must come last"], answer: 1, explain: "The average contains the test rows. The effect is often small for scaling, and large for choosing columns or filling gaps with the target. So keep all of it inside the fold." },
          ]}
        />
        <Backlinks label="Goes on in" items={[{ label: "Cross-validation: the recipe", href: "/learn/model-selection/cross-validation" }, { label: "Comparing across folds", href: "/learn/statistical-inference/comparing-across-folds" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/evaluation/by-hand", label: "Metrics by hand" }} next={{ href: "/learn/evaluation/the-evaluation-checklist", label: "The evaluation checklist" }} />
    </article>
  );
}
