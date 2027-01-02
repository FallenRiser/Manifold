import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DecisionPoint } from "@/components/DecisionPoint";
import { FreeMissLab } from "@/components/labs/FreeMissLab";

export const metadata = {
  title: "How big a miss is free? — Manifold",
  description:
    "Support vector regression on California's house prices with ten widths of the free zone. A wider tube makes the model smaller for a while at no cost. But setting it to the miss you can live with gives you fewer good predictions, not more.",
};

const BLUE = "var(--c-regression)";
const R = "/learn/support-vector-regression";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
type Row = { mae: number; rmse: number; "within 30": number; kept: number };
const F = facts.free as unknown as { rows: number; new: number; free: number[]; table: Row[]; "always the median": number };
const at = (e: number) => F.table[F.free.indexOf(e)], ok = (e: number) => share(at(e)["within 30"]);

export default function FreeMissPage() {
  return (
    <article>
      <LessonHeader
        chips={["Regression", "Case study"]}
        title={<>How big a miss is free?</>}
        intro={<>&ldquo;If you&rsquo;re within 30,000 dollars of the price, we&rsquo;re happy.&rdquo; So you set &epsilon; to 30,000. It sounds obvious, and it&rsquo;s wrong.</>}
      />

      <div className="lesson">
        <h2>The job</h2>
        <p>
          California&rsquo;s districts once more: income, age of the houses, rooms, people, and where they lie. You&rsquo;re to predict the median price. The model learns from {big(F.rows)} districts and is tested on {big(F.new)} others. (Districts at the upper limit of 500,000 dollars are left out. <Link href="/learn/california-housing-capstone" style={link}>The capstone</Link> explains why.)
        </p>
        <p>
          You know the three dials of an SVR from <Link href="/learn/support-vector-regression/hyperparameters-c-epsilon-gamma" style={link}>the page about them</Link>. Two of them are a matter of trying. The third, &epsilon;, looks as if you could simply <em>know</em> it, because it&rsquo;s measured in dollars.
        </p>

        <PredictPrompt
          accent={BLUE}
          prompt={<>You want as many districts as possible predicted to within 30,000 dollars. Which &epsilon; gives you the most?</>}
          options={["30,000, that’s what I want", "Close to 0", "Clearly more than 30,000, to be on the safe side"]}
          nudge="Locked in. In the lab, watch the last tile while you widen the tube."
        />
        <LabFrame
          accent={BLUE}
          tryThis={<>Go from left to right. Up to where can you widen the tube without the blue curve rising? How many districts does the model still have to keep there? And what does the last tile do at 30,000?</>}
          insight={<>Up to 20,000 dollars, the average miss doesn&rsquo;t get worse, and the model shrinks from {big(at(0).kept)} to {big(at(20).kept)} districts. But the share predicted to within 30,000 is highest at the very left, {ok(0)}. With &epsilon; = 30,000 it&rsquo;s {ok(30)}.</>}
        >
          <FreeMissLab />
        </LabFrame>

        <h2>Why the obvious choice is wrong</h2>
        <p>
          With &epsilon; = 30,000 you tell the model: 29,000 off is as good as perfect. So it stops caring there. It pushes the points just inside the edge of the tube, and no further.
        </p>
        <p>
          That&rsquo;s fine for the districts it learned from. But a new district adds its own surprise, up or down. If the model was already 29,000 off, half of these surprises push it over the edge. If it had been 5,000 off, there would have been room.
        </p>
        <Callout color={BLUE} title={<>Aim at the middle to hit the target</>}>
          An archer who&rsquo;s happy with hitting the disc anywhere will often miss it. &epsilon; isn&rsquo;t the size of the disc. It&rsquo;s where the archer stops trying.
        </Callout>

        <h2>Then what is it for?</h2>
        <p>It&rsquo;s for the size of the model, and for ignoring noise. Here are the numbers:</p>
        <Facts
          head={["Free up to", "Average miss", "Within 30,000", "Districts kept"]}
          nums={[1, 2, 3]}
          rows={[0, 10, 20, 30, 40, 60, 80, 120].map((e) => [e === 0 ? "nothing" : `${e},000 dollars`, `${at(e).mae.toFixed(1)}k`, ok(e), `${big(at(e).kept)} (${share(at(e).kept / F.rows)})`])}
        />
        <p>
          The average miss lies near 37,000 dollars. Up to about half of that, widening the tube costs nothing: at 20,000, 40 of 100 districts are forgotten, and nobody notices. At 40,000 the model has only a third of its size, and it misses by {(at(40).mae - at(0).mae).toFixed(1)}k more. Beyond that it goes downhill fast. (Always saying the middle price would miss by {F["always the median"].toFixed(0)}k.)
        </p>
        <p>
          So a good first guess is <strong>about half of the typical miss</strong> of a quick model. Then look to both sides with <Link href="/learn/model-selection/cross-validation" style={link}>cross-validation</Link>.
        </p>

        <DecisionPoint
          question={<>The model has to run on a small device, and every kept district costs time. The average miss may rise by 5% at most. Which &epsilon; do you take?</>}
          options={[
            { label: "40,000 dollars", verdict: "best", response: <>Yes. The miss rises from 37.2k to 38.5k, less than 4%, and the model needs only 869 districts instead of 2,500.</> },
            { label: "20,000 dollars", verdict: "close", response: <>Safe, and even free. But you keep 1,490 districts, and you were allowed to go further.</> },
            { label: "80,000 dollars, it’s even smaller", verdict: "miss", response: <>333 districts would be lovely. But the miss rises to 45.8k, by 23%.</> },
          ]}
        />

        <h2>What carries over</h2>
        <ul>
          <li>A setting with a unit isn&rsquo;t automatically the number your customer names. Ask what the model <em>does</em> with it.</li>
          <li>Score what you want. If &ldquo;within 30,000&rdquo; is what counts, then choose &epsilon; by that share, and don&rsquo;t guess it from the wording.</li>
          <li>How SVR compares with its relatives on accuracy is measured elsewhere: <Link href="/learn/kernel-ridge-regression/case-a-dense-vs-sparse" style={link}>dense vs sparse</Link>.</li>
        </ul>

        <Quiz
          accent={BLUE}
          questions={[
            { q: "Why does a wider tube make the model smaller?", options: ["Districts inside the tube have no say, so they needn’t be kept", "It uses fewer columns", "It trains for a shorter time"], answer: 0, explain: "Only points on the edge or outside are support vectors. The wider the tube, the more points lie inside." },
            { q: "Your customers accept waiting times that are off by up to 5 minutes. What’s the best way to choose ε?", options: ["ε = 5 minutes", "Try several values and take the one with the most predictions within 5 minutes on held-out rows", "ε = 10 minutes to be safe"], answer: 1, explain: "The limit belongs into the score, not into the setting. In our example, the best ε for “within 30” was far below 30." },
            { q: "A quick model misses by about 12 minutes on average. Which ε do you try first?", options: ["About 6", "About 12", "About 24"], answer: 0, explain: "About half of the typical miss was free in our example. It’s a starting point and not a law. Then let cross-validation look on both sides." },
          ]}
        />
        <Backlinks label="Goes with" items={[{ label: "The guess each error wants", href: "/learn/evaluation/the-guess-each-error-wants" }, { label: "ν-SVR: controlling the support vectors", href: "/learn/support-vector-regression/nu-svr" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/support-vector-regression/when-to-use-svr", label: "When to use SVR" }} next={{ href: "/learn/support-vector-regression/case-a-forecasting", label: "Case A: forecasting a chaotic series" }} />
    </article>
  );
}
