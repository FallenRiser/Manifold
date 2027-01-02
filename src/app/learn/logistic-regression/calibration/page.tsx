import Link from "next/link";
import { LessonHeader, Callout, PrevNext } from "@/components/lesson";
import { M, MathBlock } from "@/components/Math";
import { LabFrame } from "@/components/LabFrame";
import { PredictPrompt } from "@/components/PredictPrompt";
import { Quiz } from "@/components/Quiz";
import { Backlinks } from "@/components/Backlinks";
import { CodeBlock } from "@/components/CodeBlock";
import { CodeOutput } from "@/components/CodeOutput";
import facts from "@/data/secondFacts.json";
import { big, share } from "@/lib/say";
import { CREDIT_SETUP } from "@/lib/runtimeSetup";
import { Facts } from "@/components/textDraw";
import { DecisionPoint } from "@/components/DecisionPoint";
import { AddUpLab } from "@/components/labs/AddUpLab";

export const metadata = {
  title: "Why its percentages add up — Manifold",
  description:
    "Add up the probabilities of a fitted logistic regression and you get exactly the number of cases that happened, in total and in every group that has its own yes-or-no column. Where that comes from, and the three things that break it.",
};

const PINK = "var(--c-classification)";
const R = "/learn/logistic-regression";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Way = { says: Record<string, number>; auc: number; "own rows": [number, number]; "own rows, late": [number, number] };
const A = facts.addup as unknown as { train: number; new: number; ways: Record<string, Way>; really: Record<string, number> };
const plain = A.ways.plain, even = A.ways["both classes weighted equally"], tight = A.ways["a very strong penalty"], flat = A.ways["without the curve in age"];
const codeSums = `from sklearn.linear_model import LogisticRegression

# 1 if this customer was late before, once or more often
late = (X[:, 3] > 0).astype(float)
table = np.column_stack([X[:, 0] / 10, X[:, 1] / 10, X[:, 2], late])

model = LogisticRegression(C=1e9, max_iter=10000).fit(table, y)
p = model.predict_proba(table)[:, 1]      # a percentage for each

def compare(name, group):
    promised = round(p[group].sum(), 1)
    print(f"{name:12} promised {promised:5}   happened {y[group].sum()}")

compare("everybody", late >= 0)
compare("late before", late == 1)
compare("never late", late == 0)
compare("late twice", X[:, 3] >= 2)       # twice or more often`;
const outSums = `everybody    promised 433.0   happened 433
late before  promised 225.0   happened 225
never late   promised 208.0   happened 208
late twice   promised  49.6   happened 70`;

