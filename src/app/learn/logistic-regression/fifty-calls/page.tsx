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
import { CallBudgetLab } from "@/components/labs/CallBudgetLab";

export const metadata = {
  title: "Fifty calls a day — Manifold",
  description:
    "When nobody knows what a mistake costs but everybody knows how many cases the team can handle, the budget sets the threshold. How many you'll catch, how you know it before the first call, and the price that hides in every budget.",
};

const PINK = "var(--c-classification)";
const R = "/learn/logistic-regression";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Row = { "on average": { caught: number; promised: number; share: number; last: number } };
const B = facts.budget as unknown as { bad: number; rows: Record<string, Row & { caught: number; promised: number }>; "bad on average": number };
const on = (k: number) => B.rows[String(k)]["on average"];
const codeCalls = `from sklearn.linear_model import LogisticRegression

table = np.column_stack([X[:, 0] / 10, X[:, 1] / 10, X[:, 2], X[:, 3]])
model = LogisticRegression(C=1e9, max_iter=10000).fit(table[:700], y[:700])

p = model.predict_proba(table[700:])[:, 1]     # 500 new applicants
happened = y[700:]
calls = 50
queue = np.argsort(-p)[:calls]                 # the fifty riskiest

print("promised beforehand:", round(p[queue].sum(), 1))
print("really caught:      ", happened[queue].sum(), "of", happened.sum())
print("drawing names:      ", round(calls / len(p) * happened.sum(), 1))
last = p[queue].min()
print("the last one called:", round(last, 2))
print("hidden price:       ", round((1 - last) / last, 1))`;
const outCalls = `promised beforehand: 37.2
really caught:       38 of 181
drawing names:       18.1
the last one called: 0.66
hidden price:        0.5`;

