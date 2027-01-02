import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { Facts } from "@/components/textDraw";
import { DecisionPoint } from "@/components/DecisionPoint";
import { BestGuessLab } from "@/components/labs/BestGuessLab";

export const metadata = {
  title: "The guess each error wants — Manifold",
  description:
    "Squared error wants the average, absolute error wants the median, a lopsided error wants a line that nine in ten stay below, and percentage error wants a number that's too low. How the way you count a miss decides what your model says.",
};

const TEAL = "var(--c-metrics)";
const R = "/learn/evaluation";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Err = "squared" | "absolute" | "nine in ten" | "percent";
const G = facts.guess as unknown as { best: Record<Err, number>; mean: number; median: number; really: number; models: Record<Err, Record<Err | "says" | "late", number>> };
const NAME: Record<Err, string> = { squared: "squared", absolute: "in minutes", "nine in ten": "late costs 9 times as much", percent: "in percent" };
const E: Err[] = ["squared", "absolute", "nine in ten", "percent"];

export default function BestGuessPage() {
  return (
    <article>
      <LessonHeader
        chips={["Evaluation & metrics", "Practitioner"]}
        title={<>The guess each error wants</>}
        intro={<>A customer asks how long the delivery takes, and you may say one number. 24 minutes, 27 or 45? Each of them is the best answer, to a different question.</>}
      />

      <div className="lesson">
        <h2>First, a reminder</h2>
        <p>There are two everyday ways to turn many misses into one number:</p>
        <ul>
          <li><strong>MAE:</strong> how far off are you on average? Misses of 2, 3 and 10 minutes give (2 + 3 + 10) / 3 = 5 minutes.</li>
          <li><strong>RMSE:</strong> square the misses first, take the average, then the root. (4 + 9 + 100) / 3 = 37.7, and its root is 6.1 minutes. The one big miss counts more.</li>
        </ul>
        <p>
          How the two behave when an outlier shows up is on <Link href="/learn/linear-regression/rmse-vs-mae" style={link}>RMSE vs MAE</Link>. This page asks something else. A model does whatever makes its error small. So what does each error make it <em>say</em>?
        </p>

        <PredictPrompt
          accent={TEAL}
          prompt={<>41 deliveries took between 8 and more than 80 minutes. Most were quick, a few took ages. You must give one number for all of them, and misses count in plain minutes. Which number is best?</>}
          options={["The average, 27 minutes", "The middle one, 24 minutes", "Something close to the slowest"]}
          nudge="Locked in. Choose “in minutes” in the lab and look for the lowest point."
        />
        <LabFrame
          accent={TEAL}
          tryThis={<>For each of the four ways to count, slide your guess to the lowest point of the curve. Write down the four numbers. Then look at the last tile: how many customers wait longer than you said?</>}
          insight={<>Four ways to count, four best answers: about {Math.round(G.best.squared)}, {Math.round(G.best.absolute)}, {Math.round(G.best["nine in ten"])} and {Math.round(G.best.percent)} minutes. The deliveries never changed. So &ldquo;the best prediction&rdquo; doesn&rsquo;t exist until somebody says how a miss is counted.</>}
        >
          <BestGuessLab />
        </LabFrame>

        <h2>Why each one wants what it wants</h2>
        <p>
          <strong>Squared error wants the average.</strong> The slope of the total error at your guess <M>{r`c`}</M> is <M>{r`2\sum (c - x_i)`}</M>. It&rsquo;s zero when the guesses too high and too low cancel out, and that&rsquo;s the definition of the average.
        </p>
        <p>
          <strong>Absolute error wants the median.</strong> Move your guess one minute to the right. Every delivery on the right gets one minute closer, every one on the left one minute further away. So it pays to move as long as more of them lie on the right. You stop when there are as many on each side.
        </p>
        <p>
          <strong>A lopsided error wants a line.</strong> Say each late minute costs 9 and each early minute costs 1. One step to the right helps you 9 for each delivery on the right and costs you 1 for each on the left. That&rsquo;s balanced when nine times as many lie on the left. So nine in ten arrive in time. For any prices, the rule is
        </p>
        <MathBlock>{r`\text{share that should be in time} = \frac{\text{cost of a late minute}}{\text{cost of a late minute} + \text{cost of an early minute}}`}</MathBlock>
        <p>
          <strong>Percentage error wants a number that&rsquo;s too low.</strong> 10 minutes off is 100% of a 10-minute delivery, but only 12.5% of an 80-minute one. So short deliveries shout and long ones whisper. The best guess moves towards the short ones.
        </p>

        <h2>The same thing with a real model</h2>
        <p>
          I trained one kind of model four times on 12,000 made-up deliveries, with distance, rain and hour as columns. The only difference was the error it had to make small. Then I scored all four on 40,000 new deliveries, with each of the four errors:
        </p>
        <Facts
          head={["Trained on", "RMSE", "MAE", "Late costs 9×", "Percent", "Says on average", "Come late"]}
          nums={[1, 2, 3, 4, 5, 6]}
          rows={E.map((k) => [NAME[k], ...(["squared", "absolute", "nine in ten"] as const).map((m) => k === m ? <strong key={m}>{G.models[k][m].toFixed(1)}</strong> : G.models[k][m].toFixed(1)), k === "percent" ? <strong key="p">{share(G.models[k].percent)}</strong> : share(G.models[k].percent), `${G.models[k].says.toFixed(1)} min`, share(G.models[k].late)])}
        />
        <p>
          Each model wins on the error it was trained with, in bold. And look at the last two columns. Deliveries take {G.really.toFixed(1)} minutes on average. The model trained on percentages says {G.models.percent.says.toFixed(1)}. It has the best percentage error of all, and it promises too little time for {Math.round(G.models.percent.late * 100)} of 100 customers.
        </p>
        <Callout color={TEAL} title={<>The trap with percentages</>}>
          &ldquo;Our forecast is off by 30% on average&rdquo; sounds clear, so many companies choose their forecast by it. But choosing by percentage error rewards the forecast that&rsquo;s too low. If too little stock is what hurts you, that&rsquo;s the wrong way round.
        </Callout>

        <h2>So which one?</h2>
        <Facts
          head={["You need", "Count misses", "The model will say"]}
          rows={[
            ["the total, like a budget or a month of sales", "squared", "the average. Averages can be added up, medians can’t"],
            ["a typical case, with wild outliers in the data", "in plain units", "the median"],
            ["a promise you want to keep, or stock that must not run out", "lopsided", "a line that most cases stay below"],
            ["a fair comparison of small and large things", "as a log or a ratio, not in percent", "something in between, without the pull downwards"],
          ]}
        />

        <DecisionPoint
          question={<>A shop orders bread for tomorrow. A loaf too many costs 1, a loaf too few costs 3 in lost profit. What should the forecast aim for?</>}
          options={[
            { label: "The number that’s enough on 75% of the days", verdict: "best", response: <>Yes: 3 / (3 + 1) = 0.75. On three days in four there&rsquo;s bread left over, and that&rsquo;s right, because running out costs three times as much.</> },
            { label: "The average demand", verdict: "miss", response: <>With the average, you&rsquo;d run out on about every second day. That&rsquo;s right only if a loaf too few costs as much as a loaf too many.</> },
            { label: "Average demand plus some reserve", verdict: "close", response: <>The right direction, and it&rsquo;s what most shops do. But how much reserve? The rule answers that from the two costs.</> },
          ]}
        />

        <Quiz
          accent={TEAL}
          questions={[
            { q: "House prices in a town: 200, 210, 220, 230 and 1,140 thousand. You give one number, and misses count squared. What’s the best number?", options: ["220", "400", "230"], answer: 1, explain: "Squared error wants the average: (200 + 210 + 220 + 230 + 1,140) / 5 = 2,000 / 5 = 400. No house costs anything near that. For a typical house you’d want the median, 220." },
            { q: "You compare two sales forecasts by their average percentage error. Which kind has an unfair advantage?", options: ["The one that’s usually too high", "The one that’s usually too low", "Neither"], answer: 1, explain: "If you forecast too low, you can never be off by more than 100%. Too high can be off by 300%. So the measure is kinder to low forecasts." },
            { q: "A late part stops the factory and costs 19 times as much per day as a part that comes too early. Which delivery date do you plan with?", options: ["The average", "The median", "One that 95% of the parts keep"], answer: 2, explain: "19 / (19 + 1) = 0.95. So plan with the date that 95 of 100 parts arrive by." },
          ]}
        />
        <Backlinks label="Uses the same idea" items={[{ label: "Quantile forests & prediction intervals", href: "/learn/random-forests/quantile-regression-forests" }, { label: "Loss functions & robustness (boosting)", href: "/learn/boosting/loss-functions" }, { label: "Describing a sample", href: "/learn/statistical-inference/describing-a-sample" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/evaluation/cost-sensitive-thresholds", label: "Cost-sensitive thresholds" }} next={{ href: "/learn/evaluation/r-squared", label: "Same mistakes, another R²" }} />
    </article>
  );
}