export default function PercentagesAddUpPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Practitioner"]}
        title={<>Why its percentages add up</>}
        intro={<>A bank asks two things. How likely is it that <em>this</em> customer defaults? And how many of all 4,000 will? Add up the answers to the first question, and you get the answer to the second. To the single customer.</>}
      />

      <div className="lesson">
        <h2>Add them up</h2>
        <p>
          I fitted a logistic regression to {big(A.train)} loans. Every customer got a percentage. Then I added up all {big(A.train)} of them:
        </p>
        <Facts
          head={["Customers", "All percentages added up", "Really defaulted"]}
          nums={[1, 2]}
          rows={[
            ["everybody", plain["own rows"][0].toFixed(1), plain["own rows"][1]],
            ["those who were late before", plain["own rows, late"][0].toFixed(1), plain["own rows, late"][1]],
          ]}
        />
        <p>That&rsquo;s too good to be luck. And it isn&rsquo;t luck.</p>

        <h2>Where it comes from</h2>
        <p>
          The fit stops where the slope of the loss is zero, for every weight. You know that slope from <Link href="/learn/logistic-regression/the-beautiful-gradient" style={link}>the beautiful gradient</Link>. For the weight of column <M>{r`j`}</M> it&rsquo;s
        </p>
        <MathBlock>{r`\sum_i (p_i - y_i)\, x_{ij}`}</MathBlock>
        <p>Here <M>{r`p_i`}</M> is the percentage of customer <M>{r`i`}</M>, and <M>{r`y_i`}</M> is 1 if they defaulted and 0 if not. Now go through it one column at a time.</p>
        <p>
          <strong>The intercept.</strong> Its column is 1 for everybody. So the slope is zero when <M>{r`\sum p_i - \sum y_i = 0`}</M>. In words: all percentages added up equal the number of defaults.
        </p>
        <p>
          <strong>A yes-or-no column.</strong> &ldquo;Late before&rdquo; is 1 for some customers and 0 for the rest. The zeros drop out of the sum. What&rsquo;s left is the same sentence, for that group only: their percentages add up to <em>their</em> defaults.
        </p>
        <Callout color={PINK} title={<>Try it with five customers</>}>
          Say the model gives them 10%, 20%, 40%, 60% and 70%. Added up, that&rsquo;s 0.1 + 0.2 + 0.4 + 0.6 + 0.7 = 2.0. So two of the five defaulted. Which two, the sum doesn&rsquo;t tell you. If three had defaulted, the fit wouldn&rsquo;t be finished: the intercept would still want to go up.
        </Callout>
        <p>
          Run it on another table of loans, and watch the last line. The model only knows &ldquo;late before, yes or no&rdquo;. Customers who were late twice or more have no column of their own.
        </p>
        <CodeBlock setup={CREDIT_SETUP} fromScratch={codeSums} />
        <CodeOutput>{outSums}</CodeOutput>
        <p>The first three fit to the last digit. For the group without a column, the model promises 49.6, and 70 defaulted. It simply can&rsquo;t know that the second time is worse than the first.</p>

        <h2>Three ways to break it</h2>
        <PredictPrompt
          accent={PINK}
          prompt={<>Only 19 in 100 customers default. Somebody says: &ldquo;The classes are unbalanced. Give both the same weight when you fit.&rdquo; What will the model then say on average?</>}
          options={["Still about 19%", "About 44%", "Exactly 50%"]}
          nudge="Locked in. The lab has the four models. The one with equal weights is the second."
        />
        <LabFrame
          accent={PINK}
          tryThis={<>Go through the four models. For each one ask two questions. Does &ldquo;everybody&rdquo; fit? And do the groups fit?</>}
          insight={<>Equal weights ruin every line: the model says {share(even.says.everybody)} and {share(A.really.everybody)} happen. A strong penalty keeps the total and squeezes the groups together. Leaving out the curve in age keeps the total too, and even &ldquo;late before&rdquo;. But customers over 60 get {share(flat.says["over 60"])}, and {share(A.really["over 60"])} default. The ranking (AUC) hardly notices any of it.</>}
        >
          <AddUpLab />
        </LabFrame>
        <ol>
          <li><strong>Weighting the classes.</strong> The model learns as if every second customer defaulted, so it says so. The order of the customers stays right, the percentages don&rsquo;t. The next page shows how to repair this with a single number.</li>
          <li><strong>A strong penalty.</strong> It pulls all weights towards zero, and with them all customers towards the average. The intercept isn&rsquo;t penalised, so the total survives.</li>
          <li><strong>A missing curve.</strong> The young <em>and</em> the old are risky here. One weight for age can only go up or only go down. So the model is right about everybody together and wrong about both ends.</li>
        </ol>
        <Callout color={PINK} title={<>&ldquo;Right on average&rdquo; is cheap</>}>
          The total fits by construction, even for a poor model. So it proves nothing. Check the sums in groups that have <strong>no</strong> column of their own, such as age bands or regions, and on rows the model hasn&rsquo;t seen.
        </Callout>

        <DecisionPoint
          question={<>A colleague fitted with equal class weights because defaults are rare. The ranking is good. Now the pricing team wants to use the percentages. What do you do?</>}
          options={[
            { label: "Fit again without the weights, and lower the threshold instead", verdict: "best", response: <>Yes. The weights were only meant to catch more defaults, and a lower threshold does the same. The percentages stay honest.</> },
            { label: "Keep the model and move its intercept back", verdict: "close", response: <>That works too, and it&rsquo;s the way out when you can&rsquo;t fit again. In this example, the result differs from the plain fit by 0.2 points. The next page has the formula.</> },
            { label: "Give them the percentages, the ranking is fine", verdict: "miss", response: <>The ranking is fine and the percentages are more than twice too high. Every price based on them would be wrong.</> },
          ]}
        />

        <Quiz
          accent={PINK}
          questions={[
            { q: "A logistic regression with an intercept is fitted to 500 rows, 60 of them positive. What do its 500 probabilities add up to?", options: ["60", "250", "It depends on the columns"], answer: 0, explain: "The slope for the intercept is the sum of all p minus the sum of all y. The fit ends where it is zero, so the sum of the probabilities is 60. A strong penalty on the other weights doesn't change that." },
            { q: "Which group's sum is guaranteed to fit on the training rows?", options: ["Customers from the north, if “north” is a yes-or-no column", "Customers under 30, if age is a column", "Every group, if there are enough rows"], answer: 0, explain: "A yes-or-no column makes the slope for its weight a sum over exactly that group. “Under 30” isn't a column, only age is, so nothing forces that group to fit." },
            { q: "On new rows the total fits, but the oldest customers get far too low percentages. What's the most likely reason?", options: ["Too few rows", "The model can only go up or down with age, and the truth does both", "The threshold is wrong"], answer: 1, explain: "The intercept repairs the total. A curve that isn't in the model can't be repaired by anything but adding it, for example as age squared or as age groups." },
          ]}
        />
        <Backlinks label="The other half of the story" items={[{ label: "Calibration: how to draw it, measure it and repair it", href: "/learn/evaluation/calibration" }, { label: "Class imbalance & class weights", href: "/learn/logistic-regression/class-imbalance-and-class-weights" }]} />
      </div>

      <Backlinks label="On the same subject" items={[{ label: "Probabilities from an SVM (SVM)", href: "/learn/support-vector-machines/probabilities-from-an-svm" }]} />

      <PrevNext prev={{ href: "/learn/logistic-regression/by-hand", label: "Logistic regression by hand" }} next={{ href: "/learn/logistic-regression/another-town", label: "The same model in another town" }} />
    </article>
  );
}
