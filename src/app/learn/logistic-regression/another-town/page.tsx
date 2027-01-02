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
import { AnotherTownLab } from "@/components/labs/AnotherTownLab";

export const metadata = {
  title: "The same model in another town — Manifold",
  description:
    "When positives become rarer or more common, a logistic regression still ranks people correctly, but its percentages are wrong. Moving the intercept by one number repairs them. The formula, a worked example, and the case where it isn't enough.",
};

const PINK = "var(--c-classification)";
const R = "/learn/logistic-regression";
const link: React.CSSProperties = { color: "var(--brand)", textDecoration: "none" };
const r = String.raw;
type Town = { rate: number; shift: number; says: number; after: number; auc: number };
const T = facts.town as unknown as { home: number; towns: Town[]; "how many": Record<string, [number, number]>; "another story": { rate: number; after: number; auc: number; "auc at home": number; "high income": [number, number]; "low income": [number, number] } };
const five = T.towns.find((t) => t.rate === 0.05)!, story = T["another story"], N = T["how many"];

export default function AnotherTownPage() {
  return (
    <article>
      <LessonHeader
        chips={["Classification", "Practitioner"]}
        title={<>The same model in another town</>}
        intro={<>Your loan model works. In the next town, only 5 in 100 customers default, not 19. Do you have to start all over again?</>}
      />

      <div className="lesson">
        <h2>What changes, and what doesn&rsquo;t</h2>
        <p>
          A model that&rsquo;s used somewhere else meets another mix. Fraud is rarer on weekdays. A disease is more common in a hospital than in the street. The people haven&rsquo;t changed, there are just more or fewer of one kind.
        </p>
        <p>Two things follow, and they surprise in opposite ways.</p>
        <ul>
          <li><strong>The order stays right.</strong> A customer who looked riskier than another one at home still does. So the ranking, measured by <Link href="/learn/evaluation/roc-auc-and-pr-curves" style={link}>AUC</Link>, stays as good as it was.</li>
          <li><strong>The percentages are wrong.</strong> The model learned them where {share(T.home)} defaulted. In a town with 5%, it still says {share(five.says)} on average.</li>
        </ul>

        <PredictPrompt
          accent={PINK}
          prompt={<>The model has a weight for age, income, credit use and so on, and an intercept. How many of these numbers have to change for the new town?</>}
          options={["All of them", "Only the intercept", "None, just lower the threshold"]}
          nudge="Locked in. In the lab, set the town to 5 in 100, and then move the intercept."
        />
        <LabFrame
          accent={PINK}
          tryThis={<>Leave the model as it is and move the slider from 2 to 50. When are the points on the dashed line? Then go back to 5, move the intercept, and move the slider again.</>}
          insight={<>As it is, the model is right in one kind of town only: the one it learned in, with about {Math.round(T.home * 100)} in 100. Below that it&rsquo;s too gloomy, above it too cheerful. With the intercept moved, it&rsquo;s right everywhere. And the ranking never cared.</>}
        >
          <AnotherTownLab />
        </LabFrame>

        <h2>Why one number is enough</h2>
        <p>
          Logistic regression adds up evidence on the scale of the <Link href="/learn/logistic-regression/the-sigmoid" style={link}>log odds</Link>. A high credit use adds something, a high income takes something away. What a high income tells you is the same in both towns.
        </p>
        <p>
          What differs is where you start, before you know anything about the customer. At home you start with 19 defaults for 81 who pay. In the new town, with 5 for 95. And the starting point is what the intercept is for. So move it by the difference:
        </p>
        <MathBlock>{r`\text{new intercept} = \text{old intercept} + \ln\frac{0.05}{0.95} - \ln\frac{0.19}{0.81}`}</MathBlock>
        <p>That&rsquo;s {five.shift.toFixed(2).replace("-", "−")} here. Afterwards, the model says {share(five.after, 1)} on average, and 5% default.</p>

        <h2>By hand, for one customer</h2>
        <p>At home, the model gave this customer 30%. What should it say in the new town?</p>
        <ol>
          <li><strong>Turn it into odds.</strong> 30% means 30 to 70, and 30 / 70 = 0.429.</li>
          <li><strong>Take out the old starting point.</strong> At home the odds are 0.19 / 0.81 = 0.235. Divide: 0.429 / 0.235 = 1.83. So everything you know about this customer nearly doubles the odds.</li>
          <li><strong>Put in the new one.</strong> 0.05 / 0.95 = 0.0526. Multiply: 0.0526 &middot; 1.83 = 0.096.</li>
          <li><strong>Turn it back into a percentage.</strong> 0.096 / 1.096 = 0.088, so about 9%.</li>
        </ol>
        <p>
          The same customer, with the same evidence, is a 30% risk in one place and a 9% risk in the other. If that reminds you of <Link href="/learn/math-foundations/bayes" style={link}>the medical test for a rare disease</Link>, you&rsquo;re right. It&rsquo;s the same calculation.
        </p>

        <h2>How do you learn the new rate?</h2>
        <p>
          You only have to count. No columns, no fitting, just: how many of the last customers in the new town defaulted? But count enough of them. If the true rate is 5%, then nine times in ten your count will land
        </p>
        <Facts
          head={["You count", "Your estimate lands between"]}
          rows={Object.entries(N).map(([n, [a, b]]) => [`${big(+n)} customers`, `${share(a, 1)} and ${share(b, 1)}`])}
        />
        <p>With 50 customers you may well see none at all. With 1,000, you&rsquo;re close enough.</p>

        <h2>Two things that turn out to be the same trick</h2>
        <ul>
          <li><strong>Undoing class weights.</strong> A model fitted with equal weights behaves as if it had learned in a town where every second customer defaults. So move the intercept from 50:50 back to the true rate. That repairs the second model of <Link href="/learn/logistic-regression/calibration" style={link}>the last page</Link>.</li>
          <li><strong>Moving the threshold.</strong> If you only need a yes or a no, moving the intercept down and moving the threshold up give the same decisions. You need the honest percentage as soon as somebody multiplies it by money.</li>
        </ul>

        <h2>When it isn&rsquo;t enough</h2>
        <p>
          All of this works only if the <em>mix</em> changed. Suppose instead that in the other town a high income doesn&rsquo;t protect anybody, because the big employer just closed. By chance, the overall rate is the same as at home. Now look at two groups:
        </p>
        <Facts
          head={["Customers in that town", "The model says", "Really default"]}
          nums={[1, 2]}
          rows={[
            ["everybody", share(story.after), share(story.rate)],
            ["income over 85,000", share(story["high income"][0]), share(story["high income"][1])],
            ["income under 40,000", share(story["low income"][0]), share(story["low income"][1])],
          ]}
        />
        <p>
          The total is perfect and the groups are far off. No intercept can repair that, because now a <em>weight</em> is wrong. There&rsquo;s a sign: the ranking gets worse too, from {story["auc at home"].toFixed(2)} to {story.auc.toFixed(2)}. So collect some labelled customers from the new town, and check the ranking before you trust the shortcut.
        </p>
        <Callout color={PINK} title={<>The order of checks</>}>
          Has the ranking stayed as good? Then only the mix changed, and one number repairs it. Has it dropped? Then the world works differently there, and you need new data and a new fit.
        </Callout>

        <Quiz
          accent={PINK}
          questions={[
            { q: "Fraud becomes ten times rarer, and the fraudsters behave as before. What happens to your logistic regression?", options: ["Its ranking gets ten times worse", "It ranks as well as before, but its percentages are too high", "Nothing changes at all"], answer: 1, explain: "Each case still gets the same score, so the order stays. But the starting odds have changed, and the model still uses the old ones." },
            { q: "At home the odds of a default are 1 to 4. A customer has a probability of 50%. In a town where the odds are 1 to 9, what's the right number?", options: ["About 31%", "50%", "About 11%"], answer: 0, explain: "50% is odds of 1. Divide by the old starting odds: 1 / 0.25 = 4. Multiply by the new ones: 4 · (1/9) = 0.444. As a probability: 0.444 / 1.444 = 0.31." },
            { q: "After moving the intercept, the total fits in the new town, but one group is far off. What do you do?", options: ["Move the intercept a bit further", "Collect labelled cases there and fit again", "Lower the threshold for that group"], answer: 1, explain: "The intercept moves everybody by the same amount on the log odds scale. If one group is off and the others aren't, a weight has changed, and only new data can tell you its new value." },
          ]}
        />
        <Backlinks label="Goes on in" items={[{ label: "Drift & monitoring", href: "/learn/data-workflow/drift-and-monitoring" }, { label: "When the world changes (message routing)", href: "/learn/message-routing-capstone" }, { label: "Bayes' rule", href: "/learn/math-foundations/bayes" }]} />
      </div>

      <PrevNext prev={{ href: "/learn/logistic-regression/calibration", label: "Why its percentages add up" }} next={{ href: "/learn/logistic-regression/fifty-calls", label: "Fifty calls a day" }} />
    </article>
  );
}