export default function FiftyCallsPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Practitioner"]}
        title={<>Fifty calls a day</>}
        intro={<>A thousand people apply for a loan every day. Your team can phone fifty of them. Nobody can tell you what a missed default costs. So where do you put the threshold?</>}
      />

      <div className="lesson">
        <h2>The budget sets it for you</h2>
        <p>
          Sort the applicants by their percentage, the riskiest first. Call the first fifty. Done. The threshold is whatever the fiftieth one has, and tomorrow it may be a different number.
        </p>
        <p>
          That&rsquo;s how it works in most offices. A clinic has twelve beds, a tax office can check 300 returns, a newsletter has room for five articles. They don&rsquo;t need a threshold. They need a <strong>good order</strong>.
        </p>

        <PredictPrompt
          accent={PINK}
          prompt={<>On the day in the lab, {B.bad} of the 1,000 applicants will default. If you drew fifty names from a hat, you&rsquo;d catch about 10 of them. How many do you catch with the model&rsquo;s first fifty?</>}
          options={["About 15", "About 30", "Nearly all 50 are defaults"]}
          nudge="Locked in. The lab starts with fifty calls. Read the first tile."
        />
        <LabFrame
          accent={PINK}
          tryThis={<>Start with 50 calls and go up in steps of 50. How many more defaults does each step bring? And compare the first two tiles: what did the model promise, and what happened?</>}
          insight={<>The first fifty calls catch {B.rows["50"].caught}, three times as many as drawing names. The next fifty bring {B.rows["100"].caught - B.rows["50"].caught} more, and it gets less from there. And the model knew it beforehand: it promised {Math.round(B.rows["50"].promised)}, just by adding up its percentages.</>}
        >
          <CallBudgetLab />
        </LabFrame>

        <h2>You know the catch before the first call</h2>
        <p>
          Two pages ago you saw that <Link href="/learn/logistic-regression/calibration" style={link}>the percentages add up</Link>. Here it pays. Add up the percentages of the fifty people you&rsquo;re going to call, and you have the number of defaults to expect among them. No labels needed, and nobody has to wait six months. Here&rsquo;s the average over 200 such days:
        </p>
        <Facts
          head={["Calls a day", "Promised", "Really caught", "Share of all defaults", "Drawing names"]}
          nums={[1, 2, 3, 4]}
          rows={[50, 100, 200, 500].map((k) => [k, on(k).promised.toFixed(1), on(k).caught.toFixed(1), share(on(k).share), share(k / 1000)])}
        />
        <p>
          With 5% of the applicants you reach {share(on(50).share)} of the defaults. Divide the two, and you get the <strong>lift</strong>: {(on(50).share / 0.05).toFixed(1)} times as good as drawing names. Lift is a handy number for a budget, because it says what the model is worth <em>at the place where you stop</em>. AUC averages over places where you&rsquo;ll never be.
        </p>

        <h2>The price that hides in your budget</h2>
        <p>
          Nobody could tell you what a missed default costs. But by stopping at fifty, you&rsquo;ve given an answer all the same. You know the rule for the best threshold from <Link href="/learn/evaluation/cost-sensitive-thresholds" style={link}>cost-sensitive thresholds</Link>. Turn it around: if you stop at the percentage <M>{r`t`}</M>, you act as if
        </p>
        <MathBlock>{r`\frac{\text{cost of a missed default}}{\text{cost of a wasted call}} = \frac{1 - t}{t}`}</MathBlock>
        <p>
          The fiftieth applicant has about {share(on(50).last)}. So <M>{r`(1 - 0.5) / 0.5 = 1`}</M>. You&rsquo;re treating a missed default as if it cost the same as <strong>one wasted call</strong>. If a default costs 5,000 and a call costs 10, that&rsquo;s absurd. The right place to stop would be at 10 / 5,010, or 0.2%. You&rsquo;d call nearly everybody.
        </p>
        <Callout color={PINK} title={<>How to ask for a third colleague</>}>
          Don&rsquo;t say &ldquo;we need more people&rdquo;. Say: &ldquo;Fifty more calls a day catch {Math.round(on(100).caught - on(50).caught)} more defaults a day. That&rsquo;s {Math.round(50 / (on(100).caught - on(50).caught) * 10) / 10} calls for each.&rdquo; Now somebody can decide.
        </Callout>

        <h2>Try it on 500 new applicants</h2>
        <CodeBlock setup={CREDIT_SETUP} fromScratch={codeCalls} />
        <CodeOutput>{outCalls}</CodeOutput>
        <p>This table is another one, with far more defaults: 181 among 500. So even the fiftieth customer still has 66%, and the hidden price is only 0.5. Promise and result are close again. A single day has its luck, and over many days they meet.</p>

        <h2>If somebody gives you a target instead</h2>
        <p>
          &ldquo;We must catch 80% of all defaults.&rdquo; The same list answers that too. Go down it and keep adding up percentages until you have 80% of the total. Then count how many calls that takes. Here it&rsquo;s a little more than half of the applicants, because {on(500).share > 0.75 ? `500 calls catch ${share(on(500).share)}` : ""}. That&rsquo;s often the moment when the target changes.
        </p>

        <DecisionPoint
          question={<>Some days are quiet and some are wild. Do you fix the number of calls, or the threshold?</>}
          options={[
            { label: "Fix the threshold if a case left alone is dangerous, and the number if the team is the limit", verdict: "best", response: <>Yes. A smoke alarm needs a threshold, whatever it costs you that day. A call list needs a length. Watch the other number, though: if the fiftieth call has 80% one day, you&rsquo;re missing a lot.</> },
            { label: "Always the number of calls, it’s easier to plan", verdict: "close", response: <>Good for planning. But on a wild day you&rsquo;ll stop at people who are nearly certain to default, and nobody will notice unless you write down where you stopped.</> },
            { label: "Always 50%, that’s the neutral choice", verdict: "miss", response: <>50% isn&rsquo;t neutral. It says that a missed default costs as much as a wasted call.</> },
          ]}
        />

        <Quiz
          accent={PINK}
          questions={[
            { q: "You call the 40 riskiest customers. Their percentages add up to 22. What does that tell you?", options: ["You'll catch exactly 22", "You can expect about 22 defaults among them, if the percentages are honest", "22% of them will default"], answer: 1, explain: "The sum of honest probabilities is the expected number. A single day will scatter around it. And 22 of 40 would be 55%, not 22%." },
            { q: "The last case your team can handle has a probability of 20%. Which price does that imply for a miss?", options: ["4 wasted checks", "5 wasted checks", "20 wasted checks"], answer: 0, explain: "(1 − 0.2) / 0.2 = 4. Stopping at 20% is right if a missed case costs four times as much as an unnecessary check." },
            { q: "Model A has the better AUC. Among the first 50, model B catches more. You can make 50 calls. Which one do you take?", options: ["A, the AUC is higher", "B, it's better where you stop", "The average of both"], answer: 1, explain: "AUC averages over all places where you could stop. You stop at 50, so only the first 50 count. Compare them on several days first, because 50 cases are few." },
          ]}
        />
        <Backlinks label="Builds on" items={[{ label: "Cost-sensitive thresholds", href: "/learn/evaluation/cost-sensitive-thresholds" }, { label: "ROC, AUC & precision–recall curves", href: "/learn/evaluation/roc-auc-and-pr-curves" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/logistic-regression/another-town", label: "The same model in another town" }} next={{ href: "/learn/logistic-regression/maximum-likelihood", label: "Maximum likelihood: where log loss comes from" }} />
    </article>
  );
}
